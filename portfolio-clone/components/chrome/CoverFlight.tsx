'use client';

import { useEffect, useRef, useState } from 'react';
import { getActiveFlight, registerFlightHost } from '@/lib/motion';

export function CoverFlight() {
  const ref = useRef<HTMLImageElement>(null);
  const [, setTick] = useState(0);

  useEffect(() => registerFlightHost(() => ref.current, () => setTick((n) => n + 1)), []);

  const flight = getActiveFlight();
  if (!flight) return null;

  return (
    <img
      ref={ref}
      src={flight.src}
      alt=""
      aria-hidden="true"
      style={{
        position: 'fixed',
        left: flight.rect.left,
        top: flight.rect.top,
        width: flight.rect.width,
        height: flight.rect.height,
        borderRadius: flight.radius,
        objectFit: 'cover',
        zIndex: 1900,
        pointerEvents: 'none',
        willChange: 'left, top, width, height',
      }}
    />
  );
}

