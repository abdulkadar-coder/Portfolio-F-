'use client';

import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import type { Project } from '@/lib/types';
import { accentHex, displayType, rolesSummary } from '@/lib/projects';
import { useMotion } from '@/components/chrome/MotionProvider';
import { Reveal } from '@/components/media/Reveal';

export function ProjectList({ projects }: { projects: Project[] }) {
  const { setCursor, touch } = useMotion();
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <ul
      className="featured-list"
      onMouseLeave={() => {
        setHovered(null);
        if (!touch) setCursor('');
      }}
    >
      {projects.map((project, index) => {
        const isDimmed = hovered !== null && hovered !== index;
        return (
          <li key={project.slug}>
            <Reveal y={18} start="top 94%">
              <Link
                href={`/work/${project.slug}`}
                className={`featured-row${isDimmed ? ' is-dim' : ''}`}
                style={{ '--project-accent': accentHex(project) } as CSSProperties}
                data-cursor="project"
                onMouseEnter={() => {
                  setHovered(index);
                  if (!touch) setCursor('project');
                }}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                aria-label={`${project.title} — ${displayType(project)}, ${project.year}`}
              >
                <span className="featured-num mono">{String(index + 1).padStart(2, '0')}</span>
                <svg className="featured-arc" viewBox="0 0 14 44" aria-hidden="true">
                  <path
                    d="M7 4 Q10 4 10 9 L10 18 Q10 22 12 22 Q10 22 10 26 L10 35 Q10 40 7 40"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="featured-title-cell">
                  <span className="featured-title">
                    {project.title}
                    {project.proof ? (
                      <span className="featured-live-tag">
                        <i className="featured-live-dot" aria-hidden="true" />
                        Proof
                      </span>
                    ) : null}
                  </span>
                  <span className="featured-desc">{project.description}</span>
                </span>
                <span className="featured-meta-stack">
                  <span className="featured-type meta">{displayType(project)}</span>
                  <span className="featured-contrib meta">{rolesSummary(project)}</span>
                </span>
                <span className="featured-arrow" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}
