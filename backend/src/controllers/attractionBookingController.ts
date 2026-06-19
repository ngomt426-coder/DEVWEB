import { Response } from 'express';
import { AttractionBooking } from '../models/AttractionBooking.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';

export const getAttractionBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await AttractionBooking.find({ userId: req.user._id })
      .populate('locationId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching attraction bookings', error: error.message });
  }
};

export const createAttractionBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const { locationId, bookingDate, ticketType, ticketCount, totalPrice, pointsUsed } = req.body;

  try {
    const bookingCode = `TRIPLA-XP-${Math.floor(Math.random() * 900000 + 100000)}`;

    const booking = await AttractionBooking.create({
      userId: req.user._id,
      locationId,
      bookingDate: new Date(bookingDate),
      ticketType,
      ticketCount,
      totalPrice,
      bookingCode,
      status: 'confirmed'
    });

    // Handle points usage
    if (pointsUsed && pointsUsed > 0) {
      const user = await User.findById(req.user._id);
      if (user) {
        user.points = Math.max(0, (user.points || 0) - pointsUsed);
        await user.save();
      }
    }

    const populated = await booking.populate('locationId');
    res.status(201).json(populated);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating attraction booking', error: error.message });
  }
};

export const cancelAttractionBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const booking = await AttractionBooking.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );
    if (!booking) {
      res.status(404).json({ message: 'Booking not found or unauthorized' });
      return;
    }
    res.json(booking);
  } catch (error: any) {
    res.status(500).json({ message: 'Error cancelling booking', error: error.message });
  }
};
