import mongoose from 'mongoose';
import Address from '../models/Address.js';
import Cart from '../models/Cart.js';
import Food from '../models/Food.js';

const DELIVERY_FEE = 40;

export async function getCheckoutSummary(req, res, next) {
  try {
    const { addressId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({ message: 'Choose a valid delivery address.' });
    }

    const address = await Address.findOne({ _id: addressId, user: req.user._id }).lean();
    if (!address) return res.status(404).json({ message: 'Delivery address not found.' });

    const cart = await Cart.findOne({ user: req.user._id }).lean();
    if (!cart?.items.length) return res.status(400).json({ message: 'Add food to your cart before checkout.' });

    const foodIds = cart.items.map(item => item.food);
    const foods = await Food.find({ _id: { $in: foodIds } })
      .select('name price imageUrl isAvailable restaurant')
      .populate('restaurant', 'name isActive')
      .lean();
    const foodById = new Map(foods.map(food => [String(food._id), food]));
    const items = cart.items.map(item => {
      const food = foodById.get(String(item.food));
      const isAvailable = Boolean(food && food.isAvailable && food.restaurant?.isActive);
      return {
        foodId: String(item.food),
        name: food?.name || 'Food item unavailable',
        quantity: item.quantity,
        unitPrice: food?.price || 0,
        lineTotal: isAvailable ? food.price * item.quantity : 0,
        isAvailable,
      };
    });

    if (items.some(item => !item.isAvailable)) {
      return res.status(409).json({ message: 'Remove unavailable food from your cart before checkout.' });
    }

    const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
    res.json({
      address: {
        id: address._id,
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
      items,
      subtotal,
      deliveryFee: DELIVERY_FEE,
      total: subtotal + DELIVERY_FEE,
    });
  } catch (error) {
    next(error);
  }
}
