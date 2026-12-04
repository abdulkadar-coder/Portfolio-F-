const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
for (const p of ['.rea-web/page-notes.html', '.rea-web/page-note.html']) {
  const s = fs.readFileSync(path.join(root, p), 'utf8');
  console.log('\n===', p, s.length);
  for (const needle of ['BlogPosting', '"slug"', 'minutes', 'plainCover', 'formattedDate', 'notesData']) {
    const i = s.indexOf(needle);
    console.log(needle, i);
    if (i >= 0) console.log(JSON.stringify(s.slice(Math.max(0, i - 300), i + 500)));
  }
}
