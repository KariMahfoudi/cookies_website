import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createApi } from './api.mjs';
import { root } from './storage.mjs';

const dist = path.join(root, 'dist');
if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('Build the storefront first with npm run build.');
  process.exit(1);
}
const api = createApi();
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
};
http.createServer((req, res) => {
  void api(req, res, () => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (!['GET', 'HEAD'].includes(req.method) || pathname.split('/').some(p => p.startsWith('.'))) {
        res.writeHead(404); res.end(); return;
      }
      let file = path.resolve(dist, '.' + pathname);
      if (file !== dist && !file.startsWith(dist + path.sep)) { res.writeHead(404); res.end(); return; }
      if (pathname === '/' || pathname === '/admin' || pathname === '/admin/') file = path.join(dist, 'index.html');
      if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
      if (req.method === 'HEAD') res.end();
      else fs.createReadStream(file).pipe(res);
    } catch { res.writeHead(400); res.end(); }
  });
}).listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1', () => {
  console.log('Crave server listening on port ' + (process.env.PORT || 4173));
});
