const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const studies = require(path.join(root, 'lib/data/case-studies.json'));
const notes = require(path.join(root, 'lib/data/notes.json'));
const noteBodies = require(path.join(root, 'lib/data/note-bodies.json'));
const projects = require(path.join(root, 'lib/data/projects.json'));
const site = 'https://serhiirohachov.com';

const assets = new Set();
for (const project of projects) {
  if (project.cover) assets.add(project.cover);
}
for (const gallery of Object.values(studies.galleries)) {
  for (const image of gallery) assets.add(image.src);
}
for (const [slug, count] of Object.entries(studies.desktop)) {
  for (let index = 1; index <= count; index += 1) {
    assets.add(`/projects/${slug}/desktop-${index}.jpg`);
  }
}
for (const [slug, count] of Object.entries(studies.mobile)) {
  for (let index = 1; index <= count; index += 1) {
    assets.add(`/projects/${slug}/mobile-${index}.jpg`);
  }
}
for (const list of Object.values(studies.custom)) {
  for (const src of list) assets.add(src);
}
for (const note of notes) {
  if (note.cover) assets.add(note.cover);
}
for (const blocks of Object.values(noteBodies)) {
  for (const block of blocks) {
    if (block.type === 'figure' && block.src) assets.add(block.src);
    if (block.type === 'gallery') {
      for (const image of block.images) assets.add(image.src);
    }
  }
}
assets.add('/assets/about-portrait.jpg');

const list = [...assets].sort();
const missing = list.filter((src) => {
  const target = path.join(root, 'public', src.replace(/^\//, ''));
  return !fs.existsSync(target) || fs.statSync(target).size === 0;
});

console.log(`assets: ${list.length} · missing: ${missing.length}`);

let done = 0;
let failed = 0;
let bytes = 0;
let cursor = 0;

async function download(urlPath) {
  const target = path.join(root, 'public', urlPath.replace(/^\//, ''));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const response = await fetch(site + urlPath);
  if (!response.ok) {
    failed += 1;
    console.log(`[${done + failed}] ${response.status} ${urlPath}`);
    return;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(target, buffer);
  done += 1;
  bytes += buffer.length;
  if (done % 25 === 0 || done === missing.length) {
    console.log(`${done}/${missing.length} · ${(bytes / 1024 / 1024).toFixed(1)} MB`);
  }
}

async function worker() {
  while (cursor < missing.length) {
    const index = cursor;
    cursor += 1;
    try {
      await download(missing[index]);
    } catch (error) {
      failed += 1;
      console.log(`failed ${missing[index]}: ${error.message}`);
    }
  }
}

Promise.all(Array.from({ length: 6 }, worker)).then(() => {
  console.log(`finished · downloaded ${done} · failed ${failed} · ${(bytes / 1024 / 1024).toFixed(1)} MB`);
});
