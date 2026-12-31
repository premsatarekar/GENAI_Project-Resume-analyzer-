import {
  ANSWER_STATUSES,
  STALE_GENERATION_MS,
} from '../constants/answers.js';
import { GeneratedAnswer } from '../models/GeneratedAnswer.js';
import { startGeneration } from '../services/generationService.js';
import { findOwnedSet } from '../services/questionSetService.js';
import { getUsage } from '../services/usageService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const { GENERATING, COMPLETED, FAILED } = ANSWER_STATUSES;

// Frontend ko sirf zaroori cheezein
const toAnswerDto = (answer, currentQuestionText) => {
  const isStale =
    answer.status === GENERATING &&
    answer.generationStartedAt &&
    answer.generationStartedAt < new Date(Date.now() - STALE_GENERATION_MS);

  return {
    _id: answer._id,
    questionId: answer.questionId,
    questionText: answer.questionText,
    status: isStale ? FAILED : answer.status,
    errorMessage: isStale
      ? 'Generation was interrupted. Please try again.'
      : answer.errorMessage,
    sections: answer.sections ?? null,
    // Question ka text badal gaya, answer purane text ka hai
    isOutdated:
      answer.status === COMPLETED && answer.questionText !== currentQuestionText,
    aiModel: answer.aiModel,
    updatedAt: answer.updatedAt,
  };
};

export const generateAnswers = asyncHandler(async (req, res) => {
  const questionSet = await findOwnedSet(req.params.id, req.user._id);

  const outcome = await startGeneration({
    questionSet,
    userId: req.user._id,
    questionIds: req.body.questionIds,
  });

  // 202: kaam shuru ho gaya, poora nahi hua. Progress GET /answers se dekho
  res.status(202).json({
    success: true,
    message: 'Generation started',
    data: outcome,
  });
});

export const listAnswers = asyncHandler(async (req, res) => {
  const questionSet = await findOwnedSet(req.params.id, req.user._id);

  const answers = await GeneratedAnswer.find({
    userId: req.user._id,
    questionSetId: questionSet._id,
  }).lean();

  const currentText = new Map(
    questionSet.questions.map((question) => [question._id.toString(), question.text])
  );

  // Sirf wahi answers jinka question abhi set me hai
  const items = answers
    .filter((answer) => currentText.has(answer.questionId.toString()))
    .map((answer) =>
      toAnswerDto(answer, currentText.get(answer.questionId.toString()))
    );

  res.status(200).json({
    success: true,
    data: {
      answers: items,
      generatingCount: items.filter((item) => item.status === GENERATING).length,
    },
  });
});

export const getUsageSummary = asyncHandler(async (req, res) => {
  const usage = await getUsage(req.user._id);

  res.status(200).json({
    success: true,
    data: { usage },
  });
});