import mongoose, { Schema } from 'mongoose';

const BusBookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  busId: { type: Schema.Types.ObjectId, ref: 'Bus', required: true, index: true },
  passengerName: { type: String, required: true },
  passengerEmail: { type: String, required: true },
  passengerPhone: { type: String, required: true },
  seatNumber: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  bookingCode: { type: String, required: true, unique: true },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
}, {
  timestamps: true
});

export const BusBooking = mongoose.model('BusBooking', BusBookingSchema);
export default BusBooking;
