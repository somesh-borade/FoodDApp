import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('Set JWT_SECRET to a random value with at least 32 characters in backend/.env');
}

try {
  await connectDatabase();
  app.listen(port, '0.0.0.0', () => {
    console.log(`FoodDApp API is listening on port ${port}`);
  });
} catch (error) {
  console.error(`Could not start the API: ${error.message}`);
  process.exit(1);
}
