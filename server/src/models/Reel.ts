import mongoose, { Schema, Document } from 'mongoose';
import type { IReel } from '../types/index.js';

export interface IReelDocument extends Omit<IReel, '_id'>, Document {}

const reelSchema = new Schema<IReelDocument>(
  {
    creatorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Creator is required'],
    },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Location is required'],
    },
    videoUrl: {
      type: String,
      required: [true, 'Video URL is required'],
    },
    thumbnailUrl: {
      type: String,
      required: [true, 'Thumbnail URL is required'],
    },
    caption: {
      type: String,
      maxlength: [500, 'Caption must be at most 500 characters'],
      default: '',
    },
    hashtags: {
      type: [String],
      default: [],
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    views: {
      type: Number,
      default: 0,
      min: 0,
    },
    saves: {
      type: Number,
      default: 0,
      min: 0,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
reelSchema.index({ creatorId: 1 });
reelSchema.index({ locationId: 1 });
reelSchema.index({ isPublished: 1, createdAt: -1 });
reelSchema.index({ likes: -1 });

const Reel = mongoose.model<IReelDocument>('Reel', reelSchema);
export default Reel;
