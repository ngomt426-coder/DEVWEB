import { Request, Response } from 'express';
import { Location } from '../models/Location.js';
import { Review } from '../models/Review.js';
import { AuthRequest } from '../middleware/auth.js';

export const getLocations = async (req: Request, res: Response): Promise<void> => {
  const { city, category, search } = req.query;
  const filter: any = {};

  if (city) {
    filter.city = new RegExp(city as string, 'i');
  }
  if (category) {
    filter.category = category;
  }
  if (search) {
    filter.$or = [
      { title: new RegExp(search as string, 'i') },
      { description: new RegExp(search as string, 'i') },
      { city: new RegExp(search as string, 'i') }
    ];
  }

  try {
    const locations = await Location.find(filter).sort({ rating: -1 });
    res.json(locations);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching locations', error: error.message });
  }
};

export const getLocationById = async (req: Request, res: Response): Promise<void> => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) {
      res.status(404).json({ message: 'Location not found' });
      return;
    }

    // Get reviews populated with user names and avatars
    const reviews = await Review.find({ locationId: location._id })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ location, reviews });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching location details', error: error.message });
  }
};

export const createLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const location = await Location.create(req.body);
    res.status(201).json(location);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating location', error: error.message });
  }
};

export const updateLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const location = await Location.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!location) {
      res.status(404).json({ message: 'Location not found' });
      return;
    }
    res.json(location);
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating location', error: error.message });
  }
};

export const deleteLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) {
      res.status(404).json({ message: 'Location not found' });
      return;
    }
    res.json({ message: 'Location deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting location', error: error.message });
  }
};

export const createReview = async (req: AuthRequest, res: Response): Promise<void> => {
  const { rating, content } = req.body;
  const locationId = req.params.id;

  try {
    const location = await Location.findById(locationId);
    if (!location) {
      res.status(404).json({ message: 'Location not found' });
      return;
    }

    const review = await Review.create({
      userId: req.user._id,
      locationId,
      rating: Number(rating),
      content
    });

    // Recalculate average rating
    const reviews = await Review.find({ locationId });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = Number((totalRating / reviews.length).toFixed(1));

    location.rating = avgRating;
    location.reviewsCount = reviews.length;
    await location.save();

    const populatedReview = await Review.findById(review._id).populate('userId', 'name avatar');

    res.status(201).json(populatedReview);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating review', error: error.message });
  }
};
