import { MAX_QUESTIONS_PER_SET } from './questionSet.js';

// Ek din me kitni baar "poora set" generate ho sakta hai
export const GENERATIONS_PER_DAY = 3;

// Daily limit answers me: 3 x 10 = 30
export const DAILY_ANSWER_LIMIT = GENERATIONS_PER_DAY * MAX_QUESTIONS_PER_SET;

// Ek saath kitne questions AI ko bhejne hain
export const GENERATION_CONCURRENCY = 3;

// Purane usage records itne din baad apne aap delete
export const USAGE_RECORD_KEEP_DAYS = 90;

// Answer itni der se 'generating' me atka ho to maan lo ki server beech me crash hua
export const STALE_GENERATION_MS = 2 * 60 * 1000;

export const ANSWER_STATUSES = {
  GENERATING: 'generating',
  COMPLETED: 'completed',
  FAILED: 'failed',
};
