import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Cover } from '@/components/media/Cover';
import { NoteBody } from '@/components/notes/NoteBody';
import { NoteCard } from '@/components/notes/NoteCard';
import { displayType, getPublicProject } from '@/lib/projects';
import { getNote, noteBlocks, notes, relatedNotes } from '@/lib/notes';
import { site } from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return { title: 'Note not found' };

  return {
    title: note.title,
    description: note.description,
    alternates: { canonical: `/notes/${note.slug}/` },
    openGraph: {
      type: 'article',
      url: `/notes/${note.slug}/`,
      title: note.title,
      description: note.description,
      publishedTime: note.date,
      images: note.cover ? [{ url: note.cover }] : undefined,
    },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const blocks = noteBlocks(note.slug);
  const related = relatedNotes(note.slug, 3);
  const project = note.project ? getPublicProject(note.project) : undefined;

  return (
    <article className="note-page">
      <span className="note-progress" aria-hidden="true" />

      <div className="note-post">
        <header className="note-head">
          <Link className="note-back meta" href="/notes">
            ← Field notes
          </Link>
          <p className="note-meta mono">
            <span>{note.formattedDate}</span>
            <span>{note.minutes} min read</span>
            {note.tags.map((tag) => (
              <span key={tag} className="note-tag">
                {tag}
              </span>
            ))}
          </p>
          <h1>{note.title}</h1>
          <p className="note-head-lead">{note.description}</p>
        </header>

        <div className="note-cover">
          {note.cover ? (
            <img src={note.cover} alt={note.title} decoding="async" fetchPriority="high" />
          ) : (
            <Cover alt={note.title} ratio="16 / 9" priority accent={note.tint ?? '#2447FF'} />
          )}
        </div>

        {blocks.length > 0 ? (
          <div className="note-prose">
            <NoteBody blocks={blocks} />
          </div>
        ) : (
          <p className="note-prose note-prose--empty">
            The full article is being prepared. In the meantime, the project itself is in the work
            archive.
          </p>
        )}

        <p className="note-signoff mono">— {site.name}</p>

        <footer className="note-postfoot">
          {project ? (
            <Link
              className="note-footcard"
              href={`/work/${project.slug}`}
              data-cursor="project"
            >
              {project.cover ? (
                <span className="note-foot-media">
                  <img src={project.cover} alt="" loading="lazy" decoding="async" />
                </span>
              ) : null}
              <span className="note-foot-label meta">The project</span>
              <span className="note-foot-title">{project.title}</span>
              <span className="note-foot-desc">{project.description}</span>
              <span className="note-foot-go meta">
                {displayType(project)} · Read the case study ↗
              </span>
            </Link>
          ) : null}

          <Link className="note-footcard note-footcard--text" href="/notes">
            <span className="note-foot-label meta">Keep reading</span>
            <span className="note-foot-title">All field notes</span>
            <span className="note-foot-desc">
              Security findings in plain language — the flaw, the impact, and the fix.
            </span>
            <span className="note-foot-go meta">Back to the index ↗</span>
          </Link>
        </footer>
      </div>

      <section className="related container">
        <h2>Related notes</h2>
        <div className="notes-grid">
          {related.map((item) => (
            <NoteCard key={item.slug} note={item} />
          ))}
        </div>
      </section>
    </article>
  );
}
