import type { Metadata } from 'next';
import { ContactForm } from '@/components/forms/ContactForm';
import { site } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Syed Abdul Kadar regarding bug bounty disclosures, security roles, CTF collaborations, or networking internships.',
  alternates: { canonical: '/contact/' },
};

export default function ContactPage() {
  return (
    <section className="form-page container">
      <div className="form-layout">
        <div className="form-intro">
          <p className="meta">Contact · {site.availability}</p>
          <h1>Tell me what needs to work.</h1>
          <p>
            A useful first message is short: what you are building, who it is for, and what has to
            change. If the fit is right, the next step is a call — not a proposal deck.
          </p>

          <div className="contact-aside">
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <a className="link" href={site.socials[1].href} target="_blank" rel="noreferrer">
              LinkedIn ↗
            </a>
            <p className="meta">
              {site.location} · {site.portfolioYears}
            </p>
          </div>

          <ul className="about-list">
            <li className="case-tick">Bug bounty &amp; responsible vulnerability disclosure</li>
            <li className="case-tick">Web application security testing</li>
            <li className="case-tick">Capture The Flag (CTF) collaborations</li>
            <li className="case-tick">Networking &amp; cybersecurity internships / roles</li>
          </ul>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
