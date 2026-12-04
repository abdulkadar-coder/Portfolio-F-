'use client';

import { useEffect, useState } from 'react';
import type { Project } from '@/lib/types';
import { accentHex } from '@/lib/projects';
import { CoverCanvas } from './CoverCanvas';

type CoverProps = {
  project?: Project;
  src?: string | null;
  alt?: string;
  ratio?: string;
  label?: string;
  shade?: boolean;
  className?: string;
  priority?: boolean;
  seed?: number;
  accent?: string;
};

function hashString(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) || 1;
}

export function Cover({
  project,
  src,
  alt,
  ratio = '4 / 3',
  label,
  shade = false,
  className = '',
  priority = false,
  seed,
  accent,
}: CoverProps) {
  const resolvedSrc = src ?? project?.cover ?? null;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  const resolvedSeed = seed ?? project?.seed ?? hashString(resolvedSrc ?? alt ?? 'cover');
  const resolvedAccent = project ? accentHex(project) : accent ?? '#2447FF';
  const resolvedAlt = alt ?? (project ? `${project.title} — cover` : 'Project cover');

  return (
    <div
      className={`cover${shade ? ' cover--shade' : ''}${className ? ` ${className}` : ''}`}
      style={{ aspectRatio: ratio }}
    >
      {resolvedSrc && !failed ? (
        <img
          src={resolvedSrc}
          alt={resolvedAlt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setFailed(true)}
        />
      ) : (
        <CoverCanvas seed={resolvedSeed} accent={resolvedAccent} />
      )}
      {label ? <span className="cover-label">{label}</span> : null}
    </div>
  );
}
