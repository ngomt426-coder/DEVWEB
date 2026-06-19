import { create } from 'zustand';
import axios from 'axios';
import { useAuthStore } from './useAuthStore';

export interface Location {
  _id: string;
  title: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  description: string;
  category: 'destination' | 'restaurant' | 'cafe' | 'attraction';
  images: string[];
  rating: number;
  reviewsCount: number;
}

export interface TripItem {
  _id: string;
  locationId?: Location;
  hotelId?: any;
  busId?: any;
  attractionBookingId?: any;
  bookingType?: 'location' | 'hotel' | 'bus' | 'attraction';
  customTitle?: string;
  period: 'morning' | 'afternoon' | 'evening';
  startTime: string;
  endTime: string;
  notes?: string;
}

export interface TripDay {
  _id: string;
  date: string;
  items: TripItem[];
}

export interface Trip {
  _id: string;
  userId: any; // Can be object or string ID
  title: string;
  coverImage: string;
  startDate: string;
  endDate: string;
  budget: number;
  collaborators: any[];
  expenses: any[];
  itinerary: TripDay[];
}


interface TripState {
  activeTrip: Trip | null;
  savedPlaces: Location[];
  selectedPlacesForComparison: Location[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  fetchTrip: (id: string) => Promise<void>;
  fetchSavedPlaces: () => Promise<void>;
  saveItinerary: () => Promise<void>;
  addLocationToItinerary: (location: Location, dayId: string, period: 'morning' | 'afternoon' | 'evening') => void;
  removeLocationFromItinerary: (itemId: string, dayId: string) => void;
  reorderItineraryItems: (dayId: string, items: TripItem[]) => void;
  moveItineraryItem: (
    sourceDayId: string,
    destDayId: string,
    itemId: string,
    destPeriod: 'morning' | 'afternoon' | 'evening',
    destIndex: number
  ) => void;
  toggleSelectPlaceForComparison: (location: Location) => void;
  clearComparisonList: () => void;
}

const getHeaders = () => {
  const token = localStorage.getItem('tripla_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const useTripStore = create<TripState>((set, get) => ({
  activeTrip: null,
  savedPlaces: [],
  selectedPlacesForComparison: [],
  loading: false,
  saving: false,
  error: null,

  fetchTrip: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await axios.get(`/api/trips/${id}`, {
        headers: getHeaders()
      });
      set({ activeTrip: response.data, loading: false });
    } catch (err: any) {
      set({ error: 'Failed to fetch trip details', loading: false });
    }
  },

  fetchSavedPlaces: async () => {
    try {
      const response = await axios.get('/api/users/saved-places', {
        headers: getHeaders()
      });
      set({ savedPlaces: response.data });
    } catch (err) {
      console.error('Failed to fetch saved places', err);
    }
  },

  saveItinerary: async () => {
    const { activeTrip } = get();
    if (!activeTrip) return;

    set({ saving: true });
    try {
      const response = await axios.put(`/api/trips/${activeTrip._id}/itinerary`, 
        { itinerary: activeTrip.itinerary },
        { headers: getHeaders() }
      );
      set({ activeTrip: response.data, saving: false });
    } catch (err) {
      console.error('Failed to auto-save itinerary', err);
      set({ saving: false });
    }
  },

  addLocationToItinerary: (location, dayId, period) => {
    const { activeTrip } = get();
    if (!activeTrip) return;

    // Generate unique temp ID for the client
    const newItem: TripItem = {
      _id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      locationId: location,
      period,
      startTime: period === 'morning' ? '09:00' : period === 'afternoon' ? '14:00' : '18:30',
      endTime: period === 'morning' ? '11:00' : period === 'afternoon' ? '16:00' : '20:30',
      notes: ''
    };

    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === dayId) {
        return {
          ...day,
          items: [...day.items, newItem]
        };
      }
      return day;
    });

    set({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
    get().saveItinerary();
  },

  removeLocationFromItinerary: (itemId, dayId) => {
    const { activeTrip } = get();
    if (!activeTrip) return;

    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === dayId) {
        return {
          ...day,
          items: day.items.filter(item => item._id !== itemId)
        };
      }
      return day;
    });

    set({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
    get().saveItinerary();
  },

  reorderItineraryItems: (dayId, items) => {
    const { activeTrip } = get();
    if (!activeTrip) return;

    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === dayId) {
        return { ...day, items };
      }
      return day;
    });

    set({ activeTrip: { ...activeTrip, itinerary: updatedItinerary } });
    get().saveItinerary();
  },

  moveItineraryItem: (sourceDayId, destDayId, itemId, destPeriod, destIndex) => {
    const { activeTrip } = get();
    if (!activeTrip) return;

    let movedItem: TripItem | null = null;

    // Extract item and remove from source day
    const updatedItinerary = activeTrip.itinerary.map(day => {
      if (day._id === sourceDayId) {
        const item = day.items.find(i => i._id === itemId);
        if (item) movedItem = { ...item, period: destPeriod };
        return {
          ...day,
          items: day.items.filter(i => i._id !== itemId)
        };
      }
      return day;
    });

    if (!movedItem) return;

    // Insert item into dest day
    const finalItinerary = updatedItinerary.map(day => {
      if (day._id === destDayId) {
        const newItems = [...day.items];
        newItems.splice(destIndex, 0, movedItem!);
        return {
          ...day,
          items: newItems
        };
      }
      return day;
    });

    set({ activeTrip: { ...activeTrip, itinerary: finalItinerary } });
    get().saveItinerary();
  },

  toggleSelectPlaceForComparison: (location) => {
    const { selectedPlacesForComparison } = get();
    const index = selectedPlacesForComparison.findIndex(p => p._id === location._id);
    const updated = [...selectedPlacesForComparison];

    if (index > -1) {
      updated.splice(index, 1);
    } else {
      updated.push(location);
    }

    set({ selectedPlacesForComparison: updated });
  },

  clearComparisonList: () => {
    set({ selectedPlacesForComparison: [] });
  }
}));
