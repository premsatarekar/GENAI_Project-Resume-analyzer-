import { z } from 'zod';
import {
  ANSWER_SECTION_KEYS,
  EXPERIENCE_LEVELS,
  MAX_QUESTIONS_PER_SET,
} from '../constants/questionSet.js';

const questionSchema = z.object({
  // Purane question ki pehchaan (edit me). Naye question me nahi hoti
  _id: z.string().optional(),
  text: z
    .string()
    .trim()
    .min(1, 'Question cannot be empty')
    .min(5, 'Question must be at least 5 characters')
    .max(500, 'Question must be at most 500 characters'),
});

export const questionSetFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must be at most 100 characters'),
  technology: z
    .string()
    .trim()
    .min(1, 'Technology is required')
    .min(2, 'Technology must be at least 2 characters')
    .max(50, 'Technology must be at most 50 characters'),
  experienceLevel: z.enum(EXPERIENCE_LEVELS),
  questions: z
    .array(questionSchema)
    .min(1, 'Add at least 1 question')
    .max(
      MAX_QUESTIONS_PER_SET,
      `You can add up to ${MAX_QUESTIONS_PER_SET} questions`
    ),
  answerSections: z
    .array(z.enum(ANSWER_SECTION_KEYS))
    .min(1, 'Select at least 1 answer section'),
});
