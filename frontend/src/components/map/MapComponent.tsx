'use client';

import dynamic from 'next/dynamic';
import { TripDay, Location } from '../../store/useTripStore';

const LeafletMap = dynamic(() => import('./LeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] flex flex-col items-center justify-center bg-cardBg border border-cardBorder rounded-2xl">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
      <span className="text-sm text-mutedGray mt-2">Loading Map Coordinates...</span>
    </div>
  ),
});

interface MapComponentProps {
  day: TripDay | null;
  comparisonPlaces?: Location[];
}

export default function MapComponent({ day, comparisonPlaces = [] }: MapComponentProps) {
  return <LeafletMap day={day} comparisonPlaces={comparisonPlaces} />;
}
