'use client';

import { startTransition, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { PantheonGateExperience } from '@/components/pantheon/PantheonGateExperience';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/dashboard/pantheon');
  }, [router]);

  const handleEnterPantheon = useCallback(() => {
    startTransition(() => {
      router.replace('/dashboard/pantheon');
    });
  }, [router]);

  return (
    <main className="bg-black text-white">
      <PantheonGateExperience onEnterPantheon={handleEnterPantheon} />
    </main>
  );
}
