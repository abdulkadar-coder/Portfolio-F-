'use client';

import { useEffect, useRef } from 'react';
import { useMotion } from '@/components/chrome/MotionProvider';

type ScrollVelocityProps = {
  items: string[];
  className?: string;
  baseSpeed?: number;
  repeat?: number;
};

function Copy({ items, repeat, hidden = false }: { items: string[]; repeat: number; hidden?: boolean }) {
  return (
    <div className="scroll-velocity-copy" aria-hidden={hidden || undefined}>
      {Array.from({ length: repeat }).map((_, repeatIndex) =>
        items.map((item, itemIndex) => (
          <span key={`${repeatIndex}-${itemIndex}`} className="scroll-velocity-item">
            <span>{item}</span>
            <span className="scroll-velocity-star" aria-hidden="true">
              ✦
            </span>
          </span>
        )),
      )}
    </div>
  );
}

export function ScrollVelocity({
  items,
  className = '',
  baseSpeed = 0.55,
  repeat = 3,
}: ScrollVelocityProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const { reduced } = useMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;

    let frame = 0;
    let last = performance.now();
    let x = 0;
    let previousScroll = window.scrollY;
    let velocity = 0;

    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 16.667;
      last = now;

      const scroll = window.scrollY;
      velocity += (scroll - previousScroll - velocity) * 0.12;
      previousScroll = scroll;

      const speed = Math.max(0.08, Math.min(7, baseSpeed + velocity * 0.4));
      const half = track.scrollWidth / 2 || 1;

      x -= speed * dt;
      if (x <= -half) x += half;

      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      track.style.transform = '';
    };
  }, [reduced, baseSpeed]);

  return (
    <div className={`scroll-velocity${className ? ` ${className}` : ''}`} aria-hidden="true">
      <div ref={trackRef} className="scroll-velocity-track">
        <Copy items={items} repeat={repeat} />
        <Copy items={items} repeat={repeat} hidden />
      </div>
    </div>
  );
}
