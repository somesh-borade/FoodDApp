import 'dotenv/config';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import app from '../app.js';
import { connectDatabase } from '../config/database.js';
import Category from '../models/Category.js';
import Food from '../models/Food.js';
import Order from '../models/Order.js';
import Restaurant from '../models/Restaurant.js';
import User from '../models/User.js';

await connectDatabase();
const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const adminEmail = `admin-test-${suffix}@example.com`;
const customerEmail = `customer-test-${suffix}@example.com`;
let admin;
let customer;
let category;
let restaurant;
let food;
let order;
const server = app.listen(0);
await new Promise(resolve => server.once('listening', resolve));
const apiUrl = `http://127.0.0.1:${server.address().port}`;
const password = await bcrypt.hash('IntegrationPass123!', 4);

async function request(path, method = 'GET', token, body) {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, data: await response.json() };
}

try {
  admin = await User.create({ name: 'Temporary Admin', email: adminEmail, password, role: 'admin' });
  customer = await User.create({ name: 'Temporary Customer', email: customerEmail, password, role: 'customer' });
  const adminLogin = await request('/api/auth/admin-login', 'POST', null, { email: adminEmail, password: 'IntegrationPass123!' });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;
  const customerLogin = await request('/api/auth/login', 'POST', null, { email: customerEmail, password: 'IntegrationPass123!' });
  assert.equal(customerLogin.status, 200);
  const deniedAdminLogin = await request('/api/auth/admin-login', 'POST', null, { email: customerEmail, password: 'IntegrationPass123!' });
  assert.equal(deniedAdminLogin.status, 401);
  const deniedDashboard = await request('/api/admin/dashboard', 'GET', customerLogin.data.token);
  assert.equal(deniedDashboard.status, 403);
  const invalidRestaurant = await request('/api/admin/restaurants', 'POST', adminToken, { name: 'Bad rating', rating: 8 });
  assert.equal(invalidRestaurant.status, 400);
  assert.equal((await request('/api/admin/dashboard', 'GET', adminToken)).status, 200);
  console.log('PASS admin sign-in, dashboard access, and customer role denial');

  const categoryResult = await request('/api/admin/categories', 'POST', adminToken, { name: `Test ${suffix}`, slug: `test-${suffix}`, isActive: false });
  assert.equal(categoryResult.status, 201);
  category = categoryResult.data.category;
  assert.equal(category.isActive, false);
  const restaurantResult = await request('/api/admin/restaurants', 'POST', adminToken, { name: `Test ${suffix}`, slug: `restaurant-${suffix}`, cuisine: 'Test', deliveryFee: 10, isActive: false });
  assert.equal(restaurantResult.status, 201);
  restaurant = restaurantResult.data.restaurant;
  assert.equal(restaurant.isActive, false);
  const foodResult = await request('/api/admin/foods', 'POST', adminToken, { name: `Test ${suffix}`, slug: `food-${suffix}`, price: 50, categoryId: category._id, restaurantId: restaurant._id, isAvailable: false });
  assert.equal(foodResult.status, 201);
  food = foodResult.data.food;
  assert.equal(food.isAvailable, false);
  const updatedFood = await request(`/api/admin/foods/${food._id}`, 'PATCH', adminToken, { name: `Updated ${suffix}`, slug: `updated-${suffix}`, price: 55, categoryId: category._id, restaurantId: restaurant._id, isAvailable: true });
  assert.equal(updatedFood.status, 200);
  assert.equal(updatedFood.data.food.isAvailable, true);
  console.log('PASS category, restaurant, and food create/update/availability APIs');

  order = await Order.create({
    orderNumber: `TEST-${suffix}`, user: customer._id,
    items: [{ food: food._id, name: food.name, unitPrice: 55, quantity: 1, lineTotal: 55 }],
    address: { fullName: 'Test Customer', phone: '1234567890', addressLine1: 'Test Road', city: 'Test City', state: 'Test State', postalCode: '000000' },
    subtotal: 55, deliveryFee: 10, total: 65, paymentMethod: 'COD',
  });
  const statusResult = await request(`/api/admin/orders/${order._id}/status`, 'PATCH', adminToken, { status: 'delivered' });
  assert.equal(statusResult.status, 200);
  assert.equal(statusResult.data.order.paymentStatus, 'paid');
  const accountResult = await request(`/api/admin/users/${customer._id}/status`, 'PATCH', adminToken, { isActive: false });
  assert.equal(accountResult.status, 200);
  assert.equal((await request('/api/auth/me', 'GET', customerLogin.data.token)).status, 401);
  assert.equal((await request(`/api/admin/users/${customer._id}/status`, 'PATCH', adminToken, { isActive: true })).status, 200);
  assert.equal((await request(`/api/admin/foods/${food._id}`, 'DELETE', adminToken)).status, 200);
  food = null;
  assert.equal((await request(`/api/admin/restaurants/${restaurant._id}`, 'DELETE', adminToken)).status, 200);
  restaurant = null;
  assert.equal((await request(`/api/admin/categories/${category._id}`, 'DELETE', adminToken)).status, 200);
  category = null;
  console.log('PASS order status, user access, and catalog delete APIs');
} finally {
  if (order) await Order.deleteOne({ _id: order._id });
  if (food) await Food.deleteOne({ _id: food._id });
  if (restaurant) await Restaurant.deleteOne({ _id: restaurant._id });
  if (category) await Category.deleteOne({ _id: category._id });
  if (admin) await User.deleteOne({ _id: admin._id });
  if (customer) await User.deleteOne({ _id: customer._id });
  await new Promise(resolve => server.close(resolve));
  await mongoose.disconnect();
}
