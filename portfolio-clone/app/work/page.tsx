import type { Metadata } from 'next';
import { SplitText } from '@/components/reactbits/SplitText';
import { WorkIndex } from '@/components/sections/WorkIndex';
import { WorkStats } from '@/components/sections/WorkStats';
import { displayType, projects, site } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'Achievements',
  description:
    'Bug bounty disclosures, CTF and hackathon participation, and security internships by Syed Abdul Kadar, documented with proof and clear write-ups.',
  alternates: { canonical: '/work/' },
};

export default function WorkPage() {
  const bugBounties = projects.filter((project) => displayType(project) === 'Bug Bounty').length;
  const ctfs = projects.filter((project) => displayType(project) === 'CTF').length;
  const hackathons = projects.filter((project) => displayType(project) === 'Hackathon').length;
  const internships = projects.filter((project) => displayType(project) === 'Internship').length;

  const stats = [
    { label: 'Documented', value: projects.length },
    { label: 'Bug bounties', value: bugBounties },
    { label: 'CTF & hackathons', value: ctfs + hackathons },
    { label: 'Internships', value: internships },
  ];

  return (
    <>
      <section className="page-head container">
        <div className="page-head-grid">
          <div>
            <p className="meta">Archive · {site.portfolioYears}</p>
            <SplitText as="h1" text="Achievements" mode="chars" trigger="mount" stagger={0.035} />
          </div>
          <p className="page-head-lead">
            Verified bug bounty disclosures, CTF and hackathon competitions, and hands-on security
            internships — documented with reproducible proof and clear write-ups.
          </p>
        </div>
      </section>

      <section className="archive container">
        <WorkStats stats={stats} />
        <WorkIndex />
        <div className="case-all">
          <span>{projects.length} documented achievements</span>
          <span className="meta">
            {bugBounties} bug bounties · {ctfs} CTFs · {hackathons} hackathon · {internships}{' '}
            internships
          </span>
        </div>
      </section>
    </>
  );
}
