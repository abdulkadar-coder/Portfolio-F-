'use client';

import Link from 'next/link';
import { site } from '@/lib/projects';
import { useMagnetic } from '@/lib/motion';
import { useMotion } from '@/components/chrome/MotionProvider';
import { FooterSnake } from './FooterSnake';

export function Footer() {
  const { setCursor, touch, fine } = useMotion();
  const arrowRef = useMagnetic<HTMLSpanElement>(20, fine && !touch);

  return (
    <footer className="footer container" data-section-theme="dark">
      <div className="footer-grid">
        <div className="footer-cta">
          <Link
            href="/contact"
            className="footer-cta-link"
            data-cursor="arrow"
            onMouseEnter={() => {
              if (!touch) setCursor('arrow');
            }}
            onMouseLeave={() => {
              if (!touch) setCursor('');
            }}
          >
            <h2>
              Let&rsquo;s secure something <em>that matters.</em>
            </h2>
            <span ref={arrowRef} className="footer-cta-arrow" aria-hidden="true">
              ↗
            </span>
          </Link>
          <a className="footer-email" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
        <FooterSnake />
      </div>

      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {site.name} · {site.location}
        </span>
        <nav aria-label="Footer">
          {site.nav.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          {site.socials.map((social) => (
            <a key={social.href} href={social.href}>
              {social.label}
            </a>
          ))}
        </nav>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}
