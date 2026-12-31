import { Router } from 'express';
import { getUsageSummary } from '../controllers/answerController.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getUsageSummary);

export default router;