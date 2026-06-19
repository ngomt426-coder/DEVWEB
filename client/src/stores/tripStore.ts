"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { Trip, TripStatus } from "@/types";

interface TripState {
  trips: Trip[];
  isLoading: boolean;
  filter: TripStatus | "all";
  error: string | null;

  fetchTrips: () => Promise<void>;
  createTrip: (data: CreateTripInput) => Promise<Trip | null>;
  deleteTrip: (id: string) => Promise<void>;
  setFilter: (filter: TripStatus | "all") => void;
  filteredTrips: () => Trip[];
}

export interface CreateTripInput {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
  budgetLimit: number;
  currency: string;
  travelers: number;
}

export const useTripStore = create<TripState>((set, get) => ({
  trips: [],
  isLoading: false,
  filter: "all",
  error: null,

  fetchTrips: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<Trip[]>("/trips");
      set({ trips: res.data, isLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "Failed to fetch trips",
        isLoading: false,
      });
    }
  },

  createTrip: async (data) => {
    try {
      const res = await api.post<Trip>("/trips", data);
      set({ trips: [res.data, ...get().trips] });
      return res.data;
    } catch {
      return null;
    }
  },

  deleteTrip: async (id) => {
    try {
      await api.delete(`/trips/${id}`);
      set({ trips: get().trips.filter((t) => t.id !== id) });
    } catch {
      // silent
    }
  },

  setFilter: (filter) => set({ filter }),

  filteredTrips: () => {
    const { trips, filter } = get();
    if (filter === "all") return trips;
    return trips.filter((t) => t.status === filter);
  },
}));
