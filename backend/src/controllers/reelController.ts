import { Response } from 'express';
import { Reel } from '../models/Reel.js';
import { User } from '../models/User.js';
import { AuthRequest } from '../middleware/auth.js';

export const getReels = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reels = await Reel.find()
      .populate('creatorId', 'name avatar role')
      .populate('locationId')
      .populate('taggedLocations')
      .sort({ createdAt: -1 });

    res.json(reels);
  } catch (error: any) {
    res.status(500).json({ message: 'Error fetching reels', error: error.message });
  }
};

export const createReel = async (req: AuthRequest, res: Response): Promise<void> => {
  const { locationId, videoUrl, caption, hashtags, taggedLocations } = req.body;

  try {
    const reel = await Reel.create({
      creatorId: req.user._id,
      locationId,
      videoUrl,
      caption,
      hashtags: hashtags || [],
      taggedLocations: taggedLocations || []
    });

    const populatedReel = await Reel.findById(reel._id)
      .populate('creatorId', 'name avatar role')
      .populate('locationId')
      .populate('taggedLocations');

    res.status(201).json(populatedReel);
  } catch (error: any) {
    res.status(500).json({ message: 'Error creating reel', error: error.message });
  }
};

export const toggleLike = async (req: AuthRequest, res: Response): Promise<void> => {
  const reelId = req.params.id;
  const userId = req.user._id;

  try {
    const reel = await Reel.findById(reelId);
    if (!reel) {
      res.status(404).json({ message: 'Reel not found' });
      return;
    }

    const likedIndex = reel.likedBy.indexOf(userId);
    if (likedIndex > -1) {
      // Unlike
      reel.likedBy.splice(likedIndex, 1);
      reel.likesCount = Math.max(0, reel.likesCount - 1);
    } else {
      // Like
      reel.likedBy.push(userId);
      reel.likesCount += 1;
    }

    await reel.save();
    res.json({ likesCount: reel.likesCount, liked: likedIndex === -1 });
  } catch (error: any) {
    res.status(500).json({ message: 'Error toggling like', error: error.message });
  }
};

export const toggleSaveLocation = async (req: AuthRequest, res: Response): Promise<void> => {
  const locationId = req.params.locationId;
  const userId = req.user._id;

  try {
    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const savedIndex = user.savedLocations.indexOf(locationId as any);
    let saved = false;

    if (savedIndex > -1) {
      // Unsave
      user.savedLocations.splice(savedIndex, 1);
      
      // Update reel savedBy array
      await Reel.updateMany({ locationId }, { $pull: { savedBy: userId } });
    } else {
      // Save
      user.savedLocations.push(locationId as any);
      saved = true;

      // Update reel savedBy array
      await Reel.updateMany({ locationId }, { $push: { savedBy: userId } });
    }

    await user.save();
    res.json({ saved, savedLocations: user.savedLocations });
  } catch (error: any) {
    res.status(500).json({ message: 'Error saving location', error: error.message });
  }
};

export const deleteReel = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const reel = await Reel.findById(req.params.id);
    if (!reel) {
      res.status(404).json({ message: 'Reel not found' });
      return;
    }

    // Auth check: Admin or Creator owner
    if (req.user.role !== 'admin' && reel.creatorId.toString() !== req.user._id.toString()) {
      res.status(403).json({ message: 'Not authorized to delete this reel' });
      return;
    }

    await Reel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reel deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: 'Error deleting reel', error: error.message });
  }
};
