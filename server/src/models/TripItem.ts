import mongoose, { Schema, Document } from 'mongoose';
import type { ITripItem } from '../types/index.js';

export interface ITripItemDocument extends Omit<ITripItem, '_id'>, Document {}

const tripItemSchema = new Schema<ITripItemDocument>(
  {
    dayId: {
      type: Schema.Types.ObjectId,
      ref: 'TripDay',
      required: [true, 'Day is required'],
    },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Location is required'],
    },
    timeSlot: {
      type: String,
      enum: ['morning', 'afternoon', 'evening'],
      required: [true, 'Time slot is required'],
    },
    order: {
      type: Number,
      default: 0,
    },
    startTime: String,
    endTime: String,
    duration: {
      type: Number, // minutes
      default: 60,
      min: 0,
    },
    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    actualCost: {
      type: Number,
      min: 0,
    },
    distanceFromPrevious: {
      type: Number, // km
      min: 0,
    },
    travelTimeFromPrevious: {
      type: Number, // minutes
      min: 0,
    },
    travelMode: {
      type: String,
      enum: ['walking', 'driving', 'transit'],
      default: 'driving',
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes must be at most 500 characters'],
    },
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
tripItemSchema.index({ dayId: 1, order: 1 });
tripItemSchema.index({ locationId: 1 });

const TripItem = mongoose.model<ITripItemDocument>('TripItem', tripItemSchema);
export default TripItem;
