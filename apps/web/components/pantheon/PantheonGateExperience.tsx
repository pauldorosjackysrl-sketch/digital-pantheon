'use client';

import { DivineGoldenGate } from '@/components/pantheon/DivineGoldenGate';

interface PantheonGateExperienceProps {
  onEnterPantheon: () => void;
}

export function PantheonGateExperience({
  onEnterPantheon,
}: PantheonGateExperienceProps) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-black text-white">
      <DivineGoldenGate onComplete={onEnterPantheon} />
    </section>
  );
}
