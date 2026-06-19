import mongoose, { Schema, Document } from 'mongoose';
import type { IBookingItem } from '../types/index.js';

export interface IBookingItemDocument extends Omit<IBookingItem, '_id'>, Document {}

const bookingItemSchema = new Schema<IBookingItemDocument>(
  {
    basketId: {
      type: Schema.Types.ObjectId,
      ref: 'BookingBasket',
      required: [true, 'Basket is required'],
    },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Location is required'],
    },
    type: {
      type: String,
      enum: ['hotel', 'activity', 'restaurant', 'transport'],
      required: [true, 'Booking type is required'],
    },
    checkIn: Date,
    checkOut: Date,
    date: Date,
    guests: {
      type: Number,
      default: 1,
      min: 1,
    },
    estimatedPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    externalUrl: String,
    status: {
      type: String,
      enum: ['pending', 'booked', 'cancelled'],
      default: 'pending',
    },
    notes: String,
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
bookingItemSchema.index({ basketId: 1 });

const BookingItem = mongoose.model<IBookingItemDocument>('BookingItem', bookingItemSchema);
export default BookingItem;
