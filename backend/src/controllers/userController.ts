import { Response } from 'express';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';

export const getUserProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id || req.user._id).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching user profile', error: error.message });
  }
};

export const getSavedPlaces = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user._id).populate('savedLocations');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.json(user.savedLocations);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching saved places', error: error.message });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  const { name, avatar } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if (name) user.name = name;
    if (avatar) user.avatar = avatar;

    await user.save();
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      savedLocations: user.savedLocations,
      points: user.points,
      redeemedVouchers: user.redeemedVouchers
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
};

export const redeemPoints = async (req: AuthRequest, res: Response): Promise<void> => {
  const { pointsToRedeem, voucherCode } = req.body;

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    if ((user.points || 0) < pointsToRedeem) {
      res.status(400).json({ message: 'Insufficient points balance' });
      return;
    }

    user.points = (user.points || 0) - pointsToRedeem;
    if (!user.redeemedVouchers) {
      user.redeemedVouchers = [];
    }
    user.redeemedVouchers.push(voucherCode);

    await user.save();

    res.json({
      message: 'Points redeemed successfully!',
      points: user.points,
      redeemedVouchers: user.redeemedVouchers
    });
  } catch (error: any) {
    res.status(500).json({ message: 'Error redeeming points', error: error.message });
  }
};
