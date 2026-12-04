'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { DisplayType, Project } from '@/lib/types';
import { displayType, projectFilters, workProjects } from '@/lib/projects';
import { pointerState, startCoverFlight, usePointerFrame } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';
import { Cover } from '@/components/media/Cover';

type FilterValue = 'all' | DisplayType;

export function WorkIndex() {
  const { setCursor, touch, reduced } = useMotion();
  const [filter, setFilter] = useState<FilterValue>('all');
  const [hovered, setHovered] = useState<Project | null>(null);
  const [mounted, setMounted] = useState(false);
  const floatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visible = useMemo(() => {
    if (filter === 'all') return workProjects;
    return workProjects.filter((project) => displayType(project) === filter);
  }, [filter]);

  usePointerFrame(() => {
    const el = floatRef.current;
    if (!el) return;
    const width = el.offsetWidth || 300;
    const height = el.offsetHeight || 190;
    const x = Math.min(pointerState.x + 36, window.innerWidth - width - 20);
    const y = Math.max(16, Math.min(pointerState.y - height / 2, window.innerHeight - height - 16));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  }, Boolean(hovered) && !touch && !reduced);

  return (
    <div>
      <div className="filters" role="group" aria-label="Filter achievements by category">
        {projectFilters.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`filter${filter === item.value ? ' is-on' : ''}`}
            aria-pressed={filter === item.value}
            onClick={() => setFilter(item.value as FilterValue)}
          >
            {item.label}
            <span className="filter-count mono">{item.count}</span>
          </button>
        ))}
      </div>

      <div
        className="work-list"
        onMouseLeave={() => {
          setHovered(null);
          if (!touch) setCursor('');
        }}
      >
        {visible.map((project, index) => (
          <Link
            key={project.slug}
            href={`/work/${project.slug}`}
            className="work-row"
            data-cursor="view"
            data-flight-link=""
            onMouseEnter={() => {
              setHovered(project);
              if (!touch) setCursor('view');
            }}
            onMouseLeave={() => {
              setHovered(null);
              if (!touch) setCursor('');
            }}
            onFocus={() => setHovered(project)}
            onClick={() => {
              if (!reduced && !touch && floatRef.current) {
                startCoverFlight(project.slug, floatRef.current);
              }
            }}
          >
            <span className="work-meta mono">{String(index + 1).padStart(2, '0')}</span>
            <span className="work-title-cell">
              <span className="work-title">
                {project.title}
                {project.proof ? (
                  <span className="featured-live-tag">
                    <i className="featured-live-dot" aria-hidden="true" />
                    Proof
                  </span>
                ) : null}
              </span>
              <span className="work-desc">{project.description}</span>
            </span>
            <span className="work-meta">
              {displayType(project)} · {project.year}
            </span>
            <span className="work-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
        ))}

        {visible.length === 0 ? (
          <p className="empty-state">Nothing in this category yet.</p>
        ) : null}
      </div>

      {mounted
        ? createPortal(
            <div
              ref={floatRef}
              className={`work-preview${hovered ? ' is-on' : ''}`}
              aria-hidden="true"
            >
              {hovered ? (
                <span className="work-preview-inner" data-flight="">
                  <Cover key={hovered.slug} project={hovered} ratio="16 / 10" priority />
                </span>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
