import type { MetadataRoute } from 'next';
import { notes } from '@/lib/notes';
import { projects, site } from '@/lib/projects';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const base = site.url;

  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'monthly', priority: 1 },
    { url: `${base}/work/`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${base}/notes/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/about/`, lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
    { url: `${base}/partner/`, lastModified: now, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${base}/contact/`, lastModified: now, changeFrequency: 'yearly', priority: 0.7 },
  ];

  const work: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${base}/work/${project.slug}/`,
    lastModified: now,
    changeFrequency: 'yearly',
    priority: 0.7,
  }));

  const fieldNotes: MetadataRoute.Sitemap = notes.map((note) => ({
    url: `${base}/notes/${note.slug}/`,
    lastModified: new Date(note.date),
    changeFrequency: 'yearly',
    priority: 0.6,
  }));

  return [...pages, ...work, ...fieldNotes];
}
