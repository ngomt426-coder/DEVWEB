import mongoose, { Schema, Document } from 'mongoose';
import type { ISavedPlace } from '../types/index.js';

export interface ISavedPlaceDocument extends Omit<ISavedPlace, '_id'>, Document {}

const savedPlaceSchema = new Schema<ISavedPlaceDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Location is required'],
    },
    source: {
      type: String,
      enum: ['reel', 'explore', 'search', 'shared'],
      default: 'explore',
    },
    sourceId: {
      type: Schema.Types.ObjectId,
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Unique compound index — a user can save a location only once
savedPlaceSchema.index({ userId: 1, locationId: 1 }, { unique: true });
savedPlaceSchema.index({ userId: 1, savedAt: -1 });

const SavedPlace = mongoose.model<ISavedPlaceDocument>('SavedPlace', savedPlaceSchema);
export default SavedPlace;
