import mongoose, { Schema } from 'mongoose';

const AttractionBookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  locationId: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
  bookingDate: { type: Date, required: true },
  ticketType: { type: String, required: true },
  ticketCount: { type: Number, required: true, default: 1 },
  totalPrice: { type: Number, required: true },
  bookingCode: { type: String, required: true, unique: true },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' }
}, {
  timestamps: true
});

export const AttractionBooking = mongoose.model('AttractionBooking', AttractionBookingSchema);
export default AttractionBooking;
