import Category from '../models/Category.js';
import Food from '../models/Food.js';
import Promotion from '../models/Promotion.js';
import Restaurant from '../models/Restaurant.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function getHome(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const categoryId = typeof req.query.category === 'string' ? req.query.category : '';

    if (search.length > 60) {
      return res.status(400).json({ message: 'Search must be 60 characters or fewer.' });
    }

    if (categoryId && !/^[a-f\d]{24}$/i.test(categoryId)) {
      return res.status(400).json({ message: 'Choose a valid food category.' });
    }

    const categories = await Category.find({ isActive: true })
      .select('name slug icon imageUrl')
      .sort({ name: 1 })
      .lean();

    const foodFilter = { isAvailable: true };
    const restaurantFilter = { isActive: true };

    if (categoryId) foodFilter.category = categoryId;
    if (search) {
      const safeSearch = new RegExp(escapeRegex(search), 'i');
      foodFilter.$or = [{ name: safeSearch }, { description: safeSearch }];
      restaurantFilter.$or = [{ name: safeSearch }, { cuisine: safeSearch }];
    }

    const [popularFoods, restaurants, promotions] = await Promise.all([
      Food.find(foodFilter)
        .populate('restaurant', 'name rating deliveryTime')
        .populate('category', 'name slug icon')
        .sort({ orderCount: -1, rating: -1 })
        .limit(8)
        .lean(),
      Restaurant.find(restaurantFilter)
        .select('name slug cuisine imageUrl rating deliveryTime deliveryFee')
        .sort({ rating: -1, name: 1 })
        .limit(6)
        .lean(),
      Promotion.find({ isActive: true })
        .select('title subtitle imageUrl backgroundColor')
        .sort({ sortOrder: 1, createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.json({ categories, popularFoods, restaurants, promotions });
  } catch (error) {
    next(error);
  }
}
