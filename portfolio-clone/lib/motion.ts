'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

export const pointerState = {
  tx: 0,
  ty: 0,
  x: 0,
  y: 0,
  gx: 0,
  gy: 0,
  nx: 0,
  ny: 0,
  live: false,
};

const listeners = new Set<() => void>();
let rafId = 0;
let running = false;

function handlePointerMove(event: PointerEvent) {
  pointerState.tx = event.clientX;
  pointerState.ty = event.clientY;
  pointerState.live = true;
}

function ensurePointerLoop() {
  if (running) return;
  running = true;
  pointerState.tx = pointerState.x = pointerState.gx = window.innerWidth / 2;
  pointerState.ty = pointerState.y = pointerState.gy = window.innerHeight / 2;
  window.addEventListener('pointermove', handlePointerMove, { passive: true });

  let previous = performance.now();
  const tick = (now: number) => {
    const dt = Math.min(64, now - previous) / 16.667;
    previous = now;
    const fast = 1 - 0.82 ** dt;
    const slow = 1 - 0.925 ** dt;

    pointerState.x += (pointerState.tx - pointerState.x) * fast;
    pointerState.y += (pointerState.ty - pointerState.y) * fast;
    pointerState.gx += (pointerState.tx - pointerState.gx) * slow;
    pointerState.gy += (pointerState.ty - pointerState.gy) * slow;
    pointerState.nx = pointerState.live ? (pointerState.gx / window.innerWidth - 0.5) * 2 : 0;
    pointerState.ny = pointerState.live ? (pointerState.gy / window.innerHeight - 0.5) * 2 : 0;

    for (const callback of listeners) callback();
    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

export function usePointerFrame(callback: () => void, enabled = true) {
  const ref = useRef(callback);
  ref.current = callback;

  useEffect(() => {
    if (!enabled) return;
    const invoke = () => ref.current();
    listeners.add(invoke);
    ensurePointerLoop();

    return () => {
      listeners.delete(invoke);
      if (listeners.size === 0 && running) {
        running = false;
        window.removeEventListener('pointermove', handlePointerMove);
        cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);
}

export function useMagnetic<T extends HTMLElement = HTMLElement>(strength = 8, enabled = true) {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;

    const current = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let frame = 0;
    let hovering = false;

    const step = () => {
      const node = ref.current;
      if (!node) return;

      if (hovering) {
        const rect = node.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 - current.x;
        const cy = rect.top + rect.height / 2 - current.y;
        const dx = pointerState.x - cx;
        const dy = pointerState.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const factor = Math.min(1, dist / (0.5 * Math.max(rect.width, rect.height)));
        target.x = (dx / dist) * strength * factor;
        target.y = (dy / dist) * strength * factor;
      } else {
        target.x = 0;
        target.y = 0;
      }

      current.x += (target.x - current.x) * 0.16;
      current.y += (target.y - current.y) * 0.16;
      node.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;

      if (!hovering && Math.abs(current.x) < 0.05 && Math.abs(current.y) < 0.05) {
        node.style.transform = '';
        frame = 0;
        return;
      }

      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(step);
    };
    const onEnter = () => {
      hovering = true;
      start();
    };
    const onLeave = () => {
      hovering = false;
      start();
    };

    element.addEventListener('pointerenter', onEnter);
    element.addEventListener('pointerleave', onLeave);

    return () => {
      element.removeEventListener('pointerenter', onEnter);
      element.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
      element.style.transform = '';
    };
  }, [strength, enabled]);

  return ref;
}

export type FlightPayload = {
  slug: string;
  src: string;
  rect: { left: number; top: number; width: number; height: number };
  radius: string;
};

let activeFlight: FlightPayload | null = null;
let getFlightEl: (() => HTMLImageElement | null) | null = null;
let notifyFlight: (() => void) | null = null;

export function registerFlightHost(getter: () => HTMLImageElement | null, onChange: () => void) {
  getFlightEl = getter;
  notifyFlight = onChange;
  return () => {
    getFlightEl = null;
    notifyFlight = null;
  };
}

export function getActiveFlight() {
  return activeFlight;
}

export function startCoverFlight(slug: string, sourceElement: HTMLElement) {
  const rect = sourceElement.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const radius = getComputedStyle(sourceElement).borderRadius || '0px';
  let src = '';
  const canvas = sourceElement.matches('canvas')
    ? (sourceElement as HTMLCanvasElement)
    : sourceElement.querySelector('canvas');
  if (canvas) {
    try {
      src = canvas.toDataURL('image/png');
    } catch {
      src = '';
    }
  }
  if (!src) {
    const img = sourceElement.matches('img')
      ? (sourceElement as HTMLImageElement)
      : sourceElement.querySelector('img');
    if (img) src = img.currentSrc || img.src;
  }

  if (src) {
    activeFlight = {
      slug,
      src,
      rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      radius,
    };
    notifyFlight?.();
  }
}

export function landCoverFlight(slug: string, destinationElement: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const payload = activeFlight;
    const el = getFlightEl?.();
    if (!payload || payload.slug !== slug || !el) {
      activeFlight = null;
      notifyFlight?.();
      resolve();
      return;
    }

    const destRect = destinationElement.getBoundingClientRect();
    const destRadius = getComputedStyle(destinationElement).borderRadius || '0px';
    gsap.set(el, {
      left: payload.rect.left,
      top: payload.rect.top,
      width: payload.rect.width,
      height: payload.rect.height,
      borderRadius: payload.radius,
    });
    gsap.to(el, {
      left: destRect.left,
      top: destRect.top,
      width: destRect.width,
      height: destRect.height,
      borderRadius: destRadius,
      duration: 0.9,
      ease: 'power3.inOut',
      onComplete: () => {
        activeFlight = null;
        notifyFlight?.();
        resolve();
      },
    });
  });
}

