const fs = require('node:fs');
const path = require('node:path');

const tools = __dirname;
const out = path.resolve(__dirname, '../lib/data');
fs.mkdirSync(out, { recursive: true });

const read = (name) => JSON.parse(fs.readFileSync(path.join(tools, name), 'utf8'));
const write = (name, value) =>
  fs.writeFileSync(path.join(out, name), JSON.stringify(value, null, 2) + '\n');

const projects = read('raw-projects-all.json');
const studies = read('raw-case-studies.json');
const notes = read('raw-notes.json').map((note) => {
  const clean = { ...note };
  for (const key of Object.keys(clean)) {
    if (clean[key] === '$undefined') clean[key] = null;
  }
  return clean;
});

// Keep only public projects in the route-facing list; founder-only entries stay
// in the full catalogue so the data shape matches the original.
write('projects.json', projects);
write('case-studies.json', studies);
write('notes.json', notes);
write('site.json', {
  name: 'Serhii Rohachov',
  role: 'Engineering Leader & Web Systems Architect',
  url: 'https://serhiirohachov.com',
  email: 'hello@serhiirohachov.com',
  location: 'Kyiv, Ukraine',
  availability: 'Available worldwide',
  portfolioYears: '2020—2026',
  socials: [
    { label: 'Email', value: 'hello@serhiirohachov.com', href: 'mailto:hello@serhiirohachov.com' },
    {
      label: 'LinkedIn',
      value: '/in/serhiirohachov',
      href: 'https://www.linkedin.com/in/serhiirohachov',
    },
  ],
  nav: [
    { label: 'Work', href: '/work' },
    { label: 'Notes', href: '/notes' },
    { label: 'About', href: '/about' },
    { label: 'Partner', href: '/partner' },
    { label: 'Contact', href: '/contact' },
  ],
});

console.log('wrote app data to', out);
console.log('projects', projects.length, 'notes', notes.length);
