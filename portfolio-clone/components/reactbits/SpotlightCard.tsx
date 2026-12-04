'use client';

import { useRef, type CSSProperties, type PointerEvent, type ReactNode } from 'react';

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  color?: string;
};

export function SpotlightCard({
  children,
  className = '',
  color = 'rgba(36, 71, 255, 0.14)',
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    element.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    element.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }

  return (
    <div
      ref={ref}
      className={`spotlight-card${className ? ` ${className}` : ''}`}
      onPointerMove={handlePointerMove}
      style={{ '--spot-color': color } as CSSProperties}
    >
      {children}
    </div>
  );
}
