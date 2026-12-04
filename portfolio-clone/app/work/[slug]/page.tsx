import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Cover } from '@/components/media/Cover';
import { CaseLeadCover } from '@/components/media/CaseLeadCover';
import {
  displayType,
  galleryFor,
  getPublicProject,
  longCaseStudy,
  mobileGalleryFor,
  nextProject,
  projects,
  shortCaseStudy,
} from '@/lib/projects';

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublicProject(slug);
  if (!project) return { title: 'Project not found' };

  return {
    title: project.title,
    description: project.description,
    alternates: { canonical: `/work/${project.slug}/` },
    openGraph: {
      url: `/work/${project.slug}/`,
      title: project.title,
      description: project.description,
      images: project.cover ? [{ url: project.cover }] : undefined,
    },
  };
}

function StoryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="case-story-row">
      <div className="case-story-label">
        <h2>{label}</h2>
      </div>
      <div className="case-story-body">{children}</div>
    </div>
  );
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getPublicProject(slug);
  if (!project) notFound();

  const long = longCaseStudy(slug);
  const short = shortCaseStudy(slug);
  const gallery = galleryFor(project).slice(0, 6);
  const mobiles = mobileGalleryFor(project).slice(0, 8);
  const next = nextProject(slug);

  let host: string | null = null;
  if (project.url) {
    try {
      host = new URL(project.url).host.replace(/^www\./, '');
    } catch {
      host = project.url;
    }
  }

  const storyAbout = long?.about ?? project.overview;
  const challenge = long?.challenge ?? short?.challenge;
  const approach = long?.solution ?? short?.approach;
  const result = short?.result;
  const scope = long?.scope ?? short?.screens;
  const impact = long?.impact;
  const outcomes = short?.outcomes;
  const responsibilities = long?.responsibilities;

  return (
    <>
      <article className="case container">
        <div className="case-grid">
          <aside className="case-aside">
            <p className="meta">
              {displayType(project)} · {project.category}
            </p>
            <h1 className="case-title">{project.title}</h1>
            <p className="case-lead">{project.description}</p>
            <p className="case-overview">{project.overview}</p>

            <dl className="case-dl">
              <div className="case-dl-row">
                <dt>Target / Event</dt>
                <dd>{project.title}</dd>
              </div>
              <div className="case-dl-row">
                <dt>Year</dt>
                <dd>{project.year}</dd>
              </div>
              <div className="case-dl-row">
                <dt>Track</dt>
                <dd>{project.industry}</dd>
              </div>
              <div className="case-dl-row">
                <dt>Focus</dt>
                <dd>{project.role.join(' · ')}</dd>
              </div>
              <div className="case-dl-row">
                <dt>Verification</dt>
                <dd>
                  {project.proof ? (
                    <>
                      Proof available <span className="dev-pill">Verified</span>
                    </>
                  ) : project.status === 'live' ? (
                    'Completed'
                  ) : (
                    <>
                      In progress <span className="dev-pill"><span className="dev-dot" />WIP</span>
                    </>
                  )}
                </dd>
              </div>
              {project.url && host ? (
                <div className="case-dl-row">
                  <dt>Site</dt>
                  <dd>
                    <a className="link" href={project.url} target="_blank" rel="noreferrer">
                      {host} ↗
                    </a>
                  </dd>
                </div>
              ) : null}
            </dl>
          </aside>

          <div className="case-media">
            {gallery.length > 0 ? (
              gallery.map((image, index) =>
                index === 0 ? (
                  <CaseLeadCover
                    key={`${image.src}-${index}`}
                    project={project}
                    src={image.src}
                    alt={image.alt}
                  />
                ) : (
                  <Cover
                    key={`${image.src}-${index}`}
                    project={project}
                    src={image.src}
                    alt={image.alt}
                    ratio={image.ratio}
                  />
                ),
              )
            ) : (
              <CaseLeadCover project={project} />
            )}
          </div>
        </div>

        {mobiles.length > 0 ? (
          <section className="case-mobiles">
            <div className="case-mobiles-head">
              <h2 className="meta">Mobile screens</h2>
              <span className="meta">{mobiles.length} views</span>
            </div>
            <div className="case-mobiles-row">
              {mobiles.map((image, index) => (
                <div className="case-phone" key={`${image.src}-${index}`}>
                  <Cover project={project} src={image.src} alt={image.alt} ratio={image.ratio} />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className="case-story">
          <p className="case-story-about">{storyAbout}</p>

          {challenge ? (
            <StoryRow label="Challenge">
              <p>{challenge}</p>
            </StoryRow>
          ) : null}

          {approach ? (
            <StoryRow label={long ? 'Solution' : 'Approach'}>
              <p>{approach}</p>
            </StoryRow>
          ) : null}

          {scope && scope.length > 0 ? (
            <StoryRow label={long ? 'Scope' : 'Screens'}>
              <ul className="about-list">
                {scope.map((item) => (
                  <li className="case-tick" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </StoryRow>
          ) : null}

          {responsibilities && responsibilities.length > 0 ? (
            <StoryRow label="Responsibilities">
              <ul className="about-list">
                {responsibilities.map((item) => (
                  <li className="case-tick" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </StoryRow>
          ) : null}

          {impact && impact.length > 0 ? (
            <StoryRow label="Impact">
              <ol className="case-outcome-list">
                {impact.map((item, index) => (
                  <li className="case-outcome" key={item}>
                    <span className="case-outcome-num mono">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </StoryRow>
          ) : null}

          {outcomes && outcomes.length > 0 ? (
            <StoryRow label="Outcomes">
              <ol className="case-outcome-list">
                {outcomes.map((item, index) => (
                  <li className="case-outcome" key={item}>
                    <span className="case-outcome-num mono">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </StoryRow>
          ) : null}

          {result ? (
            <StoryRow label="Result">
              <p>{result}</p>
            </StoryRow>
          ) : null}

          {long?.engagement ? (
            <StoryRow label="Engagement">
              <p>{long.engagement}</p>
            </StoryRow>
          ) : null}
        </section>
      </article>

      <section className="case-next">
        <div className="container">
          <Link className="case-next-link" href={`/work/${next.slug}`} data-cursor="project">
            <div>
              <span className="case-next-label meta">Next achievement</span>
              <span className="case-next-title">{next.title}</span>
              <div className="case-next-meta">
                <span>{displayType(next)}</span>
                <span>{next.year}</span>
              </div>
            </div>
            <div className="case-next-media">
              <Cover project={next} ratio="4 / 3" />
            </div>
          </Link>

          <div className="case-all">
            <span>
              {next.title} · {next.category}
            </span>
            <Link className="link" href="/work">
              All achievements ↗
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
