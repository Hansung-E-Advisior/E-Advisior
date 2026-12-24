// 브라우저를 열지 않고 모듈의 렌더 함수와 저장 로직을 가상 DOM에서 검사한다.
process.chdir(__dirname);
const vm = require('vm'),
  fs = require('fs');
const store = new Map(),
  ctx = {
    console,
    crypto: require('crypto'),
    localStorage: { getItem: (k) => store.get(k), setItem: (k, v) => store.set(k, v) },
    location: { protocol: 'file:', hash: '#c/home' },
  };
ctx.window = ctx;
vm.createContext(ctx);
const run = (src) => vm.runInContext(src, ctx);
for (const [, f] of fs.readFileSync('index.html', 'utf8').matchAll(/src="([^"]+\.js)"/g)) {
  if (f === 'app.js') break;
  run(fs.readFileSync(f, 'utf8'));
}
const assert = require('node:assert/strict'),
  { JSDOM } = require('jsdom');
const page = new JSDOM(
    '<header></header><main></main><div id="app"></div><dialog></dialog><div id="toast"></div>',
    { url: 'http://localhost/#c/home' },
  ),
  win = page.window;
const { document } = win;
const read = (f) => fs.readFileSync(f, 'utf8');
win.HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
win.HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
Object.assign(ctx, {
  document,
  sessionStorage: win.sessionStorage,
  addEventListener: () => {},
  innerWidth: 1280,
  scrollTo: () => {},
  setTimeout: () => 0,
  clearTimeout: () => {},
  MutationObserver: win.MutationObserver,
  Event: win.Event,
  URLSearchParams,
  structuredClone,
});
run(
  read('app.js').replace(
    /  render\(\);\n\}\)\(\);\s*$/,
    `  design='c';
 Object.assign(window,{test:{result,outcomeText,miniCard,lessonSet,projectPanel,comparison,plan,evidence,bundle,selectedLessons,commitBundle,positionList,position,positions,course,progressView,basketView,addCandidate,addToPlan,results,refresh,prefs,act}});
})();`,
  ),
);
const t = ctx.test;
assert.ok(t);
const content = () => document.querySelector('dialog').textContent;
let counts = [],
  project = 0;
for (const [a, b] of run('tracks.flatMap((t,i)=>tracks.map((u,j)=>[i,j]).filter(([i,j])=>i!==j))')) {
  t.prefs.trio = [a, b, [0, 1, 2].find((x) => x !== a && x !== b)];
  const { rows, custom } = t.lessonSet(1);
  counts[rows.length] = (counts[rows.length] || 0) + 1;
  const info = t.result(1);
  const html = t.outcomeText(1, info);
  assert.doesNotMatch(html, /undefined|NaN/);
  if (custom) {
    assert.ok(info.title && info.jobs && info.project && info.story);
    assert.ok(html.includes(info.jobs) && !html.includes(info.project));
    assert.ok(t.projectPanel(1).includes(info.project));
    t.prefs.trio = [b, a, t.prefs.trio[2]];
    const reverse = t.result(1);
    assert.equal(reverse.title, info.title);
    assert.deepEqual(reverse.skills, info.skills.slice().reverse());
    t.prefs.trio = [a, b, t.prefs.trio[2]];
    project++;
    assert.equal(rows.length, 3);
  }
  assert.equal(new Set(rows.map((c) => c.track)).size, 2, [a, b].join('+'));
  assert.doesNotMatch(t.projectPanel(1), /undefined|NaN/);
}
assert.equal(project, 26);
for (let i = 0; i < 6; i++) {
  t.prefs.trio = run('demos[' + i + '].slice(1,4).map(t=>tracks.indexOf(t))');
  assert.ok(t.miniCard(i).includes(t.result(1).title));
  for (const k of [1,2]) assert.ok(t.comparison().includes(t.result(k).title));
}
assert.equal(counts[3], 26);
assert.equal(counts[2], 2326);
console.log('두 전공 모두 표시 · 수업 2개', counts[2], '수업 3개', counts[3]);
t.prefs.trio = run('[webT,uxT,mobT].map(t=>tracks.indexOf(t))');
t.act('pick:1');
const input = document.querySelector('.find input');
input.value = '모바일';
input.dispatchEvent(new win.Event('input', { bubbles: true }));
assert.match(content(), /위치 바꾸기/);
t.act('choose:' + run('tracks.indexOf(mobT)'));
assert.equal(new Set(t.prefs.trio).size, 3);
assert.equal(t.prefs.trio[1], run('tracks.indexOf(mobT)'));
const mobile = t.comparison();
assert.match(mobile, /모바일 앱부터 서버까지 직접 개발하기/);
assert.match(mobile, /모바일소프트웨어<\/b> 안드로이드·아이폰 앱 개발/);
assert.match(mobile, /웹공학<\/b> 웹 화면 개발과 서버의 데이터 처리/);
assert.ok(mobile.indexOf('관련 직무') < mobile.indexOf('모바일 축제 입장권'));
t.prefs.trio = run('[webT,"문학문화콘텐츠학과",uxT].map(t=>tracks.indexOf(t))');
assert.match(t.comparison(), /독자가 결말/);
t.evidence(1);
assert.match(content(), /패스트뷰/);
assert.match(content(), /영상 작가/);
assert.match(content(), /테일크루/);
for (let j = 0; j < t.positions.length; j++) {
  t.position(j);
  assert.doesNotMatch(content(), /undefined|NaN/);
}
t.bundle(1);
assert.equal(t.selectedLessons().length, 2);
assert.deepEqual(
  Array.from(t.selectedLessons(), (x) => x.t),
  [2, 3],
);
assert.match(t.comparison(), /B0 이상/);
const cb = document.querySelector('.bundleRow input');
cb.checked = false;
cb.dispatchEvent(new win.Event('change', { bubbles: true }));
assert.equal(t.selectedLessons().length, 1);
assert(cb.closest('.bundleRow').querySelector('select').disabled);
cb.checked = true;
cb.dispatchEvent(new win.Event('change', { bubbles: true }));
t.commitBundle(1);
assert.equal(run('ui.items.filter(x=>x.status==="planned").length'), 2);
assert.equal(run('ui.pair.length'), 0);
assert.equal(run('read(account.id).items.filter(x=>x.status==="planned").length'), 2);
t.bundle(1);
assert.equal(t.selectedLessons().length, 0);
t.progressView(2);
assert.match(content(), /스토리텔링/);
t.act('remove:Y020005');
t.progressView(2);
assert.match(content(), /계획에서 뺌/);
t.course('Y020005', 2);
t.addCandidate('Y020005');
assert.match(content(), /스토리텔링/);
t.course('Y020005', 2);
t.addCandidate('Y020005');
assert.equal(run('ui.bags[2].length'), 1);
console.log('웹소설 조합, 계획 담기·취소, 장바구니 검증, 연결 공고', t.positions.length);
run('ui.bags={};ui.items=[];sync();term=2;save()');
const planKey = run('JSON.stringify(ui.items)');
run(
  read('tools/app.js').replace(
    /if \(location.hash.startsWith\('#view\/'\)\) sharedPage\(\);\nelse \{[^]*$/,
    `init();g=1;p=5;
 Object.assign(window,{tt:{simulator,act,forms,view,d,simulation,persistSim}});
 draw = ()=>{document.querySelector('main').innerHTML='<div class="content">'+simulator()+'</div>'};
})();`,
  ),
);
const a = ctx.tt;
assert.ok(a);
run('ui.bags[term]=["P010098","P010177"];');
t.basketView(2);
assert.match(content(), /시간 겹침/);
assert.equal(run('solve().variants.length'), 2);
assert.equal(run('bag().length'), 2);
run(
  'ui.bags[term]=[];for(const code of catalog.keys()) {if(!used(code))addBag(code);if(bag().length===10)break}',
);
assert.match(run('addBag([...catalog.keys()].find(c=>bag().every(x=>c!==x&&!equivalent(c,x))))'), /10개/);
run('ui.bags[term]=["P010098","P010177"];');
a.act.sim('2');
a.forms.conditions({ part: '상관없음' }, '', { getAll: () => [] });
const q = (s) => document.querySelector(s);
run(read('bridge.js'));
function saveAs(name) {
  q('.studioArchive input').value = name;
  q('.studioArchive form').dispatchEvent(new win.Event('submit', { bubbles: true, cancelable: true }));
}
async function check() {
  assert(q('.studioArchive'));
  saveAs('오전반');
  assert.equal(run('ui.namedSchedules[term].length'), 1);
  const sig = run('ui.demo.sims[term].signature');
  saveAs('오전반');
  assert.match(q('.studioStatus').textContent, /같은 이름/);
  a.act.variant(1);
  await Promise.resolve();
  assert.notEqual(run('ui.demo.sims[term].signature'), sig);
  saveAs('다른 시간표');
  assert.equal(run('ui.namedSchedules[term].length'), 2);
  a.act.sim(-1);
  await Promise.resolve();
  q('[data-load="1"]').dispatchEvent(new win.Event('click', { bubbles: true }));
  assert.equal(run('ui.demo.sims[term].signature'), sig);
  assert.equal(planKey, run('JSON.stringify(ui.items)'));
  assert.match(q('.studioStatus').textContent, /불러왔어요/);
  run('ui.items.push({code:"P010098",t:0,status:"done"})');
  q('[data-load="0"]').dispatchEvent(new win.Event('click', { bubbles: true }));
  assert.match(q('.studioStatus').textContent, /불러올 수 없어요/);
  run('ui.items.pop()');
  for (let i = 0; i < 2; i++) q('[data-remove="1"]').dispatchEvent(new win.Event('click', { bubbles: true }));
  assert.equal(run('ui.namedSchedules[2].length'), 1);
  for (const id of run('accounts.map(a=>a.id)')) {
    run('enter(accounts.find(a=>a.id===' + JSON.stringify(id) + '))');
    t.refresh();
    if (id !== 'first') assert.equal(run('ui.namedSchedules'), undefined);
    for (let n = 0; n < 8; n++) {
      t.progressView(n);
      assert.doesNotMatch(content(), /undefined|NaN/);
    }
    assert.doesNotMatch(t.plan(), /undefined|NaN/);
    t.bundle(1);
    assert(t.selectedLessons().every((x) => x.t >= run('nowTerm')));
  }
  console.log(
    '시간 중복, 10과목 제한, 서로 다른 시간표 저장·복원·삭제, 이수 충돌 방지, 5명 × 8학기 대조 통과',
  );
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
