const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'lib/data');
const notesFile = path.join(dataDir, 'notes.json');
const notes = JSON.parse(fs.readFileSync(notesFile, 'utf8'));
const site = 'https://serhiirohachov.com';

const entityMap = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201d',
  ldquo: '\u201c',
  ndash: '\u2013',
  mdash: '\u2014',
  hellip: '\u2026',
};

function decode(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, number) => String.fromCodePoint(Number(number)))
    .replace(/&([a-z]+);/gi, (match, name) => entityMap[name.toLowerCase()] ?? match);
}

function stripTags(html) {
  return decode(html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
}

function cleanInline(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(?!\/?(?:strong|em|b|i|code|br|a)\b)[^>]*>/gi, '')
    .replace(/<(a|strong|em|b|i|code|br)\b[^>]*>/gi, '<$1>')
    .replace(/\s(href)="([^"]*)"/gi, (match, attribute, url) => {
      const clean = url.replace(site, '').replace(/^http:\/\/serhiirohachov\.com/, '');
      return ` ${attribute}="${clean}"`;
    })
    .replace(/\s+/g, ' ')
    .trim();
}

function readAttribute(attributes, name) {
  const match = new RegExp(`${name}="([^"]*)"`, 'i').exec(attributes);
  return match ? decode(match[1]) : '';
}

function imageFrom(html) {
  const match = /<img\b([^>]*)>/i.exec(html);
  if (!match) return null;
  const attributes = match[1];
  const src = readAttribute(attributes, 'src').replace(site, '');
  if (!src) return null;
  return {
    src,
    alt: readAttribute(attributes, 'alt'),
  };
}

function parseBlocks(html) {
  const blocks = [];
  const opener = /<(h2|h3|p|figure|blockquote|div)\b([^>]*)>/gi;
  let cursor = 0;
  let match;

  while ((match = opener.exec(html)) !== null) {
    if (match.index < cursor) continue;
    const tag = match[1].toLowerCase();
    const closeIndex = html.indexOf(`</${tag}>`, match.index + match[0].length);
    if (closeIndex === -1) continue;
    const inner = html.slice(match.index + match[0].length, closeIndex);
    const outerAttributes = match[2];

    if (tag === 'div') {
      cursor = closeIndex + tag.length + 3;
      if (!/class="[^"]*gallery[^"]*"/i.test(outerAttributes)) continue;
      const images = [];
      let imageMatch;
      const imageRegex = /<figure\b[^>]*>([\s\S]*?)<\/figure>/gi;
      let caption = '';
      while ((imageMatch = imageRegex.exec(inner)) !== null) {
        const figureInner = imageMatch[1];
        const image = imageFrom(figureInner);
        if (!image) continue;
        const captionMatch = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i.exec(figureInner);
        if (captionMatch) caption = cleanInline(captionMatch[1]);
        images.push(image);
      }
      if (images.length) blocks.push({ type: 'gallery', images, caption });
      continue;
    }

    cursor = closeIndex + tag.length + 3;

    if (tag === 'h2' || tag === 'h3') {
      const text = stripTags(inner);
      if (text) blocks.push({ type: 'heading', level: tag === 'h3' ? 3 : 2, text });
      continue;
    }

    if (tag === 'p') {
      const value = cleanInline(inner);
      if (value) blocks.push({ type: 'paragraph', html: value });
      continue;
    }

    if (tag === 'figure') {
      const image = imageFrom(inner);
      const captionMatch = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i.exec(inner);
      if (image) {
        blocks.push({
          type: 'figure',
          src: image.src,
          alt: image.alt,
          caption: captionMatch ? cleanInline(captionMatch[1]) : '',
        });
      }
      continue;
    }

    if (tag === 'blockquote') {
      const value = cleanInline(inner.replace(/<\/?p\b[^>]*>/gi, ' '));
      if (value) blocks.push({ type: 'quote', html: value });
    }
  }

  return blocks;
}

async function fetchText(url) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function extract(note) {
  const html = await fetchText(`${site}/notes/${note.slug}/`);

  const jsonLdMatch = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/i.exec(html);
  let jsonLd = null;
  if (jsonLdMatch) {
    try {
      jsonLd = JSON.parse(jsonLdMatch[1]);
    } catch {
      jsonLd = null;
    }
  }

  const coverMatch = /<figure class="Notes_postCover[^"]*">([\s\S]*?)<\/figure>/i.exec(html);
  const cover = coverMatch ? imageFrom(coverMatch[1]) : null;

  const proseMatch = /<div class="Notes_prose[^"]*">([\s\S]*?)<\/div><p class="Notes_signoff/i.exec(html);
  if (!proseMatch) throw new Error(`no prose for ${note.slug}`);
  const blocks = parseBlocks(proseMatch[1]);

  const projectMatch = /href="\/work\/([^/"]+)\/"/i.exec(html);

  const updated = { ...note };
  if (!updated.cover && cover?.src) updated.cover = cover.src;
  if (!updated.cover && jsonLd?.image) {
    updated.cover = String(jsonLd.image).replace(site, '');
  }
  if (!updated.project && projectMatch) updated.project = projectMatch[1];

  return {
    note: updated,
    blocks,
    meta: {
      headline: jsonLd?.headline ?? note.title,
      date: jsonLd?.datePublished ?? note.date,
      image: jsonLd?.image ?? null,
      blocks: blocks.length,
    },
  };
}

async function main() {
  const bodies = {};
  const nextNotes = [];
  const meta = [];
  let cursor = 0;
  let failed = 0;

  async function worker() {
    while (cursor < notes.length) {
      const index = cursor;
      cursor += 1;
      const note = notes[index];
      try {
        const result = await extract(note);
        bodies[note.slug] = result.blocks;
        nextNotes[index] = result.note;
        meta.push({ slug: note.slug, ...result.meta });
        console.log(
          `${index + 1}/${notes.length} ${note.slug} · ${result.blocks.length} blocks${
            result.note.cover ? '' : ' · no cover'
          }`,
        );
      } catch (error) {
        failed += 1;
        nextNotes[index] = note;
        console.log(`FAILED ${note.slug}: ${error.message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: 4 }, worker));

  fs.writeFileSync(
    path.join(dataDir, 'note-bodies.json'),
    `${JSON.stringify(bodies, null, 2)}\n`,
  );
  fs.writeFileSync(notesFile, `${JSON.stringify(nextNotes, null, 2)}\n`);
  fs.writeFileSync(
    path.join(__dirname, 'raw-note-bodies.json'),
    `${JSON.stringify({ bodies, meta }, null, 2)}\n`,
  );

  console.log(`wrote ${Object.keys(bodies).length} note bodies · failed ${failed}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
