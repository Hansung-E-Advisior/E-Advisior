// 기존 모델과 데이터는 읽기 전용으로 재사용한다. 저장 영역은 시안 전용이다.
const astral = 'boogi-codex-v2-',
  webT = '웹공학트랙',
  uxT = 'UX/UI디자인트랙',
  mobT = baseTracks[1];
const demos = [
  [
    '사용하기 편한 앱 만들기',
    webT,
    uxT,
    mobT,
    '같은 화면을 직접 구현하고, 처음 쓰는 사람이 어디서 막히는지 관찰해요.',
    '사용자 조사와 화면 설계',
    '모바일 앱 구현',
    'CodeXml',
  ],
  [
    '숫자로 소비 습관 알아보기',
    '빅데이터트랙',
    '기업경영트랙',
    '비즈니스애널리틱스트랙',
    '구매 기록에서 패턴을 찾고 새로운 서비스를 제안해요.',
    '시장과 사업 전략',
    '경영 문제의 정량 분석',
    'ChartNoAxesCombined',
  ],
  [
    '지역 이야기로 영상 만들기',
    '역사콘텐츠트랙',
    '영상·애니메이션디자인트랙',
    '미디어디자인트랙',
    '잊힌 장소를 조사하고 짧은 이야기로 다시 만들어요.',
    '영상 연출과 애니메이션',
    '디지털 매체와 시각 표현',
    'Monitor',
  ],
  [
    '반도체가 작동하는 원리 찾기',
    '시스템반도체트랙',
    '전자트랙',
    'AI로봇융합트랙',
    '회로가 신호를 처리하는 과정을 실험해요.',
    '전자 회로와 신호',
    '로봇의 제어와 활용',
    'Puzzle',
  ],
  [
    '브랜드의 첫인상 바꾸기',
    '시각디자인트랙',
    '패션마케팅트랙',
    '기업경영트랙',
    '작은 브랜드의 포장과 판매 방법을 함께 설계해요.',
    '패션 소비자와 시장',
    '사업 운영과 전략',
    'Pencil',
  ],
  [
    '동네의 교통 문제 풀기',
    '스마트도시·교통계획트랙',
    '공공행정트랙',
    '빅데이터트랙',
    '등굣길 불편을 기록하고 원인과 개선안을 제안해요.',
    '공공 정책과 집행',
    '이동 데이터 분석',
    'Landmark',
  ],
];
let trial = null;
const targetPair = () => trial?.pair || ui.pair;
let ui,
  screen = 'home',
  draft,
  term,
  filter,
  config,
  undo,
  mode,
  yearFilter,
  courseFilter,
  planFilter,
  preferred;
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(astral + k));
  } catch {
    return null;
  }
};
function save() {
  try {
    localStorage.setItem(astral + account.id, JSON.stringify(ui));
    localStorage.setItem(astral + 'who', JSON.stringify(account.id));
    return true;
  } catch {
    return false;
  }
}
function enter(person) {
  trial = null;
  account = person;
  nowTerm = account.term;
  state = initial();
  // 가상 교양 내역은 그대로 두되, 이수된 예시와 향후 제안 과목을 분리한다.
  state.plan = state.plan.filter((i) => i.t <= nowTerm).map(({ status, ...item }) => item);
  ui = read(account.id) || {
    pair: account.tracks,
    items: state.plan,
    bags: {},
    notes: {},
    picks: [],
    plans: [],
    college: '소속 미정',
  };
  initialEntry();
  term = freshman() ? entryStart() : Math.min(7, nowTerm + 1);
  config = 0;
  filter = 'all';
  planFilter = 'all';
  courseFilter = 'own';
  yearFilter = '';
  mode = 'all';
  preferred = '';
  undo = null;
  sync();
  draft = [...ui.pair];
  save();
}
function sync() {
  state.tracks = ui.pair;
  state.plan = ui.items;
}
function checkpoint() {
  undo = JSON.stringify(ui);
}
function restore() {
  if (undo) {
    trial = null;
    const { career, entry, entryLater } = ui;
    ui = { ...JSON.parse(undo), career, entry, entryLater };
    undo = null;
    sync();
    syncEntry();
    save();
  }
}
const semester = () => (term % 2) + 1,
  bag = () => ((trial || ui).bags[term] ??= []),
  used = (code) => ui.items.find((x) => x.code === code || equivalent(code, x.code)),
  actual = (x) => (x.status === 'planned' ? false : statusOf(x) === 'done'),
  stage = (x) => (actual(x) ? '이수' : x.status === 'planned' ? '계획' : '수강 중');
function myTracks() {
  if (targetPair().length) return targetPair();
  const local = entryTracks();
  return local.length ? local : tracks;
}
function eligibleRows(code, pair, t) {
  const c = catalog.get(code);
  return choices(c, pair)
    .map(
      (i) =>
        c.rows.find((r) => r.track === pair[i] && r.semester === (t % 2) + 1) ||
        c.rows.find((r) => r.track === pair[i]),
    )
    .filter(Boolean);
}
const meta = (t) => trackInfo.guides[t] || {},
  job = (t) => meta(t).people?.[0] || meta(t).jobs?.[0] || '트랙 소개 확인 필요',
  requirement = (t) => trackInfo.requirements[t] || {},
  prereq = (t) => research.facts.find((f) => f.item === '트랙 선택 기초 성적' && f.track === t),
  foundations = (t) => [
    ...new Set(
      DB[t].courses
        .filter((r) => r.kind === '전공기초' && (!foundation.has(t) || foundation.get(t) === r.code))
        .map((x) => x.code),
    ),
  ];
function assignment(code, pair, t) {
  const options = eligibleRows(code, pair, t);
  const r = options.find((x) => courseKind(x) === '전공필수') || options[0];
  return { code, t, slot: r ? pair.indexOf(r.track) : 4, status: 'planned' };
}
const byTime = (a, b) => a.t - b.t || a.code.localeCompare(b.code);
function assess(pair, items = ui.items.filter(actual)) {
  const unclassified = items.filter((i) => resolve(i, pair).slot === 4);
  const result = tally(items, pair);
  return { ...result, unclassified };
}
// 강의정보 책자에서 모든 구간이 해석되는 행만 후보로 삼는다. M은 교시의 뒤 절반이다.
const days = '월화수목금토일';
function periods(str) {
  const out = [],
    pattern = /([월화수목금토일])\s*(\d{1,2})(M?)\s*[~\-]\s*(\d{1,2})(M?)/g;
  if (!str || str.replace(pattern, '').replace(/[\s,]/g, '')) return null;
  for (const [, d, a, b, c, e] of str.matchAll(pattern)) {
    const start = Number(a) * 2 + Number(!!b),
      end = Number(c) * 2 + Number(!!e);
    if (start < 2 || end < start || end > 39) return null;
    for (let k = start; k <= end; k++) out.push(days.indexOf(d) * 50 + k);
  }
  return out.length ? out : null;
}
const sections = new Map();
for (const row of research.schedule) {
  if (!row.code || !catalog.has(row.code) || row.conflict) continue;
  const id = row.semester + '-' + row.code;
  if (!sections.has(id)) sections.set(id, []);
  sections.get(id).push({ ...row, slots: periods(row.time) });
}
function optionsFor(code, t = term, pair = targetPair()) {
  const all = sections.get((t % 2) + 1 + '-' + code) || [];
  const own = all.filter((x) => pair.includes(x.track));
  const list = own.length ? own : all;
  const unique = new Map();
  for (const r of list)
    if (!unique.has(r.group + '|' + r.time + '|' + r.teacher))
      unique.set(r.group + '|' + r.time + '|' + r.teacher, r);
  return [...unique.values()];
}
// 코드 판독에 이견이 남은 분반은 조회만 허용한다.
function blockedSection(r) {
  return (
    (r.code === 'R018011' && r.semester === 2 && r.group === '7') ||
    (r.code === 'V073008' && r.semester === 1 && r.group === 'A') ||
    ['T022011', 'T022012'].includes(r.code)
  );
}
const sectionKey = (r) => [r.group, r.teacher, r.time].join('|');
function solve(extra = [], constraints = {}) {
  const entries = [...new Set([...extra, ...(constraints.only ? [] : bag())])].map((code) => [
    code,
    optionsFor(code).filter(
      (x) =>
        x.slots &&
        !(constraints.off || []).some((day) => x.time.includes(day)) &&
        !blockedSection(x) &&
        (!constraints.locks?.[code] || constraints.locks[code] === sectionKey(x)),
    ),
  ]);
  const fixed = ui.items.filter(
    (i) => i.t === term && !extra.some((c) => c === i.code || equivalent(c, i.code)),
  );
  const info = {
    unread: entries.filter((x) => !x[1].length).map((x) => x[0]),
    unknown: fixed.filter((i) => !i.section?.slots).map((i) => i.code),
    variants: [],
    limit: false,
  };
  let nodes = 0,
    best = 0;
  const candidates = entries.filter((x) => x[1].length).sort((a, b) => a[1].length - b[1].length);
  const locked = fixed.flatMap((x) => x.section?.slots || []);
  function step(index, busy, rows) {
    if (nodes++ > 45000) {
      info.limit = true;
      return;
    }
    if (rows.length + candidates.length - index < best) return;
    if (index === candidates.length) {
      if (!rows.length) return;
      if (best < rows.length) {
        best = rows.length;
        info.variants = [];
      }
      const nd =
        new Set([...busy].map((x) => Math.floor(x / 50))).size +
        (constraints.part
          ? rows.filter((r) => r.slots.some((k) => (constraints.part === '오전' ? k % 50 >= 8 : k % 50 < 8)))
              .length * 10
          : 0);
      if (info.variants.length < 12 || nd < info.variants.at(-1).nd) {
        info.variants.push({ rows, nd });
        info.variants.sort((a, b) => a.nd - b.nd);
        info.variants.length = Math.min(info.variants.length, 12);
      }
      return;
    }
    const [, opts] = candidates[index];
    for (const r of opts) {
      if (!r.slots.some((x) => busy.has(x))) step(index + 1, new Set([...busy, ...r.slots]), [...rows, r]);
      if (info.limit) return;
    }
    if (best < candidates.length && !constraints.locks?.[candidates[index][0]]) step(index + 1, busy, rows);
  }
  step(0, new Set(locked), []);
  return info;
}
function addBag(code) {
  if (used(code)) return '이미 이수 중이거나 계획에 같은 과목이 있어요. 동일교과목도 확인해 주세요.';
  if (bag().some((x) => equivalent(code, x) || x === code))
    return '같거나 동일교과목인 수업을 이미 담았어요.';
  if (bag().length >= 10) return '학기마다 최대 10개까지 담을 수 있어요.';
  bag().push(code);
  config = 0;
  save();
  return '';
}
function applyRows(rows) {
  if (trial) {
    if (trial.keepPair) checkpoint();
    else switchPair(trial.pair);
    ui.bags = trial.bags;
    trial = null;
  } else checkpoint();
  for (const row of rows) {
    const prev = used(row.code);
    if (!prev) ui.items.push({ ...assignment(row.code, ui.pair, term), section: row });
    else if (prev.t === term && prev.code === row.code && prev.status === 'planned') prev.section = row;
  }
  for (const k in ui.bags) ui.bags[k] = ui.bags[k].filter((x) => !used(x));
  config = 0;
  save();
}
function switchPair(pair) {
  checkpoint();
  ui.pair = pair.slice();
  for (const i of ui.items) if (i.status === 'planned') i.slot = assignment(i.code, pair, i.t).slot;
  sync();
  save();
}
function snapshot() {
  const data = {
    pair: ui.pair,
    items: ui.items,
    bags: ui.bags,
    notes: ui.notes,
    when: new Date().toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
  checkpoint();
  ui.plans.unshift(JSON.parse(JSON.stringify(data)));
  ui.plans = ui.plans.slice(0, 8);
  save();
}
enter(accounts.find((a) => a.id === read('who')) || accounts[0]);
