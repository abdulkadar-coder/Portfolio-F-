'use client';

import { useEffect, useRef } from 'react';

type CoverCanvasProps = {
  seed?: number;
  accent?: string;
};

function mulberry32(seed: number) {
  let value = seed | 0;
  return () => {
    value = (value + 0x6d2b79f5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rgba(hex: string, alpha: number) {
  const clean = hex.replace('#', '');
  const value =
    clean.length === 3
      ? clean
          .split('')
          .map((character) => character + character)
          .join('')
      : clean;
  const number = Number.parseInt(value, 16);
  if (!Number.isFinite(number)) return `rgba(36, 71, 255, ${alpha})`;
  const red = (number >> 16) & 255;
  const green = (number >> 8) & 255;
  const blue = number & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function CoverCanvas({ seed = 1, accent = '#2447FF' }: CoverCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;

    let frame = 0;

    const draw = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const context = canvas.getContext('2d');
      if (!context) return;

      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      const random = mulberry32(seed * 2654435761 + 17);
      const w = width;
      const h = height;

      const wash = context.createLinearGradient(0, 0, w, h);
      wash.addColorStop(0, '#f5f4ef');
      wash.addColorStop(0.55, '#e8e6df');
      wash.addColorStop(1, rgba(accent, 0.3));
      context.fillStyle = wash;
      context.fillRect(0, 0, w, h);

      context.strokeStyle = 'rgba(23, 23, 23, 0.06)';
      context.lineWidth = 1;
      const cell = Math.max(28, Math.round(w / 12));
      for (let x = cell; x < w; x += cell) {
        context.beginPath();
        context.moveTo(x, 0);
        context.lineTo(x, h);
        context.stroke();
      }
      for (let y = cell; y < h; y += cell) {
        context.beginPath();
        context.moveTo(0, y);
        context.lineTo(w, y);
        context.stroke();
      }

      const style = Math.floor(random() * 4);
      const ink = 'rgba(23, 23, 23, 0.9)';

      if (style === 0) {
        const cx = w * (0.58 + random() * 0.18);
        const cy = h * (0.36 + random() * 0.18);
        const radius = Math.min(w, h) * (0.26 + random() * 0.12);
        context.fillStyle = rgba(accent, 0.9);
        context.beginPath();
        context.arc(cx, cy, radius, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = 'rgba(23, 23, 23, 0.6)';
        context.lineWidth = 1.25;
        context.beginPath();
        context.arc(cx, cy, radius * 1.5, Math.PI * 1.02, Math.PI * 1.64);
        context.stroke();
        context.fillStyle = ink;
        context.fillRect(w * 0.08, h * 0.7, w * 0.32, 2);
        context.fillRect(w * 0.08, h * 0.7 + 8, w * 0.18, 2);
      } else if (style === 1) {
        context.save();
        context.translate(w * 0.5, h * 0.5);
        context.rotate(-0.32);
        for (let index = 0; index < 5; index += 1) {
          context.fillStyle = index === 2 ? rgba(accent, 0.92) : 'rgba(23, 23, 23, 0.12)';
          context.fillRect(-w * 0.5, -h * 0.34 + index * h * 0.16, w, h * 0.06);
        }
        context.restore();
        context.fillStyle = ink;
        context.beginPath();
        context.arc(w * 0.76, h * 0.72, Math.min(w, h) * 0.1, 0, Math.PI * 2);
        context.fill();
      } else if (style === 2) {
        context.fillStyle = ink;
        context.fillRect(w * 0.1, h * 0.16, w * 0.26, h * 0.68);
        context.fillStyle = rgba(accent, 0.86);
        context.beginPath();
        context.moveTo(w * 0.55, h * 0.2);
        context.lineTo(w * 0.88, h * 0.2);
        context.lineTo(w * 0.88, h * 0.8);
        context.closePath();
        context.fill();
        context.strokeStyle = 'rgba(23, 23, 23, 0.7)';
        context.lineWidth = 1;
        for (let index = 1; index < 5; index += 1) {
          const y = h * 0.16 + (h * 0.68 * index) / 5;
          context.beginPath();
          context.moveTo(w * 0.1, y);
          context.lineTo(w * 0.36, y);
          context.stroke();
        }
      } else {
        context.fillStyle = rgba(accent, 0.9);
        context.beginPath();
        context.arc(0, h, Math.min(w, h) * 0.62, 0, Math.PI / 2);
        context.fill();
        context.fillStyle = 'rgba(23, 23, 23, 0.92)';
        context.beginPath();
        context.arc(w, 0, Math.min(w, h) * 0.34, Math.PI / 2, Math.PI);
        context.fill();
        context.strokeStyle = 'rgba(23, 23, 23, 0.45)';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(w * 0.16, h * 0.22);
        context.lineTo(w * 0.84, h * 0.22);
        context.stroke();
      }

      context.fillStyle = rgba(accent, 0.9);
      context.fillRect(w - 34, h - 34, 18, 18);

      const vignette = context.createRadialGradient(
        w * 0.5,
        h * 0.45,
        Math.min(w, h) * 0.2,
        w * 0.5,
        h * 0.45,
        Math.max(w, h) * 0.78,
      );
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(0, 0, 0, 0.09)');
      context.fillStyle = vignette;
      context.fillRect(0, 0, w, h);
    };

    draw();
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    });
    observer.observe(host);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [seed, accent]);

  return <canvas ref={ref} aria-hidden="true" />;
}
