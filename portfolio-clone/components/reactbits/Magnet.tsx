'use client';

import type { ReactNode } from 'react';
import { useMagnetic } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type MagnetProps = {
  children: ReactNode;
  className?: string;
  strength?: number;
};

export function Magnet({ children, className = '', strength = 18 }: MagnetProps) {
  const { reduced, touch, fine } = useMotion();
  const ref = useMagnetic<HTMLSpanElement>(strength, fine && !touch && !reduced);

  return (
    <span ref={ref} className={`magnet${className ? ` ${className}` : ''}`}>
      {children}
    </span>
  );
}
