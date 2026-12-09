import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = await realpath(process.argv[2] || '.build/mission-preview');
const port = Number(process.argv[3] || 8089);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png':'image/png', '.jpg':'image/jpeg', '.woff2':'font/woff2', '.json':'application/json',
};

export const server = createServer(async (request, response) => {
  if (!['HEAD','GET'].includes(request.method)) return response.writeHead(405).end();
  try {
    const url = new URL(request.url, 'http://localhost');
    let file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if ((await stat(file)).isDirectory()) {
      if (!url.pathname.endsWith('/')) return response.writeHead(301, {Location: url.pathname + '/' + url.search}).end();
      file = resolve(file, 'index.html');
    }
    file = await realpath(file);
    if (!file.startsWith(root + sep)) return response.writeHead(404).end();
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': types[extname(file)] || 'application/octet-stream',
      'Content-Length': body.length,
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
    }).end(request.method === 'HEAD' ? undefined : body);
  } catch { response.writeHead(404).end(); }
});

server.listen(port, '127.0.0.1', () => {
  console.log('Preview at http://127.0.0.1:' + server.address().port + '/');
});
