import mongoose, { Schema } from 'mongoose';

const ReelSchema = new Schema({
  creatorId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  locationId: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
  videoUrl: { type: String, required: true },
  caption: { type: String, required: true },
  hashtags: [{ type: String }],
  likesCount: { type: Number, default: 0 },
  viewsCount: { type: Number, default: 0 },
  likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  savedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  taggedLocations: [{ type: Schema.Types.ObjectId, ref: 'Location' }]
}, {
  timestamps: true
});

export const Reel = mongoose.model('Reel', ReelSchema);
export default Reel;
