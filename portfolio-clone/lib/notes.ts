import notesJson from '@/lib/data/notes.json';
import bodiesJson from '@/lib/data/note-bodies.json';
import type { Note, NoteBlock, NoteType } from '@/lib/types';

/**
 * The notes index keeps the security write-ups only. Competition and
 * internship entries live in the achievements archive at /work.
 */
export const notes = (notesJson as Note[])
  .filter((note) => note.type === 'Security')
  .slice()
  .sort((a, b) => b.date.localeCompare(a.date));

const noteBodies = bodiesJson as Record<string, NoteBlock[]>;

const typeLabels: Record<NoteType, string> = {
  Website: 'Websites',
  Store: 'Stores',
  Platform: 'Platforms',
  'Personal site': 'Personal sites',
  App: 'Apps',
  Process: 'Process',
  Security: 'Security',
  CTF: 'CTF',
  Hackathon: 'Hackathon',
  Internship: 'Internships',
};

type NoteFilter = { label: string; value: 'all' | NoteType; count: number };

const baseFilters: NoteFilter[] = [
  { label: 'All', value: 'all', count: notes.length },
  ...(Object.keys(typeLabels) as NoteType[]).map((type) => ({
    label: typeLabels[type],
    value: type,
    count: notes.filter((note) => note.type === type).length,
  })),
];

export const noteFilters: NoteFilter[] = baseFilters.filter(
  (item) => item.value === 'all' || item.count > 0,
);

export function getNote(slug: string): Note | undefined {
  return notes.find((note) => note.slug === slug);
}

export function relatedNotes(slug: string, limit = 3): Note[] {
  const note = getNote(slug);
  if (!note) return notes.slice(0, limit);
  const scored = notes
    .filter((candidate) => candidate.slug !== slug)
    .map((candidate) => ({
      note: candidate,
      score: candidate.tags.filter((tag) => note.tags.includes(tag)).length * 2 +
        (candidate.type === note.type ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score || b.note.date.localeCompare(a.note.date));
  return scored.slice(0, limit).map((item) => item.note);
}

type Section = { heading: string; body: string[] };

/** Real article blocks extracted from the production notes. */
export function noteBlocks(slug: string): NoteBlock[] {
  return noteBodies[slug] ?? [];
}

/**
 * Fallback scaffold for any note whose production body could not be
 * extracted. Every current note has real blocks, so this stays unused unless
 * the data changes.
 */
export function noteSections(note: Note): Section[] {
  const subject = note.title.toLowerCase();
  const lead = note.description;
  return [
    {
      heading: 'The short version',
      body: [
        lead,
        `This note belongs to the ${note.type.toLowerCase()} side of the work. It is less a case study than a record of one decision that changed how the project was built.`,
      ],
    },
    {
      heading: 'What the work asked for',
      body: [
        `The project behind “${note.title}” had a clear constraint: the interface could not be the point. The point was ${subject.includes('app') ? 'how the product behaves between sessions' : 'whether the thing worked after the launch post was over'}.`,
        `That usually means starting with the parts nobody photographs — content structure, performance budgets, the path through a form, the state after a failed request — and only then deciding what the surface should look like.`,
      ],
    },
    {
      heading: 'What I would repeat',
      body: [
        'Build the smallest version that can be tested against the real job, then let the visual system grow from what survives. It is slower at the start and much faster at the end.',
        `The ${note.type === 'Process' ? 'process' : 'result'} is not a template. It is a set of decisions that can be explained, handed over and changed without starting again.`,
      ],
    },
  ];
}
