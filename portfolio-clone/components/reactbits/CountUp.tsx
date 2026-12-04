'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type CountUpProps = {
  value: number;
  className?: string;
  duration?: number;
  suffix?: string;
};

export function CountUp({ value, className = '', duration = 1.3, suffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const { reduced } = useMotion();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (reduced) {
      element.textContent = `${value}${suffix}`;
      return;
    }

    const counter = { current: 0 };
    element.textContent = `0${suffix}`;

    const ctx = gsap.context(() => {
      gsap.to(counter, {
        current: value,
        duration,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 92%',
          once: true,
        },
        onUpdate: () => {
          element.textContent = `${Math.round(counter.current)}${suffix}`;
        },
      });
    }, element);

    return () => ctx.revert();
  }, [value, duration, suffix, reduced]);

  return (
    <span ref={ref} className={className || undefined} aria-label={`${value}${suffix}`}>
      {value}
      {suffix}
    </span>
  );
}
