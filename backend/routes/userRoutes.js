import { Router } from 'express';
import {
  changePassword,
  getProfile,
  updateProfile,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { validatePasswordChange, validateProfile } from '../utils/userValidation.js';

const router = Router();

router.use(requireAuth);
router.get('/me', getProfile);
router.patch('/me', validateRequest(validateProfile), updateProfile);
router.patch('/me/password', validateRequest(validatePasswordChange), changePassword);

export default router;
