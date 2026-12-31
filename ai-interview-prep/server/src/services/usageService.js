import {
  DAILY_ANSWER_LIMIT,
  USAGE_RECORD_KEEP_DAYS,
} from '../constants/answers.js';
import { UsageRecord } from '../models/UsageRecord.js';
import { ApiError } from '../utils/ApiError.js';

const DUPLICATE_KEY_ERROR = 11000;

// Aaj ka UTC din, jaise '2026-12-31'
export const getTodayKey = () => new Date().toISOString().slice(0, 10);

// Agla UTC midnight, jab limit reset hogi
const getNextResetTime = () => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  );
};

export const getUsage = async (userId) => {
  const day = getTodayKey();
  const record = await UsageRecord.findOne({ userId, day }).lean();
  const used = record?.answersGenerated ?? 0;

  return {
    day,
    used,
    limit: DAILY_ANSWER_LIMIT,
    remaining: Math.max(DAILY_ANSWER_LIMIT - used, 0),
    resetsAt: getNextResetTime().toISOString(),
  };
};

// Limit ke andar ho to count answers reserve karo. Nahi to 429
export const reserveAnswers = async (userId, count) => {
  if (!Number.isInteger(count) || count < 1) {
    throw new ApiError(400, 'Nothing to generate');
  }

  if (count > DAILY_ANSWER_LIMIT) {
    throw new ApiError(
      400,
      `You can generate at most ${DAILY_ANSWER_LIMIT} answers per day`
    );
  }

  const day = getTodayKey();
  const expiresAt = new Date(
    Date.now() + USAGE_RECORD_KEEP_DAYS * 24 * 60 * 60 * 1000
  );

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      // Ek hi operation me: "agar limit ke andar hai to hi badhao"
      const record = await UsageRecord.findOneAndUpdate(
        {
          userId,
          day,
          answersGenerated: { $lte: DAILY_ANSWER_LIMIT - count },
        },
        { $inc: { answersGenerated: count }, $setOnInsert: { expiresAt } },
        { new: true, upsert: true }
      );

      return {
        day,
        used: record.answersGenerated,
        remaining: DAILY_ANSWER_LIMIT - record.answersGenerated,
      };
    } catch (error) {
      if (error.code !== DUPLICATE_KEY_ERROR) {
        throw error;
      }

      // Pehli baar: shayad do naye records ek saath bane, ek baar aur koshish
      if (attempt === 1) {
        continue;
      }

      const usage = await getUsage(userId);
      throw new ApiError(
        429,
        `Daily limit reached. You have ${usage.remaining} of ${usage.limit} answers left today. The limit resets at midnight UTC.`
      );
    }
  }

  // Yahan tak aana nahi chahiye, par safety ke liye
  throw new ApiError(429, 'Daily limit reached');
};

// Fail hue answers wapas do (day wahi jo reserve karte waqt tha)
export const releaseAnswers = async (userId, day, count) => {
  if (!Number.isInteger(count) || count < 1) {
    return;
  }

  await UsageRecord.updateOne(
    { userId, day, answersGenerated: { $gte: count } },
    { $inc: { answersGenerated: -count } }
  );
};

export const addTokenUsage = async (
  userId,
  day,
  { inputTokens, outputTokens }
) => {
  await UsageRecord.updateOne(
    { userId, day },
    { $inc: { inputTokens, outputTokens } }
  );
};