// 시안에 필요한 정적 파일만 이 컴퓨터에서 제공한다.
const { createServer } = require('node:http');
const { readFileSync, createReadStream } = require('node:fs');
const { resolve, extname } = require('node:path');
const host = '127.0.0.1',
  port = Number(process.env.PORT || 4388);
const home = new URL('http://' + host + ':' + port + '/');
const html = readFileSync(resolve(__dirname, 'index.html'), 'utf8');
const paths = ['index.html', ...Array.from(html.matchAll(/(?:href|src)="([^"]+)"/g), (m) => m[1])];
const files = new Map(paths.map((p) => [new URL(p, home).pathname, resolve(__dirname, p)]));
const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
};
createServer((req, res) => {
  const path = req.url.split('?')[0];
  const file = files.get(path === '/' ? '/index.html' : path);
  if (!file || !['GET', 'HEAD'].includes(req.method) || req.headers.host !== home.host) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader('Content-Type', types[extname(file)]);
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  );
  createReadStream(file)
    .on('error', () => {
      res.statusCode = 404;
      res.end();
    })
    .pipe(res);
}).listen(port, host, () => console.log(home.href));
