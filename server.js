import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Mirror the project URL locally while retaining the original root entry.
const project = '/Guitar-APP';
export function createAppServer() {
  return createServer(serve);
}

async function serve({ url }, response) {
  const [pathname] = url.split('?');
  if (pathname === project) {
    response.writeHead(308, { Location: project + '/' + url.slice(project.length) });
    return response.end();
  }
  const path = pathname.startsWith(project + '/') ? pathname.slice(project.length) : pathname;
  const type = ['/index.html', '/', '/tests/beta.html'].includes(path) ? 'text/html'
    : path === '/manifest.json' ? 'application/manifest+json'
    : path === '/service-worker.js' ? 'text/javascript'
    : /^\/assets\/icon-(192|512)\.png$/.test(path) ? 'image/png'
    : /^\/css\/[\w-]+\.css$/.test(path) ? 'text/css'
    : /^\/js\/(?:[\w-]+\/)*[\w-]+\.js$/.test(path) ? 'text/javascript' : null;
  if (type) {
    try {
      const data = await readFile(new URL(path === '/' ? './index.html' : '.' + path, import.meta.url));
      response.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
      return response.end(data);
    } catch { /* Missing resource */ }
  }
  response.writeHead(404).end();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createAppServer().listen(8000, '127.0.0.1', () => console.log('http://127.0.0.1:8000/'));
}
