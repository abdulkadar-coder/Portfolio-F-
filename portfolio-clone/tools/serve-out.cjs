const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', 'out');
const port = Number(process.env.PORT || 4173);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const candidates = [];
  if (clean.endsWith('/')) candidates.push(path.join(root, clean, 'index.html'));
  else candidates.push(path.join(root, clean));
  if (!clean.endsWith('/') && !path.extname(clean)) {
    candidates.push(path.join(root, `${clean}.html`));
    candidates.push(path.join(root, clean, 'index.html'));
  }
  for (const candidate of candidates) {
    const resolved = path.resolve(candidate);
    if (!resolved.startsWith(root)) continue;
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) return resolved;
  }
  return null;
}

http
  .createServer((request, response) => {
    const file = resolveFile(request.url || '/') || path.join(root, '404.html');
    const status = file.endsWith('404.html') ? 404 : 200;
    const type = types[path.extname(file)] || 'application/octet-stream';
    response.writeHead(status, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(file).pipe(response);
  })
  .listen(port, () => {
    console.log(`Serving ${root} at http://localhost:${port}`);
  });
