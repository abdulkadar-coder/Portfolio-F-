import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MotionProvider, PageShell } from '@/components/chrome/MotionProvider';
import { Preloader } from '@/components/chrome/Preloader';
import { SmoothScroll } from '@/components/chrome/SmoothScroll';
import { Cursor } from '@/components/chrome/Cursor';
import { PageCurtain } from '@/components/chrome/PageCurtain';
import { CoverFlight } from '@/components/chrome/CoverFlight';
import { Grain } from '@/components/chrome/Grain';
import { Nav } from '@/components/chrome/Nav';
import { Footer } from '@/components/footer/Footer';
import { site } from '@/lib/projects';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.role}`,
    template: `%s — ${site.name}`,
  },
  description:
    'Cybersecurity portfolio of Syed Abdul Kadar — verified bug bounty disclosures, Capture The Flag (CTF) competitions, and network & security engineering internships.',
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  keywords: [
    'Syed Abdul Kadar',
    'Bug Bounty',
    'Capture The Flag',
    'CTF',
    'Cybersecurity',
    'Network Security',
    'Vulnerability Research',
    'Security Internships',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: site.url,
    siteName: site.name,
    title: `${site.name} — ${site.role}`,
    description:
      'Verified bug bounty disclosures, CTF competitions, and network & security internships by Syed Abdul Kadar.',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${site.name} — ${site.role}`,
    description:
      'Verified bug bounty disclosures, CTF competitions, and network & security internships by Syed Abdul Kadar.',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f2f2f0' },
    { media: '(prefers-color-scheme: dark)', color: '#171717' },
  ],
  colorScheme: 'light',
};

const preloaderScript = `
try {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var seen = sessionStorage.getItem('site_preloader_complete');
  if (reduced || seen === 'true') document.documentElement.setAttribute('data-nointro', '');
} catch (error) {}
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/suisse/suisse-regular.otf"
          as="font"
          type="font/otf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/instrument-serif/instrument-serif-regular-b.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: preloaderScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <MotionProvider>
          <SmoothScroll />
          <Nav />
          <PageShell>
            <main id="main">{children}</main>
          </PageShell>
          <Footer />
          <Cursor />
          <Grain />
          <CoverFlight />
          <PageCurtain />
          <Preloader />
        </MotionProvider>
      </body>
    </html>
  );
}
