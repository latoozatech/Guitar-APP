import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

// Serve only the browser entry point and local application modules.
createServer(async ({ url }, response) => {
  const path = url === '/' ? '/index.html' : url;
  const type = path === '/index.html' ? 'text/html'
    : /^\/css\/[\w-]+\.css$/.test(path) ? 'text/css'
    : /^\/js\/(?:[\w-]+\/)*[\w-]+\.js$/.test(path) ? 'text/javascript' : null;
  if (type) {
    try {
      const data = await readFile(new URL('.' + path, import.meta.url));
      response.writeHead(200, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
      return response.end(data);
    } catch { /* Missing resource */ }
  }
  response.writeHead(404).end();
}).listen(8000, '127.0.0.1', () => console.log('http://127.0.0.1:8000'));
