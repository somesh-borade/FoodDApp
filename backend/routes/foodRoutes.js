import { Router } from 'express';
import { getFood, getFoods } from '../controllers/foodController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', getFoods);
router.get('/:foodId', getFood);

export default router;
