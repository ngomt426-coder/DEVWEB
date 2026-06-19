import mongoose, { Schema } from 'mongoose';

const TripItemSchema = new Schema({
  locationId: { type: Schema.Types.ObjectId, ref: 'Location', required: false },
  hotelId: { type: Schema.Types.ObjectId, ref: 'Hotel', required: false },
  busId: { type: Schema.Types.ObjectId, ref: 'Bus', required: false },
  attractionBookingId: { type: Schema.Types.ObjectId, ref: 'AttractionBooking', required: false },
  bookingType: { type: String, enum: ['location', 'hotel', 'bus', 'attraction'], default: 'location' },
  customTitle: { type: String, default: '' },
  period: { type: String, enum: ['morning', 'afternoon', 'evening'], required: true },
  startTime: { type: String, default: '09:00' },
  endTime: { type: String, default: '10:30' },
  notes: { type: String, default: '' }
});

const TripDaySchema = new Schema({
  date: { type: Date, required: true },
  items: [TripItemSchema]
});

const ExpenseSchema = new Schema({
  description: { type: String, required: true },
  amount: { type: Number, required: true },
  paidBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  splitBetween: [{ type: Schema.Types.ObjectId, ref: 'User' }]
}, {
  timestamps: true
});

const TripSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  coverImage: { type: String, default: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=60' },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  budget: { type: Number, default: 1000 },
  collaborators: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  expenses: [ExpenseSchema],
  itinerary: [TripDaySchema]
}, {
  timestamps: true
});

export const Trip = mongoose.model('Trip', TripSchema);
export default Trip;

