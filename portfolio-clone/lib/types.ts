export type Accent = 'blue' | 'terracotta' | 'acid' | 'violet' | 'sage' | 'pink' | 'graphite';

export type ProjectStatus = 'live' | 'in-development';

export type DisplayType = 'Bug Bounty' | 'CTF' | 'Hackathon' | 'Internship';

export interface Project {
  id: number;
  slug: string;
  title: string;
  year: string;
  yearNum: number;
  category: string;
  industry: string;
  categories: string[];
  description: string;
  overview: string;
  role: string[];
  url?: string;
  status: ProjectStatus;
  proof?: boolean;
  featured: boolean;
  founder: boolean;
  order: number;
  hero: 'light' | 'dark';
  cover?: string;
  seed: number;
  accent: Accent;
}

export interface GalleryImage {
  src: string;
  alt: string;
  ratio: string;
}

export interface ShortCaseStudy {
  platform: string;
  screens: string[];
  challenge: string;
  approach: string;
  result: string;
  outcomes: string[];
}

export interface LongCaseStudy {
  about: string;
  challenge: string;
  scope: string[];
  responsibilities: string[];
  solution: string;
  impact: string[];
  engagement: string;
}

export interface CaseStudyData {
  galleries: Record<string, GalleryImage[]>;
  desktop: Record<string, number>;
  mobile: Record<string, number>;
  custom: Record<string, string[]>;
  short: Record<string, ShortCaseStudy>;
  long: Record<string, LongCaseStudy>;
}

export type NoteType =
  | 'Website'
  | 'Store'
  | 'Platform'
  | 'Personal site'
  | 'App'
  | 'Process'
  | 'Security'
  | 'CTF'
  | 'Hackathon'
  | 'Internship';

export interface Note {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  project: string | null;
  cover: string | null;
  phone: string | null;
  tint: string | null;
  plainCover: boolean;
  minutes: number;
  formattedDate: string;
  type: NoteType;
}

export type NoteBlock =
  | { type: 'paragraph'; html: string }
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'figure'; src: string; alt: string; caption: string; narrow?: boolean }
  | {
      type: 'gallery';
      images: Array<{ src: string; alt: string }>;
      caption: string;
    }
  | { type: 'list'; items: string[] }
  | {
      type: 'summary';
      title: string;
      html: string;
      facts: Array<{ label: string; value: string }>;
    }
  | { type: 'steps'; items: string[] }
  | { type: 'quote'; html: string };

export interface SiteConfig {
  name: string;
  role: string;
  url: string;
  email: string;
  location: string;
  availability: string;
  portfolioYears: string;
  socials: Array<{ label: string; value: string; href: string }>;
  nav: Array<{ label: string; href: string }>;
}
