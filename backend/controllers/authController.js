import bcrypt from 'bcryptjs';
import { createHash, randomInt } from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { sendResetCode } from '../services/emailService.js';

function makeToken(user) {
  return jwt.sign(
    { userId: user._id, tokenVersion: user.tokenVersion },
    process.env.JWT_SECRET,
    { expiresIn: '7d' },
  );
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

export async function register(req, res, next) {
  try {
    const name = req.body.name.trim();
    const email = req.body.email.trim().toLowerCase();
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const password = await bcrypt.hash(req.body.password, 12);
    const user = await User.create({ name, email, password });
    return res.status(201).json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    const passwordMatches = user && await bcrypt.compare(req.body.password, user.password);

    if (!passwordMatches || !user.isActive) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }

    return res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export async function adminLogin(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    const passwordMatches = user && await bcrypt.compare(req.body.password, user.password);

    if (!passwordMatches || !user.isActive || user.role !== 'admin') {
      return res.status(401).json({ message: 'Admin email or password is incorrect.' });
    }

    return res.json({ token: makeToken(user), user: publicUser(user) });
  } catch (error) {
    next(error);
  }
}

export function getCurrentUser(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function logout(req, res, next) {
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
    res.json({ message: 'You have been logged out.' });
  } catch (error) {
    next(error);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email });
    const response = { message: 'If that email has an account, a reset code has been sent.' };

    // Keep the response the same whether the account exists or not.
    if (!user) return res.json(response);

    const code = String(randomInt(100000, 1000000));
    user.resetCodeHash = createHash('sha256').update(code).digest('hex');
    user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      await sendResetCode(email, code);
    } catch (error) {
      user.resetCodeHash = undefined;
      user.resetCodeExpires = undefined;
      await user.save();
      return next(error);
    }

    return res.json(response);
  } catch (error) {
    next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const email = req.body.email.trim().toLowerCase();
    const codeHash = createHash('sha256').update(req.body.code).digest('hex');
    const user = await User.findOne({
      email,
      resetCodeHash: codeHash,
      resetCodeExpires: { $gt: new Date() },
    }).select('+resetCodeHash +resetCodeExpires +password');

    if (!user) {
      return res.status(400).json({ message: 'That reset code is invalid or expired.' });
    }

    user.password = await bcrypt.hash(req.body.password, 12);
    user.resetCodeHash = undefined;
    user.resetCodeExpires = undefined;
    user.tokenVersion += 1;
    await user.save();

    return res.json({ message: 'Password updated. Please log in with your new password.' });
  } catch (error) {
    next(error);
  }
}
