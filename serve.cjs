const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { resolve, extname } = require('node:path');
const host = '127.0.0.1',
  port = Number(process.env.PORT || 4389);
const root = __dirname;
const community = require('./community.cjs');
const paths = new Map();
function add(dir, files, prefix = '/') {
  for (const name of files.split(' ')) paths.set(prefix + name, resolve(root, dir, name));
}
add(
  '.',
  'index.html style.css app.js bridge.js bridge.css posters.js community-store.js community.css community.js flight.png boogi-road.png hansung.jpg',
);
add(
  'assets',
  'data.js logo.svg icons.js research.js liberal.js facts.js tracks.js model.js admission-data.js admissions.js career-data.js careers.js',
  '/assets/',
);
add('covers', 'festival.webp spending.webp localfilm.webp chip.webp package.webp bus.webp', '/covers/');
add('tools', 'planner.js index.html app.js style.css map.js', '/tools/');
add('tools/src', 'work.js', '/tools/src/');
const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};
createServer((req, res) => {
  const path = req.url.split('?')[0],
    key = path.endsWith('/') ? path + 'index.html' : path,
    file = paths.get(key);
  if (key === '/api/community' && req.headers.host === host + ':' + port)
    return community(req, res, req.headers.host);
  if (!file || !['GET', 'HEAD'].includes(req.method) || req.headers.host !== host + ':' + port) {
    res.writeHead(404);
    return res.end();
  }
  try {
    const data = readFileSync(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy':
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'",
    });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(port, host, () => console.log('http://' + host + ':' + port + '/'));
