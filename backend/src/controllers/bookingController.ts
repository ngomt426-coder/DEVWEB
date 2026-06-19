import { Response } from 'express';
import { Booking } from '../models/Booking.js';
import { Hotel } from '../models/Hotel.js';
import { AuthRequest } from '../middleware/auth.js';

export const getBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await Booking.find({ userId: req.user._id })
      .populate('hotelId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching bookings', error: error.message });
  }
};

export const createBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const { hotelId, checkInDate, checkOutDate, roomType, totalPrice, guestsCount } = req.body;

  try {
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      res.status(404).json({ message: 'Hotel not found' });
      return;
    }

    const booking = await Booking.create({
      userId: req.user._id,
      hotelId,
      checkInDate: new Date(checkInDate),
      checkOutDate: new Date(checkOutDate),
      roomType,
      totalPrice,
      guestsCount,
      status: 'confirmed'
    });

    if (req.body.pointsUsed && req.body.pointsUsed > 0) {
      req.user.points = Math.max(0, (req.user.points || 0) - req.body.pointsUsed);
      await req.user.save();
    }

    res.status(201).json(booking);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating booking', error: error.message });
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      res.status(404).json({ message: 'Booking not found or unauthorized' });
      return;
    }

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error: any) {
    res.status(500).json({ message: 'Error cancelling booking', error: error.message });
  }
};
