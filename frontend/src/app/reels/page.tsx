'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ExploreReels() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return (
    <div className="flex bg-[#030303] h-[calc(100vh-64px)] items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accentPurple" />
    </div>
  );
}
