import { z } from 'zod';
import { MAX_QUESTIONS_PER_SET } from '../constants/questionSet.js';

// MongoDB ID ka format: 24 hex characters
const objectIdRule = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const generateAnswersSchema = z.object({
  questionIds: z
    .array(objectIdRule)
    .min(1, 'Select at least 1 question')
    .max(
      MAX_QUESTIONS_PER_SET,
      `You can generate up to ${MAX_QUESTIONS_PER_SET} questions at once`
    )
    .optional(),
});