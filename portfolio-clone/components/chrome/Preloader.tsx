'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';

const STORAGE_KEY = 'site_preloader_complete';

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLSpanElement>(null);
  const mask1Ref = useRef<HTMLSpanElement>(null);
  const mask2Ref = useRef<HTMLSpanElement>(null);
  const mask3Ref = useRef<HTMLSpanElement>(null);
  const leftRef = useRef<HTMLSpanElement>(null);
  const rightRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const mark = markRef.current;
    const mask1 = mask1Ref.current;
    const mask2 = mask2Ref.current;
    const mask3 = mask3Ref.current;
    const left = leftRef.current;
    const right = rightRef.current;

    if (!root || !mark || !mask1 || !mask2 || !mask3 || !left || !right) return;

    const docEl = document.documentElement;
    const navLogo = document.querySelector('[data-nav-logo]');
    const prevOverflow = document.body.style.overflow;
    let tl: gsap.core.Timeline | null = null;
    let done = false;
    let failsafe = 0;

    const finish = (immediate = false) => {
      if (done) return;
      done = true;
      window.clearTimeout(failsafe);
      if (immediate && tl) tl.kill();

      gsap.set(root, { autoAlpha: 0, pointerEvents: 'none' });
      root.style.display = 'none';
      document.body.style.overflow = prevOverflow;
      if (navLogo) gsap.set(navLogo, { clearProps: 'opacity,visibility' });
      docEl.setAttribute('data-nointro', '');
      delete docEl.dataset.preloader;

      try {
        sessionStorage.setItem(STORAGE_KEY, 'true');
      } catch {
        /* storage can be unavailable in private contexts */
      }
    };

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) finish(true);
    };
    window.addEventListener('pageshow', onPageShow);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      seen = false;
    }

    if (reduced || docEl.hasAttribute('data-nointro') || seen) {
      finish(true);
      return () => window.removeEventListener('pageshow', onPageShow);
    }

    document.body.style.overflow = 'hidden';
    if (navLogo) gsap.set(navLogo, { autoAlpha: 0 });
    failsafe = window.setTimeout(() => finish(true), 4800);

    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    const timeout = new Promise<void>((resolve) => window.setTimeout(resolve, 1200));

    Promise.race([fontsReady.then(() => undefined).catch(() => undefined), timeout]).then(() => {
      if (done) return;

      const w1 = mask1.scrollWidth;
      const w2 = mask2.scrollWidth;
      const w3 = mask3.scrollWidth;

      gsap.set(root, { autoAlpha: 1, pointerEvents: 'auto' });
      gsap.set(mark, { autoAlpha: 0, y: 4, scale: 0.94 });
      gsap.set([mask1, mask2, mask3], { width: 0, autoAlpha: 0, x: -6 });
      gsap.set(left, { xPercent: 0 });
      gsap.set(right, { xPercent: 0 });

      tl = gsap.timeline({ onComplete: () => finish(false) });
      tl.to(mark, { autoAlpha: 1, y: 0, scale: 1, duration: 0.36, ease: 'power3.out' })
        .to({}, { duration: 0.2 })
        .to(mask1, { width: w1, autoAlpha: 1, x: 0, duration: 0.82, ease: 'power4.inOut' })
        .to(mask2, { width: w2, autoAlpha: 1, x: 0, duration: 0.76, ease: 'power4.inOut' }, '<+=0.08')
        .to(mask3, { width: w3, autoAlpha: 1, x: 0, duration: 0.72, ease: 'power4.inOut' }, '<+=0.08')
        .to({}, { duration: 0.42 })
        .to(mark, { autoAlpha: 0, y: -4, duration: 0.24, ease: 'power2.in' })
        .set(navLogo ?? {}, { autoAlpha: 1 })
        .to(left, { xPercent: -100, duration: 1, ease: 'power4.inOut' })
        .to(right, { xPercent: 100, duration: 1, ease: 'power4.inOut' }, '<');
    });

    return () => {
      window.clearTimeout(failsafe);
      window.removeEventListener('pageshow', onPageShow);
      tl?.kill();
      document.body.style.overflow = prevOverflow;
      if (navLogo) gsap.set(navLogo, { clearProps: 'opacity,visibility' });
    };
  }, []);

  return (
    <div ref={rootRef} className="preloader-root" data-preloader="true" aria-hidden="true">
      <span ref={leftRef} className="preloader-panel preloader-panel--left" />
      <span ref={rightRef} className="preloader-panel preloader-panel--right" />
      <span ref={markRef} className="preloader-mark">
        <span>S</span>
        <span ref={mask1Ref} className="preloader-mask">
          {'yed\u00a0'}
        </span>
        <span>A</span>
        <span ref={mask2Ref} className="preloader-mask">
          {'bdul\u00a0'}
        </span>
        <span>K</span>
        <span ref={mask3Ref} className="preloader-mask">
          adar
        </span>
      </span>
    </div>
  );
}
