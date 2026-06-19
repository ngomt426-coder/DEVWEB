import mongoose, { Schema, Document } from 'mongoose';
import slugify from 'slugify';
import type { ILocation } from '../types/index.js';

export interface ILocationDocument extends Omit<ILocation, '_id'>, Document {}

const locationSchema = new Schema<ILocationDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 characters'],
    },
    slug: {
      type: String,
      unique: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    latitude: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: -180,
      max: 180,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description must be at most 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['destination', 'restaurant', 'cafe', 'attraction', 'hotel', 'bar', 'shopping'],
    },
    images: {
      type: [String],
      default: [],
    },
    tags: {
      type: [String],
      default: [],
    },
    priceLevel: {
      type: Number,
      min: 1,
      max: 4,
      default: 2,
    },
    estimatedDuration: {
      type: Number,
      required: [true, 'Estimated duration is required'],
      min: 0,
    },
    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    openingHours: {
      type: String,
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
    },
    website: String,
    phone: String,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Auto-generate slug from title before validation
locationSchema.pre('validate', function (next) {
  if (this.isModified('title') && this.title) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }
  next();
});

// Indexes
locationSchema.index({ slug: 1 });
locationSchema.index({ city: 1, country: 1 });
locationSchema.index({ category: 1 });
locationSchema.index({ tags: 1 });
locationSchema.index({ latitude: 1, longitude: 1 });
locationSchema.index({ createdBy: 1 });

const Location = mongoose.model<ILocationDocument>('Location', locationSchema);
export default Location;
