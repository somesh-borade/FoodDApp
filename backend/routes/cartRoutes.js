import { Router } from 'express';
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../controllers/cartController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', getCart);
router.post('/items', addCartItem);
router.patch('/items/:foodId', updateCartItem);
router.delete('/items/:foodId', removeCartItem);
router.delete('/', clearCart);

export default router;
