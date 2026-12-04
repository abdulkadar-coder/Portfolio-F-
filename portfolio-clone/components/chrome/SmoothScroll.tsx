'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '@/lib/motion';
import { useMotion } from './MotionProvider';

let lenisInstance: Lenis | null = null;

export function lockScroll() {
  if (lenisInstance) {
    lenisInstance.stop();
  } else if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = 'hidden';
  }
}

export function unlockScroll(scrollToY?: number) {
  if (lenisInstance) {
    lenisInstance.start();
    if (typeof scrollToY === 'number') {
      lenisInstance.scrollTo(scrollToY, { immediate: true });
    }
  } else if (typeof document !== 'undefined') {
    document.documentElement.style.overflow = '';
    if (typeof scrollToY === 'number') {
      window.scrollTo(0, scrollToY);
    }
  }
}

export function SmoothScroll() {
  const { reduced } = useMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      lerp: 0.1,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    });

    lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisInstance = null;
    };
  }, [reduced]);

  return null;
}
