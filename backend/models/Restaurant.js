import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    description: { type: String, default: '' },
    cuisine: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    deliveryTime: { type: String, default: '25-35 min' },
    deliveryFee: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model('Restaurant', restaurantSchema);
