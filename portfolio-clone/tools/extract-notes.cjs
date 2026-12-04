const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, '.rea-web/page-notes.html'), 'utf8');

const pushes = [...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g)];
console.log('flight pushes:', pushes.length);
const payload = pushes.map((m) => JSON.parse(m[1])).join('');
console.log('payload length:', payload.length);

const needle = '"slug":"';
let first = payload.indexOf(needle);
console.log('first slug at', first);
if (first < 0) {
  const alt = payload.indexOf('\\"slug\\"');
  console.log('escaped slug at', alt);
  process.exit(1);
}

// Walk backwards to the opening bracket of the array.
let start = payload.lastIndexOf('[', first);
// If the bracket belongs to something else, keep walking back a little.
console.log('candidate array start', start, JSON.stringify(payload.slice(start, start + 120)));

let depth = 0;
let inString = false;
let escaped = false;
let end = -1;
for (let i = start; i < payload.length; i += 1) {
  const ch = payload[i];
  if (inString) {
    if (escaped) escaped = false;
    else if (ch === '\\') escaped = true;
    else if (ch === '"') inString = false;
  } else if (ch === '"') inString = true;
  else if (ch === '[') depth += 1;
  else if (ch === ']') {
    depth -= 1;
    if (depth === 0) {
      end = i + 1;
      break;
    }
  }
}
console.log('array end', end);
const slice = payload.slice(start, end);
console.log('array length', slice.length);
const notes = JSON.parse(slice);
console.log('notes:', notes.length);
console.log(notes.map((n) => `${n.date} | ${n.type} | ${n.slug}`).join('\n'));
fs.writeFileSync(path.join(__dirname, 'raw-notes.json'), JSON.stringify(notes, null, 2));
