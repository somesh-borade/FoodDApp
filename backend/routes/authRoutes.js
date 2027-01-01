import { Router } from 'express';
import {
  forgotPassword,
  adminLogin,
  getCurrentUser,
  login,
  logout,
  register,
  resetPassword,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
} from '../utils/validation.js';

const router = Router();

router.post('/register', validateRequest(validateRegister), register);
router.post('/login', validateRequest(validateLogin), login);
router.post('/admin-login', validateRequest(validateLogin), adminLogin);
router.post('/forgot-password', validateRequest(validateForgotPassword), forgotPassword);
router.post('/reset-password', validateRequest(validateResetPassword), resetPassword);
router.get('/me', requireAuth, getCurrentUser);
router.post('/logout', requireAuth, logout);

export default router;
