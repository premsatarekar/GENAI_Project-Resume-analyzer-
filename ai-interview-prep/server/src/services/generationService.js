import {
  ANSWER_STATUSES,
  GENERATION_CONCURRENCY,
} from '../constants/answers.js';
import { GeneratedAnswer } from '../models/GeneratedAnswer.js';
import { ApiError } from '../utils/ApiError.js';
import { generateAnswer } from './answerService.js';
import {
  addTokenUsage,
  getUsage,
  releaseAnswers,
  reserveAnswers,
} from './usageService.js';
import { STALE_GENERATION_MS } from '../constants/answers.js';

const DUPLICATE_KEY_ERROR = 11000;
const { GENERATING, COMPLETED, FAILED } = ANSWER_STATUSES;

const answerFilter = (userId, questionSetId, questionId) => ({
  userId,
  questionSetId,
  questionId,
});

// Kin questions ke liye generate karna hai
const pickTargets = async (questionSet, userId, questionIds) => {
  const questions = questionSet.questions;

  // Mode 1: user ne khud questions chune (generate ya regenerate)
  if (questionIds) {
    const wantedIds = [...new Set(questionIds)];
    const targets = wantedIds.map((id) =>
      questions.find((question) => question._id.toString() === id)
    );

    if (targets.some((question) => !question)) {
      throw new ApiError(400, 'Some questions do not belong to this set');
    }

    return targets;
  }

  // Mode 2: wo sab jinka answer nahi hai ya jinka text badal chuka hai
  const completed = await GeneratedAnswer.find({
    userId,
    questionSetId: questionSet._id,
    status: COMPLETED,
  }).lean();

  const answeredText = new Map(
    completed.map((answer) => [answer.questionId.toString(), answer.questionText])
  );

  const targets = questions.filter(
    (question) => answeredText.get(question._id.toString()) !== question.text
  );

  if (targets.length === 0) {
    throw new ApiError(
      400,
      'All questions already have up-to-date answers. Use regenerate on a single question.'
    );
  }

  return targets;
};

// Question ko 'generating' me claim karo. Koi aur pehle se kar raha ho to claimed: false
const claimQuestion = async ({ userId, questionSetId, question }) => {
  const staleBefore = new Date(Date.now() - STALE_GENERATION_MS);

  try {
    // Purana document (ya naya bana to null) wapas milta hai
    const previous = await GeneratedAnswer.findOneAndUpdate(
      {
        ...answerFilter(userId, questionSetId, question._id),
        $or: [
          { status: { $ne: GENERATING } },
          { generationStartedAt: { $lt: staleBefore } },
        ],
      },
      {
        $set: {
          status: GENERATING,
          generationStartedAt: new Date(),
          errorMessage: null,
        },
        $setOnInsert: { questionText: question.text },
      },
      { upsert: true, setDefaultsOnInsert: true }
    ).lean();

    return { claimed: true, previous };
  } catch (error) {
    // Unique index ne roka: matlab koi aur isko abhi generate kar raha hai
    if (error.code === DUPLICATE_KEY_ERROR) {
      return { claimed: false, previous: null };
    }
    throw error;
  }
};

const saveSuccess = (filter, question, result) =>
  GeneratedAnswer.updateOne(filter, {
    $set: {
      status: COMPLETED,
      sections: result.sections,
      questionText: question.text,
      isEdited: false,
      errorMessage: null,
      generationStartedAt: null,
      aiModel: result.model,
      promptVersion: result.promptVersion,
      inputTokens: result.usage.inputTokens,
      outputTokens: result.usage.outputTokens,
    },
  });

// Fail hua. Purana completed answer tha to wahi bacha ke rakho
const saveFailure = (filter, previous, message) => {
  const hadAnswer = previous?.status === COMPLETED;

  return GeneratedAnswer.updateOne(filter, {
    $set: hadAnswer
      ? { status: COMPLETED, errorMessage: null, generationStartedAt: null }
      : {
          status: FAILED,
          errorMessage: message.slice(0, 300),
          generationStartedAt: null,
        },
  });
};

// Ek question ka kaam. Ye kabhi error throw nahi karta, hamesha result deta hai
const generateOne = async ({ context, question, previous }) => {
  const { userId, questionSetId, day } = context;
  const filter = answerFilter(userId, questionSetId, question._id);

  try {
    const result = await generateAnswer({
      technology: context.technology,
      experienceLevel: context.experienceLevel,
      answerSections: context.answerSections,
      questionText: question.text,
    });

    await saveSuccess(filter, question, result);
    return { ok: true, usage: result.usage };
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message
        : 'Something went wrong while generating this answer.';

    if (!(error instanceof ApiError)) {
      console.error('Unexpected generation error:', error);
    }

    await saveFailure(filter, previous, message).catch((saveError) =>
      console.error('Could not save failure:', saveError.message)
    );
    // Fail hue answer ka limit wapas
    await releaseAnswers(userId, day, 1).catch((releaseError) =>
      console.error('Could not release usage:', releaseError.message)
    );

    return { ok: false, usage: { inputTokens: 0, outputTokens: 0 } };
  }
};

// Limit ke saath kaam: ek saath sirf `limit` items
const runWithConcurrency = async (items, limit, worker) => {
  const results = new Array(items.length);
  let nextIndex = 0;

  const runners = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const current = nextIndex;
        nextIndex += 1;
        results[current] = await worker(items[current]);
      }
    }
  );

  await Promise.all(runners);
  return results;
};

// Background me chalne wala hissa
const runGeneration = async ({ context, claimed }) => {
  const results = await runWithConcurrency(
    claimed,
    GENERATION_CONCURRENCY,
    ({ question, previous }) => generateOne({ context, question, previous })
  );

  const totals = results.reduce(
    (sum, result) => ({
      inputTokens: sum.inputTokens + result.usage.inputTokens,
      outputTokens: sum.outputTokens + result.usage.outputTokens,
    }),
    { inputTokens: 0, outputTokens: 0 }
  );

  if (totals.inputTokens > 0 || totals.outputTokens > 0) {
    await addTokenUsage(context.userId, context.day, totals);
  }
};

export const startGeneration = async ({ questionSet, userId, questionIds }) => {
  const targets = await pickTargets(questionSet, userId, questionIds);

  // Limit pehle reserve. Paar ho gayi to yahin 429
  const { day } = await reserveAnswers(userId, targets.length);

  const context = {
    userId,
    questionSetId: questionSet._id,
    technology: questionSet.technology,
    experienceLevel: questionSet.experienceLevel,
    answerSections: [...questionSet.answerSections],
    day,
  };

  const claimed = [];
  const busyIds = [];

  try {
    for (const question of targets) {
      const claim = await claimQuestion({
        userId,
        questionSetId: questionSet._id,
        question,
      });

      if (claim.claimed) {
        claimed.push({ question, previous: claim.previous });
      } else {
        busyIds.push(question._id.toString());
      }
    }
  } catch (error) {
    // Kuch gadbad: jo lock liye wo wapas karo aur poora reserve wapas
    await Promise.all(
      claimed.map(({ question, previous }) =>
        saveFailure(
          answerFilter(userId, questionSet._id, question._id),
          previous,
          'Generation could not start. Please try again.'
        ).catch(() => null)
      )
    );
    await releaseAnswers(userId, day, targets.length).catch(() => null);
    throw error;
  }

  // Jo pehle se generate ho rahe the unka reserve wapas
  if (busyIds.length > 0) {
    await releaseAnswers(userId, day, busyIds.length);
  }

  if (claimed.length === 0) {
    throw new ApiError(
      409,
      'These questions are already being generated. Please wait a moment.'
    );
  }

  // Background me chalao, await nahi. Response abhi chala jayega
  runGeneration({ context, claimed }).catch((error) =>
    console.error('Background generation crashed:', error)
  );

  return {
    started: claimed.map(({ question }) => question._id.toString()),
    skipped: busyIds,
    usage: await getUsage(userId),
  };
};