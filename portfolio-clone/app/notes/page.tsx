import type { Metadata } from 'next';
import { NotesIndex } from '@/components/sections/NotesIndex';
import { notes } from '@/lib/notes';

export const metadata: Metadata = {
  title: 'Field notes',
  description:
    'Security findings explained in plain language — the flaw, the impact, and the fix, written from the work itself.',
  alternates: { canonical: '/notes/' },
};

export default function NotesPage() {
  return (
    <>
      <section className="page-head container">
        <div className="page-head-grid">
          <div>
            <p className="meta">Field notes · {notes.length} entries</p>
            <h1>
              Work, examined <em>closely.</em>
            </h1>
          </div>
          <p className="page-head-lead">
            Security findings in plain language — the flaw, the impact, and the fix, written from
            the work itself.
          </p>
        </div>
      </section>

      <section className="archive container">
        <NotesIndex />
      </section>
    </>
  );
}
