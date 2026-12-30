import mongoose from 'mongoose';
import Address from '../models/Address.js';

function addressFields(body) {
  return {
    label: body.label || 'Home',
    fullName: body.fullName.trim(),
    phone: body.phone.trim(),
    addressLine1: body.addressLine1.trim(),
    addressLine2: (body.addressLine2 || '').trim(),
    city: body.city.trim(),
    state: body.state.trim(),
    postalCode: body.postalCode.trim(),
    country: (body.country || 'India').trim(),
  };
}

export async function getAddresses(req, res, next) {
  try {
    const addresses = await Address.find({ user: req.user._id })
      .sort({ isDefault: -1, createdAt: -1 })
      .lean();
    res.json({ addresses });
  } catch (error) {
    next(error);
  }
}

export async function createAddress(req, res, next) {
  try {
    const addressCount = await Address.countDocuments({ user: req.user._id });
    const makeDefault = req.body.isDefault === true || addressCount === 0;

    if (makeDefault) await Address.updateMany({ user: req.user._id }, { $set: { isDefault: false } });

    const address = await Address.create({
      ...addressFields(req.body),
      user: req.user._id,
      isDefault: makeDefault,
    });
    res.status(201).json({ address });
  } catch (error) {
    next(error);
  }
}

export async function updateAddress(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
      return res.status(400).json({ message: 'Address ID is invalid.' });
    }

    const address = await Address.findOne({ _id: req.params.addressId, user: req.user._id });
    if (!address) return res.status(404).json({ message: 'Address not found.' });

    const makeDefault = req.body.isDefault === true || address.isDefault;
    if (makeDefault) {
      await Address.updateMany(
        { user: req.user._id, _id: { $ne: address._id } },
        { $set: { isDefault: false } },
      );
    }

    Object.assign(address, addressFields(req.body), { isDefault: makeDefault });
    await address.save();
    res.json({ address });
  } catch (error) {
    next(error);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
      return res.status(400).json({ message: 'Address ID is invalid.' });
    }

    const address = await Address.findOneAndDelete({ _id: req.params.addressId, user: req.user._id });
    if (!address) return res.status(404).json({ message: 'Address not found.' });

    if (address.isDefault) {
      const nextAddress = await Address.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (nextAddress) {
        nextAddress.isDefault = true;
        await nextAddress.save();
      }
    }

    res.json({ message: 'Address deleted.' });
  } catch (error) {
    next(error);
  }
}
