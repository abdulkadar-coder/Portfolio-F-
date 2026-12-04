'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/motion';
import { site } from '@/lib/projects';
import { useMotion } from './MotionProvider';
import { lockScroll, unlockScroll } from './SmoothScroll';

const clockFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

function isCurrent(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Nav() {
  const pathname = usePathname();
  const { setCursor, touch } = useMotion();

  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [scrolled, setScrolled] = useState(false);
  const [compact, setCompact] = useState(false);
  const [dotLeft, setDotLeft] = useState<number | null>(null);
  const [clock, setClock] = useState('--:--:--');

  const linksRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const brandRef = useRef<HTMLAnchorElement>(null);
  const mask1Ref = useRef<HTMLSpanElement>(null);
  const mask2Ref = useRef<HTMLSpanElement>(null);
  const mask3Ref = useRef<HTMLSpanElement>(null);
  const brandTlRef = useRef<gsap.core.Timeline | null>(null);

  const activeIndex = site.nav.findIndex((item) => isCurrent(pathname, item.href));

  useEffect(() => {
    const tick = () => setClock(clockFormatter.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      lockScroll();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      unlockScroll();
    }
    return () => {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        unlockScroll();
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 16);
      if (y < 80) setCompact(false);
      else if (y > lastY + 4) setCompact(true);
      else if (y < lastY - 4) setCompact(false);
      lastY = y;
    };
    onScroll();

    const onPointerMove = (event: PointerEvent) => {
      if (event.clientY < 72) setCompact(false);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  const updateDot = useCallback(() => {
    const navEl = linksRef.current;
    const activeEl = activeIndex >= 0 ? linkRefs.current[activeIndex] : null;
    if (!navEl || !activeEl) {
      setDotLeft(null);
      return;
    }
    const navRect = navEl.getBoundingClientRect();
    const linkRect = activeEl.getBoundingClientRect();
    setDotLeft(linkRect.left - navRect.left + linkRect.width / 2);
  }, [activeIndex]);

  useLayoutEffect(() => {
    updateDot();
  }, [updateDot, pathname]);

  useEffect(() => {
    const navEl = linksRef.current;
    if (!navEl) return;
    const observer = new ResizeObserver(updateDot);
    observer.observe(navEl);
    document.fonts?.ready?.then(updateDot).catch(() => {});
    return () => observer.disconnect();
  }, [updateDot]);

  useLayoutEffect(() => {
    const brand = brandRef.current;
    const m1 = mask1Ref.current;
    const m2 = mask2Ref.current;
    const m3 = mask3Ref.current;
    if (!brand || !m1 || !m2 || !m3) return;

    let cancelled = false;
    const setup = () => {
      if (cancelled) return;
      const w1 = m1.scrollWidth;
      const w2 = m2.scrollWidth;
      const w3 = m3.scrollWidth;
      gsap.set([m1, m2, m3], { width: 0, autoAlpha: 0, x: -5 });
      brandTlRef.current = gsap
        .timeline({ paused: true })
        .to(m1, { width: w1, autoAlpha: 1, x: 0, duration: 0.6, ease: 'power4.inOut' })
        .to(m2, { width: w2, autoAlpha: 1, x: 0, duration: 0.56, ease: 'power4.inOut' }, '<+=0.06')
        .to(m3, { width: w3, autoAlpha: 1, x: 0, duration: 0.52, ease: 'power4.inOut' }, '<+=0.06');
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(setup).catch(setup);
    } else {
      setup();
    }

    return () => {
      cancelled = true;
      brandTlRef.current?.kill();
      brandTlRef.current = null;
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const sampleTheme = () => {
      frame = 0;
      const centerX = Math.round(window.innerWidth / 2);
      const hit = document
        .elementsFromPoint(centerX, 28)
        .find((el) => !el.closest('header'));
      const sectionTheme = (hit?.closest('[data-section-theme]') as HTMLElement | null)?.dataset
        .sectionTheme;
      setTheme(sectionTheme === 'dark' ? 'dark' : 'light');
    };

    const scheduleSample = () => {
      if (!frame) frame = requestAnimationFrame(sampleTheme);
    };

    scheduleSample();
    window.addEventListener('scroll', scheduleSample, { passive: true });
    window.addEventListener('resize', scheduleSample);
    const observer = new MutationObserver(scheduleSample);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleSample);
      window.removeEventListener('resize', scheduleSample);
      observer.disconnect();
    };
  }, [pathname]);

  const enterView = () => {
    if (!touch) setCursor('view');
  };
  const leaveCursor = () => {
    if (!touch) setCursor('');
  };
  const onBrandEnter = () => {
    enterView();
    if (!touch && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      brandTlRef.current?.play();
    }
  };
  const onBrandLeave = () => {
    leaveCursor();
    brandTlRef.current?.reverse();
  };

  return (
    <>
      <header
        className={`nav${scrolled ? ' is-scrolled' : ''}${compact ? ' is-compact' : ''}`}
        data-theme={open ? 'dark' : theme}
      >
        <div className="nav-brand-wrap">
          <Link
            href="/"
            ref={brandRef}
            className="nav-brand"
            onMouseEnter={onBrandEnter}
            onMouseLeave={onBrandLeave}
            onFocus={onBrandEnter}
            onBlur={onBrandLeave}
            data-nav-logo="true"
            aria-label={`${site.name} — home`}
          >
            <span aria-hidden="true">S</span>
            <span ref={mask1Ref} className="nav-name-mask" aria-hidden="true">
              {'yed\u00a0'}
            </span>
            <span aria-hidden="true">A</span>
            <span ref={mask2Ref} className="nav-name-mask" aria-hidden="true">
              {'bdul\u00a0'}
            </span>
            <span aria-hidden="true">K</span>
            <span ref={mask3Ref} className="nav-name-mask" aria-hidden="true">
              adar
            </span>
          </Link>
        </div>

        <nav ref={linksRef} className="nav-links" aria-label="Primary">
          {site.nav.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              ref={(el) => {
                linkRefs.current[index] = el;
              }}
              className={`nav-link${index === activeIndex ? ' is-active' : ''}`}
              onMouseEnter={enterView}
              onMouseLeave={leaveCursor}
              aria-current={index === activeIndex ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
          <span
            className="nav-dot"
            style={{
              left: `${(dotLeft ?? 0).toFixed(1)}px`,
              opacity: dotLeft !== null ? 1 : 0,
            }}
            aria-hidden="true"
          />
          <span className="nav-meta" aria-label="Local time in India">
            <span className="nav-kicker">IST</span>
            <span className="nav-clock mono">{clock}</span>
          </span>
        </nav>

        <button
          type="button"
          className="nav-burger"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
          onMouseEnter={() => {
            if (!touch) setCursor(open ? 'close' : 'view');
          }}
          onMouseLeave={leaveCursor}
        >
          <span className="nav-burger-label meta">{open ? 'Close' : 'Menu'}</span>
          <span className={`nav-burger-lines${open ? ' is-open' : ''}`}>
            <i />
            <i />
          </span>
        </button>
      </header>

      <div
        className={`nav-overlay${open ? ' is-open' : ''}`}
        data-theme="deep"
        aria-hidden={!open}
      >
        <nav className="nav-overlay-nav" aria-label="Mobile">
          {[{ label: 'Index', href: '/' }, ...site.nav].map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="nav-overlay-link"
              style={{ transitionDelay: `${(0.08 + 0.06 * index).toFixed(2)}s` }}
              onClick={() => setOpen(false)}
            >
              <span>{item.label}</span>
              <span className="nav-overlay-index mono">
                {String(index + 1).padStart(2, '0')}
              </span>
            </Link>
          ))}
        </nav>
        <div className="nav-overlay-foot">
          {site.socials.map((social) => (
            <a
              key={social.href}
              href={social.href}
              target={social.href.startsWith('http') ? '_blank' : undefined}
              rel="noreferrer"
              className="nav-overlay-contact meta"
            >
              <span>{social.label}</span>
              <span>{social.value}</span>
            </a>
          ))}
          <p className="nav-overlay-meta meta">
            {site.location} — {site.availability}
          </p>
        </div>
      </div>
    </>
  );
}
