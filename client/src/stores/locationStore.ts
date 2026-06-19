"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { Location } from "@/types";

interface LocationState {
  savedPlaces: Location[];
  isLoading: boolean;
  searchQuery: string;
  selectedCity: string | null;
  searchResults: Location[];

  fetchSaved: () => Promise<void>;
  saveLocation: (location: Location) => Promise<void>;
  unsaveLocation: (locationId: string) => Promise<void>;
  searchLocations: (query: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCity: (city: string | null) => void;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  savedPlaces: [],
  isLoading: false,
  searchQuery: "",
  selectedCity: null,
  searchResults: [],

  fetchSaved: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get<Location[]>("/locations/saved");
      set({ savedPlaces: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  saveLocation: async (location) => {
    try {
      await api.post(`/locations/${location.id}/save`);
      set({ savedPlaces: [...get().savedPlaces, { ...location, isSaved: true }] });
    } catch {
      // silent
    }
  },

  unsaveLocation: async (locationId) => {
    try {
      await api.delete(`/locations/${locationId}/save`);
      set({
        savedPlaces: get().savedPlaces.filter((l) => l.id !== locationId),
      });
    } catch {
      // silent
    }
  },

  searchLocations: async (query) => {
    if (!query.trim()) {
      set({ searchResults: [] });
      return;
    }
    try {
      const res = await api.get<Location[]>(
        `/locations/search?q=${encodeURIComponent(query)}`
      );
      set({ searchResults: res.data });
    } catch {
      // silent
    }
  },

  setSearchQuery: (query) => set({ searchQuery: query }),
  setSelectedCity: (city) => set({ selectedCity: city }),
}));
