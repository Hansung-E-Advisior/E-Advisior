const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { randomUUID } = require('node:crypto');
const vm = require('node:vm');
const context = { window: {} };
vm.runInNewContext(readFileSync(__dirname + '/assets/data.js', 'utf8'), context);
const { seed, request } = require('./community-store.js')(context.window.HSU_DATA.tracks, randomUUID);
let saved = JSON.stringify(seed());
const send = (id, data) => request(JSON.parse(saved), id, data, (next) => (saved = JSON.stringify(next)));
const first = send('first');
const team = first.posts.find(
  (p) => p.kind === 'team' && p.author !== 'first' && !p.closed && !p.applicants.length,
);
assert(team);
const id = team.id;
send('first', { op: 'apply', id, body: '팀 신청' });
assert.throws(() => send('first', { op: 'apply', id, body: '중복 신청' }));
assert.throws(() => send('first', { op: 'evaluate', id, member: 'first', status: 'yes' }));
const owner = send(team.author, { op: 'evaluate', id, member: 'first', status: 'yes' });
const room = owner.chats.find((c) => c.team === id);
assert(room);
send('first', { op: 'message', id: room.id, body: '프로젝트 일정' });
assert.equal(
  send(team.author)
    .chats.find((c) => c.id === room.id)
    .messages.at(-1).body,
  '프로젝트 일정',
);
const third = Object.keys(first.users).find((student) => student !== 'first' && student !== team.author);
assert(!send(third).chats.some((c) => c.id === room.id));
console.log('가상 계정 간 신청·승인, 쪽지 저장, 중복 신청 및 다른 학생의 접근 제한 확인');
