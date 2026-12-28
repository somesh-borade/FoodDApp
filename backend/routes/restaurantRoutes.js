import { Router } from 'express';
import {
  getRestaurant,
  getRestaurantFoods,
  getRestaurants,
} from '../controllers/restaurantController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);
router.get('/', getRestaurants);
router.get('/:restaurantId/foods', getRestaurantFoods);
router.get('/:restaurantId', getRestaurant);

export default router;
