import mongoose, { Schema, Document } from 'mongoose';
import type { ICollectionItem } from '../types/index.js';

export interface ICollectionItemDocument extends Omit<ICollectionItem, '_id'>, Document {}

const collectionItemSchema = new Schema<ICollectionItemDocument>(
  {
    collectionId: {
      type: Schema.Types.ObjectId,
      ref: 'Collection',
      required: [true, 'Collection is required'],
    },
    locationId: {
      type: Schema.Types.ObjectId,
      ref: 'Location',
      required: [true, 'Location is required'],
    },
    order: {
      type: Number,
      default: 0,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Unique compound index — a location appears in a collection only once
collectionItemSchema.index({ collectionId: 1, locationId: 1 }, { unique: true });
collectionItemSchema.index({ collectionId: 1, order: 1 });

const CollectionItem = mongoose.model<ICollectionItemDocument>(
  'CollectionItem',
  collectionItemSchema
);
export default CollectionItem;
