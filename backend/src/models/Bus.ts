import mongoose, { Schema } from 'mongoose';

const BusSchema = new Schema({
  operator: { type: String, required: true },
  busNumber: { type: String, required: true },
  origin: { type: String, required: true, index: true },
  destination: { type: String, required: true, index: true },
  departureTime: { type: Date, required: true },
  arrivalTime: { type: Date, required: true },
  price: { type: Number, required: true },
  seatsAvailable: { type: Number, required: true },
  classType: { type: String, required: true },
  latitude: { type: Number, default: 16.0544 },
  longitude: { type: Number, default: 108.2022 },
  rating: { type: Number, default: 4.5 }
}, {
  timestamps: true
});

export const Bus = mongoose.model('Bus', BusSchema);
export default Bus;
