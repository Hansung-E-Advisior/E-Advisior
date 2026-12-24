// Local demo only. Account switching is intentionally open, not a login boundary.
const { readFileSync, writeFileSync, mkdirSync, existsSync, renameSync } = require('node:fs');
const { join, dirname } = require('node:path');
const { homedir } = require('node:os');
const { randomUUID } = require('node:crypto');
const file =
  process.env.BOOGI_COMMUNITY_FILE ||
  join(homedir(), '.local', 'share', 'boogi-road', 'community-codex-v2.json');
const catalog = JSON.parse(
  readFileSync(join(__dirname, 'assets/data.js'), 'utf8').split(' = ')[1].trim().replace(/;$/, ''),
).tracks;
const { seed, request } = require('./community-store.js')(catalog, randomUUID);
const db = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : seed();
function persist(next) {
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  writeFileSync(file + '.tmp', JSON.stringify(next), { mode: 0o600 });
  renameSync(file + '.tmp', file);
  Object.assign(db, next);
}
if (!existsSync(file)) persist(db);
module.exports = async function community(req, res, host) {
  const reply = (status, obj) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify(obj));
  };
  try {
    const who = req.headers['x-demo-student'];

    if (req.method === 'GET') return reply(200, request(db, who));
    if (!(
      req.method === 'POST' &&
      req.headers.origin === 'http://' + host &&
      req.headers['content-type'] === 'application/json'
    ))
      return reply(400, { error: '잘못된 요청이에요.' });
    let raw = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 16000) return reply(400, { error: '내용이 너무 길어요.' });
    }
    reply(200, request(db, who, JSON.parse(raw), persist));
  } catch (e) {
    if (e.invalid || e instanceof SyntaxError)
      return reply(400, { error: e.invalid ? e.message : '잘못된 입력이에요.' });
    console.error(e);
    reply(500, { error: '저장하지 못했어요. 다시 시도해 주세요.' });
  }
};
