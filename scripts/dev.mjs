import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { watch } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, relative, isAbsolute, extname, sep } from 'node:path';

export const siteRoot = fileURLToPath(new URL('../docs/', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.md': 'text/plain', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };

const liveClient = `
const stream = new EventSource('/__events');
let revision;
stream.addEventListener('ready', event => {
  if (revision !== undefined && revision !== event.data) location.reload();
  revision = event.data;
});
stream.addEventListener('change', event => {
  const update = JSON.parse(event.data);
  revision = update.revision;
  if (update.files.every(file => file.startsWith('content/'))) {
    document.dispatchEvent(new Event('contentchange'));
  } else if (update.files.every(file => file.endsWith('.css'))) {
    document.querySelectorAll('link[rel="stylesheet"]').forEach(link => {
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set('updated', Date.now());
      link.href = url.href;
    });
  } else location.reload();
});
`;

export function createDevServer(root = siteRoot) {
  const clients = new Set();
  let revision = String(Date.now());
  const changes = new Set();
  let timer;
  const watcher = watch(root, { recursive: true }, (_event, name) => {
    changes.add(name ? String(name).replaceAll('\\', '/') : '*');
    clearTimeout(timer);
    timer = setTimeout(() => {
      revision = String(Date.now());
      const data = JSON.stringify({ revision, files: [...changes] });
      clients.forEach(client => client.write(`event: change\ndata: ${data}\n\n`));
      changes.clear();
    }, 150);
  });

  const server = createServer(async (request, response) => {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
    catch { response.writeHead(400).end('Invalid URL'); return; }
    if (pathname === '/__events' && request.method === 'GET') {
      response.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
      response.write(`event: ready\ndata: ${revision}\n\n`);
      clients.add(response);
      request.on('close', () => clients.delete(response));
      return;
    }
    if (pathname === '/__live.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : liveClient);
      return;
    }
    try {
      if (pathname.includes('\\') || pathname.includes('\0') || pathname.includes(':') ||
          pathname.split('/').some(part => part.startsWith('.'))) {
        response.writeHead(403).end('Forbidden'); return;
      }
      let target = resolve(root, `.${pathname}`);
      if ((await stat(target)).isDirectory()) target = resolve(target, 'index.html');
      target = await realpath(target);
      const pathFromRoot = relative(await realpath(root), target);
      if (pathFromRoot === '..' || pathFromRoot.startsWith(`..${sep}`) || isAbsolute(pathFromRoot)) {
        response.writeHead(403).end('Forbidden'); return;
      }
      const extension = extname(target);
      let body = await readFile(target);
      if (extension === '.html') body = Buffer.from(body.toString('utf8').replace('</body>', '<script type="module" src="/__live.js"></script></body>'));
      response.writeHead(200, { 'Content-Type': `${types[extension] || 'application/octet-stream'}${['.html', '.css', '.js', '.json', '.md', '.svg'].includes(extension) ? '; charset=utf-8' : ''}` });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      response.writeHead(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500).end('File unavailable');
    }
  });
  server.on('close', () => { clearTimeout(timer); watcher.close(); });
  server.stop = () => { clients.forEach(client => client.end()); server.close(); server.closeAllConnections(); };
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 5173);
  const server = createDevServer();
  server.on('error', error => { console.error(error.message); server.stop(); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}\nEdits in docs/ appear automatically. Press Ctrl+C to stop.`));
  process.on('SIGINT', () => server.stop());
  process.on('SIGTERM', () => server.stop());
}
