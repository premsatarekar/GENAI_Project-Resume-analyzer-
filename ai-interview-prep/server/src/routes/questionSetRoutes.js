import { Router } from 'express';
import {
  generateAnswers,
  listAnswers,
} from '../controllers/answerController.js';
import {
  createQuestionSet,
  deleteQuestionSet,
  getQuestionSet,
  listQuestionSets,
  updateQuestionSet,
} from '../controllers/questionSetController.js';
import { generateLimiter } from '../middleware/rateLimiters.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { generateAnswersSchema } from '../validators/answerValidators.js';
import {
  createQuestionSetSchema,
  idParamSchema,
  updateQuestionSetSchema,
} from '../validators/questionSetValidators.js';

const router = Router();

// Is file ke saare routes ke liye login zaroori
router.use(requireAuth);

router.get('/', listQuestionSets);
router.post('/', validate(createQuestionSetSchema), createQuestionSet);
router.get('/:id', validate(idParamSchema, 'params'), getQuestionSet);
router.patch(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateQuestionSetSchema),
  updateQuestionSet
);
router.delete('/:id', validate(idParamSchema, 'params'), deleteQuestionSet);

// AI answers
router.post(
  '/:id/generate',
  generateLimiter,
  validate(idParamSchema, 'params'),
  validate(generateAnswersSchema),
  generateAnswers
);
router.get('/:id/answers', validate(idParamSchema, 'params'), listAnswers);

export default router;
