import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Reel } from '../models/Reel.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripla';

const run = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);

    // Map existing videos to stable URLs
    const stableUrls = [
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
      'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4'
    ];

    const reels = await Reel.find();
    console.log(`Found ${reels.length} reels in the database. Updating video URLs...`);

    for (let i = 0; i < reels.length; i++) {
      const reel = reels[i];
      const newUrl = stableUrls[i % stableUrls.length];
      reel.videoUrl = newUrl;
      
      // If taggedLocations is empty, initialize it with locationId
      if (!reel.taggedLocations || reel.taggedLocations.length === 0) {
        reel.taggedLocations = [reel.locationId];
      }
      
      await reel.save();
      console.log(`Updated reel ID ${reel._id}: ${reel.caption.substring(0, 30)}... -> ${newUrl}`);
    }

    console.log('Successfully updated all video URLs in the DB!');
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error updating reels:', error);
    process.exit(1);
  }
};

run();
