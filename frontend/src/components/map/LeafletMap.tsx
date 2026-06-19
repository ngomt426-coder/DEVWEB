'use client';

import { useEffect, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { TripDay, Location } from '../../store/useTripStore';

interface LeafletMapProps {
  day: TripDay | null;
  comparisonPlaces: Location[];
}

export default function LeafletMap({ day, comparisonPlaces }: LeafletMapProps) {
  const [map, setMap] = useState<L.Map | null>(null);
  const [markers, setMarkers] = useState<L.Marker[]>([]);
  const [polyline, setPolyline] = useState<L.Polyline | null>(null);

  // Da Nang center coordinates
  const defaultCenter: L.LatLngExpression = [16.0544, 108.2022];

  // Haversine Distance helper (km)
  const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Setup Map Instance
  useEffect(() => {
    const mapContainer = document.getElementById('tripla-leaflet-map');
    if (!mapContainer || map) return;

    const mapInstance = L.map('tripla-leaflet-map', {
      center: defaultCenter,
      zoom: 12,
      zoomControl: false,
    });

    // Voyager Light tile layer for clean aesthetics
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(mapInstance);


    L.control.zoom({ position: 'bottomright' }).addTo(mapInstance);

    setMap(mapInstance);

    return () => {
      mapInstance.remove();
    };
  }, []);

  // Update Markers and Connections
  useEffect(() => {
    if (!map) return;

    // Remove old markers and polyline
    markers.forEach((m) => m.remove());
    if (polyline) polyline.remove();

    const activeMarkers: L.Marker[] = [];
    const points: L.LatLngExpression[] = [];

    // 1. Plot Itinerary items (if day is active)
    let routeIndex = 1;
    if (day && day.items.length > 0) {
      day.items.forEach((item) => {
        if (item.bookingType !== 'hotel' && item.bookingType !== 'bus') {
          const loc = item.locationId;
          if (!loc || !loc.latitude || !loc.longitude) return;

          const coords: L.LatLngExpression = [loc.latitude, loc.longitude];
          points.push(coords);

          const pinHtml = `
            <div class="custom-map-pin">
              <div class="custom-map-pin-inner active"></div>
              <div class="custom-map-pin-label">${routeIndex}. ${loc.title}</div>
            </div>
          `;
          routeIndex++;

          const customIcon = L.divIcon({
            html: pinHtml,
            className: 'map-pin-wrapper',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });

          const marker = L.marker(coords, { icon: customIcon })
            .addTo(map)
            .bindPopup(`
              <div class="p-2 min-w-[150px] text-[#0F172A]">
                <h4 class="font-bold text-sm text-accentPurple">${loc.title}</h4>
                <p class="text-xs text-mutedGray my-1">${loc.category.toUpperCase()}</p>
                <p class="text-xs">Scheduled: ${item.startTime} - ${item.endTime}</p>
              </div>
            `);

          activeMarkers.push(marker);
        } else {
          // B. Hotel or Bus static markers (no connected polyline)
          let coords: L.LatLngExpression | null = null;
          let pinHtml = '';
          let popupHtml = '';

          if (item.bookingType === 'hotel' && item.hotelId) {
            const hotel = item.hotelId;
            if (hotel.latitude && hotel.longitude) {
              coords = [hotel.latitude, hotel.longitude];
              pinHtml = `
                <div class="custom-map-pin">
                  <div class="custom-map-pin-inner" style="background-color: #22c55e; border-color: #15803d; box-shadow: 0 0 0 2px #fff;"></div>
                  <div class="custom-map-pin-label" style="background-color: #16a34a; border-color: #15803d; color: #fff; font-weight: bold; border-radius: 4px; padding: 2px 6px;">🏨 Stay: ${hotel.name}</div>
                </div>
              `;
              popupHtml = `
                <div class="p-2 min-w-[150px] text-[#0F172A]">
                  <h4 class="font-bold text-sm text-[#16a34a]">${hotel.name}</h4>
                  <p class="text-[10px] text-mutedGray my-0.5">ACCOMMODATION</p>
                  <p class="text-[11px]">${hotel.address}</p>
                </div>
              `;
            }
          } else if (item.bookingType === 'bus' && item.busId) {
            const bus = item.busId;
            if (bus.latitude && bus.longitude) {
              coords = [bus.latitude, bus.longitude];
              pinHtml = `
                <div class="custom-map-pin">
                  <div class="custom-map-pin-inner" style="background-color: #a855f7; border-color: #7e22ce; box-shadow: 0 0 0 2px #fff;"></div>
                  <div class="custom-map-pin-label" style="background-color: #9333ea; border-color: #7e22ce; color: #fff; font-weight: bold; border-radius: 4px; padding: 2px 6px;">🚌 Bus: ${bus.operator}</div>
                </div>
              `;
              popupHtml = `
                <div class="p-2 min-w-[150px] text-[#0F172A]">
                  <h4 class="font-bold text-sm text-purple-600">${bus.operator} (${bus.busNumber})</h4>
                  <p class="text-[10px] text-mutedGray my-0.5">TRANSPORT</p>
                  <p class="text-[11px]">Station Terminal - Route: ${bus.origin} → ${bus.destination}</p>
                </div>
              `;
            }
          }

          if (coords) {
            const customIcon = L.divIcon({
              html: pinHtml,
              className: 'map-pin-wrapper',
              iconSize: [20, 20],
              iconAnchor: [10, 10],
            });
            const marker = L.marker(coords, { icon: customIcon })
              .addTo(map)
              .bindPopup(popupHtml);
            activeMarkers.push(marker);
          }
        }
      });
    }

    // 2. Plot comparison items
    if (comparisonPlaces && comparisonPlaces.length > 0) {
      comparisonPlaces.forEach((loc) => {
        if (!loc || !loc.latitude || !loc.longitude) return;

        const coords: L.LatLngExpression = [loc.latitude, loc.longitude];
        
        // Check if already plotted in itinerary
        const alreadyPlotted = day?.items.some((i) => i.locationId?._id === loc._id);
        if (alreadyPlotted) return;

        const pinHtml = `
          <div class="custom-map-pin">
            <div class="custom-map-pin-inner"></div>
            <div class="custom-map-pin-label">${loc.title}</div>
          </div>
        `;

        const customIcon = L.divIcon({
          html: pinHtml,
          className: 'map-pin-wrapper',
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const marker = L.marker(coords, { icon: customIcon })
          .addTo(map)
          .bindPopup(`
            <div class="p-2 min-w-[150px] text-[#0F172A]">
              <h4 class="font-bold text-sm text-accentPink">${loc.title}</h4>
              <p class="text-xs text-mutedGray">${loc.city}, ${loc.country}</p>
            </div>
          `);

        activeMarkers.push(marker);
      });
    }

    setMarkers(activeMarkers);

    // Draw lines connecting sequential itinerary items
    if (points.length > 1) {
      const pathLine = L.polyline(points, {
        color: '#A855F7',
        weight: 3.5,
        opacity: 0.8,
        dashArray: '8, 8',
      }).addTo(map);

      setPolyline(pathLine);
    }

    // Fit map bounds to view all pins
    if (points.length > 0) {
      const bounds = L.latLngBounds(points);
      comparisonPlaces.forEach((loc) => {
        bounds.extend([loc.latitude, loc.longitude]);
      });
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (comparisonPlaces.length > 0) {
      const bounds = L.latLngBounds(comparisonPlaces.map(c => [c.latitude, c.longitude]));
      map.fitBounds(bounds, { padding: [50, 50] });
    }

  }, [day, comparisonPlaces, map]);

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-cardBorder">
      <div id="tripla-leaflet-map" className="w-full h-full" />

      {/* Floating Routes Details Card */}
      {day && day.items.length > 1 && (
        <div className="absolute top-4 left-4 z-[1000] glass-panel p-4 rounded-xl text-xs max-w-[260px] animate-fade-in">
          <h4 className="font-bold text-accentPurple mb-2 text-sm">Today's Routes Summary</h4>
          <div className="space-y-3">
            {day.items.slice(0, -1).map((item, idx) => {
              const fromLoc = item.locationId;
              const toLoc = day.items[idx + 1].locationId;

              if (!fromLoc || !toLoc || !fromLoc.latitude || !fromLoc.longitude || !toLoc.latitude || !toLoc.longitude) {
                return null;
              }

              const dist = getDistance(fromLoc.latitude, fromLoc.longitude, toLoc.latitude, toLoc.longitude);
              const driveTime = Math.round((dist / 35) * 60); // Est. driving time in minutes at 35km/h

              return (
                <div key={idx} className="border-l-2 border-accentPurple/40 pl-2">
                  <div className="font-medium text-textPrimary flex justify-between">
                    <span>Stop {idx + 1} → {idx + 2}</span>
                    <span className="text-accentPink">{dist.toFixed(1)} km</span>
                  </div>
                  <div className="text-mutedGray text-[10px]">
                    Est. drive time: {driveTime < 5 ? 5 : driveTime} mins
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
