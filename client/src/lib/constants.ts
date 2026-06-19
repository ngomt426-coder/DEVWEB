export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export const MAPBOX_TOKEN =
  process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "YOUR_MAPBOX_TOKEN_HERE";

export const DAY_COLORS = [
  "#6C5CE7", // purple
  "#00CEC9", // teal
  "#FD79A8", // pink
  "#FDCB6E", // yellow
  "#55EFC4", // mint
  "#74B9FF", // sky
  "#FF7675", // coral
  "#A29BFE", // lavender
  "#FAB1A0", // salmon
  "#81ECEC", // aqua
];

export const TIME_SLOT_ICONS: Record<string, string> = {
  morning: "🌅",
  afternoon: "☀️",
  evening: "🌙",
};

export const TIME_SLOT_LABELS: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  evening: "Evening",
};

export const TIME_SLOT_RANGES: Record<string, string> = {
  morning: "6:00 – 12:00",
  afternoon: "12:00 – 18:00",
  evening: "18:00 – 23:00",
};

export const CATEGORY_ICONS: Record<string, string> = {
  attraction: "🏛️",
  restaurant: "🍜",
  cafe: "☕",
  hotel: "🏨",
  shopping: "🛍️",
  nightlife: "🌃",
  nature: "🌿",
  museum: "🎨",
  temple: "⛩️",
  beach: "🏖️",
  market: "🏪",
  other: "📍",
};

export const DEFAULT_CURRENCY = "VND";

export const BUDGET_THRESHOLDS = {
  low: 50,
  medium: 80,
  high: 100,
};
