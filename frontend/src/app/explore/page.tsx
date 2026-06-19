'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ExploreRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const city = searchParams.get('city') || '';
    const category = searchParams.get('category');
    const tab = category === 'attraction' ? 'attractions' : 'stays';
    const query = city ? `&city=${city}` : '';
    router.replace(`/booking?tab=${tab}${query}`);
  }, [router, searchParams]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
    </div>
  );
}

export default function ExploreRedirect() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
      </div>
    }>
      <ExploreRedirectContent />
    </Suspense>
  );
}
