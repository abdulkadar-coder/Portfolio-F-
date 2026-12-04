'use client';

import { Fragment, useLayoutEffect, useRef } from 'react';
import { gsap } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';

type SplitMode = 'words' | 'chars';

type SplitTextProps = {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  mode?: SplitMode;
  trigger?: 'mount' | 'scroll';
  delay?: number;
  stagger?: number;
};

function splitWords(text: string, mode: SplitMode) {
  const words = text.split(' ').filter(Boolean);

  return words.map((word, wordIndex) => (
    <Fragment key={`${word}-${wordIndex}`}>
      <span className="split-word" aria-hidden="true">
        {mode === 'words' ? (
          <span className="split-mask">
            <span className="split-unit" data-split-unit>
              {word}
            </span>
          </span>
        ) : (
          Array.from(word).map((character, charIndex) => (
            <span key={`${character}-${charIndex}`} className="split-char-mask">
              <span className="split-unit" data-split-unit>
                {character}
              </span>
            </span>
          ))
        )}
      </span>
      {wordIndex < words.length - 1 ? ' ' : null}
    </Fragment>
  ));
}

export function SplitText({
  text,
  as = 'div',
  className = '',
  mode = 'words',
  trigger = 'scroll',
  delay = 0,
  stagger = 0.03,
}: SplitTextProps) {
  const Tag = as;
  const ref = useRef<HTMLElement>(null);
  const { reduced } = useMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el.querySelectorAll<HTMLElement>('[data-split-unit]'), { clearProps: 'all' });
      return;
    }

    const units = el.querySelectorAll<HTMLElement>('[data-split-unit]');
    if (!units.length) return;

    const ctx = gsap.context(() => {
      gsap.set(units, { yPercent: 118, opacity: 0 });
      gsap.to(units, {
        yPercent: 0,
        opacity: 1,
        duration: 0.95,
        delay: trigger === 'mount' ? delay : 0,
        stagger,
        ease: 'power4.out',
        scrollTrigger:
          trigger === 'scroll'
            ? {
                trigger: el,
                start: 'top 88%',
                once: true,
              }
            : undefined,
      });
    }, el);

    return () => ctx.revert();
  }, [trigger, delay, stagger, reduced, text, mode]);

  return (
    <Tag ref={ref as never} className={className || undefined} aria-label={text}>
      {splitWords(text, mode)}
    </Tag>
  );
}
