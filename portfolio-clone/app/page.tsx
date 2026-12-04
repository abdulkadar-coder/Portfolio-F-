import type { Metadata } from 'next';
import Link from 'next/link';
import { LineMask } from '@/components/media/LineMask';
import { Reveal } from '@/components/media/Reveal';
import { CountUp } from '@/components/reactbits/CountUp';
import { Magnet } from '@/components/reactbits/Magnet';
import { ScrollVelocity } from '@/components/reactbits/ScrollVelocity';
import { SplitText } from '@/components/reactbits/SplitText';
import { ProjectList } from '@/components/sections/ProjectList';
import { homeFeatured, projects, site } from '@/lib/projects';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function HomePage() {
  return (
    <>
      <section className="hero container" data-section-theme="light">
        <div className="hero-top">
          <p className="meta hero-status">
            {site.availability} · {site.portfolioYears}
          </p>
          <p className="meta">{site.role}</p>
        </div>

        <LineMask
          as="h1"
          className="hero-title"
          trigger="mount"
          delay={0.3}
          lines={['Finding flaws', 'before they become', 'real-world', 'incidents.']}
        />

        <Reveal className="hero-bottom" y={18} delay={0.9}>
          <div className="hero-copy">
            <p>
              I&rsquo;m {site.name} — working across verified bug bounty disclosures, CTF
              competitions and hands-on security internships so digital systems stay{' '}
              <em>resilient</em> under pressure.
            </p>
          </div>
          <div className="hero-aside">
            <p className="meta">{site.location} · Open to security opportunities</p>
            <a className="hero-scroll" href="#work" data-cursor="view">
              Scroll to achievements
            </a>
          </div>
        </Reveal>
      </section>

      <ScrollVelocity
        items={[
          'Bug bounty',
          'CTF competitions',
          'Hackathons',
          'Security internships',
          'Responsible disclosure',
        ]}
      />

      <section id="work" className="home-featured container" data-section-theme="light">
        <Reveal>
          <div className="section-head">
            <SplitText as="h2" text="Selected achievements" trigger="scroll" />
            <p>
              Verified bug bounty submissions with archived proof, alongside CTF, hackathon and
              internship work in the full archive.
            </p>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <ProjectList projects={homeFeatured} />
        </Reveal>

        <div className="case-all">
          <span>
            <CountUp value={projects.length} /> documented achievements in the archive
          </span>
          <Link className="link" href="/work" data-cursor="view">
            View all achievements ↗
          </Link>
        </div>
      </section>

      <section className="home-cta container" data-section-theme="light">
        <h2>
          Looking for someone who thinks like an <em>attacker?</em>
        </h2>
        <div>
          <p className="meta" style={{ marginBottom: '1rem' }}>
            Bug bounty · CTF · Hackathons · Internships · Security research
          </p>
          <Magnet strength={22}>
            <Link className="button button--solid" href="/contact" data-cursor="view">
              Start a conversation <span aria-hidden="true">↗</span>
            </Link>
          </Magnet>
        </div>
      </section>
    </>
  );
}
