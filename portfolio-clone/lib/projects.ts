import projectsJson from '@/lib/data/projects.json';
import caseStudiesJson from '@/lib/data/case-studies.json';
import siteJson from '@/lib/data/site.json';
import type {
  Accent,
  CaseStudyData,
  DisplayType,
  GalleryImage,
  LongCaseStudy,
  Project,
  ShortCaseStudy,
  SiteConfig,
} from '@/lib/types';

export const site = siteJson as SiteConfig;

export const allProjects = projectsJson as Project[];
export const caseStudies = caseStudiesJson as CaseStudyData;

const typeMap: Record<string, DisplayType> = {
  'kidz-cubicle': 'Bug Bounty',
  'decko-ai': 'Bug Bounty',
  pharmafist: 'Bug Bounty',
  carenium: 'Bug Bounty',
  snowkingdom: 'Bug Bounty',
  'iitm-hackathon': 'Hackathon',
  'srm-bytebeat': 'CTF',
  'into-the-void-2': 'CTF',
  'nullclass-internship': 'Internship',
  'extazee-networks': 'Internship',
  'dg-interns-hub': 'Internship',
};

export const accentPalette: Record<Accent, string> = {
  blue: '#2447FF',
  terracotta: '#D86445',
  acid: '#DFFF3F',
  violet: '#8C79FF',
  sage: '#A7B49B',
  pink: '#E5B8C2',
  graphite: '#141414',
};

export const projects = allProjects.filter((project) => !project.founder);

/** Ordered by track and display order: Bug Bounty, Hackathon, CTF, then Internships. */
export const workProjects = [...projects].sort((a, b) => a.order - b.order);

export const featuredProjects = projects
  .filter((project) => project.featured)
  .sort((a, b) => a.order - b.order)
  .slice(0, 4);

/** The home page highlights the verified bug bounty work. */
export const homeFeatured = ['kidz-cubicle', 'decko-ai', 'pharmafist', 'carenium', 'snowkingdom']
  .map((slug) => projects.find((project) => project.slug === slug))
  .filter((project): project is Project => Boolean(project));

export function getProject(slug: string): Project | undefined {
  return allProjects.find((project) => project.slug === slug);
}

export function getPublicProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function displayType(project: Project): DisplayType {
  const mapped = typeMap[project.slug];
  if (mapped) return mapped;
  if (project.categories.includes('CTF')) return 'CTF';
  if (project.categories.includes('Hackathon')) return 'Hackathon';
  if (project.categories.includes('Internship')) return 'Internship';
  return 'Bug Bounty';
}

export function rolesSummary(project: Project): string {
  return project.role.slice(0, 2).join(' · ');
}

export function accentHex(project: Project): string {
  return accentPalette[project.accent] ?? accentPalette.graphite;
}

export const projectFilters = [
  { label: 'All', value: 'all', count: projects.length },
  {
    label: 'Bug Bounty',
    value: 'Bug Bounty',
    count: projects.filter((project) => displayType(project) === 'Bug Bounty').length,
  },
  {
    label: 'CTF',
    value: 'CTF',
    count: projects.filter((project) => displayType(project) === 'CTF').length,
  },
  {
    label: 'Hackathon',
    value: 'Hackathon',
    count: projects.filter((project) => displayType(project) === 'Hackathon').length,
  },
  {
    label: 'Internships',
    value: 'Internship',
    count: projects.filter((project) => displayType(project) === 'Internship').length,
  },
].filter((filter) => filter.count > 0);

export function nextProject(slug: string): Project {
  const index = workProjects.findIndex((project) => project.slug === slug);
  return workProjects[(index + 1) % workProjects.length];
}

export function galleryFor(project: Project): GalleryImage[] {
  const curated = caseStudies.galleries[project.slug];
  if (curated?.length) return curated;

  const count = caseStudies.desktop[project.slug];
  if (count) {
    return Array.from({ length: count }, (_, index) => ({
      src: `/projects/${project.slug}/desktop-${index + 1}.jpg`,
      alt: `${project.title} — proof ${index + 1}`,
      ratio: '1440 / 900',
    }));
  }

  if (project.cover) {
    return [{ src: project.cover, alt: `${project.title} — cover`, ratio: '2000 / 1250' }];
  }

  return [];
}

export function mobileGalleryFor(project: Project): GalleryImage[] {
  const mobile = caseStudies.mobile[project.slug] ?? 0;
  const custom = caseStudies.custom[project.slug] ?? [];
  return [
    ...Array.from({ length: mobile }, (_, index) => ({
      src: `/projects/${project.slug}/mobile-${index + 1}.jpg`,
      alt: `${project.title} — mobile view ${index + 1}`,
      ratio: '9 / 19.5',
    })),
    ...custom.map((src, index) => ({
      src,
      alt: `${project.title} — artifact ${index + 1}`,
      ratio: '9 / 19.5',
    })),
  ];
}

export function shortCaseStudy(slug: string): ShortCaseStudy | undefined {
  return caseStudies.short[slug];
}

export function longCaseStudy(slug: string): LongCaseStudy | undefined {
  return caseStudies.long[slug];
}
