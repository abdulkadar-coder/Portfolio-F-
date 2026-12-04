# Syed Abdul Kadar — Security Portfolio

A static portfolio for security research, bug bounty disclosures, CTF and hackathon
results, and security internships. Built with Next.js 15 (App Router), GSAP and Lenis,
exported as plain HTML/CSS/JS for deployment anywhere.

## Stack

- **Next.js 15** with `output: 'export'` and `trailingSlash: true`
- **GSAP** + ScrollTrigger for motion
- **Lenis** for smooth scrolling
- Local React Bits-inspired primitives (`components/reactbits`)
- No database, API routes, or server runtime required

## Local development

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Build and preview

```bash
npm run build
npm run preview
```

`npm run build` writes the complete static site to `out/`.
`npm run preview` serves that folder at <http://localhost:4173>.

## Deployment

The `out/` directory is the deployable artifact. There is no server component to run.

### Vercel

Import the repository and keep the detected Next.js settings. Build command:
`npm run build`. Vercel serves the exported `out/` directory.

### Netlify

`netlify.toml` is included:

- Build command: `npm run build`
- Publish directory: `out`
- Node: 22

You can also drag the generated `out/` folder into Netlify Drop.

### GitHub Pages

Publish the contents of `out/` (for example with an Actions workflow or the `gh-pages`
branch). The project includes `public/.nojekyll`, and `trailingSlash: true` means every
route is written as `route/index.html`, so directory URLs work without rewrites.

## Content and assets

| What | Where |
| --- | --- |
| Site URL, email, LinkedIn, navigation | `lib/data/site.json` |
| Security note metadata | `lib/data/notes.json` |
| Note article bodies | `lib/data/note-bodies.json` |
| Achievements | `lib/data/projects.json` |
| Case-study galleries | `lib/data/case-studies.json` |
| Note/proof images | `public/notes/<slug>/` |
| Portrait | `public/assets/about-portrait.jpg` |
| Fonts | `public/fonts/` |

The Kidz Cubicle proof image is stored at
`public/notes/kidz-cubicle/price-manipulation-report.png` and is used as the note cover,
the in-article evidence figure, the work-page lead image, and the Open Graph image.

Before publishing, confirm `url` in `lib/data/site.json` matches the production domain.
It is currently `https://syedabdulkadar.dev`; canonical URLs, `robots.txt`, and
`sitemap.xml` all derive from it.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

`npm run smoke` runs the optional headless-browser check against the preview server
(`npm run preview` must be running first).
