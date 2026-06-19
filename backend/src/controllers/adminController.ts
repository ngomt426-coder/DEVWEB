import { Response } from 'express';
import { User } from '../models/User.js';
import { Reel } from '../models/Reel.js';
import { Location } from '../models/Location.js';
import { Trip } from '../models/Trip.js';
import { AuthRequest } from '../middleware/auth.js';

export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

export const changeUserRole = async (req: AuthRequest, res: Response): Promise<void> => {
  const { role } = req.body;
  const { id } = req.params;

  if (!['guest', 'traveler', 'provider', 'admin'].includes(role)) {
    res.status(400).json({ message: 'Invalid role' });
    return;
  }

  try {
    const user = await User.findByIdAndUpdate(id, { role }, { new: true }).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: 'Error changing role', error: error.message });
  }
};

export const banUser = async (req: AuthRequest, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json({ message: 'User banned and deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error banning user', error: error.message });
  }
};

export const getAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const totalUsers = await User.countDocuments();
    const totalReels = await Reel.countDocuments();
    const totalLocations = await Location.countDocuments();
    const totalTrips = await Trip.countDocuments();

    // Aggregations
    const reelsStats = await Reel.aggregate([
      {
        $group: {
          _id: null,
          totalLikes: { $sum: '$likesCount' },
          totalViews: { $sum: '$viewsCount' }
        }
      }
    ]);

    const stats = reelsStats[0] || { totalLikes: 0, totalViews: 0 };

    res.json({
      totalUsers,
      totalReels,
      totalLocations,
      totalTrips,
      totalLikes: stats.totalLikes,
      totalViews: stats.totalViews
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching analytics', error: error.message });
  }
};
