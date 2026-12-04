import type { Metadata } from 'next';
import Link from 'next/link';
import { Magnet } from '@/components/reactbits/Magnet';
import { SplitText } from '@/components/reactbits/SplitText';
import { TiltedCard } from '@/components/reactbits/TiltedCard';
import { site } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Syed Abdul Kadar — security researcher, bug bounty hunter, CTF and hackathon competitor, and network & security intern.',
  alternates: { canonical: '/about/' },
};

const focusAreas = [
  'Bug bounty & responsible disclosure',
  'Web application vulnerability testing',
  'Capture The Flag (CTF) & hackathons',
  'Network operations & security',
  'Reconnaissance & attack surface mapping',
  'Proof-of-concept documentation',
];

const highlights = [
  'Kidz Cubicle (Bug Bounty · Proof)',
  'Decko AI (Bug Bounty · Proof)',
  'Pharmafist (Bug Bounty · Proof)',
  'Carenium (Bug Bounty · Proof)',
  'Snowkingdom (Bug Bounty · Proof)',
  'Hackathon 2025 (NCSRC · IIT Madras)',
  'ByteBeat 2025 (CTF · SRM)',
  'Into the Void 2.0 (CTF · Team P4X7)',
  'Nullclass (Web Application Security)',
  'Extazee Software Solution (Network Security)',
  'DG Interns Hub (Cybersecurity Project)',
];

export default function AboutPage() {
  return (
    <section className="about container">
      <div className="about-hero">
        <div>
          <p className="meta">About · {site.location}</p>
          <SplitText
            as="h1"
            text="Security research grounded in verified disclosures, competitions, and network practice."
            trigger="mount"
            stagger={0.025}
          />
          <p className="meta" style={{ marginTop: '1.6rem' }}>
            <Magnet strength={14}>
              <Link className="link" href="/work">
                View achievements ↗
              </Link>
            </Magnet>
          </p>
        </div>
        <TiltedCard className="about-portrait" maxTilt={8}>
          <img src="/assets/about-portrait.jpg" alt={site.name} />
        </TiltedCard>
      </div>

      <div className="about-copy">
        <p>
          I&rsquo;m {site.name}, focused on offensive security testing, responsible bug bounty
          reporting, CTF competitions and hands-on networking. Every bug bounty listed in my archive
          is backed by reproducible proof and clear remediation context.
        </p>
        <p>
          Alongside independent vulnerability research, I have completed security and network
          internships and competed in team CTF and hackathon events. The common thread is
          reproducible evidence, clear impact analysis and practical remediation guidance.
        </p>
      </div>

      <div className="about-columns">
        <div>
          <h2>Details</h2>
          <ul className="about-list">
            <li>{site.name}</li>
            <li>{site.location}</li>
            <li>Bug Bounty · CTF · Hackathons · Internships</li>
            <li>
              <a className="link" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </li>
            <li>
              <a className="link" href={site.socials[1].href} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </li>
            <li>{site.availability}</li>
          </ul>
        </div>

        <div>
          <h2>Focus areas</h2>
          <ul className="about-list">
            {focusAreas.map((area) => (
              <li key={area}>{area}</li>
            ))}
          </ul>
        </div>

        <div>
          <h2>Achievements</h2>
          <ul className="clients">
            {highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
