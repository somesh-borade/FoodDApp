import mongoose from 'mongoose';
import Address from '../models/Address.js';
import Category from '../models/Category.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';

const orderStatuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

function slugFrom(value) {
  return String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function validId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

function validationError(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

export async function getDashboard(req, res, next) {
  try {
    const [users, restaurants, foods, categories, pendingOrders, recentOrders] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Restaurant.countDocuments({ isActive: true }),
      Food.countDocuments({ isAvailable: true }),
      Category.countDocuments({ isActive: true }),
      Order.countDocuments({ status: { $in: ['pending', 'confirmed'] } }),
      Order.find().select('orderNumber user total status paymentStatus createdAt').populate('user', 'name email').sort({ createdAt: -1 }).limit(6).lean(),
    ]);
    res.json({ counts: { users, restaurants, foods, categories, pendingOrders }, recentOrders });
  } catch (error) {
    next(error);
  }
}

export async function listCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json({ categories });
  } catch (error) { next(error); }
}

export async function createCategory(req, res, next) {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const slug = slugFrom(req.body.slug || name);
    if (name.length < 2 || !slug) return next(validationError('Enter a category name.'));
    const category = await Category.create({ name, slug, icon: req.body.icon || 'Food', imageUrl: req.body.imageUrl || '', isActive: req.body.isActive !== false });
    res.status(201).json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A category with this name or slug already exists.' });
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Category ID is invalid.' });
    const updates = {};
    if (req.body.name !== undefined) updates.name = String(req.body.name).trim();
    if (req.body.slug !== undefined || req.body.name !== undefined) updates.slug = slugFrom(req.body.slug || req.body.name);
    if (req.body.icon !== undefined) updates.icon = String(req.body.icon);
    if (req.body.imageUrl !== undefined) updates.imageUrl = String(req.body.imageUrl);
    if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);
    if (updates.name !== undefined && updates.name.length < 2) return res.status(400).json({ message: 'Category name must have at least 2 characters.' });
    if (updates.slug !== undefined && !updates.slug) return res.status(400).json({ message: 'Category slug is invalid.' });
    const category = await Category.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true });
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ category });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A category with this name or slug already exists.' });
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Category ID is invalid.' });
    if (await Food.exists({ category: req.params.id })) {
      return res.status(409).json({ message: 'Remove or edit this category’s food items before deleting it.' });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found.' });
    res.json({ message: 'Category deleted.' });
  } catch (error) { next(error); }
}

export async function listRestaurants(req, res, next) {
  try {
    const restaurants = await Restaurant.find().sort({ name: 1 }).lean();
    res.json({ restaurants });
  } catch (error) { next(error); }
}

export async function createRestaurant(req, res, next) {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const slug = slugFrom(req.body.slug || name);
    const deliveryFee = req.body.deliveryFee === undefined ? 0 : Number(req.body.deliveryFee);
    const rating = req.body.rating === undefined ? 0 : Number(req.body.rating);
    if (name.length < 2 || !slug) return next(validationError('Enter a restaurant name.'));
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) return next(validationError('Delivery fee must be zero or more.'));
    if (!Number.isFinite(rating) || rating < 0 || rating > 5) return next(validationError('Rating must be between 0 and 5.'));
    const restaurant = await Restaurant.create({
      name,
      slug,
      description: req.body.description || '',
      cuisine: req.body.cuisine || '',
      imageUrl: req.body.imageUrl || '',
      deliveryTime: req.body.deliveryTime || '25-35 min',
      deliveryFee,
      rating,
      isActive: req.body.isActive !== false,
    });
    res.status(201).json({ restaurant });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A restaurant with this name or slug already exists.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
}

export async function updateRestaurant(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Restaurant ID is invalid.' });
    const updates = {};
    for (const field of ['name', 'description', 'cuisine', 'imageUrl', 'deliveryTime']) {
      if (req.body[field] !== undefined) updates[field] = String(req.body[field]).trim();
    }
    if (req.body.slug !== undefined || req.body.name !== undefined) updates.slug = slugFrom(req.body.slug || req.body.name);
    for (const field of ['deliveryFee', 'rating']) {
      if (req.body[field] !== undefined) updates[field] = Number(req.body[field]);
    }
    if (updates.deliveryFee !== undefined && (!Number.isFinite(updates.deliveryFee) || updates.deliveryFee < 0)) return res.status(400).json({ message: 'Delivery fee must be zero or more.' });
    if (updates.rating !== undefined && (!Number.isFinite(updates.rating) || updates.rating < 0 || updates.rating > 5)) return res.status(400).json({ message: 'Rating must be between 0 and 5.' });
    if (req.body.isActive !== undefined) updates.isActive = Boolean(req.body.isActive);
    const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
    res.json({ restaurant });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A restaurant with this name or slug already exists.' });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
}

export async function deleteRestaurant(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Restaurant ID is invalid.' });
    if (await Food.exists({ restaurant: req.params.id })) {
      return res.status(409).json({ message: 'Remove or edit this restaurant’s food items before deleting it.' });
    }
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
    res.json({ message: 'Restaurant deleted.' });
  } catch (error) { next(error); }
}

export async function listFoods(req, res, next) {
  try {
    const foods = await Food.find().populate('category', 'name').populate('restaurant', 'name').sort({ name: 1 }).lean();
    res.json({ foods });
  } catch (error) { next(error); }
}

function foodFields(body) {
  return {
    name: String(body.name || '').trim(),
    slug: slugFrom(body.slug || body.name),
    description: body.description || '',
    price: Number(body.price),
    imageUrl: body.imageUrl || '',
    category: body.categoryId,
    restaurant: body.restaurantId,
    rating: body.rating === undefined ? 0 : Number(body.rating),
    isAvailable: body.isAvailable !== false,
  };
}

async function validateFoodReferences(fields) {
  if (!fields.name || fields.name.length < 2 || !fields.slug) throw validationError('Enter a food name.');
  if (!Number.isFinite(fields.price) || fields.price < 0) throw validationError('Enter a valid food price.');
  if (!Number.isFinite(fields.rating) || fields.rating < 0 || fields.rating > 5) throw validationError('Rating must be between 0 and 5.');
  if (!validId(fields.category) || !await Category.exists({ _id: fields.category })) throw validationError('Choose an existing category.');
  if (!validId(fields.restaurant) || !await Restaurant.exists({ _id: fields.restaurant })) throw validationError('Choose an existing restaurant.');
}

export async function createFood(req, res, next) {
  try {
    const fields = foodFields(req.body);
    await validateFoodReferences(fields);
    const food = await Food.create(fields);
    res.status(201).json({ food });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A food item with this name or slug already exists.' });
    if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
}

export async function updateFood(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Food ID is invalid.' });
    const fields = foodFields(req.body);
    await validateFoodReferences(fields);
    const food = await Food.findByIdAndUpdate(req.params.id, fields, { returnDocument: 'after', runValidators: true });
    if (!food) return res.status(404).json({ message: 'Food item not found.' });
    res.json({ food });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'A food item with this name or slug already exists.' });
    if (error.statusCode) return res.status(error.statusCode).json({ message: error.message });
    if (error.name === 'ValidationError') return res.status(400).json({ message: error.message });
    next(error);
  }
}

export async function deleteFood(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Food ID is invalid.' });
    const food = await Food.findByIdAndDelete(req.params.id);
    if (!food) return res.status(404).json({ message: 'Food item not found.' });
    res.json({ message: 'Food item deleted.' });
  } catch (error) { next(error); }
}

export async function listOrders(req, res, next) {
  try {
    const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(200).lean();
    res.json({ orders });
  } catch (error) { next(error); }
}

export async function updateOrderStatus(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Order ID is invalid.' });
    const { status } = req.body;
    if (!orderStatuses.includes(status)) return res.status(400).json({ message: 'Choose a valid order status.' });
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    order.status = status;
    if (status === 'cancelled') order.paymentStatus = 'cancelled';
    if (status === 'delivered' && order.paymentMethod === 'COD') order.paymentStatus = 'paid';
    await order.save();
    res.json({ order });
  } catch (error) { next(error); }
}

export async function listUsers(req, res, next) {
  try {
    const users = await User.find().select('name email role isActive createdAt').sort({ createdAt: -1 }).limit(500).lean();
    res.json({ users });
  } catch (error) { next(error); }
}

export async function updateUserStatus(req, res, next) {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'User ID is invalid.' });
    if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ message: 'isActive must be true or false.' });
    if (String(req.user._id) === req.params.id && !req.body.isActive) {
      return res.status(400).json({ message: 'You cannot deactivate your own account.' });
    }
    const updates = { isActive: req.body.isActive };
    if (!req.body.isActive) updates.$inc = { tokenVersion: 1 };
    const user = await User.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after' }).select('name email role isActive');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json({ user });
  } catch (error) { next(error); }
}
