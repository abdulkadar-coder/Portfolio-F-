'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type TiltedCardProps = {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  scale?: number;
};

export function TiltedCard({
  children,
  className = '',
  maxTilt = 9,
  scale = 1.02,
}: TiltedCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced, touch } = useMotion();

  useEffect(() => {
    if (!ref.current) return;
    if (reduced || touch) return;

    const element: HTMLDivElement = ref.current;

    gsap.set(element, { transformPerspective: 1000, transformStyle: 'preserve-3d' });

    const rotateX = gsap.quickTo(element, 'rotationX', { duration: 0.55, ease: 'power3.out' });
    const rotateY = gsap.quickTo(element, 'rotationY', { duration: 0.55, ease: 'power3.out' });
    const scaleTo = gsap.quickTo(element, 'scale', { duration: 0.55, ease: 'power3.out' });

    function handleMove(event: PointerEvent) {
      const rect = element.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      rotateX(-(py - 0.5) * maxTilt * 2);
      rotateY((px - 0.5) * maxTilt * 2);
      element.style.setProperty('--glare-x', `${px * 100}%`);
      element.style.setProperty('--glare-y', `${py * 100}%`);
    }

    function handleEnter() {
      scaleTo(scale);
    }

    function handleLeave() {
      rotateX(0);
      rotateY(0);
      scaleTo(1);
    }

    element.addEventListener('pointermove', handleMove);
    element.addEventListener('pointerenter', handleEnter);
    element.addEventListener('pointerleave', handleLeave);

    return () => {
      element.removeEventListener('pointermove', handleMove);
      element.removeEventListener('pointerenter', handleEnter);
      element.removeEventListener('pointerleave', handleLeave);
      gsap.killTweensOf(element);
      element.style.transform = '';
    };
  }, [reduced, touch, maxTilt, scale]);

  return (
    <div ref={ref} className={`tilted-card${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  );
}
