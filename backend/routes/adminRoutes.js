import { Router } from 'express';
import {
  createCategory,
  createFood,
  createRestaurant,
  deleteCategory,
  deleteFood,
  deleteRestaurant,
  getDashboard,
  listCategories,
  listFoods,
  listOrders,
  listRestaurants,
  listUsers,
  updateCategory,
  updateFood,
  updateOrderStatus,
  updateRestaurant,
  updateUserStatus,
} from '../controllers/adminController.js';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);
router.get('/dashboard', getDashboard);
router.get('/categories', listCategories);
router.post('/categories', createCategory);
router.patch('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/restaurants', listRestaurants);
router.post('/restaurants', createRestaurant);
router.patch('/restaurants/:id', updateRestaurant);
router.delete('/restaurants/:id', deleteRestaurant);
router.get('/foods', listFoods);
router.post('/foods', createFood);
router.patch('/foods/:id', updateFood);
router.delete('/foods/:id', deleteFood);
router.get('/orders', listOrders);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/users', listUsers);
router.patch('/users/:id/status', updateUserStatus);

export default router;
