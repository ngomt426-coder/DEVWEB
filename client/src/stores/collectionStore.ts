"use client";

import { create } from "zustand";
import { api } from "@/lib/api";
import type { Collection } from "@/types";

interface CollectionState {
  collections: Collection[];
  isLoading: boolean;

  fetchCollections: () => Promise<void>;
  createCollection: (name: string, description?: string) => Promise<Collection | null>;
  addToCollection: (collectionId: string, locationId: string) => Promise<void>;
  removeFromCollection: (collectionId: string, locationId: string) => Promise<void>;
}

export const useCollectionStore = create<CollectionState>((set, get) => ({
  collections: [],
  isLoading: false,

  fetchCollections: async () => {
    set({ isLoading: true });
    try {
      const res = await api.get<Collection[]>("/collections");
      set({ collections: res.data, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  createCollection: async (name, description) => {
    try {
      const res = await api.post<Collection>("/collections", { name, description });
      set({ collections: [res.data, ...get().collections] });
      return res.data;
    } catch {
      return null;
    }
  },

  addToCollection: async (collectionId, locationId) => {
    try {
      await api.post(`/collections/${collectionId}/locations`, { locationId });
      const { collections } = get();
      set({
        collections: collections.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                locationIds: [...c.locationIds, locationId],
                locationCount: c.locationCount + 1,
              }
            : c
        ),
      });
    } catch {
      // silent
    }
  },

  removeFromCollection: async (collectionId, locationId) => {
    try {
      await api.delete(`/collections/${collectionId}/locations/${locationId}`);
      const { collections } = get();
      set({
        collections: collections.map((c) =>
          c.id === collectionId
            ? {
                ...c,
                locationIds: c.locationIds.filter((id) => id !== locationId),
                locationCount: c.locationCount - 1,
              }
            : c
        ),
      });
    } catch {
      // silent
    }
  },
}));
