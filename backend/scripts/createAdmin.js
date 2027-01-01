import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase } from '../config/database.js';
import User from '../models/User.js';

try {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password || password.length < 8) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and an ADMIN_PASSWORD with at least 8 characters in backend/.env');
  }

  await connectDatabase();
  const existingUser = await User.findOne({ email }).select('+password');
  if (existingUser && existingUser.role !== 'admin') {
    throw new Error('That email already belongs to a customer. Choose a different admin email.');
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  if (existingUser) {
    existingUser.name = name;
    existingUser.password = hashedPassword;
    existingUser.isActive = true;
    existingUser.tokenVersion += 1;
    await existingUser.save();
    console.log('Admin account password updated.');
  } else {
    await User.create({ name, email, password: hashedPassword, role: 'admin', isActive: true });
    console.log('Admin account created.');
  }
} catch (error) {
  console.error(`Could not create admin account: ${error.message}`);
  process.exitCode = 1;
} finally {
  const mongoose = await import('mongoose');
  if (mongoose.default.connection.readyState !== 0) await mongoose.default.disconnect();
}
