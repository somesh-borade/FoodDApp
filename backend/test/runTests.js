import assert from 'node:assert/strict';
import app from '../app.js';

const server = app.listen(0);
await new Promise(resolve => server.once('listening', resolve));
const address = server.address();
const apiUrl = `http://127.0.0.1:${address.port}`;

try {
  const invalidRegistration = await fetch(`${apiUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'bad-email', password: 'short' }),
  });
  const invalidData = await invalidRegistration.json();
  assert.equal(invalidRegistration.status, 400);
  assert.match(invalidData.message, /Name must have at least 2 characters/);
  console.log('PASS registration validation');

  const protectedRoute = await fetch(`${apiUrl}/api/auth/me`);
  const protectedData = await protectedRoute.json();
  assert.equal(protectedRoute.status, 401);
  assert.match(protectedData.message, /log in/);
  console.log('PASS protected account route');

  const homeRoute = await fetch(`${apiUrl}/api/home`);
  const homeData = await homeRoute.json();
  assert.equal(homeRoute.status, 401);
  assert.match(homeData.message, /log in/);
  console.log('PASS home data is protected for logged-out users');

  const adminRoute = await fetch(`${apiUrl}/api/admin/dashboard`);
  const adminData = await adminRoute.json();
  assert.equal(adminRoute.status, 401);
  assert.match(adminData.message, /log in/);
  console.log('PASS admin dashboard requires authentication');

  const foodsRoute = await fetch(`${apiUrl}/api/foods`);
  assert.equal(foodsRoute.status, 401);
  const restaurantsRoute = await fetch(`${apiUrl}/api/restaurants`);
  assert.equal(restaurantsRoute.status, 401);
  const cartRoute = await fetch(`${apiUrl}/api/cart`);
  assert.equal(cartRoute.status, 401);
  const addressRoute = await fetch(`${apiUrl}/api/addresses`);
  assert.equal(addressRoute.status, 401);
  const checkoutRoute = await fetch(`${apiUrl}/api/checkout/summary`, { method: 'POST' });
  assert.equal(checkoutRoute.status, 401);
  const orderRoute = await fetch(`${apiUrl}/api/orders`, { method: 'POST' });
  assert.equal(orderRoute.status, 401);
  const orderHistoryRoute = await fetch(`${apiUrl}/api/orders`);
  assert.equal(orderHistoryRoute.status, 401);
  const profileRoute = await fetch(`${apiUrl}/api/users/me`);
  assert.equal(profileRoute.status, 401);
  console.log('PASS food, restaurant, cart, address, checkout, order, and profile routes require login');
} finally {
  await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
}
