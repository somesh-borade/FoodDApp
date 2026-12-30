import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

export function getProfile(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const existingUser = await User.findOne({ email, _id: { $ne: req.user._id } }).select('_id');

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    user.name = name;
    user.email = email;
    await user.save();
    res.json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    if (req.body.currentPassword === req.body.newPassword) {
      return res.status(400).json({ message: 'Choose a new password that is different from your current password.' });
    }

    const user = await User.findById(req.user._id).select('+password +tokenVersion');
    if (!user) return res.status(404).json({ message: 'Account not found.' });

    const passwordMatches = await bcrypt.compare(req.body.currentPassword, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Your current password is incorrect.' });
    }

    user.password = await bcrypt.hash(req.body.newPassword, 12);
    user.tokenVersion += 1;
    await user.save();

    const token = jwt.sign(
      { userId: user._id, tokenVersion: user.tokenVersion },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    );

    res.json({ message: 'Password changed.', token, user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}
