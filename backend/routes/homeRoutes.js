import { Router } from 'express';
import { getHome } from '../controllers/homeController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', requireAuth, getHome);

export default router;
