const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');

function text(file) {
  let s = fs.readFileSync(path.join(root, file), 'utf8');
  s = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ');
  const main = s.match(/<main[\s\S]*?<\/main>/i);
  s = main ? main[0] : s;
  s = s
    .replace(/<[^>]+>/g, '\n')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
  return s
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

for (const file of process.argv.slice(2)) {
  console.log(`\n\n========== ${file} ==========\n`);
  console.log(text(file));
}
