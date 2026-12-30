import { randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';

const DELIVERY_FEE = 40;

export async function placeOrder(req, res, next) {
  const { addressId, paymentMethod } = req.body;

  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    return res.status(400).json({ message: 'Choose a valid delivery address.' });
  }
  if (paymentMethod !== 'COD') {
    return res.status(400).json({ message: 'Cash on Delivery is the available payment method.' });
  }

  let createdOrder;
  try {
    const address = await Address.findOne({ _id: addressId, user: req.user._id }).lean();
    if (!address) return res.status(404).json({ message: 'Delivery address not found.' });

    const cart = await Cart.findOne({ user: req.user._id }).lean();
    if (!cart?.items.length) {
      return res.status(400).json({ message: 'Add food to your cart before placing an order.' });
    }

    const foodIds = cart.items.map(item => item.food);
    const foods = await Food.find({ _id: { $in: foodIds } })
      .select('name price imageUrl isAvailable restaurant')
      .populate('restaurant', 'isActive')
      .lean();
    const foodById = new Map(foods.map(food => [String(food._id), food]));
    const items = cart.items.map(item => {
      const food = foodById.get(String(item.food));
      if (!food || !food.isAvailable || !food.restaurant?.isActive) return null;
      return {
        food: food._id,
        name: food.name,
        imageUrl: food.imageUrl,
        unitPrice: food.price,
        quantity: item.quantity,
        lineTotal: food.price * item.quantity,
      };
    });

    if (items.some(item => item === null)) {
      return res.status(409).json({ message: 'Remove unavailable food from your cart before placing the order.' });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    createdOrder = await Order.create({
      orderNumber: `FD-${Date.now()}-${randomBytes(2).toString('hex').toUpperCase()}`,
      user: req.user._id,
      items,
      address: {
        label: address.label,
        fullName: address.fullName,
        phone: address.phone,
        addressLine1: address.addressLine1,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      },
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total: subtotal + DELIVERY_FEE,
      paymentMethod: 'COD',
      paymentStatus: 'pending',
      status: 'pending',
    });

    try {
      const clearResult = await Cart.updateOne(
        { _id: cart._id, 'items.0': { $exists: true } },
        { $set: { items: [] } },
      );
      if (!clearResult.modifiedCount) {
        await Order.deleteOne({ _id: createdOrder._id });
        return res.status(409).json({ message: 'Your cart changed. Review it and try again.' });
      }
    } catch (error) {
      await Order.deleteOne({ _id: createdOrder._id });
      throw error;
    }

    res.status(201).json({ message: 'Order placed. Pay with cash when it arrives.', order: createdOrder });
  } catch (error) {
    next(error);
  }
}

export async function getOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id })
      .select('orderNumber items.name items.quantity total paymentMethod paymentStatus status createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ orders });
  } catch (error) {
    next(error);
  }
}

export async function getOrder(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Order ID is invalid.' });
    }
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id }).lean();
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json({ order });
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Order ID is invalid.' });
    }
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ message: 'This order can no longer be cancelled.' });
    }

    order.status = 'cancelled';
    order.paymentStatus = 'cancelled';
    await order.save();
    res.json({ message: 'Order cancelled.', order });
  } catch (error) {
    next(error);
  }
}

export async function reorder(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.orderId)) {
      return res.status(400).json({ message: 'Order ID is invalid.' });
    }
    const order = await Order.findOne({ _id: req.params.orderId, user: req.user._id }).lean();
    if (!order) return res.status(404).json({ message: 'Order not found.' });

    const foods = await Food.find({
      _id: { $in: order.items.map(item => item.food).filter(Boolean) },
      isAvailable: true,
    }).select('_id restaurant').populate('restaurant', 'isActive').lean();
    const availableIds = new Set(foods.filter(food => food.restaurant?.isActive).map(food => String(food._id)));

    if (order.items.some(item => !availableIds.has(String(item.food)))) {
      return res.status(409).json({ message: 'Some food from this order is no longer available. Please build a new cart.' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    for (const orderItem of order.items) {
      const existingItem = cart.items.find(item => String(item.food) === String(orderItem.food));
      if (existingItem && existingItem.quantity + orderItem.quantity > 99) {
        return res.status(400).json({ message: 'Reorder would exceed 99 of one food item in your cart.' });
      }
    }
    for (const orderItem of order.items) {
      const existingItem = cart.items.find(item => String(item.food) === String(orderItem.food));
      if (existingItem) existingItem.quantity += orderItem.quantity;
      else cart.items.push({ food: orderItem.food, quantity: orderItem.quantity });
    }

    await cart.save();
    res.json({ message: 'Items added using current menu prices.', itemCount: cart.items.length });
  } catch (error) {
    next(error);
  }
}
