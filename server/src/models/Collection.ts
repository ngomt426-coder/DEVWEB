import mongoose, { Schema, Document } from 'mongoose';
import type { ICollection } from '../types/index.js';

export interface ICollectionDocument extends Omit<ICollection, '_id'>, Document {}

const collectionSchema = new Schema<ICollectionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
    },
    name: {
      type: String,
      required: [true, 'Collection name is required'],
      trim: true,
      maxlength: [100, 'Name must be at most 100 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description must be at most 500 characters'],
    },
    coverImage: String,
    color: {
      type: String,
      default: '#6C5CE7',
    },
    itemCount: {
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

// Indexes
collectionSchema.index({ userId: 1, createdAt: -1 });

const Collection = mongoose.model<ICollectionDocument>('Collection', collectionSchema);
export default Collection;
