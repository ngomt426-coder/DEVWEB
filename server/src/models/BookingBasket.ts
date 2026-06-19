import mongoose, { Schema, Document } from 'mongoose';
import type { IBookingBasket } from '../types/index.js';

export interface IBookingBasketDocument extends Omit<IBookingBasket, '_id'>, Document {}

const bookingBasketSchema = new Schema<IBookingBasketDocument>(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'Trip is required'],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'ready', 'submitted'],
      default: 'draft',
    },
    totalEstimated: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    notes: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
bookingBasketSchema.index({ tripId: 1, userId: 1 });

const BookingBasket = mongoose.model<IBookingBasketDocument>(
  'BookingBasket',
  bookingBasketSchema
);
export default BookingBasket;
