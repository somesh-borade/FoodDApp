import mongoose from 'mongoose';
import Category from '../models/Category.js';
import Food from '../models/Food.js';
import Restaurant from '../models/Restaurant.js';

function makeSearch(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

export async function getFoods(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const categoryId = typeof req.query.category === 'string' ? req.query.category : '';

    if (search.length > 60) {
      return res.status(400).json({ message: 'Search must be 60 characters or fewer.' });
    }
    if (categoryId && !mongoose.Types.ObjectId.isValid(categoryId)) {
      return res.status(400).json({ message: 'Choose a valid food category.' });
    }

    const filter = { isAvailable: true };
    if (categoryId) filter.category = categoryId;
    if (search) {
      const text = makeSearch(search);
      filter.$or = [{ name: text }, { description: text }];
    }

    const [foods, categories] = await Promise.all([
      Food.find(filter)
        .populate('restaurant', 'name rating deliveryTime')
        .populate('category', 'name slug icon')
        .sort({ orderCount: -1, rating: -1 })
        .limit(100)
        .lean(),
      Category.find({ isActive: true }).select('name slug icon').sort({ name: 1 }).lean(),
    ]);

    res.json({ foods, categories });
  } catch (error) {
    next(error);
  }
}

export async function getFood(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.foodId)) {
      return res.status(400).json({ message: 'Food ID is invalid.' });
    }

    const food = await Food.findOne({ _id: req.params.foodId, isAvailable: true })
      .populate('restaurant', 'name slug cuisine imageUrl rating deliveryTime deliveryFee isActive')
      .populate('category', 'name slug icon')
      .lean();

    if (!food || !food.restaurant?.isActive) {
      return res.status(404).json({ message: 'Food item not found.' });
    }

    res.json({ food });
  } catch (error) {
    next(error);
  }
}
