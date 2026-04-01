'use client';

import { useEffect, useState } from 'react';

const PANTHEON_ARRIVAL_TRANSITION_KEY = 'pantheon-arrival-transition';
const ARRIVAL_TRANSITION_MAX_AGE_MS = 10000;
const ARRIVAL_VEIL_HOLD_MS = 260;
const ARRIVAL_VEIL_FADE_MS = 1100;

export function primePantheonArrivalTransition() {
  if (typeof window === 'undefined') {
    return;
  }

  window.sessionStorage.setItem(
    PANTHEON_ARRIVAL_TRANSITION_KEY,
    String(Date.now())
  );
}

export function PantheonArrivalOverlay() {
  const [isActive, setIsActive] = useState(false);
  const [isSettling, setIsSettling] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const storedTransitionTime = window.sessionStorage.getItem(
      PANTHEON_ARRIVAL_TRANSITION_KEY
    );

    if (!storedTransitionTime) {
      return undefined;
    }

    window.sessionStorage.removeItem(PANTHEON_ARRIVAL_TRANSITION_KEY);

    const transitionTime = Number(storedTransitionTime);
    const isFreshTransition =
      Number.isFinite(transitionTime) &&
      Date.now() - transitionTime <= ARRIVAL_TRANSITION_MAX_AGE_MS;

    if (!isFreshTransition) {
      return undefined;
    }

    setIsActive(true);

    let settleTimer = 0;
    const settleFrame = window.requestAnimationFrame(() => {
      settleTimer = window.setTimeout(() => {
        setIsSettling(true);
      }, ARRIVAL_VEIL_HOLD_MS);
    });

    const cleanupTimer = window.setTimeout(() => {
      setIsActive(false);
    }, ARRIVAL_VEIL_HOLD_MS + ARRIVAL_VEIL_FADE_MS);

    return () => {
      window.cancelAnimationFrame(settleFrame);
      window.clearTimeout(settleTimer);
      window.clearTimeout(cleanupTimer);
    };
  }, []);

  if (!isActive) {
    return null;
  }

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[90] overflow-hidden transition-opacity duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isSettling ? 'opacity-0' : 'opacity-100'
      }`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_34%,rgba(255,248,227,0.98)_0%,rgba(234,190,90,0.6)_18%,rgba(42,23,10,0.72)_44%,rgba(5,5,11,0.98)_78%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,244,214,0.18)_0%,rgba(8,7,14,0.08)_34%,rgba(5,5,11,0.82)_100%)]" />
      <div
        className={`absolute left-1/2 top-[38%] h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,248,229,0.34)_0%,rgba(255,214,122,0.14)_44%,transparent_72%)] blur-3xl transition-all duration-[1350ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSettling ? 'scale-[1.16] opacity-0' : 'scale-95 opacity-100'
        }`}
      />
      <div
        className={`absolute inset-x-0 top-[-8vh] h-[46vh] bg-[radial-gradient(ellipse_at_top,rgba(255,250,232,0.85)_0%,rgba(255,221,137,0.18)_42%,transparent_76%)] blur-2xl transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSettling ? '-translate-y-6 opacity-0' : 'translate-y-0 opacity-100'
        }`}
      />
      <div
        className={`absolute inset-0 bg-[linear-gradient(90deg,rgba(255,210,120,0)_0%,rgba(255,218,143,0.2)_46%,rgba(255,210,120,0)_100%)] transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isSettling ? 'scale-x-125 opacity-0' : 'scale-x-100 opacity-100'
        }`}
      />
    </div>
  );
}
