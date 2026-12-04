'use client';

import { useEffect, useRef, useState } from 'react';
import { pointerState, usePointerFrame } from '@/lib/motion';
import { useMotion } from './MotionProvider';

const LABELS: Record<string, string> = {
  view: 'View',
  project: 'View project',
  arrow: '',
  drag: 'Drag',
  close: 'Close',
};

const GLYPHS: Record<string, string> = {
  project: '↗',
  arrow: '↗',
  close: '✕',
  drag: '↔',
};

export function Cursor() {
  const { cursor, reduced, touch, fine } = useMotion();
  const [ready, setReady] = useState(false);
  const [overContent, setOverContent] = useState(false);
  const [overInteractive, setOverInteractive] = useState(false);

  const nativeRef = useRef(false);
  const cursorRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const [hoverMode, setHoverMode] = useState('');

  const enabled = ready && !reduced && !touch && fine;

  useEffect(() => {
    setReady(!reduced && !touch && fine);
  }, [reduced, touch, fine]);

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) root.setAttribute('data-cursor', 'on');
    else root.removeAttribute('data-cursor');
    return () => root.removeAttribute('data-cursor');
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const onOver = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const isPlain = Boolean(target?.closest?.('[data-cursor-plain]'));
      setOverContent(
        Boolean(
          target?.closest?.(
            'h1, h2, h3, h4, p, li, a, button, dt, dd, blockquote, figcaption, img, canvas, video, input, textarea, select, label',
          ),
        ) && !isPlain,
      );
      setOverInteractive(Boolean(target?.closest?.('a, button')) && !isPlain);
      nativeRef.current = Boolean(target?.closest?.('[data-cursor-native]'));

      const cursorEl = target?.closest?.('[data-cursor]') as HTMLElement | null;
      setHoverMode(cursorEl?.dataset.cursor || '');
    };

    window.addEventListener('pointerover', onOver, { passive: true });
    return () => window.removeEventListener('pointerover', onOver);
  }, [enabled]);

  usePointerFrame(() => {
    const el = cursorRef.current;
    if (!el) return;
    const transform = `translate3d(${pointerState.x.toFixed(1)}px, ${pointerState.y.toFixed(1)}px, 0)`;
    const visible = pointerState.live && !nativeRef.current;
    el.style.transform = transform;
    el.style.opacity = visible ? '1' : '0';

    const lens = lensRef.current;
    if (lens) {
      lens.style.transform = transform;
      lens.style.opacity = visible ? '' : '0';
    }
  }, enabled);

  if (!enabled) return null;

  const activeMode = cursor || hoverMode;
  const isExpanded = activeMode !== '' && (!overInteractive || activeMode === 'project');
  const isLensGrown = (overContent || isExpanded) && (!overInteractive || activeMode === 'project');

  return (
    <>
      <div
        ref={lensRef}
        className={`cursor-lens${isLensGrown ? ' cursor-lens--grown' : ''}`}
        aria-hidden="true"
      />
      <div ref={cursorRef} className="cursor-root" aria-hidden="true">
        <span
          className={`cursor-disc${isExpanded ? ' cursor-disc--expanded' : ''}${
            !isExpanded && isLensGrown ? ' cursor-disc--off' : ''
          }${isExpanded && activeMode ? ` cursor-disc--${activeMode}` : ''}`}
        >
          {isExpanded && activeMode === 'project' ? (
            <svg className="cursor-project-arrow" viewBox="0 0 120 112">
              <path d="M20 16 H100 V96 M20 96 L100 16" />
            </svg>
          ) : null}
          {isExpanded && activeMode !== 'project' && GLYPHS[activeMode] ? (
            <span className="cursor-glyph">{GLYPHS[activeMode]}</span>
          ) : null}
          {isExpanded && LABELS[activeMode] ? (
            <span className="cursor-label">{LABELS[activeMode]}</span>
          ) : null}
        </span>
      </div>
    </>
  );
}
