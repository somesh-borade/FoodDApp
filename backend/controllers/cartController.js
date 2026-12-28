import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import Food from '../models/Food.js';

async function getCartSummary(userId) {
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart) {
    return { items: [], subtotal: 0, deliveryFee: 0, total: 0 };
  }

  const foodIds = cart.items.map(item => item.food);
  const foods = await Food.find({ _id: { $in: foodIds } })
    .select('name description price imageUrl isAvailable restaurant')
    .populate('restaurant', 'name isActive')
    .lean();
  const foodById = new Map(foods.map(food => [String(food._id), food]));

  const items = cart.items.map(item => {
    const foodId = String(item.food);
    const food = foodById.get(foodId) || null;
    const isAvailable = Boolean(food && food.isAvailable && food.restaurant?.isActive);
    const lineTotal = isAvailable ? food.price * item.quantity : 0;

    return {
      foodId,
      food: food ? {
        id: food._id,
        name: food.name,
        description: food.description,
        price: food.price,
        imageUrl: food.imageUrl,
        restaurantName: food.restaurant?.name || 'Restaurant unavailable',
      } : null,
      quantity: item.quantity,
      isAvailable,
      lineTotal,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  return { items, subtotal, deliveryFee: 0, total: subtotal };
}

async function findAvailableFood(foodId) {
  if (!mongoose.Types.ObjectId.isValid(foodId)) return null;
  const food = await Food.findOne({ _id: foodId, isAvailable: true }).populate('restaurant', 'isActive');
  return food?.restaurant?.isActive ? food : null;
}

export async function getCart(req, res, next) {
  try {
    res.json(await getCartSummary(req.user._id));
  } catch (error) {
    next(error);
  }
}

export async function addCartItem(req, res, next) {
  try {
    const { foodId } = req.body;
    const quantity = req.body.quantity === undefined ? 1 : req.body.quantity;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
      return res.status(400).json({ message: 'Choose a valid food item.' });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'Quantity must be between 1 and 99.' });
    }

    const food = await findAvailableFood(foodId);
    if (!food) return res.status(404).json({ message: 'This food item is not available.' });

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    const existingItem = cart.items.find(item => String(item.food) === foodId);
    if (existingItem) {
      if (existingItem.quantity + quantity > 99) {
        return res.status(400).json({ message: 'You can add up to 99 of one food item.' });
      }
      existingItem.quantity += quantity;
    } else {
      cart.items.push({ food: food._id, quantity });
    }

    await cart.save();
    res.status(200).json(await getCartSummary(req.user._id));
  } catch (error) {
    next(error);
  }
}

export async function updateCartItem(req, res, next) {
  try {
    const { foodId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(foodId)) {
      return res.status(400).json({ message: 'Food ID is invalid.' });
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: 'Quantity must be between 1 and 99.' });
    }
    if (!await findAvailableFood(foodId)) {
      return res.status(404).json({ message: 'This food item is not available.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    const item = cart?.items.find(entry => String(entry.food) === foodId);
    if (!item) return res.status(404).json({ message: 'Food item is not in your cart.' });

    item.quantity = quantity;
    await cart.save();
    res.json(await getCartSummary(req.user._id));
  } catch (error) {
    next(error);
  }
}

export async function removeCartItem(req, res, next) {
  try {
    const { foodId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(foodId)) {
      return res.status(400).json({ message: 'Food ID is invalid.' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: 'Your cart is already empty.' });

    const startingCount = cart.items.length;
    cart.items = cart.items.filter(item => String(item.food) !== foodId);
    if (cart.items.length === startingCount) {
      return res.status(404).json({ message: 'Food item is not in your cart.' });
    }

    await cart.save();
    res.json(await getCartSummary(req.user._id));
  } catch (error) {
    next(error);
  }
}

export async function clearCart(req, res, next) {
  try {
    await Cart.updateOne({ user: req.user._id }, { $set: { items: [] } });
    res.json({ items: [], subtotal: 0, deliveryFee: 0, total: 0 });
  } catch (error) {
    next(error);
  }
}
