# serhiirohachov.com — Teardown & Reconstruction Notes

Target: `https://serhiirohachov.com`
Method: static mirror of the production HTML/CSS/JS/fonts plus REA
`analyze_javascript_application` over the downloaded chunks. Live browser
automation was unnecessary because the site is a fully static export.

Analysis coverage: 18 of 19 downloaded JS files parsed, 176,541 AST nodes,
218 modules, 587 findings, 0 parse failures.

## 1. Stack

| Layer | Original |
| --- | --- |
| Framework | Next.js 15.5.20, App Router, `output: 'export'` |
| Runtime | React 19.2.0-canary |
| Language | TypeScript + CSS Modules |
| Animation | GSAP 3.15.0 with ScrollTrigger and Observer |
| Smooth scroll | Lenis |
| Hosting | nginx serving the static `out/` directory |
| Forms | FormSubmit.co (`https://formsubmit.co/<email>`) |
| Analytics | none |
| Cookies | none |
| Security headers | no CSP, no HSTS |

There is no server runtime, database, API route, session, or authentication
layer in production. Every page is pre-rendered at build time and shipped as
HTML plus hashed JS/CSS chunks.

## 2. Architecture

- The export contains pre-rendered routes for home, the work archive, project
  case studies, the notes index, note articles, about, partner, contact, the
  404 page, `sitemap.xml`, and `robots.txt`.
- Content is compiled into the page chunks at build time. The client bundle
  carries only hydration and animation logic.
- Animation is layered on top of static HTML: a preloader, an intro reveal, a
  custom cursor, marquee/ticker sections, scroll-triggered reveals, a page
  curtain for client-side navigation, and a footer snake game.
- Typography uses locally hosted Suisse Intl Trial cuts. The clone deliberately
  does not ship those trial fonts (licensing); it substitutes Instrument Serif
  and Inter with system fallbacks.
- Persistent client state is minimal and namespaced:
  - `site_preloader_complete` — skips the intro on repeat visits.
  - `serhii-snake-best-score` — footer game high score.
- The Kyiv clock is computed against `Europe/Kyiv`.
- The footer snake food spells `SERHIIROHACHOV`.
- The partner form carries a `_gotcha` honeypot field, a FormSubmit
  convention.

## 3. Data model recovered from the production payloads

| Dataset | Count |
| --- | --- |
| Projects | 38 total, 35 public, 3 founder-only |
| Short case studies | 35 |
| Long case studies | 6 |
| Field notes | 20 |
| Note article bodies | 20 (240 paragraphs, 123 headings, 65 figures, 24 galleries, 20 quotes) |
| Gallery assets downloaded | 323 images (~55 MB) |
| Inline note-body images | 23 (~3.9 MB) |

Project fields include slug, title, year, category/industry, description,
overview, role, live URL, status, featured/founder flags, display order, hero
theme, cover path, deterministic visual seed, and accent color. Case studies
split into short (platform, screens, challenge, approach, result, outcomes) and
long (about, challenge, scope, process, outcome, galleries) shapes.

Ordering rules preserved from production:

- Work archive: `108-in-se` first, then featured projects by `order`, then
  non-featured projects by `order`.
- Home features: `hiklima`, `entrevue`, `sofa-store`, `walid-arfush`.
- Notes sort by date, newest first.

Data quirks handled during extraction: literal `"$undefined"` values are
normalized to `null`, `yearNum` is numeric, seeds are an FNV-1a hash of the
slug, and sanitized note-body anchors have no `href` (the clone suppresses
their underline to match).

## 4. Security observations

The attack surface is small because the site is static. The relevant
observations are configuration and third-party exposure, not exploitable
application logic:

- No CSP and no HSTS on the production origin.
- Form submissions leave the origin for FormSubmit.co; the clone only posts
  when `NEXT_PUBLIC_FORM_EMAIL` is configured and otherwise simulates success.
- The contact email is public in markup, as intended.
- No cookies, analytics, tracking pixels, or client-side secrets were found.
- No server-side input handling exists to attack; there is no admin surface in
  the export (founder-only projects are excluded from public data).
- Note-body HTML is already sanitized in the source payload; the clone renders
  the recovered markup as-is.

## 5. Reconstruction

`portfolio-clone/` is a fresh Next.js 15.5.20 App Router project with
TypeScript and static export, not a copy of the production bundle.

- Design tokens and layout system in `app/globals.css`; note prose CSS adapted
  from the original production stylesheet (720 px measure, 1180 px figures,
  numbered `h2`, drop cap, centered quotes, 3/2-column galleries).
- Data in `lib/data/*.json`, with extraction artifacts in `tools/raw-*.json`.
- Assets in `public/` (covers, galleries, note bodies, portrait).
- Chrome: `SmoothScroll`, `Preloader`, `Nav`, `Cursor`, `PageCurtain`,
  `Grain`.
- Media: `Reveal`, `LineMask`, `CoverCanvas`, `Cover`.
- Sections: `ProjectList`, `WorkIndex`, `NotesIndex`, footer with snake game.
- Routes: `/`, `/work`, `/work/[slug]`, `/notes`, `/notes/[slug]`, `/about`,
  `/partner`, `/contact`, `/_not-found`, `sitemap.xml`, `robots.txt`.

Verification: `npm run build` emits 67 static pages into `out/`. A CDP smoke
test reports every checked route rendered, zero broken images, zero horizontal
overflow, no React hydration errors, a working mobile menu, and client-side
navigation via the curtain. A note probe confirms full article structure,
correct measures, lazy images loading after scroll, and a clean 390 px mobile
layout (15/15 images loaded on the largest article, no failures).

Run locally:

```bash
cd portfolio-clone
npm install
npm run dev      # development
npm run build    # static export to out/
```
