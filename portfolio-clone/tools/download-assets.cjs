const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const projects = require(path.join(root, 'lib/data/projects.json'));
const site = 'https://serhiirohachov.com';

const jobs = [];
for (const project of projects) {
  if (project.cover && project.cover.startsWith('/projects/')) {
    jobs.push(project.cover);
  }
}
jobs.push('/assets/about-portrait.jpg');

const unique = [...new Set(jobs)];
console.log('assets to download:', unique.length);

async function download(urlPath, index) {
  const target = path.join(root, 'public', urlPath.replace(/^\//, ''));
  if (fs.existsSync(target) && fs.statSync(target).size > 0) {
    console.log(`[${index}] exists ${urlPath}`);
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const response = await fetch(site + urlPath);
  if (!response.ok) {
    console.log(`[${index}] ${response.status} ${urlPath}`);
    return;
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  fs.writeFileSync(target, buffer);
  console.log(`[${index}] ${(buffer.length / 1024).toFixed(0)} KB ${urlPath}`);
}

let cursor = 0;
async function worker(id) {
  while (cursor < unique.length) {
    const index = cursor++;
    try {
      await download(unique[index], index + 1);
    } catch (error) {
      console.log(`[${index + 1}] failed ${unique[index]}: ${error.message}`);
    }
  }
}

Promise.all(Array.from({ length: 5 }, (_, i) => worker(i))).then(() => {
  console.log('done');
});
