import mongoose, { Schema, Document } from 'mongoose';
import type { ITrip } from '../types/index.js';

export interface ITripDocument extends Omit<ITrip, '_id'>, Document {}

const tripSchema = new Schema<ITripDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [200, 'Title must be at most 200 characters'],
    },
    description: {
      type: String,
      maxlength: [2000, 'Description must be at most 2000 characters'],
    },
    coverImage: String,
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    status: {
      type: String,
      enum: ['draft', 'planning', 'ready', 'ongoing', 'completed'],
      default: 'draft',
    },
    budgetLimit: {
      type: Number,
      min: 0,
    },
    estimatedCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    travelers: {
      type: Number,
      default: 1,
      min: 1,
    },
    notes: String,
    totalDays: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalItems: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalDistance: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: days
tripSchema.virtual('days', {
  ref: 'TripDay',
  localField: '_id',
  foreignField: 'tripId',
});

// Indexes
tripSchema.index({ userId: 1, createdAt: -1 });
tripSchema.index({ status: 1 });
tripSchema.index({ destination: 1 });

const Trip = mongoose.model<ITripDocument>('Trip', tripSchema);
export default Trip;
