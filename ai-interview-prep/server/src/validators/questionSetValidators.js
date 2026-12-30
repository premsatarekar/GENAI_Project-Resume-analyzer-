import { z } from 'zod';
import {
  ANSWER_SECTION_KEYS,
  DEFAULT_ANSWER_SECTIONS,
  EXPERIENCE_LEVELS,
  MAX_QUESTIONS_PER_SET,
} from '../constants/questionSet.js';

// MongoDB ID ka format: 24 hex characters
const objectIdRule = z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid id');

export const idParamSchema = z.object({
  id: objectIdRule,
});

const titleRule = z
  .string()
  .trim()
  .min(1, 'Title is required')
  .min(3, 'Title must be at least 3 characters')
  .max(100, 'Title must be at most 100 characters');

const technologyRule = z
  .string()
  .trim()
  .min(1, 'Technology is required')
  .min(2, 'Technology must be at least 2 characters')
  .max(50, 'Technology must be at most 50 characters');

const experienceLevelRule = z.enum(EXPERIENCE_LEVELS, {
  message: `Experience level must be one of: ${EXPERIENCE_LEVELS.join(', ')}`,
});

const questionRule = z.object({
  // Purane question ka id (edit ke waqt). Naye question me nahi hota
  _id: objectIdRule.optional(),
  text: z
    .string()
    .trim()
    .min(1, 'Question cannot be empty')
    .min(5, 'Question must be at least 5 characters')
    .max(500, 'Question must be at most 500 characters'),
});

const questionsRule = z
  .array(questionRule)
  .min(1, 'Add at least 1 question')
  .max(MAX_QUESTIONS_PER_SET, `You can add up to ${MAX_QUESTIONS_PER_SET} questions`)
  .refine((questions) => {
    const ids = questions.filter((q) => q._id).map((q) => q._id);
    return new Set(ids).size === ids.length;
  }, 'Duplicate question ids');

const sectionsRule = z
  .array(z.enum(ANSWER_SECTION_KEYS, { message: 'Invalid answer section' }))
  .min(1, 'Select at least 1 answer section')
  .refine(
    (sections) => new Set(sections).size === sections.length,
    'Duplicate answer sections'
  );

export const createQuestionSetSchema = z.object({
  title: titleRule,
  technology: technologyRule,
  experienceLevel: experienceLevelRule.default('fresher'),
  questions: questionsRule,
  answerSections: sectionsRule.default([...DEFAULT_ANSWER_SECTIONS]),
});

export const updateQuestionSetSchema = z
  .object({
    title: titleRule.optional(),
    technology: technologyRule.optional(),
    experienceLevel: experienceLevelRule.optional(),
    questions: questionsRule.optional(),
    answerSections: sectionsRule.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
  });