'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap } from '@/lib/motion';
import { getPublicProject } from '@/lib/projects';
import { useMotion } from './MotionProvider';

function buildWaveCirclePath(cx: number, cy: number, radius: number, phase: number, amp: number) {
  let d = '';
  for (let i = 0; i <= 64; i += 1) {
    const angle = (i / 64) * Math.PI * 2;
    const r = radius + amp * Math.sin(5 * angle + phase) + 0.5 * amp * Math.sin(9 * angle - 1.4 * phase);
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return `${d}Z`;
}

function labelForPath(pathname: string) {
  if (pathname === '/') return 'Home';
  const parts = pathname.replace(/^\/+|\/+$/g, '').split('/');
  if (parts[0] === 'work' && parts[1]) {
    const project = getPublicProject(parts[1]);
    return project?.title ?? parts[1].replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
  if (parts[0] === 'work' && parts.length === 1) return 'Achievements';
  return (parts[parts.length - 1] || '').replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

type CurtainGeometry = {
  cx: number;
  cy: number;
  rMax: number;
  amp: number;
  w: number;
  h: number;
};

export function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const { reduced } = useMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const [label, setLabel] = useState('');
  const transitioningRef = useRef(false);
  const targetPathRef = useRef<string | null>(null);
  const geoRef = useRef<CurtainGeometry | null>(null);

  useEffect(() => {
    if (reduced) return;

    const triggerTransition = (href: string, clickX: number, clickY: number) => {
      const root = rootRef.current;
      const svg = svgRef.current;
      const path = pathRef.current;
      const labelEl = labelRef.current;
      if (!root || !svg || !path || transitioningRef.current) return;

      transitioningRef.current = true;
      targetPathRef.current = href;
      setLabel(labelForPath(href));

      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = clickX || w / 2;
      const cy = clickY || h / 2;
      const rMax =
        Math.max(
          Math.hypot(cx, cy),
          Math.hypot(w - cx, cy),
          Math.hypot(cx, h - cy),
          Math.hypot(w - cx, h - cy),
        ) +
        0.06 * Math.min(w, h);
      const amp = 0.04 * Math.min(w, h);

      geoRef.current = { cx, cy, rMax, amp, w, h };
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      path.setAttribute('fill-rule', 'nonzero');
      path.setAttribute('d', buildWaveCirclePath(cx, cy, 0, 0, amp));

      gsap.set(root, { display: 'grid' });
      if (labelEl) gsap.set(labelEl, { autoAlpha: 0, y: 18 });

      const state = { p: 0 };
      const tl = gsap.timeline();
      tl.to(state, {
        p: 1,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => {
          path.setAttribute(
            'd',
            buildWaveCirclePath(cx, cy, rMax * state.p, 9 * state.p, amp * (1 - 0.4 * state.p)),
          );
        },
      });
      if (labelEl) {
        tl.to(labelEl, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power2.out' }, '-=0.5');
      }
      tl.add(() => router.push(href));
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.('a');
      if (
        !anchor ||
        anchor.getAttribute('target') === '_blank' ||
        anchor.hasAttribute('download') ||
        anchor.hasAttribute('data-flight-link')
      ) {
        return;
      }

      const href = anchor.getAttribute('href');
      if (
        !href ||
        !href.startsWith('/') ||
        href.startsWith('//') ||
        href === pathname
      ) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      triggerTransition(href, event.clientX, event.clientY);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname, reduced, router]);

  useEffect(() => {
    if (!transitioningRef.current) return;
    if (targetPathRef.current && pathname !== targetPathRef.current) return;

    const root = rootRef.current;
    const path = pathRef.current;
    const labelEl = labelRef.current;
    const geo = geoRef.current;
    if (!root || !path || !geo) return;

    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const { cx, cy, rMax, amp, w, h } = geo;
        path.setAttribute('fill-rule', 'evenodd');
        const outer = `M-40 -40 L${w + 40} -40 L${w + 40} ${h + 40} L-40 ${h + 40} Z `;
        path.setAttribute('d', outer + buildWaveCirclePath(cx, cy, 0, 0, amp));

        const state = { p: 0 };
        const tl = gsap.timeline({
          onComplete: () => {
            gsap.set(root, { display: 'none' });
            transitioningRef.current = false;
            targetPathRef.current = null;
            geoRef.current = null;
          },
        });

        if (labelEl) {
          tl.to(labelEl, { autoAlpha: 0, y: -18, duration: 0.4, ease: 'power2.in' }, 0);
        }
        tl.to(
          state,
          {
            p: 1,
            duration: 1,
            ease: 'power2.inOut',
            onUpdate: () => {
              path.setAttribute(
                'd',
                outer + buildWaveCirclePath(cx, cy, rMax * state.p, 6 + 9 * state.p, amp),
              );
            },
          },
          0.08,
        );
      }),
    );

    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div ref={rootRef} className="curtain" aria-hidden="true">
      <svg ref={svgRef} className="curtain-sheet" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path ref={pathRef} className="curtain-fill" />
      </svg>
      <div ref={labelRef} className="curtain-label">
        <i className="curtain-dot" />
        <span>{label}</span>
      </div>
    </div>
  );
}
