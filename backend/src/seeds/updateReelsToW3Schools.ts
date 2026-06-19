import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Reel } from '../models/Reel.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/tripla';

const run = async () => {
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
    await mongoose.connect(MONGODB_URI);

    const stableUrls = [
      'https://www.w3schools.com/html/mov_bbb.mp4',
      'https://www.w3schools.com/html/movie.mp4'
    ];

    const reels = await Reel.find();
    console.log(`Found ${reels.length} reels in the database. Updating video URLs to W3Schools samples...`);

    for (let i = 0; i < reels.length; i++) {
      const reel = reels[i];
      const newUrl = stableUrls[i % stableUrls.length];
      reel.videoUrl = newUrl;
      
      // Ensure taggedLocations is filled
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
