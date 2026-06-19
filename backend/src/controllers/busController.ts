import { Response } from 'express';
import { Bus } from '../models/Bus.js';
import { BusBooking } from '../models/BusBooking.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';

export const getBuses = async (req: AuthRequest, res: Response): Promise<void> => {
  const { origin, destination } = req.query;

  try {
    let query: any = {};
    if (origin) {
      query.origin = new RegExp(String(origin).trim(), 'i');
    }
    if (destination) {
      query.destination = new RegExp(String(destination).trim(), 'i');
    }

    const buses = await Bus.find(query).sort({ departureTime: 1 });
    res.json(buses);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching buses', error: error.message });
  }
};

export const getBusBookings = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const bookings = await BusBooking.find({ userId: req.user._id })
      .populate('busId')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching bus bookings', error: error.message });
  }
};

export const createBusBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const { busId, passengerName, passengerEmail, passengerPhone, seatNumber, totalPrice, pointsUsed } = req.body;

  try {
    const bus = await Bus.findById(busId);
    if (!bus) {
      res.status(404).json({ message: 'Bus route not found' });
      return;
    }

    if (bus.seatsAvailable <= 0) {
      res.status(400).json({ message: 'No seats available on this coach' });
      return;
    }

    // Generate unique booking code
    const randomHex = Math.random().toString(36).substring(2, 8).toUpperCase();
    const bookingCode = `TVL-BUS-${randomHex}`;

    // Create the booking
    const booking = await BusBooking.create({
      userId: req.user._id,
      busId,
      passengerName,
      passengerEmail,
      passengerPhone,
      seatNumber,
      totalPrice,
      bookingCode
    });

    // Update seats available
    bus.seatsAvailable = Math.max(0, bus.seatsAvailable - 1);
    await bus.save();

    // Handle user points updates
    const user = await User.findById(req.user._id);
    if (user) {
      // Deduct used points
      if (pointsUsed && pointsUsed > 0) {
        user.points = Math.max(0, (user.points || 0) - Number(pointsUsed));
      }
      // Reward purchase points (e.g. 50 points)
      user.points = (user.points || 0) + 50;
      await user.save();
    }

    const populated = await BusBooking.findById(booking._id).populate('busId');
    res.status(201).json(populated);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating bus booking', error: error.message });
  }
};

export const cancelBusBooking = async (req: AuthRequest, res: Response): Promise<void> => {
  const bookingId = req.params.id;

  try {
    const booking = await BusBooking.findById(bookingId);
    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    if (booking.userId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403).json({ message: 'Not authorized to cancel this booking' });
      return;
    }

    if (booking.status === 'cancelled') {
      res.status(400).json({ message: 'Booking already cancelled' });
      return;
    }

    booking.status = 'cancelled';
    await booking.save();

    // Restore seat
    const bus = await Bus.findById(booking.busId);
    if (bus) {
      bus.seatsAvailable += 1;
      await bus.save();
    }

    res.json({ message: 'Bus booking cancelled successfully', booking });
  } catch (error: any) {
    res.status(500).json({ message: 'Error cancelling bus booking', error: error.message });
  }
};
