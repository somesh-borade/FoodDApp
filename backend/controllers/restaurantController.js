import mongoose from 'mongoose';
import Food from '../models/Food.js';
import Restaurant from '../models/Restaurant.js';

function makeSearch(value) {
  return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
}

function validId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

export async function getRestaurants(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search.length > 60) {
      return res.status(400).json({ message: 'Search must be 60 characters or fewer.' });
    }

    const filter = { isActive: true };
    if (search) {
      const text = makeSearch(search);
      filter.$or = [{ name: text }, { cuisine: text }];
    }

    const restaurants = await Restaurant.find(filter)
      .select('name slug description cuisine imageUrl rating deliveryTime deliveryFee')
      .sort({ rating: -1, name: 1 })
      .limit(50)
      .lean();

    res.json({ restaurants });
  } catch (error) {
    next(error);
  }
}

export async function getRestaurant(req, res, next) {
  try {
    if (!validId(req.params.restaurantId)) {
      return res.status(400).json({ message: 'Restaurant ID is invalid.' });
    }

    const restaurant = await Restaurant.findOne({ _id: req.params.restaurantId, isActive: true })
      .select('name slug description cuisine imageUrl rating deliveryTime deliveryFee')
      .lean();

    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
    res.json({ restaurant });
  } catch (error) {
    next(error);
  }
}

export async function getRestaurantFoods(req, res, next) {
  try {
    if (!validId(req.params.restaurantId)) {
      return res.status(400).json({ message: 'Restaurant ID is invalid.' });
    }

    const restaurant = await Restaurant.findOne({ _id: req.params.restaurantId, isActive: true }).select('_id');
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    if (search.length > 60) {
      return res.status(400).json({ message: 'Search must be 60 characters or fewer.' });
    }

    const filter = { restaurant: restaurant._id, isAvailable: true };
    if (search) {
      const text = makeSearch(search);
      filter.$or = [{ name: text }, { description: text }];
    }

    const foods = await Food.find(filter)
      .populate('category', 'name slug icon')
      .sort({ orderCount: -1, name: 1 })
      .limit(100)
      .lean();

    res.json({ foods });
  } catch (error) {
    next(error);
  }
}
