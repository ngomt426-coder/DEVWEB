import mongoose, { Schema, Document } from 'mongoose';
import type { IReview } from '../types/index.js';

export interface IReviewDocument extends Omit<IReview, '_id'>, Document {}

const reviewSchema = new Schema<IReviewDocument>(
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
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must be at most 5'],
    },
    content: {
      type: String,
      required: [true, 'Review content is required'],
      maxlength: [2000, 'Content must be at most 2000 characters'],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
reviewSchema.index({ locationId: 1, createdAt: -1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ userId: 1, locationId: 1 }, { unique: true });

const Review = mongoose.model<IReviewDocument>('Review', reviewSchema);
export default Review;
