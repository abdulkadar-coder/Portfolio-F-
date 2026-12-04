'use client';

import { useMemo, useState } from 'react';
import type { NoteType } from '@/lib/types';
import { noteFilters, notes } from '@/lib/notes';
import { Reveal } from '@/components/media/Reveal';
import { NoteCard } from '@/components/notes/NoteCard';
import { SpotlightCard } from '@/components/reactbits/SpotlightCard';

type FilterValue = 'all' | NoteType;

export function NotesIndex() {
  const [filter, setFilter] = useState<FilterValue>('all');

  const visible = useMemo(() => {
    if (filter === 'all') return notes;
    return notes.filter((note) => note.type === filter);
  }, [filter]);

  return (
    <div>
      <div className="filters" role="group" aria-label="Filter notes by type">
        {noteFilters.map((item) => (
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

      <div className="notes-grid">
        {visible.map((note, index) => (
          <Reveal key={note.slug} as="article" y={24}>
            <SpotlightCard className="note-spotlight">
              <NoteCard note={note} priority={index < 2} />
            </SpotlightCard>
          </Reveal>
        ))}
      </div>

      {visible.length === 0 ? <p className="empty-state">No notes here yet.</p> : null}
    </div>
  );
}
