import http from 'http';
import fs from 'fs';
import path from 'path';

const root = path.resolve(process.argv[2] || '.');
const port = Number(process.argv[3] || process.env.PORT || 8787);
const mime = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.mjs':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.svg':'image/svg+xml',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.gif':'image/gif',
  '.woff2':'font/woff2', '.woff':'font/woff', '.mp4':'video/mp4', '.webm':'video/webm', '.mp3':'audio/mpeg'
};
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  const relative = url === '/' ? 'index.html' : url.replace(/^\/+/, '');
  const file = path.resolve(root, relative);
  if (file !== root && !file.startsWith(root + path.sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type':'text/plain; charset=utf-8' }).end('Not found');
      return;
    }
    const type = mime[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && /^bytes=(\d+)-(\d*)$/.test(range)) {
      const [, startText, endText] = range.match(/^bytes=(\d+)-(\d*)$/);
      const start = Number(startText);
      const end = endText ? Math.min(Number(endText), stat.size - 1) : stat.size - 1;
      if (start >= stat.size || end < start) {
        res.writeHead(416, { 'Content-Range':`bytes */${stat.size}` }).end();
        return;
      }
      res.writeHead(206, {
        'Content-Type':type, 'Accept-Ranges':'bytes', 'Content-Range':`bytes ${start}-${end}/${stat.size}`,
        'Content-Length':end - start + 1, 'Access-Control-Allow-Origin':'*'
      });
      fs.createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'Content-Type':type, 'Content-Length':stat.size, 'Accept-Ranges':'bytes', 'Access-Control-Allow-Origin':'*' });
    fs.createReadStream(file).pipe(res);
  });
});
server.listen(port, '127.0.0.1', () => console.log(`Preview ${root} → http://127.0.0.1:${port}`));
