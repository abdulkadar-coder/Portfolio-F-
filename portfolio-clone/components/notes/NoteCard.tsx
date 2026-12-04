import Link from 'next/link';
import type { Note } from '@/lib/types';
import { Cover } from '@/components/media/Cover';

export function NoteCard({ note, priority = false }: { note: Note; priority?: boolean }) {
  return (
    <Link className="note-card" href={`/notes/${note.slug}`} data-cursor="view">
      <div className="note-card-media">
        <Cover
          src={note.cover}
          alt={note.title}
          ratio="16 / 10"
          priority={priority}
          label={note.type}
          accent={note.tint ?? undefined}
        />
      </div>
      <div className="note-card-meta">
        <span>{note.formattedDate}</span>
        <span>{note.minutes} min read</span>
      </div>
      <h2 className="note-card-title">{note.title}</h2>
      <p className="note-card-desc">{note.description}</p>
      <div className="note-tags">
        {note.tags.map((tag) => (
          <span key={tag} className="note-tag">
            {tag}
          </span>
        ))}
      </div>
    </Link>
  );
}
