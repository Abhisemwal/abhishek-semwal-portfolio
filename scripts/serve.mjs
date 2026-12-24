// Local server. With --watch it rebuilds when a file changes (refresh the browser to see it).
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { watch } from 'node:fs';
import path from 'node:path';
import { build } from './build.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};
const port = Number(process.env.PORT) || 4321;
const dist = await build();

if (process.argv.includes('--watch')) {
  let timer;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try {
        const { page } = await import(`../src/page.mjs?v=${Date.now()}`);
        await build(page);
        console.log('Rebuilt');
      } catch (error) {
        console.error(`Not rebuilt: ${error.message}`);
      }
    }, 80);
  };
  for (const folder of ['content', 'src', 'public']) watch(folder, { recursive: true }, rebuild);
}

createServer(async (request, response) => {
  let name;
  try {
    name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    return response.writeHead(400).end();
  }
  const file = path.join(dist, name.endsWith('/') ? `${name}index.html` : name);
  if (!file.startsWith(dist + path.sep)) return response.writeHead(403).end();
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Open http://localhost:${port}`));
