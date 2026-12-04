import type { Metadata } from 'next';
import { PartnerForm } from '@/components/forms/PartnerForm';
import { site } from '@/lib/projects';

export const metadata: Metadata = {
  title: 'Partner',
  description:
    'A senior design and engineering partner for studios with more work than capacity, teams that need a build partner, and founders shipping their first serious product.',
  alternates: { canonical: '/partner/' },
};

export default function PartnerPage() {
  return (
    <section className="form-page container">
      <div className="form-layout">
        <div className="form-intro">
          <p className="meta">Partner · {site.availability}</p>
          <h1>Bring the build to someone who has done it before.</h1>
          <p>
            I work with studios, agencies and in-house teams as a senior design and engineering
            partner — taking on the work that needs both a clear interface and a reliable build,
            without adding another layer of management.
          </p>
          <ul className="about-list">
            <li className="case-tick">White-label builds under your studio&rsquo;s name</li>
            <li className="case-tick">Extra senior capacity for launch periods</li>
            <li className="case-tick">Design systems and front-end foundations</li>
            <li className="case-tick">Platform, commerce and content architecture</li>
            <li className="case-tick">A calm handover, documented and explained</li>
          </ul>
          <p className="meta" style={{ marginTop: '1rem' }}>
            Prefer email?{' '}
            <a className="link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
        </div>

        <PartnerForm />
      </div>
    </section>
  );
}
