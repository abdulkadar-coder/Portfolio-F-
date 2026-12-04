'use client';

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import { gsap, ScrollTrigger } from '@/lib/motion';
import { unlockScroll } from './SmoothScroll';

type MotionContextValue = {
  cursor: string;
  setCursor: (value: string) => void;
  reduced: boolean;
  touch: boolean;
  fine: boolean;
  lowPower: boolean;
  richMotion: boolean;
};

const MotionContext = createContext<MotionContextValue | null>(null);

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    return {
      cursor: '',
      setCursor: () => {},
      reduced: false,
      touch: false,
      fine: true,
      lowPower: false,
      richMotion: true,
    };
  }
  return ctx;
}

const scrollMemory = new Map<string, number>();
let popPending = false;
let popListenerAttached = false;

function PageReveal({ children, keyed }: { children: ReactNode; keyed: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { reduced } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) {
      ScrollTrigger.refresh();
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { autoAlpha: 0, y: 14, clipPath: 'inset(1.5% 0% 0% 0%)' },
        {
          autoAlpha: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.8,
          ease: 'power3.out',
          onComplete: () => ScrollTrigger.refresh(),
        },
      );
    }, el);

    return () => ctx.revert();
  }, [keyed, reduced]);

  return (
    <div ref={ref} style={{ minHeight: '100vh' }}>
      {children}
    </div>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!popListenerAttached) {
      popListenerAttached = true;
      window.addEventListener('popstate', () => {
        popPending = true;
      });
    }
  }, []);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        scrollMemory.set(pathname, window.scrollY);
        frame = 0;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useLayoutEffect(() => {
    const restore = popPending;
    popPending = false;
    const targetY = restore ? (scrollMemory.get(pathname) ?? 0) : 0;
    unlockScroll(targetY);
  }, [pathname]);

  return <PageReveal keyed={pathname}>{children}</PageReveal>;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [cursor, setCursor] = useState('');
  const [reduced, setReduced] = useState(false);
  const [touch, setTouch] = useState(false);
  const [fine, setFine] = useState(true);
  const [lowPower, setLowPower] = useState(false);

  useEffect(() => {
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqCoarse = window.matchMedia('(pointer: coarse)');
    const mqFine = window.matchMedia('(pointer: fine)');
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const isLow =
      (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4) ||
      (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 4) ||
      nav.connection?.saveData === true;

    const update = () => {
      setReduced(mqReduced.matches);
      setTouch(mqCoarse.matches);
      setFine(mqFine.matches);
      setLowPower(isLow);
    };

    update();
    mqReduced.addEventListener('change', update);
    mqCoarse.addEventListener('change', update);
    mqFine.addEventListener('change', update);
    return () => {
      mqReduced.removeEventListener('change', update);
      mqCoarse.removeEventListener('change', update);
      mqFine.removeEventListener('change', update);
    };
  }, []);

  const value = useMemo(
    () => ({
      cursor,
      setCursor,
      reduced,
      touch,
      fine,
      lowPower,
      richMotion: !reduced && !lowPower,
    }),
    [cursor, reduced, touch, fine, lowPower],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

