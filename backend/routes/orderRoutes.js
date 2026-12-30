import { Router } from 'express';
import { cancelOrder, getOrder, getOrders, placeOrder, reorder } from '../controllers/orderController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.post('/', placeOrder);
router.get('/', getOrders);
router.get('/:orderId', getOrder);
router.patch('/:orderId/cancel', cancelOrder);
router.post('/:orderId/reorder', reorder);

export default router;
