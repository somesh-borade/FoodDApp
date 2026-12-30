import { Router } from 'express';
import { getCheckoutSummary } from '../controllers/checkoutController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/summary', requireAuth, getCheckoutSummary);

export default router;
