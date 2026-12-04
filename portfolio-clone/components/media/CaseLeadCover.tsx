'use client';

import { useEffect, useRef } from 'react';
import type { Project } from '@/lib/types';
import { landCoverFlight } from '@/lib/motion';
import { Cover } from './Cover';

type CaseLeadCoverProps = {
  project: Project;
  src?: string;
  alt?: string;
};

export function CaseLeadCover({ project, src, alt }: CaseLeadCoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    landCoverFlight(project.slug, el);
  }, [project.slug]);

  return (
    <div ref={ref} className="case-shot-reveal">
      <Cover project={project} src={src} alt={alt} ratio="16 / 10" priority shade />
    </div>
  );
}

