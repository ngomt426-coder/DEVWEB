import mongoose, { Schema, Document } from 'mongoose';
import type { ITripDay } from '../types/index.js';

export interface ITripDayDocument extends Omit<ITripDay, '_id'>, Document {}

const tripDaySchema = new Schema<ITripDayDocument>(
  {
    tripId: {
      type: Schema.Types.ObjectId,
      ref: 'Trip',
      required: [true, 'Trip is required'],
    },
    dayNumber: {
      type: Number,
      required: [true, 'Day number is required'],
      min: 1,
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    label: {
      type: String,
      maxlength: [100, 'Label must be at most 100 characters'],
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes must be at most 1000 characters'],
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

// Virtual: items
tripDaySchema.virtual('items', {
  ref: 'TripItem',
  localField: '_id',
  foreignField: 'dayId',
  options: { sort: { order: 1 } },
});

// Indexes
tripDaySchema.index({ tripId: 1, dayNumber: 1 });

const TripDay = mongoose.model<ITripDayDocument>('TripDay', tripDaySchema);
export default TripDay;
