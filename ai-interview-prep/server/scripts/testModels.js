import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import {
  DAILY_ANSWER_LIMIT,
  GENERATIONS_PER_DAY,
} from '../src/constants/answers.js';
import { MAX_QUESTIONS_PER_SET } from '../src/constants/questionSet.js';
import { GeneratedAnswer } from '../src/models/GeneratedAnswer.js';
import { UsageRecord } from '../src/models/UsageRecord.js';
import {
  getTodayKey,
  getUsage,
  releaseAnswers,
  reserveAnswers,
} from '../src/services/usageService.js';

let failed = 0;

const check = (name, condition) => {
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}`);
  if (!condition) {
    failed += 1;
  }
};

const newId = () => new mongoose.Types.ObjectId();

const rejectsWithStatus = async (fn, status) => {
  try {
    await fn();
    return false;
  } catch (error) {
    return error.statusCode === status;
  }
};

const runUsageChecks = async (testUserIds) => {
  console.log('--- Usage limit checks ---');

  // Unique index ban chuka hona chahiye, limit ka logic isi par tika hai
  await UsageRecord.init();

  const userId = newId();
  testUserIds.push(userId);
  const day = getTodayKey();

  const start = await getUsage(userId);
  check(
    'new user starts with 0 used',
    start.used === 0 && start.remaining === DAILY_ANSWER_LIMIT
  );

  for (let i = 0; i < GENERATIONS_PER_DAY; i += 1) {
    await reserveAnswers(userId, MAX_QUESTIONS_PER_SET);
  }
  const full = await getUsage(userId);
  check(
    `${GENERATIONS_PER_DAY} reservations of ${MAX_QUESTIONS_PER_SET} fill the daily limit`,
    full.used === DAILY_ANSWER_LIMIT && full.remaining === 0
  );

  check(
    'one more answer is rejected with 429',
    await rejectsWithStatus(() => reserveAnswers(userId, 1), 429)
  );

  await releaseAnswers(userId, day, 5);
  check(
    'release gives answers back',
    (await getUsage(userId)).used === DAILY_ANSWER_LIMIT - 5
  );

  await reserveAnswers(userId, 5);
  check(
    'released answers can be used again',
    (await getUsage(userId)).used === DAILY_ANSWER_LIMIT
  );

  const other = newId();
  testUserIds.push(other);
  check(
    'asking for more than the daily limit is rejected with 400',
    await rejectsWithStatus(
      () => reserveAnswers(other, DAILY_ANSWER_LIMIT + 1),
      400
    )
  );
  check(
    'asking for 0 answers is rejected with 400',
    await rejectsWithStatus(() => reserveAnswers(other, 0), 400)
  );

  // Ek saath kai requests: limit kabhi paar nahi honi chahiye
  const racer = newId();
  testUserIds.push(racer);
  const requestCount = GENERATIONS_PER_DAY + 2;
  const results = await Promise.all(
    Array.from({ length: requestCount }, () =>
      reserveAnswers(racer, MAX_QUESTIONS_PER_SET)
        .then(() => 'ok')
        .catch((error) => error.statusCode)
    )
  );
  check(
    `parallel requests: exactly ${GENERATIONS_PER_DAY} succeed`,
    results.filter((result) => result === 'ok').length === GENERATIONS_PER_DAY
  );
  check(
    'parallel requests: the rest get 429',
    results.filter((result) => result === 429).length === 2
  );
  check(
    'parallel requests: usage never goes over the limit',
    (await getUsage(racer)).used === DAILY_ANSWER_LIMIT
  );
};

const runAnswerChecks = async (testUserIds) => {
  console.log('\n--- GeneratedAnswer checks ---');

  await GeneratedAnswer.init();

  const userId = newId();
  testUserIds.push(userId);

  const base = {
    userId,
    questionSetId: newId(),
    questionId: newId(),
    questionText: 'What is middleware?',
  };

  const saved = await GeneratedAnswer.create({
    ...base,
    status: 'completed',
    sections: { definition: 'A function.', interviewPoints: ['Point one'] },
  });
  check(
    'valid answer is saved',
    saved.status === 'completed' && saved.sections.interviewPoints.length === 1
  );
  check('JSON output hides __v', !('__v' in saved.toJSON()));

  const fresh = await GeneratedAnswer.create({
    ...base,
    questionSetId: newId(),
    questionId: newId(),
  });
  check(
    'new answer starts as generating with no sections',
    fresh.status === 'generating' && fresh.sections === undefined
  );

  const duplicateRejected = await GeneratedAnswer.create(base)
    .then(() => false)
    .catch((error) => error.code === 11000);
  check('same question cannot have two answers (unique index)', duplicateRejected);

  const badStatus = await GeneratedAnswer.create({
    ...base,
    questionSetId: newId(),
    questionId: newId(),
    status: 'weird',
  })
    .then(() => false)
    .catch((error) => error.name === 'ValidationError');
  check('unknown status is rejected', badStatus);

  const tooLong = await GeneratedAnswer.create({
    ...base,
    questionSetId: newId(),
    questionId: newId(),
    sections: { definition: 'a'.repeat(4001) },
  })
    .then(() => false)
    .catch((error) => error.name === 'ValidationError');
  check('a section longer than 4000 characters is rejected', tooLong);
};

const cleanup = async (testUserIds) => {
  await GeneratedAnswer.deleteMany({ userId: { $in: testUserIds } });
  await UsageRecord.deleteMany({ userId: { $in: testUserIds } });
};

const run = async () => {
  const testUserIds = [];

  await connectDB();

  try {
    await runUsageChecks(testUserIds);
    await runAnswerChecks(testUserIds);
  } catch (error) {
    console.error('\nTest crashed:', error.message);
    failed += 1;
  } finally {
    await cleanup(testUserIds);
    await mongoose.disconnect();
  }

  console.log(
    failed === 0 ? '\nAll checks passed' : `\n${failed} check(s) failed`
  );
  process.exitCode = failed === 0 ? 0 : 1;
};

run();