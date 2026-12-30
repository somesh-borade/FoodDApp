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
