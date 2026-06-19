"use client";

import { create } from "zustand";
import type { ModalType } from "@/types";

interface UiState {
  sidebarOpen: boolean;
  activeModal: ModalType;
  modalData: Record<string, unknown> | null;
  activePanel: "sidebar" | "timeline" | "map";
  toasts: ToastItem[];

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  openModal: (modal: ModalType, data?: Record<string, unknown>) => void;
  closeModal: () => void;
  setActivePanel: (panel: "sidebar" | "timeline" | "map") => void;
  addToast: (toast: Omit<ToastItem, "id">) => void;
  removeToast: (id: string) => void;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "destructive";
}

export const useUiStore = create<UiState>((set, get) => ({
  sidebarOpen: true,
  activeModal: null,
  modalData: null,
  activePanel: "timeline",
  toasts: [],

  toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  openModal: (modal, data) =>
    set({ activeModal: modal, modalData: data || null }),
  closeModal: () => set({ activeModal: null, modalData: null }),

  setActivePanel: (panel) => set({ activePanel: panel }),

  addToast: (toast) => {
    const id = `toast-${Date.now()}`;
    set({ toasts: [...get().toasts, { ...toast, id }] });
    setTimeout(() => get().removeToast(id), 5000);
  },

  removeToast: (id) =>
    set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
