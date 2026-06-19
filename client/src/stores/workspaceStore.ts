"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type {
  Trip,
  TripDay,
  TripItem,
  TimeSlot,
  RouteSegment,
  OptimizationResult,
  Location,
} from "@/types";
import { haversineDistance, estimateTravelMinutes } from "@/lib/routeUtils";

interface WorkspaceState {
  // Data
  currentTrip: Trip | null;
  days: TripDay[];
  selectedDayId: string | null;
  highlightedItemId: string | null;
  routeSegments: RouteSegment[];
  budgetUsed: number;
  isLoading: boolean;
  isSaving: boolean;

  // Map viewport
  mapCenter: { lat: number; lng: number };
  mapZoom: number;

  // Actions
  loadTrip: (tripId: string) => Promise<void>;
  setSelectedDay: (dayId: string | null) => void;
  addDay: () => void;
  removeDay: (dayId: string) => void;
  addItemToDay: (
    dayId: string,
    timeSlot: TimeSlot,
    location: Location,
    index?: number
  ) => void;
  moveItem: (
    itemId: string,
    toDayId: string,
    toSlot: TimeSlot,
    toIndex: number
  ) => void;
  removeItem: (itemId: string) => void;
  highlightItem: (itemId: string | null) => void;
  optimizeDay: (dayId: string) => Promise<OptimizationResult | null>;
  recalculateBudget: () => void;
  recalculateRoutes: () => void;
  setMapCenter: (lat: number, lng: number) => void;
  setMapZoom: (zoom: number) => void;
  saveWorkspace: () => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  currentTrip: null,
  days: [],
  selectedDayId: null,
  highlightedItemId: null,
  routeSegments: [],
  budgetUsed: 0,
  isLoading: false,
  isSaving: false,
  mapCenter: { lat: 16.0544, lng: 108.2022 }, // Da Nang default
  mapZoom: 13,

  loadTrip: async (tripId) => {
    set({ isLoading: true });
    try {
      const res = await api.get<Trip>(`/trips/${tripId}`);
      const trip = res.data;
      set({
        currentTrip: trip,
        days: trip.days || [],
        selectedDayId: trip.days?.[0]?.id || null,
        isLoading: false,
      });
      get().recalculateBudget();
      get().recalculateRoutes();
    } catch {
      set({ isLoading: false });
    }
  },

  setSelectedDay: (dayId) => set({ selectedDayId: dayId }),

  addDay: () => {
    const { days, currentTrip } = get();
    if (!currentTrip) return;

    const newDay: TripDay = {
      id: `day-${Date.now()}`,
      tripId: currentTrip.id,
      dayNumber: days.length + 1,
      date: new Date(
        new Date(currentTrip.startDate).getTime() +
          days.length * 86400000
      )
        .toISOString()
        .split("T")[0],
      label: "",
      items: [],
    };
    set({ days: [...days, newDay] });
  },

  removeDay: (dayId) => {
    const { days } = get();
    const filtered = days
      .filter((d) => d.id !== dayId)
      .map((d, i) => ({ ...d, dayNumber: i + 1 }));
    set({ days: filtered });
    get().recalculateBudget();
    get().recalculateRoutes();
  },

  addItemToDay: (dayId, timeSlot, location, index) => {
    const { days } = get();
    const newItem: TripItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      dayId,
      locationId: location.id,
      location,
      timeSlot,
      orderIndex: index ?? 0,
      estimatedCost: location.estimatedCost,
    };

    const updatedDays = days.map((day) => {
      if (day.id !== dayId) return day;
      const slotItems = day.items.filter((i) => i.timeSlot === timeSlot);
      const otherItems = day.items.filter((i) => i.timeSlot !== timeSlot);
      const insertAt = index !== undefined ? index : slotItems.length;
      slotItems.splice(insertAt, 0, newItem);
      const reindexed = slotItems.map((item, idx) => ({
        ...item,
        orderIndex: idx,
      }));
      return { ...day, items: [...otherItems, ...reindexed] };
    });

    set({ days: updatedDays });
    get().recalculateBudget();
    get().recalculateRoutes();
  },

  moveItem: (itemId, toDayId, toSlot, toIndex) => {
    const { days } = get();

    // Find and remove item from source
    let movedItem: TripItem | null = null;
    let daysAfterRemoval = days.map((day) => {
      const itemIndex = day.items.findIndex((i) => i.id === itemId);
      if (itemIndex === -1) return day;
      movedItem = { ...day.items[itemIndex] };
      return {
        ...day,
        items: day.items.filter((i) => i.id !== itemId),
      };
    });

    if (!movedItem) return;

    // Insert item into target
    const updatedItem: TripItem = {
      ...movedItem,
      dayId: toDayId,
      timeSlot: toSlot,
      orderIndex: toIndex,
    };

    daysAfterRemoval = daysAfterRemoval.map((day) => {
      if (day.id !== toDayId) return day;
      const slotItems = day.items.filter((i) => i.timeSlot === toSlot);
      const otherItems = day.items.filter((i) => i.timeSlot !== toSlot);
      slotItems.splice(toIndex, 0, updatedItem);
      const reindexed = slotItems.map((item, idx) => ({
        ...item,
        orderIndex: idx,
      }));
      return { ...day, items: [...otherItems, ...reindexed] };
    });

    set({ days: daysAfterRemoval });
    get().recalculateBudget();
    get().recalculateRoutes();
  },

  removeItem: (itemId) => {
    const { days } = get();
    const updatedDays = days.map((day) => ({
      ...day,
      items: day.items
        .filter((i) => i.id !== itemId)
        .map((item, idx) => ({ ...item, orderIndex: idx })),
    }));
    set({ days: updatedDays });
    get().recalculateBudget();
    get().recalculateRoutes();
  },

  highlightItem: (itemId) => set({ highlightedItemId: itemId }),

  optimizeDay: async (dayId) => {
    const { days } = get();
    const day = days.find((d) => d.id === dayId);
    if (!day || day.items.length < 2) return null;

    try {
      const res = await api.post<OptimizationResult>(
        `/trips/optimize/${dayId}`,
        { items: day.items }
      );
      const result = res.data;
      const updatedDays = days.map((d) => {
        if (d.id !== dayId) return d;
        return { ...d, items: result.reorderedItems };
      });
      set({ days: updatedDays });
      get().recalculateRoutes();
      return result;
    } catch {
      return null;
    }
  },

  recalculateBudget: () => {
    const { days } = get();
    const total = days.reduce(
      (sum, day) =>
        sum + day.items.reduce((s, item) => s + (item.estimatedCost || 0), 0),
      0
    );
    set({ budgetUsed: total });
  },

  recalculateRoutes: () => {
    const { days } = get();
    const segments: RouteSegment[] = [];

    days.forEach((day) => {
      const orderedItems = [...day.items].sort((a, b) => {
        const slotOrder = { morning: 0, afternoon: 1, evening: 2 };
        const slotDiff = slotOrder[a.timeSlot] - slotOrder[b.timeSlot];
        return slotDiff !== 0 ? slotDiff : a.orderIndex - b.orderIndex;
      });

      for (let i = 1; i < orderedItems.length; i++) {
        const from = orderedItems[i - 1];
        const to = orderedItems[i];
        const dist = haversineDistance(
          from.location.latitude,
          from.location.longitude,
          to.location.latitude,
          to.location.longitude
        );
        segments.push({
          fromItemId: from.id,
          toItemId: to.id,
          distanceKm: Math.round(dist * 10) / 10,
          durationMinutes: estimateTravelMinutes(dist),
          polyline: [
            [from.location.longitude, from.location.latitude],
            [to.location.longitude, to.location.latitude],
          ],
        });
      }
    });

    set({ routeSegments: segments });
  },

  setMapCenter: (lat, lng) => set({ mapCenter: { lat, lng } }),
  setMapZoom: (zoom) => set({ mapZoom: zoom }),

  saveWorkspace: async () => {
    const { currentTrip, days } = get();
    if (!currentTrip) return;
    set({ isSaving: true });
    try {
      await api.put(`/trips/${currentTrip.id}`, { days });
    } finally {
      set({ isSaving: false });
    }
  },
}));
