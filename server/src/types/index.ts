import { Request } from 'express';
import { Types } from 'mongoose';

// ─── User ─────────────────────────────────────────────
export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  bio?: string;
  role: 'user' | 'creator' | 'admin';
  googleId?: string;
  preferences: {
    currency: string;
    language: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// ─── Location ─────────────────────────────────────────
export type LocationCategory =
  | 'destination'
  | 'restaurant'
  | 'cafe'
  | 'attraction'
  | 'hotel'
  | 'bar'
  | 'shopping';

export interface ILocation {
  _id: Types.ObjectId;
  title: string;
  slug: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  description: string;
  category: LocationCategory;
  images: string[];
  tags: string[];
  priceLevel: 1 | 2 | 3 | 4;
  estimatedDuration: number; // minutes
  estimatedCost: number;
  openingHours?: string;
  rating: number;
  reviewCount: number;
  address: string;
  website?: string;
  phone?: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Reel ─────────────────────────────────────────────
export interface IReel {
  _id: Types.ObjectId;
  creatorId: Types.ObjectId;
  locationId: Types.ObjectId;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  hashtags: string[];
  likes: number;
  views: number;
  saves: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── SavedPlace ───────────────────────────────────────
export type SavedPlaceSource = 'reel' | 'explore' | 'search' | 'shared';

export interface ISavedPlace {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  locationId: Types.ObjectId;
  source: SavedPlaceSource;
  sourceId?: Types.ObjectId;
  savedAt: Date;
}

// ─── Collection ───────────────────────────────────────
export interface ICollection {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  name: string;
  description?: string;
  coverImage?: string;
  color: string;
  itemCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── CollectionItem ───────────────────────────────────
export interface ICollectionItem {
  _id: Types.ObjectId;
  collectionId: Types.ObjectId;
  locationId: Types.ObjectId;
  order: number;
  addedAt: Date;
}

// ─── Trip ─────────────────────────────────────────────
export type TripStatus = 'draft' | 'planning' | 'ready' | 'ongoing' | 'completed';

export interface ITrip {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  description?: string;
  coverImage?: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  status: TripStatus;
  budgetLimit?: number;
  estimatedCost: number;
  currency: string;
  travelers: number;
  notes?: string;
  totalDays: number;
  totalItems: number;
  totalDistance: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── TripDay ──────────────────────────────────────────
export interface ITripDay {
  _id: Types.ObjectId;
  tripId: Types.ObjectId;
  dayNumber: number;
  date: Date;
  label?: string;
  notes?: string;
  createdAt: Date;
}

// ─── TripItem ─────────────────────────────────────────
export type TimeSlot = 'morning' | 'afternoon' | 'evening';
export type TravelMode = 'walking' | 'driving' | 'transit';

export interface ITripItem {
  _id: Types.ObjectId;
  dayId: Types.ObjectId;
  locationId: Types.ObjectId;
  timeSlot: TimeSlot;
  order: number;
  startTime?: string;
  endTime?: string;
  duration: number; // minutes
  estimatedCost: number;
  actualCost?: number;
  distanceFromPrevious?: number; // km
  travelTimeFromPrevious?: number; // minutes
  travelMode: TravelMode;
  notes?: string;
  createdAt: Date;
}

// ─── BookingBasket ────────────────────────────────────
export type BasketStatus = 'draft' | 'ready' | 'submitted';

export interface IBookingBasket {
  _id: Types.ObjectId;
  tripId: Types.ObjectId;
  userId: Types.ObjectId;
  status: BasketStatus;
  totalEstimated: number;
  currency: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── BookingItem ──────────────────────────────────────
export type BookingType = 'hotel' | 'activity' | 'restaurant' | 'transport';
export type BookingStatus = 'pending' | 'booked' | 'cancelled';

export interface IBookingItem {
  _id: Types.ObjectId;
  basketId: Types.ObjectId;
  locationId: Types.ObjectId;
  type: BookingType;
  checkIn?: Date;
  checkOut?: Date;
  date?: Date;
  guests: number;
  estimatedPrice: number;
  externalUrl?: string;
  status: BookingStatus;
  notes?: string;
  createdAt: Date;
}

// ─── Review ───────────────────────────────────────────
export interface IReview {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  locationId: Types.ObjectId;
  rating: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Request Extensions ──────────────────────────────
export interface AuthRequest extends Request {
  user?: IUser;
}

// ─── API Response ────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

// ─── Coordinate ──────────────────────────────────────
export interface Coordinate {
  latitude: number;
  longitude: number;
}

// ─── Route Optimization ──────────────────────────────
export interface RouteSegment {
  from: Coordinate & { id: string; title: string };
  to: Coordinate & { id: string; title: string };
  distance: number; // km
  travelTime: number; // minutes
  travelMode: TravelMode;
}

export interface OptimizedRoute {
  orderedItems: string[]; // location IDs in optimized order
  totalDistance: number;
  totalTravelTime: number;
  segments: RouteSegment[];
}
