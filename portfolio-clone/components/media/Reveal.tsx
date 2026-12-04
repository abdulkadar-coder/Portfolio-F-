'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type RevealProps = {
  children: ReactNode;
  as?: 'div' | 'section' | 'li' | 'article';
  className?: string;
  y?: number;
  delay?: number;
  start?: string;
};

export function Reveal({
  children,
  as = 'div',
  className = '',
  y = 26,
  delay = 0,
  start = 'top 85%',
}: RevealProps) {
  const Tag = as;
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const delaySeconds = delay >= 10 ? delay / 1000 : delay;

    const ctx = gsap.context(() => {
      gsap.from(el, {
        autoAlpha: 0,
        y,
        duration: 0.9,
        delay: delaySeconds,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start,
          once: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [reduced, y, delay, start]);

  return (
    <Tag ref={ref as never} className={className || undefined}>
      {children}
    </Tag>
  );
}
