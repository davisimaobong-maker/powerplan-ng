import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

const root = resolve('out');
const prefix = '/website-practices';
const port = Number(process.env.POWERPLAN_PORT || 4173);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

createServer((request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/' || path === prefix) { response.writeHead(302, { Location: prefix + '/' }).end(); return; }
    if (!path.startsWith(prefix + '/')) { response.writeHead(404).end(); return; }
    const relative = path.slice(prefix.length + 1);
    const file = resolve(root, relative.endsWith('/') || !relative ? relative + 'index.html' : relative);
    if (!file.startsWith(root + sep)) { response.writeHead(404).end(); return; }
    const entry = statSync(file);
    if (!entry.isFile()) { response.writeHead(404).end(); return; }

    const extension = extname(file);
    const headers = { 'Content-Type': types[extension] || 'application/octet-stream', 'Content-Length': entry.size };
    let options;
    if (extension === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      const range = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      if (range) {
        const start = range[1] ? Number(range[1]) : Math.max(0, entry.size - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), entry.size - 1) : entry.size - 1;
        if (start > end || !Number.isSafeInteger(start) || !Number.isSafeInteger(end)) {
          response.writeHead(416, { 'Content-Range': 'bytes */' + entry.size }).end(); return;
        }
        options = { start, end };
        headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + entry.size;
        headers['Content-Length'] = end - start + 1;
      }
    }
    response.writeHead(options ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else createReadStream(file, options).pipe(response);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log('PowerPlan NG: http://127.0.0.1:' + port + prefix + '/'));
