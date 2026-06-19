import mongoose, { Schema } from 'mongoose';

const HotelSchema = new Schema({
  name: { type: String, required: true, index: true },
  city: { type: String, required: true, index: true },
  country: { type: String, required: true },
  description: { type: String, required: true },
  pricePerNight: { type: Number, required: true },
  rating: { type: Number, default: 4.5 },
  images: [{ type: String }],
  address: { type: String, required: true },
  latitude: { type: Number, default: 16.0544 },
  longitude: { type: Number, default: 108.2022 },
  amenities: [{ type: String }],
  rooms: [{
    roomType: { type: String, required: true },
    price: { type: Number, required: true },
    capacity: { type: Number, required: true },
    available: { type: Boolean, default: true }
  }]
}, {
  timestamps: true
});

export const Hotel = mongoose.model('Hotel', HotelSchema);
export default Hotel;
