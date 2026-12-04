'use client';

import { useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type LineMaskProps = {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
  trigger?: 'mount' | 'scroll';
  delay?: number;
  stagger?: number;
};

export function LineMask({
  lines,
  className = '',
  lineClassName = '',
  as = 'div',
  trigger = 'scroll',
  delay = 0,
  stagger = 0.09,
}: LineMaskProps) {
  const Tag = as;
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const lineNodes = el.querySelectorAll('[data-line]');
    const ctx = gsap.context(() => {
      gsap.set(lineNodes, { yPercent: 118 });
      gsap.to(lineNodes, {
        yPercent: 0,
        duration: 1.05,
        delay,
        ease: 'power4.out',
        stagger,
        ...(trigger === 'scroll'
          ? { scrollTrigger: { trigger: el, start: 'top 88%', once: true } }
          : {}),
      });
    }, el);

    return () => ctx.revert();
  }, [reduced, trigger, delay, stagger, lines.length]);

  return (
    <Tag ref={ref as never} className={className}>
      {lines.map((line, index) => (
        <span
          key={`${line}-${index}`}
          className={`line-mask${lineClassName ? ` ${lineClassName}` : ''}`}
        >
          <span data-line="" style={{ display: 'block' }}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
