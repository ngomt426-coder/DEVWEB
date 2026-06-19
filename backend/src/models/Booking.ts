import mongoose, { Schema } from 'mongoose';

const BookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  hotelId: { type: Schema.Types.ObjectId, ref: 'Hotel', required: true, index: true },
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  roomType: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  guestsCount: { type: Number, default: 1 },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled'], default: 'confirmed' }
}, {
  timestamps: true
});

export const Booking = mongoose.model('Booking', BookingSchema);
export default Booking;
