import { Response } from 'express';
import { Trip } from '../models/Trip.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';

export const getTrips = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // Return trips where user is the creator or a collaborator
    const trips = await Trip.find({
      $or: [
        { userId: req.user._id },
        { collaborators: req.user._id }
      ]
    }).sort({ startDate: 1 });
    res.json(trips);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching trips', error: error.message });
  }
};

export const getTripById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { collaborators: req.user._id }
      ]
    })
      .populate('itinerary.items.locationId')
      .populate('itinerary.items.hotelId')
      .populate('itinerary.items.busId')
      .populate('itinerary.items.attractionBookingId')
      .populate('collaborators', 'name email avatar')
      .populate('expenses.paidBy', 'name email avatar')
      .populate('userId', 'name email avatar');

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    res.json(trip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching trip details', error: error.message });
  }
};

export const createTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  const { title, startDate, endDate, coverImage, budget } = req.body;

  try {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      res.status(400).json({ message: 'End date cannot be before start date' });
      return;
    }

    // Auto-generate days in itinerary
    const itinerary = [];
    const current = new Date(start);
    while (current <= end) {
      itinerary.push({
        date: new Date(current),
        items: []
      });
      current.setDate(current.getDate() + 1);
    }

    const trip = await Trip.create({
      userId: req.user._id,
      title,
      startDate: start,
      endDate: end,
      budget: budget || 1000,
      coverImage: coverImage || undefined,
      collaborators: [],
      expenses: [],
      itinerary
    });

    res.status(201).json(trip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating trip', error: error.message });
  }
};

export const updateTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [
          { userId: req.user._id },
          { collaborators: req.user._id }
        ]
      },
      req.body,
      { new: true }
    );

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    res.json(trip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating trip', error: error.message });
  }
};

export const deleteTrip = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id // Only the owner can delete the entire trip
    });
    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }
    res.json({ message: 'Trip deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting trip', error: error.message });
  }
};

export const updateItinerary = async (req: AuthRequest, res: Response): Promise<void> => {
  const { itinerary } = req.body;

  // Sanitize itinerary items: remove client-side temporary _id strings starting with 'temp-'
  const sanitizedItinerary = itinerary ? itinerary.map((day: any) => {
    if (day && Array.isArray(day.items)) {
      return {
        ...day,
        items: day.items.map((item: any) => {
          if (item && item._id && typeof item._id === 'string' && item._id.startsWith('temp-')) {
            const { _id, ...rest } = item;
            return rest;
          }
          return item;
        })
      };
    }
    return day;
  }) : itinerary;

  try {
    const trip = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        $or: [
          { userId: req.user._id },
          { collaborators: req.user._id }
        ]
      },
      { itinerary: sanitizedItinerary },
      { new: true }
    ).populate('itinerary.items.locationId')
     .populate('itinerary.items.hotelId')
     .populate('itinerary.items.busId')
     .populate('itinerary.items.attractionBookingId');

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    res.json(trip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error saving itinerary', error: error.message });
  }
};

export const addCollaborator = async (req: AuthRequest, res: Response): Promise<void> => {
  const { email } = req.body;
  try {
    const collaborator = await User.findOne({ email });
    if (!collaborator) {
      res.status(404).json({ message: 'User with this email not found' });
      return;
    }

    const trip = await Trip.findOne({
      _id: req.params.id,
      userId: req.user._id // Only the owner can add collaborators
    });

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    if (trip.userId.toString() === collaborator._id.toString()) {
      res.status(400).json({ message: 'You are already the owner of this trip' });
      return;
    }

    if (trip.collaborators.includes(collaborator._id)) {
      res.status(400).json({ message: 'User is already a collaborator' });
      return;
    }

    trip.collaborators.push(collaborator._id);
    await trip.save();

    const updatedTrip = await trip.populate('collaborators', 'name email avatar');
    res.json(updatedTrip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error adding collaborator', error: error.message });
  }
};

export const addExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  const { description, amount, paidBy, splitBetween } = req.body;
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { collaborators: req.user._id }
      ]
    });

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    trip.expenses.push({
      description,
      amount,
      paidBy: paidBy || req.user._id,
      splitBetween: splitBetween || []
    });

    await trip.save();
    const updatedTrip = await Trip.findById(trip._id)
      .populate('itinerary.items.locationId')
      .populate('itinerary.items.hotelId')
      .populate('itinerary.items.busId')
      .populate('itinerary.items.attractionBookingId')
      .populate('collaborators', 'name email avatar')
      .populate('expenses.paidBy', 'name email avatar');
    
    res.status(201).json(updatedTrip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error adding expense', error: error.message });
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const trip = await Trip.findOne({
      _id: req.params.id,
      $or: [
        { userId: req.user._id },
        { collaborators: req.user._id }
      ]
    });

    if (!trip) {
      res.status(404).json({ message: 'Trip not found or unauthorized' });
      return;
    }

    (trip.expenses as any).pull(req.params.expenseId);
    await trip.save();

    const updatedTrip = await Trip.findById(trip._id)
      .populate('itinerary.items.locationId')
      .populate('itinerary.items.hotelId')
      .populate('itinerary.items.busId')
      .populate('itinerary.items.attractionBookingId')
      .populate('collaborators', 'name email avatar')
      .populate('expenses.paidBy', 'name email avatar');

    res.json(updatedTrip);
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting expense', error: error.message });
  }
};
