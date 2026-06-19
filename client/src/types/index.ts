// ==========================================
// Tripla – Shared TypeScript Interfaces
// ==========================================

// ---- Auth & User ----
export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// ---- Location / Place ----
export interface Location {
  id: string;
  name: string;
  description?: string;
  city: string;
  country: string;
  category: LocationCategory;
  tags: string[];
  imageUrl: string;
  thumbnailUrl?: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  priceLevel: number; // 1-4
  estimatedCost: number;
  estimatedDuration: number; // minutes
  currency: string;
  openingHours?: string;
  isSaved?: boolean;
}

export type LocationCategory =
  | "attraction"
  | "restaurant"
  | "cafe"
  | "hotel"
  | "shopping"
  | "nightlife"
  | "nature"
  | "museum"
  | "temple"
  | "beach"
  | "market"
  | "other";

// ---- Reel ----
export interface Reel {
  id: string;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  creatorName: string;
  creatorAvatarUrl?: string;
  locationId?: string;
  locationName?: string;
  locationCity?: string;
  likeCount: number;
  shareCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  createdAt: string;
}

// ---- Trip ----
export type TripStatus = "draft" | "planned" | "active" | "completed";

export interface Trip {
  id: string;
  title: string;
  destination: string;
  coverImageUrl?: string;
  startDate: string;
  endDate: string;
  budgetLimit: number;
  estimatedCost: number;
  currency: string;
  status: TripStatus;
  travelers: number;
  days: TripDay[];
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface TripDay {
  id: string;
  tripId: string;
  dayNumber: number;
  date: string;
  label?: string;
  items: TripItem[];
}

export type TimeSlot = "morning" | "afternoon" | "evening";

export interface TripItem {
  id: string;
  dayId: string;
  locationId: string;
  location: Location;
  timeSlot: TimeSlot;
  orderIndex: number;
  startTime?: string;
  endTime?: string;
  estimatedCost: number;
  notes?: string;
  isHighlighted?: boolean;
}

// ---- Route ----
export interface RouteSegment {
  fromItemId: string;
  toItemId: string;
  distanceKm: number;
  durationMinutes: number;
  polyline?: [number, number][];
}

export interface OptimizationResult {
  originalDistanceKm: number;
  optimizedDistanceKm: number;
  distanceSavedKm: number;
  originalDurationMinutes: number;
  optimizedDurationMinutes: number;
  timeSavedMinutes: number;
  reorderedItems: TripItem[];
}

// ---- Collection ----
export interface Collection {
  id: string;
  name: string;
  description?: string;
  coverImageUrl?: string;
  locationIds: string[];
  locationCount: number;
  createdAt: string;
}

// ---- Booking Basket ----
export interface BookingBasket {
  id: string;
  tripId: string;
  items: BookingItem[];
  totalCost: number;
  currency: string;
}

export interface BookingItem {
  id: string;
  type: "hotel" | "transport" | "activity" | "restaurant";
  name: string;
  provider?: string;
  cost: number;
  currency: string;
  date: string;
  status: "pending" | "confirmed" | "cancelled";
  externalUrl?: string;
}

// ---- API ----
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

// ---- UI State ----
export type ModalType =
  | "createTrip"
  | "autoGenerate"
  | "addToCollection"
  | "locationDetail"
  | "shareTrip"
  | null;

// ---- DnD ----
export interface DragData {
  type: "location" | "tripItem";
  item: Location | TripItem;
  sourceDay?: string;
  sourceSlot?: TimeSlot;
}

export interface DropTarget {
  dayId: string;
  timeSlot: TimeSlot;
  index: number;
}
