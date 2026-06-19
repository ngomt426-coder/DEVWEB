import mongoose, { Schema } from 'mongoose';

const ReviewSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  locationId: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  content: { type: String, required: true }
}, {
  timestamps: true
});

export const Review = mongoose.model('Review', ReviewSchema);
export default Review;
