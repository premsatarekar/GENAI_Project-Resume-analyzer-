import { Router } from 'express';
import {
  createQuestionSet,
  deleteQuestionSet,
  getQuestionSet,
  listQuestionSets,
  updateQuestionSet,
} from '../controllers/questionSetController.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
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

export default router;