import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, enum: ['Home', 'Work', 'Other'], default: 'Home' },
    fullName: { type: String, required: true, trim: true, maxlength: 60 },
    phone: { type: String, required: true, trim: true, maxlength: 16 },
    addressLine1: { type: String, required: true, trim: true, maxlength: 120 },
    addressLine2: { type: String, trim: true, maxlength: 120, default: '' },
    city: { type: String, required: true, trim: true, maxlength: 60 },
    state: { type: String, required: true, trim: true, maxlength: 60 },
    postalCode: { type: String, required: true, trim: true, maxlength: 12 },
    country: { type: String, default: 'India', trim: true, maxlength: 60 },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model('Address', addressSchema);
