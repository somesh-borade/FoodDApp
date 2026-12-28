import 'dotenv/config';
import { connectDatabase } from '../config/database.js';
import Category from '../models/Category.js';
import Food from '../models/Food.js';
import Promotion from '../models/Promotion.js';
import Restaurant from '../models/Restaurant.js';

const image = (photoId, width = 800) =>
  `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=82`;

const categoryData = [
  { name: 'Burgers', slug: 'burgers', icon: '🍔', imageUrl: image('photo-1568901346375-23c9450c58cd', 300) },
  { name: 'Pizza', slug: 'pizza', icon: '🍕', imageUrl: image('photo-1513104890138-7c749659a591', 300) },
  { name: 'Asian', slug: 'asian', icon: '🍜', imageUrl: image('photo-1569718212165-3a8278d5f624', 300) },
  { name: 'Healthy', slug: 'healthy', icon: '🥗', imageUrl: image('photo-1512621776951-a57141f2eefd', 300) },
  { name: 'Desserts', slug: 'desserts', icon: '🍰', imageUrl: image('photo-1563729784474-d77dbb933a9e', 300) },
];

const restaurantData = [
  {
    name: 'The Golden Bun', slug: 'the-golden-bun', cuisine: 'Burgers · American',
    description: 'Smash burgers, golden fries, and house-made sauces.',
    imageUrl: image('photo-1555396273-367ea4eb4db5'), rating: 4.8, deliveryTime: '20-30 min', deliveryFee: 35,
  },
  {
    name: 'Olive & Ember', slug: 'olive-and-ember', cuisine: 'Pizza · Italian',
    description: 'Stone-baked pizza with fresh ingredients and crisp crusts.',
    imageUrl: image('photo-1513104890138-7c749659a591'), rating: 4.7, deliveryTime: '25-35 min', deliveryFee: 40,
  },
  {
    name: 'Wok This Way', slug: 'wok-this-way', cuisine: 'Asian · Noodles',
    description: 'Quick wok-tossed noodles with bright, bold flavours.',
    imageUrl: image('photo-1552566626-52f8b828add9'), rating: 4.6, deliveryTime: '20-30 min', deliveryFee: 30,
  },
];

const foodData = [
  {
    name: 'Classic Smash Burger', slug: 'classic-smash-burger', category: 'burgers', restaurant: 'the-golden-bun',
    description: 'Double smashed patty, cheddar, pickles, and house sauce.', price: 249,
    imageUrl: image('photo-1568901346375-23c9450c58cd'), rating: 4.8, orderCount: 980,
  },
  {
    name: 'Crispy Chicken Burger', slug: 'crispy-chicken-burger', category: 'burgers', restaurant: 'the-golden-bun',
    description: 'Crispy chicken, fresh lettuce, and a light chilli mayo.', price: 229,
    imageUrl: image('photo-1606755962773-d324e0a13086'), rating: 4.7, orderCount: 760,
  },
  {
    name: 'Margherita Pizza', slug: 'margherita-pizza', category: 'pizza', restaurant: 'olive-and-ember',
    description: 'Tomato, mozzarella, basil, and a stone-baked crust.', price: 299,
    imageUrl: image('photo-1579751626657-72bc17010498'), rating: 4.8, orderCount: 890,
  },
  {
    name: 'Garden Veggie Pizza', slug: 'garden-veggie-pizza', category: 'pizza', restaurant: 'olive-and-ember',
    description: 'Roasted peppers, mushrooms, olives, and mozzarella.', price: 329,
    imageUrl: image('photo-1513104890138-7c749659a591'), rating: 4.6, orderCount: 590,
  },
  {
    name: 'Chilli Garlic Noodles', slug: 'chilli-garlic-noodles', category: 'asian', restaurant: 'wok-this-way',
    description: 'Wok-tossed noodles, crunchy vegetables, and chilli garlic.', price: 219,
    imageUrl: image('photo-1569718212165-3a8278d5f624'), rating: 4.7, orderCount: 830,
  },
  {
    name: 'Rainbow Crunch Bowl', slug: 'rainbow-crunch-bowl', category: 'healthy', restaurant: 'wok-this-way',
    description: 'A colourful bowl of greens, vegetables, and sesame dressing.', price: 259,
    imageUrl: image('photo-1512621776951-a57141f2eefd'), rating: 4.6, orderCount: 430,
  },
];

const promotionData = [
  {
    title: 'A little treat for you',
    subtitle: 'Explore fresh favourites made nearby',
    imageUrl: image('photo-1547592180-85f173990554'),
    backgroundColor: '#FCE4D4',
    sortOrder: 1,
  },
  {
    title: 'Good food, good mood',
    subtitle: 'Find something lovely for lunch',
    imageUrl: image('photo-1540189549336-e6e99c3679fe'),
    backgroundColor: '#E8EEDB',
    sortOrder: 2,
  },
];

async function addIfMissing(Model, items) {
  let added = 0;
  for (const item of items) {
    const result = await Model.updateOne(
      { slug: item.slug },
      { $setOnInsert: item },
      { upsert: true },
    );
    if (result.upsertedCount) added += 1;
  }
  return added;
}

try {
  await connectDatabase();

  const categoriesAdded = await addIfMissing(Category, categoryData);
  const restaurantsAdded = await addIfMissing(Restaurant, restaurantData);
  const categoryBySlug = new Map(
    (await Category.find({ slug: { $in: categoryData.map(item => item.slug) } })).map(item => [item.slug, item._id]),
  );
  const restaurantBySlug = new Map(
    (await Restaurant.find({ slug: { $in: restaurantData.map(item => item.slug) } })).map(item => [item.slug, item._id]),
  );
  const foodsAdded = await addIfMissing(
    Food,
    foodData.map(item => ({
      ...item,
      category: categoryBySlug.get(item.category),
      restaurant: restaurantBySlug.get(item.restaurant),
    })),
  );

  let promotionsAdded = 0;
  for (const item of promotionData) {
    const result = await Promotion.updateOne(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true },
    );
    if (result.upsertedCount) promotionsAdded += 1;
  }

  console.log(`Home data ready. Added ${categoriesAdded} categories, ${restaurantsAdded} restaurants, ${foodsAdded} foods, and ${promotionsAdded} promotions.`);
} catch (error) {
  console.error(`Could not seed Home data: ${error.message}`);
  process.exitCode = 1;
} finally {
  const mongoose = await import('mongoose');
  if (mongoose.default.connection.readyState !== 0) await mongoose.default.disconnect();
}
