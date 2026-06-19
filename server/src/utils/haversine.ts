import type { Coordinate } from '../types/index.js';

const EARTH_RADIUS_KM = 6371;

/**
 * Convert degrees to radians.
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate the great-circle distance between two points on Earth
 * using the Haversine formula.
 *
 * @returns Distance in kilometers
 */
export function haversineDistance(a: Coordinate, b: Coordinate): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);

  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);

  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
  const c = 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));

  return EARTH_RADIUS_KM * c;
}

/**
 * Estimate travel time in minutes between two coordinates.
 * Average speeds: walking ~5 km/h, driving ~40 km/h, transit ~25 km/h
 */
export function estimateTravelTime(
  a: Coordinate,
  b: Coordinate,
  mode: 'walking' | 'driving' | 'transit' = 'driving'
): number {
  const distance = haversineDistance(a, b);
  const speeds: Record<string, number> = {
    walking: 5,
    driving: 40,
    transit: 25,
  };
  const speed = speeds[mode] || 40;
  return Math.round((distance / speed) * 60);
}
