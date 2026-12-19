import mongoose from 'mongoose';
const { Schema } = mongoose;
const userSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user','admin'], default: 'user' },
  favorites: [{ type: Schema.Types.ObjectId, ref: 'Property' }]
}, { timestamps: true });
const propertySchema = new Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  city: { type: String, required: true, trim: true },
  address: { type: String, required: true },
  type: { type: String, enum: ['Apartment','Villa','House','Plot','Office'], required: true },
  purpose: { type: String, enum: ['Sale','Rent'], required: true },
  price: { type: Number, min: 1, required: true },
  bedrooms: { type: Number, min: 0, default: 0 },
  bathrooms: { type: Number, min: 0, default: 0 },
  area: { type: Number, min: 1, required: true },
  images: [{ type: String }],
  amenities: [{ type: String }],
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ['Available','Unavailable'], default: 'Available' },
  demoKey: { type: String, unique: true, sparse: true, select: false }
}, { timestamps: true });
propertySchema.index({ status: 1, purpose: 1, price: 1 });
propertySchema.index({ status: 1, createdAt: -1 });
const inquirySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  property: { type: Schema.Types.ObjectId, ref: 'Property', required: true },
  propertyTitle: { type: String, required: true },
  message: { type: String, required: true, maxlength: 2000 },
  phone: { type: String, maxlength: 30 },
  status: { type: String, enum: ['New','Contacted','Closed'], default: 'New' }
}, { timestamps: true });
inquirySchema.index({ createdAt: -1 });
export const User = mongoose.model('User', userSchema);
export const Property = mongoose.model('Property', propertySchema);
export const Inquiry = mongoose.model('Inquiry', inquirySchema);
