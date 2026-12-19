// Tiny static server with gzip for text, like GitHub Pages. usage: node scripts/perf/serve-gzip.cjs dist 8080
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const [dir, port] = process.argv.slice(2);
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.avif': 'image/avif', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain' };
http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(dir, path.normalize(p));
  fs.readFile(f, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('nf'); }
    const ext = path.extname(f), type = T[ext] || 'application/octet-stream';
    const h = { 'content-type': type, 'cache-control': 'max-age=600' };
    if (/text|json|svg|xml/.test(type) && /gzip/.test(req.headers['accept-encoding'] || '')) { buf = zlib.gzipSync(buf); h['content-encoding'] = 'gzip'; }
    h['content-length'] = buf.length; res.writeHead(200, h); res.end(buf);
  });
}).listen(+port);
