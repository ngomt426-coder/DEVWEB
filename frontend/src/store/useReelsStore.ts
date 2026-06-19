import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

export interface Reel {
  _id: string;
  creatorId: {
    _id: string;
    name: string;
    avatar: string;
    role: string;
  };
  locationId: {
    _id: string;
    title: string;
    city: string;
    country: string;
    latitude: number;
    longitude: number;
    description: string;
    category: string;
    images: string[];
    rating: number;
    reviewsCount: number;
  };
  videoUrl: string;
  caption: string;
  hashtags: string[];
  likesCount: number;
  viewsCount: number;
  likedBy: string[];
  savedBy: string[];
  taggedLocations?: Reel['locationId'][];
}

interface ReelsState {
  reels: Reel[];
  activeReelIndex: number;
  loading: boolean;
  error: string | null;
  fetchReels: () => Promise<void>;
  setActiveReelIndex: (index: number) => void;
  likeReel: (reelId: string) => Promise<void>;
  saveReelLocation: (reelId: string, locationId: string) => Promise<void>;
}

const getHeaders = () => {
  const token = localStorage.getItem('tripla_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useReelsStore = create<ReelsState>((set, get) => ({
  reels: [],
  activeReelIndex: 0,
  loading: false,
  error: null,

  fetchReels: async () => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get('/api/reels');
      set({ reels: response.data, loading: false });
    } catch (err) {
      set({ error: 'Failed to load explore feed', loading: false });
    }
  },

  setActiveReelIndex: (index) => {
    set({ activeReelIndex: index });
  },

  likeReel: async (reelId) => {
    const user = useAuthStore.getState().user;
    if (!user) return; // Need to be logged in

    try {
      const response = await axios.post(`/api/reels/${reelId}/like`, {}, {
        headers: getHeaders()
      });
      const { liked } = response.data;

      // Update local state
      const reels = get().reels.map(reel => {
        if (reel._id === reelId) {
          const likedBy = [...reel.likedBy];
          const index = likedBy.indexOf(user.id);
          if (index > -1) {
            likedBy.splice(index, 1);
          } else {
            likedBy.push(user.id);
          }
          return {
            ...reel,
            likedBy,
            likesCount: response.data.likesCount
          };
        }
        return reel;
      });

      set({ reels });
    } catch (err) {
      console.error('Failed to toggle like', err);
    }
  },

  saveReelLocation: async (reelId, locationId) => {
    const user = useAuthStore.getState().user;
    if (!user) return; // Need to be logged in

    try {
      const response = await axios.post(`/api/reels/${reelId}/save`, {}, {
        headers: getHeaders()
      });
      
      // Update global AuthStore's savedLocations list
      useAuthStore.getState().toggleSaveLocationStore(locationId);

      // Update local state
      const reels = get().reels.map(reel => {
        if (reel._id === reelId) {
          const savedBy = [...reel.savedBy];
          const index = savedBy.indexOf(user.id);
          if (index > -1) {
            savedBy.splice(index, 1);
          } else {
            savedBy.push(user.id);
          }
          return {
            ...reel,
            savedBy
          };
        }
        return reel;
      });

      set({ reels });
    } catch (err) {
      console.error('Failed to toggle save location', err);
    }
  }
}));
