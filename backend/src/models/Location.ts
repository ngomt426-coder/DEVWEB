import mongoose, { Schema } from 'mongoose';

const LocationSchema = new Schema({
  title: { type: String, required: true, index: true },
  city: { type: String, required: true, index: true },
  country: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  description: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['destination', 'restaurant', 'cafe', 'attraction'], 
    required: true 
  },
  images: [{ type: String }],
  rating: { type: Number, default: 4.5 },
  reviewsCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

export const Location = mongoose.model('Location', LocationSchema);
export default Location;
