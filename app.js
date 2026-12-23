// src의 화면 모듈을 build.cjs로 묶은 파일입니다.
(() => {
// base
'use strict';
const $ = (s) => document.querySelector(s),
  dlg = $('dialog'),
  sheet = document.createElement('dialog');
sheet.className = 'sheet';
document.body.append(sheet);
sheet.oncancel = (e) => {
  e.preventDefault();
  if (view.discover) return act.discoveryBack();
  go(0);
};
const h = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  );
const ic = (k, s = 18) =>
  `<svg width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${icons[k] || icons.Circle}</svg>`;
const b = (text, a, v = '', cl = '', tip = '') =>
  `<button type="button" data-a="${a}" data-v="${h(v)}" class="${cl}" ${tip ? 'aria-label="' + h(tip) + '" title="' + h(tip) + '"' : ''}>${text}</button>`;
const sel = (id, arr, value, lab = id) =>
  `<select aria-label="${lab}" id="${id}">${arr
    .map((raw, i) => {
      const [val, label] = Array.isArray(raw) ? raw : [i, raw];
      return `<option value="${h(val)}" ${String(val) === String(value) ? 'selected' : ''}>${h(label)}</option>`;
    })
    .join('')}</select>`;
const tabs = (arr, n, a) =>
  `<div class="tabs">${arr.map((l, i) => b(l, a, i, i === n ? 'on' : '')).join('')}</div>`;
const line = (a, c = '') => `<div class="line"><div>${a}</div><div>${c}</div></div>`;
const empty = (t) => `<div class="empty">${t}</div>`;
const robot = `<span class="bot"><i>••</i></span>`;
const groups = ['Planning', 'Learning Support', 'Learning Analytics', 'Portfolio', 'eNotice'];
const menus = [
  ['학업계획 수립', '학업 진행현황', 'Major Map 추천', '학업계획수립안내'],
  [
    '학습 진행현황',
    '오늘의 일정',
    '친구일정',
    '강의노트',
    '강의교재',
    '시간표 시뮬레이션',
    '교육과정 조회',
    '묻고 답하기',
  ],
  ['학습분석 현황', '교과별 학습 분석'],
  ['프로필 분석 및 추천', '프로필', '포트폴리오 Report', 'Rainbow 가치관설정', 'Rainbow 취업통계'],
  ['오늘의알림', '주요공지', '생활정보', '채용정보', '통합알림설정'],
];
const modes = ['신입생', '재학생', '취준생'],
  hue = ['#337cee', '#00a29f', '#ff7841', '#904cff', '#f6555b'];
const friends = ['김서연', '이도현', '박지민', '정다은'],
  colors = ['#ff7d45', '#00ae9f', '#697be9', '#9e65e7'];
const name = (c) => catalog.get(c)?.name || c;
let g = -1,
  p = 0,
  d,
  stream,
  month,
  year,
  day,
  course = 0,
  tab = 0,
  board = 0,
  zone = 0,
  lib = 0,
  prog = 0,
  query = '',
  more = 40,
  timer,
  mapTab = 0,
  week = 6,
  focusTerm = 0,
  friend = 0,
  noticeFilter = '',
  valTab = 0;
let sim = -1;
const me = () => ui.items.filter((i) => i.t === nowTerm && stage(i) === '수강 중');
const today = () => me().map((i) => i.code);
const when = () => [year, month, day].map((v) => String(v).padStart(2, '0')).join('-');
const local = () => (entryTracks().length ? entryTracks() : myTracks());
const departments = () => [...new Set(local().map((t) => DB[t].dept))];
const tracksIn = () =>
  DB[d.track].dept === '(학과)'
    ? [d.track]
    : tracks.filter((t) => DB[t].dept === DB[d.track].dept && DB[t].college === DB[d.track].college);
const colleges = [...new Set(tracks.map((t) => DB[t].college))];
const departmentLabel = (t) => (DB[t].dept === '(학과)' ? '학과·독립 트랙' : DB[t].dept);
let trackMenuId = 0;
function trackCaption() {
  const t = d.track,
    { college, dept } = DB[t];
  return `<span><small>${h(college)}${dept === '(학과)' ? '' : ' · ' + h(dept)}</small><b>${h(t)}</b></span>${ic('ChevronDown', 17)}`;
}
function trSel() {
  const id = 'track-menu-' + ++trackMenuId;
  return `<div class="trackSwitcher"><button type="button" class="trackTrigger" aria-haspopup="dialog" popovertarget="${id}">${trackCaption()}</button>
 <div id="${id}" popover="auto" role="dialog" aria-label="탐색 트랙 선택" class="trackMenu">
 <div class="trackSearch">${searchField(id + '-find', '학부 또는 트랙 검색', '')}<button type="button" popovertarget="${id}" popovertargetaction="hide" aria-label="선택창 닫기">${ic('X', 18)}</button></div>
 <div class="trackBody"><div class="collegeRail" aria-label="단과대학"></div><div class="trackGroups" aria-live="polite"></div></div>
 </div></div>`;
}
const trackKey = (s) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s·/&,.-]/g, '');
function renderTrackOptions(menu) {
  const q = trackKey(menu.querySelector('input').value);
  const match = (t) =>
    !q ||
    trackKey(DB[t].college + departmentLabel(t) + t).includes(q) ||
    (DB[t].dept === '컴퓨터공학부' && q === '컴공');
  const rail = menu.querySelector('.collegeRail'),
    groups = menu.querySelector('.trackGroups');
  const list = tracks.filter((t) => (q ? match(t) : DB[t].college === menu.dataset.college));
  rail.hidden = !!q;

  for (const button of rail.children)
    button.setAttribute('aria-pressed', String(button.dataset.college === menu.dataset.college));
  const sections = new Map();
  for (const t of list) {
    const key = (q ? DB[t].college + ' · ' : '') + departmentLabel(t);
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(t);
  }
  groups.innerHTML =
    [...sections]
      .map(
        ([label, ts]) =>
          `<section><h4>${h(label)}</h4>${ts.map((t) => `<button type="button" data-track="${h(t)}" aria-pressed="${d.track === t}">${h(t)}${d.track === t ? ic('Check', 17) : ''}</button>`).join('')}</section>`,
      )
      .join('') ||
    '<div class="noMatches">검색 결과가 없습니다.' +
      btn('검색어 지우기', 'resetSearch', menu.querySelector('input').id) +
      '</div>';
  groups.scrollTop = 0;
  if (!q && menu.dataset.college === DB[d.track].college) {
    const selected = groups.querySelector('[aria-pressed=true]');
    if (selected) groups.scrollTop = Math.max(0, selected.offsetTop - 120);
  }
}
const tmSel = () => sel('semester', terms.map((s, i) => [i, s]).slice(nowTerm), term, '계획 학기');
const total = () => tally(ui.items.filter(actual)).total;
function init() {
  if (freshman() && !ui.entry) {
    ui.entry = { ...admissions.demo.first };
    syncEntry();
    ui.items = ['CTE0001', 'CTE0002'].map((code) => ({ ...assignment(code, [], 0), status: 'current' }));
    sync();
  }
  d = ui.demo ??= {
    mode: freshman() ? 0 : nowTerm === 7 ? 2 : 1,
    track: ui.pair[0] || local()[0],
    todos: ['수업 필기 정리', '팀 프로젝트 자료 조사', '다음 학기 학업계획 세우기'].map((title, i) => ({
      title,
      done: i === 1,
    })),
    events: {},
    notes: {},
    portfolio: [],
    friends: [0, 1],
    settings: [1, 2, 1, 0],
    keywords: '',
    qa: [],
    values: [4, 3, 5, 3, 2, 4, 3],
    shared: false,
    activities: [],
    seat: '',
    seen: false,
  };
  year = 2026;
  month = nowTerm % 2 ? 10 : 4;
  day = 6;
  focusTerm = term;
  valTab = lib = zone = board = course = tab = prog = friend = 0;
  query = '';
  noticeFilter = '';
  stream = [];
  prepare();
  save();
}
function toast(s) {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.role = 'status';
  }
  (dlg.open ? dlg : sheet.open ? sheet : document.body).append(t);
  t.textContent = s;
  t.className = 'show';
  clearTimeout(timer);
  timer = setTimeout(() => (t.className = ''), 2300);
}
function popup(t, body, w = '') {
  if (dlg.contains($('#toast'))) document.body.append($('#toast'));
  dlg.removeAttribute('style');
  dlg.className = w;
  dlg.setAttribute('aria-labelledby', 'dialogTitle');
  dlg.innerHTML = line('<h2 id="dialogTitle">' + t + '</h2>', b(ic('X', 22), 'close', '', '', '닫기')) + body;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function go(a = -1, j = 0) {
  dlg.close();
  sheet.close();
  g = a;
  p = j;
  view = {};
  mapTab = 0;
  noticeFilter = '';
  course = 0;
  if (g === 1 && p === 5) {
    sim = -1;
    config = 0;
    preferred = '';
  }
  query = '';
  more = 40;
  draw();
  if (g === 4 && p === 4 && !d.presetSet && Object.keys(d.channel).length === 0 && d.preset === 0)
    choosePreset();
  window.scrollTo(0, 0);
}
function draw() {
  if (location.hash.startsWith('#view/')) return sharedPage();
  if (!d.consent || d.loggedOut) {
    sheet.close();
    return login();
  }
  if (sheet.contains($('#toast'))) document.body.append($('#toast'));
  sheet.innerHTML = '';
  const col = g < 0 ? '#307ee1' : hue[g];
  document.body.style.setProperty('--accent', col);
  document.body.className = g < 0 ? 'home' : 'sub';
  $('header').innerHTML =
    `<div class="bar"><button class="brand" data-a="home"><em>HSU</em> e-Advisor</button><nav>${groups.map((n, i) => `<div class="navitem">${b(n, 'go', i, g === i ? 'chosen' : '')}<div class="fly" aria-label="${h(n)}">${(d.english ? enMenus : menus)[i].map((v, j) => b(v, 'go', i + ',' + j, g === i && p === j ? 'currentPage' : '')).join('')}</div></div>`).join('')}</nav><div class="tools">${b((d.english ? 'EN ' : 'KR ') + ic('ChevronDown', 12), 'lang')}<span></span>${b(ic('Bell', 24) + (alerts().some((x) => !d.read.includes(x.id)) ? '<i></i>' : ''), 'bell', '', '', '활동 알림') + b(ic('UserRound', 25) + '<small>ON</small>', 'my', '', '', 'My Menu · 계정과 화면 변경')}</div></div>${g < 0 ? '' : `<div class="subnav">${(d.english ? enMenus : menus)[g].map((t, i) => b(t, 'go', g + ',' + i, i === p ? 'chosen' : '')).join('')}</div>`}`;
  $('main').innerHTML =
    g < 0
      ? home()
      : `<div class="identity">${line('<span class="avatar">' + avatar() + '</span> <b>' + account.name + '님</b>　' + state.unit + '　' + terms[nowTerm] + '　<span class="tag">가상 계정</span>', '<strong>취득학점　' + total() + ' / ' + creditGoal.credit + '　　비교과　' + points() + ' pt</strong>')}</div><div class="content">${[planning, support, analytics, portfolio, notices][g]()}</div>`;
  sheet.classList.toggle('explorer', !!view.discover);
  sheet.setAttribute(
    'aria-label',
    view.discover ? '트랙 탐색' : view.ai ? '학기별 수강계획' : '과목 직접 추가',
  );
  if (view.discover) {
    sheet.innerHTML = explorerPage();
    if (!sheet.open) sheet.showModal();
  } else if (g === 0 && p === 0 && (view.fromPlan || view.ai)) {
    sheet.innerHTML = view.ai
      ? aiMap()
      : title(terms[term] + ' · 직접 추가', btn('계획으로 돌아가기', 'go', '0')) + searchPanel();
    if (!sheet.open) sheet.showModal();
  } else sheet.close();
  $('main').insertAdjacentHTML('beforeend', b(robot, 'chat', '', 'floating', '찰리 챗봇'));
}
function mapPane() {
  if (firstExplore()) return discoveryHome();
  const list = departments(),
    dep = DB[d.track].dept;
  if (!list.includes(dep)) list.push(dep);
  return `<div class="explore"><aside>${b(robot + '<span>AI진로탐색으로<br>학업계획을 세워보세요</span>', 'ai', term, 'ask')}
 <h1>${list.length === 3 && state.unit === 'IT공과대학' ? 'IT공과대학의<br>전공 탐색' : '관심 전공<br>탐색'}<br><strong>${list.length}개 학부</strong></h1>
 ${list.map((v) => b(v, 'dept', v, v === dep ? 'lit' : '')).join('')}</aside><div class="scene">${campusMap()}<div class="trackpick">${sel(
   'localtrack',
   tracksIn().map((t) => [t, t]),
   d.track,
   '지도에 표시할 트랙',
 )}</div></div></div>`;
}
const eventDay = () => year === 2026 && month === (nowTerm % 2 ? 10 : 4);
const calRows = () => [
  ...(d.events[when()] || []),
  ...((eventDay() &&
    { 6: ['학업계획 상담'], 10: ['학과 설명회'], 15: ['중간고사 준비 모임'], 22: ['포트폴리오 특강'] }[
      day
    ]) ||
    []),
];
function calendar() {
  const start = new Date(year, month - 1, 1).getDay(),
    count = new Date(year, month, 0).getDate();
  const label = new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
  return `<section class="calendar">${line('<h3>' + label + '</h3>', b(ic('ChevronLeft'), 'month', -1, '', '이전 달') + b(ic('ChevronRight'), 'month', 1, '', '다음 달'))}
 <div class="dates">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((s) => '<small>' + s + '</small>').join('')}${'<i></i>'.repeat(start)}${Array.from(
   { length: count },
   (_, i) => {
     const n = i + 1;
     return b(
       n,
       'day',
       n,
       (day === n ? 'lit ' : '') +
         ((eventDay() && [6, 10, 15, 22].includes(n)) ||
         d.events[when().slice(0, 8) + String(n).padStart(2, '0')]?.length
           ? 'dot'
           : ''),
     );
   },
 ).join('')}</div>
 ${b(ic('Clock', 16) + '<b>한눈에 타임라인</b> <span>' + day + '일　' + h(calRows()[0] || '일정 추가') + '</span>' + ic('ChevronRight', 15), 'timeline', '', 'timeline')}</section>`;
}
const noteBtn = (c) => b(ic('NotebookPen', 18), 'note', c, '', '강의노트 작성');
function bottom() {
  return `<div class="split last"><section>${line(b('eNotice', 'go', '4,1', 'heading'), tabs(boards, board, 'board'))}${posts(5)}</section><section>${line('<h3>도서관</h3>', tabs(['열람실좌석정보', '대출현황', '강의교재'], lib, 'lib'))}
 ${
   lib === 0
     ? `<div class="library"><div>${tabs(['전체', '일반', '노트북'], zone, 'zone')}<table><thead><tr><th>열람실</th><th>전체</th><th>사용</th><th>잔여</th></tr></thead><tbody>${[
         '제1 열람실',
         '제2 열람실',
         '노트북실',
       ]
         .filter((t, i) => !zone || (zone === 1 ? i < 2 : i === 2))
         .map(
           (t, i) =>
             `<tr><td>${b(t, 'seat', t)}</td><td>120</td><td>${80 + i * 4}</td><td>${40 - i * 4}</td></tr>`,
         )
         .join(
           '',
         )}</tbody></table></div>${b('<b>희망좌석</b><span>' + h(d.seat || '좌석을 선택해 주세요') + '</span>', 'seat', '', 'seat')}</div>`
     : lib === 1
       ? empty('대출 중인 도서가 없습니다.')
       : today()
           .map((c) => line(h(name(c)), btn(h(d.books[c] || '교재 확인'), 'go', '1,4')))
           .join('')
 }</section></div>`;
}
function gauge(n, max, label, i) {
  return `<div class="gauge"><div style="--fill:${Math.min(100, (n / max) * 100)}%;--tone:${['#874ce9', '#7645e8', '#4c80fa', '#09abad'][i % 4]}"><b>${n}</b></div>${label}</div>`;
}
function areaGoals() {
  return [...ruleFor('융합전공Ⅰ 전공 최소학점').value, ruleFor('교양 최소학점').value.total];
}
function overview() {
  const done = tally(ui.items.filter(actual)),
    cur = tally(me()),
    planned = tally(ui.items.filter((i) => stage(i) === '계획'));
  return `${line('<h3>교과년도 2026　 <small>학적상태 재학　 |　 ' + state.unit + '　 ' + account.name + '</small></h3>', b('상세 이수내역 〉', 'toProfile', 2, 'outline'))}
 <div class="steps">${terms.map((t, i) => b(i + 1, 'inspect', i, i === nowTerm ? 'lit' : '', t)).join('')}</div>
 <div class="strip"><span>졸업 기준 <strong>${creditGoal.credit}</strong></span><span>취득 <strong>${done.total}</strong></span><span>수강 중 <strong>${cur.total}</strong></span><span>계획 <strong>${planned.total}</strong></span><span>남은 학점 <strong>${left(creditGoal.credit, done.total)}</strong></span></div>
 <div class="gauges">${[...areaGoals().map((goal, i) => [done.buckets[i], goal, labels()[i] + ' / ' + goal]), [done.total, creditGoal.credit, '총 취득 / ' + creditGoal.credit], [points(), creditGoal.point, '비교과 / ' + creditGoal.point]].map((r, i) => gauge(...r, i)).join('')}</div><small>2026 일반 신입생 융합전공Ⅰ 예시 · ${creditGoal.credit}학점 · 비교과 ${creditGoal.point}pt 기준으로 본 가상 기록입니다. 개인별 졸업 판정은 별도 확인이 필요합니다.</small>`;
}
const chip = (k) =>
  `<span class="label" style="background:${k.includes('교양') ? '#9162dc' : k.includes('필수') ? '#2672eb' : '#13a9bf'}">${h(k)}</span>`;
function planned(i) {
  const row = resolve(i);
  return `<div class="paper">${line(chip(row.kind), stage(i) === '계획' ? b('•••', 'moreItem', i.code, 'dots', '이동 또는 삭제') : '<small>' + stage(i) + '</small>')}${b(h(row.name), 'info', i.code, 'courseTitle')}<small>${row.credit ?? '확인 필요'}학점　${row.off ? '개설 확인 필요' : h(i.section?.time)}</small></div>`;
}
const semesterItems = (i) =>
  ui.items
    .filter((r) => r.t === i)
    .map(planned)
    .join('');
function degreeText(track) {
  const r = requirement(track);
  const extra = pendingRules(track, account.year)
    .map(
      (x) =>
        '<details><summary>학부 확인 필요 · ' +
        h(x.plan) +
        '</summary>' +
        tip(h(x.why) + ' ' + h(x.tel)) +
        (x.refs || []).map(([name, url]) => anchor(url, h(name))).join('　') +
        '</details>',
    )
    .join('');
  return (
    '<div class="degreeText"><p>' +
    h(r.text || '학부 확인 필요') +
    '</p>' +
    (r.note ? tip(h(r.note)) : '') +
    '</div>' +
    extra
  );
}
function req() {
  return `<div class="panel">${line('<h3>트랙별 졸업요건</h3>', trSel())}${degreeText(d.track)}<small>한성대 학부별 졸업요건 조사 자료 · 학번과 졸업예정 시기에 따라 다를 수 있습니다.</small></div>`;
}
function schedule(rows, nick = false) {
  const slots = rows.flatMap((r) => r.slots || []),
    end = Math.max(20, ...slots.map((s) => s % 50)),
    width = Math.max(5, ...slots.map((s) => Math.floor(s / 50) + 1));
  let boxes = '';
  for (const [i, r] of rows.entries()) {
    const set = new Set(r.slots);
    for (const start of set) {
      if (set.has(start - 1)) continue;
      let n = 1;
      while (set.has(start + n)) n++;
      boxes += `<button type="button" data-a="${nick ? 'nick' : 'info'}" data-v="${h(r.code)}" class="block" style="--ink:${colors[i % 4]};grid-column:${Math.floor(start / 50) + 2};grid-row:${start % 50}/span ${n}" title="${h([name(r.code), r.time, r.room].join(' '))}">${h((nick && d.nick[r.code]) || name(r.code))}<br>${h(r.room)}</button>`;
    }
  }
  return `<div class="tabletime" style="grid-template-columns:44px repeat(${width},minmax(0,1fr));grid-template-rows:30px repeat(${end - 1},24px)"><i></i>${days
    .slice(0, width)
    .split('')
    .map((t) => '<b>' + t + '</b>')
    .join(
      '',
    )}${Array.from({ length: Math.floor(end / 2) }, (_, i) => `<small style="grid-column:1;grid-row:${2 + i * 2}">${i + 1}교시</small>`).join('')}${boxes}</div>`;
}
function radar(
  values,
  labels = measures,
  max = 100,
  refs = benchmark,
  high = refs.map((t) => Math.min(100, t + 15)),
) {
  const pt = (i, r) => [
    210 + Math.sin((i * Math.PI * 2) / labels.length) * r,
    167 - Math.cos((i * Math.PI * 2) / labels.length) * r,
  ];
  const poly = (a) => a.map((v, i) => pt(i, v * 1.16).join(',')).join(' ');
  return `<svg viewBox="0 0 420 335" class="radar">${[100, 80, 60, 40, 20].map((v, i) => `<polygon points="${poly(labels.map(() => v))}" fill="${i % 2 ? '#fcfcfc' : '#f4f6f8'}"/>`).join('')}${labels.map((l, i) => `<text text-anchor="middle" x="${pt(i, 146)[0]}" y="${pt(i, 146)[1] + 5}">${l}</text>`).join('')}<polygon points="${poly(high)}" fill="none" stroke="#9566d8" stroke-width="2"/><polygon points="${poly(refs)}" fill="#408dfe12" stroke="#408dfe" stroke-width="2"/><polygon points="${poly(values.map((v) => (v / max) * 100))}" fill="#ff764116" stroke="#ff7641" stroke-width="2.5"/></svg>`;
}
function update() {
  for (const r of d.reports) if (r.token && r.visible) writeShare(r, r.id);
  if (!save()) toast('저장 공간을 확인해 주세요.');
  draw();
}

const act = {},
  fields = {},
  forms = {};
let view = {};
const uid = () => crypto.randomUUID();
const btn = (s, a, v = '', tip) => b(s, a, v, 'outline', tip),
  mainBtn = (s, a, v = '') => b(s, a, v, 'primary');
const options = (arr) => arr.map((x) => [x, x]);
const actions = (...buttons) => '<div class="actions">' + buttons.join('') + '</div>';
const title = (s, controls = '') => line('<h2>' + s + '</h2>', controls);
const panel = (s, body) => '<section class="panel"><h3>' + s + '</h3>' + body + '</section>';
const tip = (s) => '<p class="hint">' + s + '</p>';
const table = (heads, rows) =>
  `<div class="scroll"><table><thead><tr>${heads.map((v) => '<th>' + v + '</th>').join('')}</tr></thead><tbody>${rows.map((r) => '<tr>' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('')}</tbody></table></div>`;
const choose = (key, items, val, lab) =>
  sel(key, items, val, lab).replace('<select ', '<select name="' + key + '" ');
const check = (key, label, on = false, value = 1) =>
  `<label class="check"><input type="checkbox" name="${key}" value="${h(value)}" ${on ? 'checked' : ''}>${h(label)}</label>`;
const input = (key, label, val = '', type = 'text', req = true) =>
  `<label class="field">${label}<input name="${key}" type="${type}" value="${h(val)}" maxlength="180" ${req ? 'required' : ''}></label>`;
const area = (key, label, val = '', req = true) =>
  `<label class="field">${label}<textarea name="${key}" maxlength="6000" ${req ? 'required' : ''}>${h(val)}</textarea></label>`;
const form = (key, body, label = '저장', v = '', cl = 'stack') =>
  `<form class="${cl}" data-id="${key}" data-v="${h(v)}">${body}<button class="primary">${label}</button></form>`;
const inline = (key, label, v = '', val = '') =>
  form(
    key,
    `<input aria-label="${label}" name="text" placeholder="${label}" value="${h(val)}" maxlength="250" required>`,
    '등록',
    v,
    'inline',
  );
const optionTabs = (id, arr) => tabs(arr, view[id] || 0, 'tab-' + id);
const selected = (id, n) => (view[id] === n ? 'selected' : '');
const anchor = (url, label) =>
  /^https?:\/\//.test(url)
    ? `<a target="_blank" rel="noopener noreferrer" href="${h(url)}">${h(label)} ↗</a>`
    : '';
const ref = (id) => anchor(research.sources[id]?.url, research.sources[id]?.title);
function finish(msg) {
  dlg.close();
  update();
  if (msg) toast(msg);
}
function chooseAccount(id) {
  enter(accounts.find((x) => x.id === id));
  init();
  d.loggedOut = true;
  save();
  go();
}
const avatar = () =>
  d.photo ? `<img class="face" src="${h(d.photo)}" alt="내 프로필">` : ic('UserRound', 25);
function prepare() {
  const defaults = {
    requests: [2],
    sent: [],
    visible: true,
    access: {},
    extras: [],
    journal: Object.entries(d.notes).map(([code, text]) => ({
      id: uid(),
      code,
      text,
      date: when(),
      title: name(code),
      shared: [],
    })),
    reports: [],
    essays: [],
    nick: {},
    books: {},
    sharedWith: [],
    read: [],
    activity: [],
    messages: {},
    answers: [],
    permissions: {},
    stars: [],
    feedback: [],
    valueSteps: {},
    times: {},
    planViews: {},
    channel: {},
    preset: 0,
    shares: {},
    keywords: d.keywords || '',
    sims: {},
    photo: '',
    english: false,
  };
  for (const key in defaults) d[key] ??= defaults[key];
  d.todos.forEach((x, i) => {
    x.id ??= uid();
    x.date ??= when();
    x.code ??= today()[i % today().length];
    x.type ??= i ? '과제' : '개인';
  });
  d.portfolio.forEach((x) => {
    x.id ??= uid();
    x.kind ??= '학생활동';
  });
  if (!d.seedQuestions) {
    for (const [i, c] of today().slice(0, 2).entries())
      d.qa.push({
        sample: true,
        code: c,
        title: i ? '팀 과제 발표는 몇 분인가요?' : '실습 예제는 어디에서 받나요?',
        text: i ? '발표와 질의응답 시간을 알고 싶어요.' : '첫 주차 강의에서 사용한 자료가 궁금해요.',
        views: i ? 7 : 12,
        answers: [i ? '발표 10분, 질문 5분으로 안내받았어요.' : '1주차 강의자료에 올라와 있어요.'],
      });
    d.seedQuestions = true;
  }
  d.qa.forEach((x) => {
    x.id ??= uid();
    x.code ??= today()[0];
    x.comments ??= [];
    x.answers ??= [];
    x.views ??= 0;
  });
  d.friends.forEach((i) => (d.access[i] ??= { time: true, notes: false }));
}
function login() {
  document.body.className = 'signin';
  document.body.style.setProperty('--accent', '#2a7fea');
  $('header').innerHTML = '';
  if (view.consentStep) {
    $('main').innerHTML =
      `<section class="welcome"><div><span class="brand"><em>HSU</em> e-Advisor</span><h1>서비스 이용 안내</h1><p>${h(account.name)} · 가상 학생</p></div>${campusMap()}</section><section class="loginBox"><h2>자료 이용 동의</h2>${form('sign', tip('가상 학적과 수강 기록으로 학업 계획을 제안해요. 입력한 내용은 이 브라우저에 저장돼요.') + check('agree', '가상 자료 이용에 동의합니다.'), 'e-Advisor 시작하기')}${btn('다른 계정 선택', 'home')}</section>`;
    return;
  }
  $('main').innerHTML =
    `<section class="welcome"><div><span class="brand"><em>HSU</em> e-Advisor</span><h1>트랙 선택부터<br>졸업까지</h1><p>한성대학교 학업·진로 설계</p></div>${campusMap()}</section><section class="loginBox"><h2>가상 학생 로그인</h2>
 ${choose(
   'loginUser',
   accounts.map((a) => [
     a.id,
     a.name + '　' + (a.id === 'first' ? 'IT공과대학' : a.unit) + '　' + terms[a.term],
   ]),
   account.id,
   '가상 계정',
 )}
 ${form('login', '', '로그인')}
 <small>체험용 계정 · 기록은 이 브라우저에 저장돼요.</small></section>`;
}
forms.login = () => {
  if (d.consent) return forms.sign({ agree: true });
  view.consentStep = true;
  draw();
};
forms.sign = (o) => {
  if (!o.agree) return toast('예시 자료 이용 동의를 확인해 주세요.');
  d.consent = true;
  d.loggedOut = false;
  save();
  go();
};
fields.loginUser = chooseAccount;
act.account = (id) => {
  const ok = d.consent;
  enter(accounts.find((x) => x.id === id));
  init();
  d.consent = ok;
  d.loggedOut = false;
  save();
  go();
};
act.logout = () => {
  d.loggedOut = true;
  save();
  go();
};
act.lang = () => {
  d.english = !d.english;
  update();
};
const enMenus = [
  ['Study plan', 'Progress', 'Major Map', 'Planning guide'],
  ['Courses', 'Today', 'Friends', 'Notes', 'Books', 'Timetable', 'Curriculum', 'Q&A'],
  ['Overview', 'By course'],
  ['Insights', 'Profile', 'Portfolio Report', 'Career values', 'Employment'],
  ['Today', 'Notices', 'Campus life', 'Jobs', 'Preferences'],
];
function my() {
  const n = view.my || 0;
  popup(
    'My Menu',
    `<div class="bio"><button class="avatar" data-a="photo" aria-label="사진 변경">${avatar()}</button><div><h2>${account.name}님</h2>${state.unit} · ${terms[nowTerm]}<br>${ui.pair.join(' / ') || '트랙 선택 전'}<br>${b('정보공유 설정', 'permissions', '', 'muted')}</div></div>
 ${tabs(['화면설정', '친구관리', '계정 변경'], n, 'mytab')}
 ${n === 0 ? `<div class="modes">${modes.map((v, i) => b(`<span class="mini m${i}"><i></i><i></i><i></i><i></i></span>${i === d.mode ? '●' : '○'} ${v} 모드`, 'mode', i, i === d.mode ? 'lit' : '')).join('')}</div>` : n === 1 ? friendPanel() : accounts.map((a) => b(a.name + '　' + (a.id === 'first' ? 'IT공과대학' : a.unit) + '　' + terms[a.term] + (a === account ? '　✓' : ''), 'account', a.id, 'pick ' + (a === account ? 'selected' : ''))).join('')}
 <div class="row foot">${btn('로그아웃', 'logout') + mainBtn('내 프로필', 'go', '3,1')}</div>`,
    'sidebox',
  );
}
act.mytab = (v) => {
  view.my = +v;
  my();
};
act.photo = () =>
  popup(
    '프로필 사진',
    form('photo', '<input type="file" name="picture" accept="image/png,image/jpeg,image/webp" required>') +
      btn('기본 이미지', 'resetPhoto'),
  );
act.resetPhoto = () => {
  d.photo = '';
  update();
  my();
};
forms.photo = async ({ picture }) => {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(picture.type) || picture.size > 5000000)
    return toast('5MB 이하의 JPG, PNG, WebP를 선택하세요.');
  const pic = await createImageBitmap(picture),
    canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const w = Math.min(pic.width, pic.height);
  canvas.getContext('2d').drawImage(pic, (pic.width - w) / 2, (pic.height - w) / 2, w, w, 0, 0, 160, 160);
  pic.close();
  d.photo = canvas.toDataURL('image/jpeg', 0.83);
  update();
  my();
};

// plan
function planning() {
  if (p === 1) return progressPage();
  if (p === 3) return guide();

  const c = pathOf.get(d.track);
  if (p === 2)
    return (
      line('<h2>Major Map 추천</h2>', actions(majorFilters(), mainBtn('검색', 'mapSearch'))) +
      `<div class="bigmap">${campusMap(focusTerm)}</div><div class="panel"><h2>${d.track}</h2><p>${h(meta(d.track).goal?.join(' '))}</p><h3>진로 예시　${h(c?.role)}</h3><p>필요 역량　${h(c?.skill)}<br>추천 프로젝트　${h(c?.work)}<br>함께 탐색할 트랙　${h(c?.u)}</p>${b('학기별 수강계획 보기', 'selectedMap', term, 'primary')}</div>` +
      panel('트랙별 졸업요건 · ' + h(d.track), degreeText(d.track))
    );
  return (
    line(
      '<h2>수강계획　<small>이수 ' +
        total() +
        '학점　계획 ' +
        tally(ui.items.filter((i) => stage(i) === '계획')).total +
        '학점</small></h2>',
      b('시간표 시뮬레이션', 'go', '1,5', 'outline') +
        (firstExplore()
          ? mainBtn('트랙 탐색', 'ai', term)
          : btn('트랙 탐색', 'browse', 'local') + mainBtn('맞춤 수강계획', 'ai', term)),
    ) +
    `${view.moving ? moveBox() : ''}<div class="plan">${[0, 1, 2, 3].map((y) => `<section>${line('<h3>' + (y + 1) + '학년</h3>', yearRate(y))}${[y * 2, y * 2 + 1].map((i) => `<div class="term"><b>${account.year + y}년 ${(i % 2) + 1}학기</b>${semesterItems(i)}${view.moving ? (movable(view.moving, i) ? mainBtn('이 학기로 이동', 'moveTo', i) : tip('이동 불가')) : i >= nowTerm ? '<div class="termActions">' + b(ic('Compass', 16) + (firstExplore() ? '탐색' : '추천'), 'ai', i, '', terms[i] + (firstExplore() ? ' 트랙 탐색' : ' 맞춤 수강계획')) + b(ic('Plus', 15) + '과목 추가', 'searchTerm', i, '', terms[i] + ' 과목 직접 추가') + '</div>' : semesterItems(i) ? '' : empty('등록 과목 없음')}</div>`).join('')}</section>`).join('')}<aside class="creditRail"><h3>이수학점</h3>${labels()
      .map((s, i) => line(b(h(s), 'bucket', i), '<b>' + tally(ui.items.filter(actual)).buckets[i] + '</b>'))
      .join('')}${btn('학업 진행현황', 'go', '0,1')}</aside></div>` +
    extraList()
  );
}
function yearRate(y) {
  const rows = ui.items.filter((i) => Math.floor(i.t / 2) === y),
    ratio = rows.length ? Math.round((100 * rows.filter(actual).length) / rows.length) : 0;
  return '<span class="yearRate" style="--n:' + ratio + '%">' + ratio + '%</span>';
}
function recommend(i) {
  focusTerm = i;
  const filtered = (t) =>
    DB[t].courses.filter((r) => r.year === Math.floor(i / 2) + 1 && r.semester === (i % 2) + 1 && !r.mutual);
  const c = pathOf.get(d.track),
    all = tracksIn().flatMap((t) => filtered(t).map((x) => ({ ...x, track: t })));
  let rows = filtered(d.track);
  if (mapTab === 1 && c)
    rows = [...rows, ...filtered(c.u)].sort(
      (a, b) => Number(b.code === c.subject?.code) - Number(a.code === c.subject?.code),
    );
  if (mapTab === 2)
    rows = filtered(d.track).filter(
      (r) => new Set(all.filter((x) => r.code === x.code).map((x) => x.track)).size > 1,
    );
  const unique = distinctCourses(rows);
  if (view.ai && !mapTab) return adviceBoard(unique, i);
  const body = `<strong>${h(d.track)}</strong>　${['트랙 교육과정', '진로 연계 예시', '여러 트랙에 있는 과목'][mapTab]}${view.ai ? '' : '<p>2026 교육과정 기준</p>'}${unique.map((r) => `<div class="result">${line(chip(courseKind({ ...r, track: mapTab === 1 && !filtered(d.track).some((x) => x.code === r.code) ? c.u : d.track })) + ' ' + b(h(r.name), 'info', r.code, 'courseTitle') + '　<small>' + h(r.credit ?? '미확인') + '학점</small>', used(r.code) ? stage(used(r.code)) : i < nowTerm ? '지난 학기' : btn('담기', 'direct', r.code))}</div>`).join('') || empty('해당 학기에 추천할 과목이 없습니다.')}<div class="row foot">${(!view.ai ? btn('추천 기준별 보기', 'selectedMap', i) : '') + btn('학업계획 보기', 'go', '0') + (i < nowTerm ? '' : mainBtn('과목 직접 찾기', 'searchTerm', i))}</div>`;
  if (view.ai) return body;
  popup(terms[i], body, 'mapinfo');
  const map = $('.scene') || $('.bigmap');
  if (map && window.innerWidth > 920) {
    const r = map.getBoundingClientRect(),
      pin = map.querySelector('.pin.lit')?.getBoundingClientRect();
    const x = pin
      ? Math.max(
          r.left + 6,
          Math.min(pin.left + pin.width / 2 - dlg.offsetWidth / 2, r.right - dlg.offsetWidth - 6),
        )
      : r.left + (r.width - dlg.offsetWidth) / 2;
    const y = pin
      ? pin.bottom + dlg.offsetHeight + 10 < window.innerHeight
        ? pin.bottom + 10
        : pin.top - dlg.offsetHeight - 6
      : r.top + (r.height - dlg.offsetHeight) / 2;
    dlg.style.left = Math.max(12, Math.min(x, window.innerWidth - dlg.offsetWidth - 12)) + 'px';
    dlg.style.top = Math.max(12, Math.min(y, window.innerHeight - dlg.offsetHeight - 12)) + 'px';
    dlg.style.margin = '0';
  }
}

function majorFilters() {
  const choice = (g === 0 && p === 2 && view.mapTrack) || d.track;
  const { college, dept } = DB[choice];
  const pool = tracks.filter((t) => DB[t].college === college);
  return actions(
    sel('college', options([...new Set(tracks.map((t) => DB[t].college))]), college, '단과대학'),
    sel('dept', options([...new Set(pool.map((t) => DB[t].dept))]), dept, '학부'),
    sel(
      g === 0 && p === 2 ? 'mapTrack' : 'track',
      options(pool.filter((t) => DB[t].dept === dept)),
      choice,
      '트랙',
    ),
  );
}
function changeMajor(t) {
  if (g === 0 && p === 2) view.mapTrack = t;
  else d.track = t;
  update();
}
fields.mapTrack = changeMajor;
fields.college = (v) => changeMajor(tracks.find((t) => DB[t].college === v));
fields.dept = (v) =>
  changeMajor(tracks.find((t) => DB[t].college === DB[view.mapTrack || d.track].college && DB[t].dept === v));
const newItems = () => ui.items.filter((i) => stage(i) === '계획');
function planSummary() {
  return `<div class="strip">${labels()
    .map((s, i) => `<span>${s} <strong>${tally(ui.items.filter(actual)).buckets[i]}</strong></span>`)
    .join('')}<span>총 취득 기준까지 <strong>${left(creditGoal.credit, total())}학점</strong></span></div>`;
}
function guide() {
  return (
    title('학업계획수립안내') +
    ['학기 선택', '추천 과목 또는 직접 검색', '계획 이동과 삭제', '비교과 활동 계획', '졸업관리']
      .map((s, i) =>
        panel(
          '0' + (i + 1) + '　' + s,
          line(
            [
              '이수한 학기와 계획할 학기를 확인하세요.',
              '졸업 요건, 진로, 학업 연계, 성취도, 흥미를 따로 보고 수업을 고르세요.',
              '계획한 과목의 ••• 에서 학기를 변경할 수 있습니다.',
              '완료한 활동은 프로필에 자동으로 들어갑니다.',
              '영역별 취득학점과 세부 교과목을 확인하세요.',
            ][i],
            btn('바로가기 〉', ['go', 'ai', 'go', 'extra', 'go'][i], ['0', term, '0', '', '0,1'][i]),
          ),
        ),
      )
      .join('')
  );
}
function aiMap() {
  const job = pathOf.get(d.track);
  return (
    line(
      btn(ic('ArrowLeft', 16) + ' 트랙 탐색', 'backToTracks') + '<h2>학기별 수강계획</h2>',
      trSel() + btn('학업계획', 'go', '0'),
    ) +
    tabs(
      [firstExplore() ? '트랙 교육과정' : '맞춤 추천', '진로 연계 예시', '여러 트랙에 있는 과목'],
      mapTab,
      'mapTab',
    ) +
    (!mapTab && !view.hideList
      ? recommend(focusTerm)
      : tip(
          terms[focusTerm] +
            ' · ' +
            [
              '지도에서 학기를 선택하세요',
              '가상 선배의 조합 · ' + job.role + ' · ' + short(job.u),
              '학부 내 두 트랙 이상 편성',
            ][mapTab] +
            '　|　2026 교육과정',
        ) +
        `<div class="aiScene"><div class="bigmap">${campusMap(focusTerm)}</div>${view.hideList ? '' : `<section class="aiList">${line('<h3>' + terms[focusTerm] + '</h3>', b(ic('X'), 'hideList', '', '', '과목창 닫기'))}${recommend(focusTerm)}</section>`}</div>`)
  );
}
act.selectedMap = (v) => {
  focusTerm = +v;
  act.roadmap(d.track);
};
act.ai = (v) => {
  if (!firstExplore()) return act.selectedMap(v);
  act.browse('local');
  focusTerm = +v;
};
act.mapTab = (v) => {
  mapTab = +v;
  resetAdvice();
  draw();
};
act.hideList = () => {
  view.hideList = true;
  draw();
};
act.mapSearch = () => {
  if (view.mapTrack) {
    d.track = view.mapTrack;
    delete view.mapTrack;
    update();
  }
  act.pin(String(focusTerm));
};
act.pin = (v) => {
  if (view.ai) {
    resetAdvice();
    focusTerm = +v;
    draw();
    return;
  }
  const map = document.querySelector(sheet.open ? '.sheet .map' : '.scene .map, .bigmap .map');
  map?.querySelectorAll('.pin').forEach((el) => el.classList.toggle('lit', el.dataset.v === v));
  recommend(+v);
};
act.searchTerm = (v) => {
  term = +v;
  go(0);
  view.fromPlan = true;
  draw();
};
function addPlan(code, t) {
  if (t < nowTerm || used(code)) return toast('이미 이수 또는 계획한 동일 과목이 있거나 지난 학기입니다.');
  ui.items.push(assignment(code, ui.pair, t));
  for (const k in ui.bags) ui.bags[k] = ui.bags[k].filter((c) => !used(c));
  update();
  toast(terms[t] + ' 계획에 담았습니다.');
}
act.direct = (v) => {
  term = focusTerm;
  addPlan(v, term);
  if (!view.ai) act.pin(String(term));
};
act.plan = (v) => addPlan(v, term);
act.moreItem = (code) =>
  popup(
    h(name(code)),
    tip(terms[used(code).t] + ' · 계획') +
      actions(
        btn('이동하기', 'startMove', code),
        btn('삭제하기', 'remove', code),
        btn('과목 정보', 'info', code),
      ),
  );
act.startMove = (v) => {
  const choices = [...catalog.keys()].filter(
    (c) =>
      equivalent(c, v) &&
      !ui.items.some((x) => x.code !== v && (c === x.code || equivalent(c, x.code))) &&
      terms.some((_, i) => canOffer(c, i) && i !== used(v).t),
  );
  if (!choices.length) return beginMove(v, v);
  popup(
    '동일·대체과목 선택',
    form(
      'replaceMove',
      choose(
        'replacement',
        [v, ...choices].map((c) => [c, name(c) + ' · ' + c]),
        v,
        '이동 과목',
      ) + tip('학기 선택 후 변경됩니다. 개인별 인정 여부를 학부에서 확인하세요.'),
      '이동할 학기 선택',
      v,
    ),
  );
};
forms.replaceMove = (o, v) => beginMove(v, o.replacement);
function beginMove(v, c) {
  go(0);
  view.moving = v;
  view.replace = c;
  draw();
}
function movable(code, i) {
  return i !== used(code).t && canOffer(view.replace || code, i);
}
function canOffer(code, i) {
  const c = catalog.get(code);
  return (
    i >= nowTerm &&
    (optionsFor(code, i).length ||
      c.rows.some((r) => r.semester === (i % 2) + 1) ||
      c.liberal?.semesters.includes((i % 2) + 1))
  );
}
function moveBox() {
  const code = view.moving;
  return panel(
    h(name(code)) + (view.replace !== code ? ' → ' + h(name(view.replace)) : '') + ' · 이동할 학기 선택',
    tip('2026년 분반표 또는 교육과정에 표시된 학기입니다. 이동하면 이전 분반 선택이 해제됩니다.') +
      btn('취소', 'go', '0'),
  );
}
act.moveTo = (v) => {
  const i = used(view.moving);
  if (i?.status !== 'planned' || !movable(i.code, +v)) return;
  delete i.section;
  Object.assign(i, assignment(view.replace || i.code, ui.pair, +v));
  for (const k in ui.bags) ui.bags[k] = ui.bags[k].filter((c) => !used(c));
  view.replace = null;
  view.moving = null;
  finish(terms[+v] + '로 옮겼습니다.');
};
act.remove = (code) => {
  ui.items = ui.items.filter((i) => i.code !== code || stage(i) !== '계획');
  sync();
  view.moving = null;
  finish('계획을 삭제했습니다.');
};
const kinds = ['비교과 프로그램', '어학', '자격증', '수상', '봉사', '프로젝트', '해외 경험', '학생활동'];
function extraList() {
  return `<section class="extra">${line('<h2>비교과 활동</h2>', mainBtn('계획 추가 ＋', 'extra'))}<div class="tiles">${d.extras.map((x) => panel(h(x.title), tip(terms[x.term] + ' · ' + x.kind + ' · ' + h(x.words)) + actions(x.date ? btn('완료 ' + x.date, 'go', '3,1') : btn('완료하기', 'complete', x.id), btn('삭제', 'delExtra', x.id)))).join('') || b(ic('CirclePlus', 36) + ' 비교과 계획을 등록하세요', 'extra', '', 'blank')}</div></section>`;
}
act.extra = (v) => {
  const r = v !== '' ? research.programs[+v] : null;
  popup(
    '비교과활동 계획하기',
    form(
      'extra',
      choose('kind', options(kinds), kinds[0], '활동 종류') +
        choose('t', terms.map((s, i) => [i, s]).slice(nowTerm), term, '학기') +
        input('title', '활동명', r?.title) +
        input('words', '관심 키워드 · 쉼표로 구분', '', 'text', false),
      '계획 추가',
    ),
  );
};
forms.extra = (o) => {
  d.extras.unshift({ ...o, id: uid(), term: +o.t });
  d.keywords = [
    ...new Set(
      (d.keywords + ',' + o.words)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ].join(', ');
  save();
  go(0);
  $('.extra').scrollIntoView();
  toast('비교과 계획을 추가했습니다.');
};
act.delExtra = (id) => {
  d.extras = d.extras.filter((x) => x.id !== id);
  finish('계획을 삭제했습니다. 완료 기록은 유지됩니다.');
};
act.complete = (id) =>
  popup(
    '활동 완료',
    form(
      'complete',
      input('date', '완료일', when(), 'date') +
        tip('완료한 기록은 프로필과 이력서에 연결됩니다. 비교과 포인트는 자동 지급되지 않습니다.'),
      '완료하기',
      id,
    ),
  );
forms.complete = (o, id) => {
  const x = d.extras.find((a) => a.id === id);
  if (!x || x.date) return;
  x.date = o.date;
  d.portfolio.unshift({ ...x });
  finish('프로필에 활동을 등록했습니다.');
};
function progressPage() {
  const done = ui.items.filter(actual),
    inc = view.inc ? ui.items : done,
    t = tally(inc);
  const goals = [...areaGoals(), null, null];
  const rows = labels().map((s, i) => [
    s,
    goals[i] ?? '—',
    t.buckets[i],
    goals[i] ? left(goals[i], t.buckets[i]) : '—',
    btn('보기', 'bucket', i),
  ]);
  return (
    optionTabs('grad', ['학위취득분석', '졸업관리']) +
    overview() +
    line('<h3>이수영역별 학점</h3>', optionTabs('inc', ['이수만', '수강·계획 포함'])) +
    tip(
      (ui.pair.length ? '선택 트랙' : '트랙 미정') +
        ' · 일반 신입생 융합전공Ⅰ 기준 예시 · 분류 미정은 전공으로 자동 인정하지 않습니다.',
    ) +
    table(['이수영역', '최소 기준', '산입 학점', '부족', '상세'], rows) +
    tip(
      ['S002', 'S003', 'S004'].map(ref).join('　') +
        ' · 2026학년도 · 별도 과정과 트랙별 졸업요건은 학부 확인 필요',
    ) +
    (view.grad
      ? auditDetails() +
        tip(
          '학부별 졸업요건은 입학년도·졸업예정 시기에 따라 달라집니다. 미확정 조건을 포함한 모의 조회입니다.',
        )
      : panel(
          '유사·우수 그룹 비교',
          tip('가상 비교값 · 이수영역별 취득학점') +
            gradeComparison(done) +
            table(
              ['영역', '나', '유사그룹', '우수그룹'],
              labels()
                .slice(0, 3)
                .map((l, i) => [
                  l,
                  tally(done).buckets[i],
                  Math.floor((goals[i] * nowTerm) / 8),
                  Math.ceil((goals[i] * nowTerm) / 7),
                ]),
            ),
        ))
  );
}
function averageGrade(rows) {
  const graded = rows.filter((i) => resolve(i).credit > 0 && i.grade !== 'F'),
    credits = graded.reduce((n, i) => n + resolve(i).credit, 0);
  return credits
    ? graded.reduce((n, i) => n + { 'A+': 4.5, A0: 4, 'B+': 3.5, B0: 3 }[grade(i)] * resolve(i).credit, 0) /
        credits
    : null;
}
function gradeComparison(rows) {
  const mine = averageGrade(rows);
  return (
    '<div class="gradeChart">' +
    [mine, 3.53, 4.22]
      .map((v, i) =>
        line(
          ['나', '유사그룹', '우수그룹'][i],
          v === null ? '이수 전' : '<progress value="' + v + '" max="4.5"></progress> ' + v.toFixed(2),
        ),
      )
      .join('') +
    tip('평점 비교 · 4.5 만점 · 가상 성적 기준') +
    '</div>'
  );
}
const auditItems = () => ui.items.filter((x) => (view.inc || actual(x)) && x.grade !== 'F').sort(byTime);
function auditGroups(items) {
  const liberal = ['교양필수', '선택필수교양', '일반교양'];
  const groups = [];
  for (let i = 0; i < 3; i++) {
    const types = i < 2 ? names : liberal;
    for (const k of [...types, '세부 구분 미정']) {
      const rows = items.filter((x) => {
        const r = resolve(x);
        return r.slot === i && (types.includes(r.kind) ? r.kind : '세부 구분 미정') === k;
      });
      if (k === '세부 구분 미정' && !rows.length) continue;
      const goal =
        i === 2
          ? account.year >= 2024
            ? { 교양필수: liberalGoal.required, 선택필수교양: liberalGoal.distribution }[k]
            : null
          : ui.pair[i]
            ? ({ 전공기초: 3, 전공필수: 15, 전공선택: 21 }[k] ?? null)
            : null;
      groups.push({ label: i === 2 ? '교양' : '제' + (i + 1) + '트랙 · ' + labels()[i], k, goal, rows });
    }
  }
  return groups;
}
function auditDetails() {
  const items = auditItems(),
    areas = liberalAreas(items);
  const details = table(
    ['영역', '세부 구분', '참고 기준', '학점', '부족', '내역'],
    auditGroups(items).map(({ label, k, goal, rows }, i) => {
      const t = tally(rows);
      return [
        h(label),
        k,
        goal ?? '—',
        t.total + (t.missing ? ' · 미확인 ' + t.missing + '건' : ''),
        goal ? left(goal, t.total) : '—',
        btn(rows.length + '과목', 'audit', i),
      ];
    }),
  );
  return (
    panel(
      '세부 이수내역',
      tip(
        h(ruleFor('융합전공Ⅰ 전공 최소학점').note) +
          (sharedBase(ui.pair)
            ? ' · 두 트랙의 공통 기초과목은 한 번만 계산하며 대체 이수 요건은 학부에서 확인하세요.'
            : ''),
      ) +
        details +
        tip(
          account.year >= 2024
            ? '선택필수교양 · 5개 영역 중 4개 이상, ' +
                liberalGoal.distribution +
                '학점 기준　|　확인된 영역 ' +
                areas.areas.length +
                '개 · ' +
                h(areas.areas.join(', '))
            : '입학년도별 교양 기준은 학부 확인 필요',
        ) +
        tip(
          '— 표시는 개별 최소 기준을 적용하지 않은 항목입니다. 영역이 없는 가상 교양은 세부 구분 미정으로 표시합니다.',
        ),
    ) +
    (ui.pair.length
      ? ui.pair
          .map((track, i) => {
            return panel('제' + (i + 1) + '트랙 · ' + h(track), degreeText(track));
          })
          .join('')
      : req())
  );
}
function auditPopup(title, items) {
  popup(
    h(title),
    items.length
      ? table(
          ['학기', '코드', '과목', '구분', '학점', '상태', '성적'],
          items.map((x) => [
            terms[x.t],
            h(x.code),
            h(name(x.code)),
            resolve(x).slot === 4 ? '분류 미정' : h(resolve(x).kind),
            resolve(x).credit ?? '미확인',
            stage(x),
            actual(x) ? grade(x) : '—',
          ]),
        )
      : empty('해당 과목이 없습니다.'),
    'wide',
  );
}
act.audit = (i) => {
  const a = auditGroups(auditItems())[i];
  auditPopup(a.label + ' · ' + a.k, a.rows);
};
act.bucket = (i) =>
  auditPopup(
    labels()[i],
    auditItems().filter((x) => resolve(x).slot === +i),
  );

// work
// 2026 트랙별 편성 과목 코드 → [직무, 활용 예시]. 학사 요건이나 공식 교과목 해설로 사용하지 않는다.
// prettier-ignore
const courseWork = {
  "CTH0025": [["해외 콘텐츠 에디터","영화 속 문화적 배경을 시청자용 해설로 정리"]], // 영화로 읽는 영미문화콘텐츠
  "P010098": [["해외 콘텐츠 에디터","신화에서 유래한 인물과 상징을 해설"]], // 그리스로마문화와 성서이야기
  "P010185": [["해외 콘텐츠 에디터","번역 초안에서 문화적 맥락이 빠진 부분 검수"]], // 영미콘텐츠 AI활용
  "P01B001": [["해외 콘텐츠 에디터","현지 문화에 맞춰 홍보 문구와 장면 수정"]], // 영국문화의 이해
  "P010182": [["해외영업 담당자","해외 고객의 요청을 확인하고 영어로 제품 설명"]], // English Conversation Ⅱ
  "P010179": [["번역가","원문과 번역문을 대조해 표현과 정보 누락 검수"]], // 영미콘텐츠 독해번역
  "P010171": [["해외 콘텐츠 에디터","원작을 매체에 맞게 편집"]], // 영미콘텐츠와 미디어
  "P01B002": [["해외 콘텐츠 에디터","고전 희곡을 현대 관객에게 맞춰 각색"]], // 현대영미희곡과 대중문화
  "P010130": [["해외영업 담당자","영문 제안서와 업무 메일 작성"]], // English Writing Skills
  "P01B004": [["해외 콘텐츠 에디터","현지 문화에 맞춰 홍보 문구와 장면 수정"]], // 미국문화의 이해
  "P010149": [["해외 콘텐츠 에디터","영어권 독자를 위한 이야기 구성"]], // 영미문화 스토리텔링
  "P01B003": [["해외 콘텐츠 에디터","시대적 표현을 풀이한 작품 소개 작성"]], // 시로 읽는 영국문화
  "P01B005": [["해외 콘텐츠 에디터","고전 희곡을 현대 관객에게 맞춰 각색"]], // 콘텐츠로서의 셰익스피어
  "P01B006": [["해외 콘텐츠 에디터","소설을 영상으로 옮기는 기획안 작성"]], // 영미소설과 콘텐츠기획 캡스톤디자인
  "P010129": [["해외영업 담당자","영문 제안서와 업무 메일 작성"]], // Job English
  "P010188": [["해외 콘텐츠 에디터","영화 속 문화적 배경을 시청자용 해설로 정리"]], // 세미나: 할리우드영화와 미국문화연구
  "CTH0026": [["번역가","긴 문장의 구조를 파악해 의미가 통하도록 번역"]], // 영어 시스템의 이해
  "P010184": [["해외영업 담당자","해외 고객의 요청을 확인하고 영어로 제품 설명"]], // English Conversation Ⅰ
  "P010127": [["번역가","영문 자료의 문법과 시제 오류 교정"]], // 실용영문법Ⅰ
  "P010152": [["번역가","긴 문장의 구조를 파악해 의미가 통하도록 번역"]], // 영어 구문 해석 Ⅰ
  "P012021": [["언어 데이터 기획자","영어 문장을 용도별로 분류해 학습 데이터 구축"]], // AI 활용 영어학
  "P010146": [["영어 교재 개발자","발음 차이를 듣고 따라 하는 연습 자료 제작"]], // English Pronunciation
  "P010153": [["번역가","긴 문장의 구조를 파악해 의미가 통하도록 번역"]], // 영어 구문 해석 Ⅱ
  "P012012": [["번역가","영문 자료의 문법과 시제 오류 교정"]], // 실용영문법 Ⅱ
  "P012016": [["번역가","분야별 용어집 제작"]], // English Word Elements
  "P012014": [["언어 데이터 기획자","영어 문장을 용도별로 분류해 학습 데이터 구축"]], // 영어 데이터 활용
  "P010187": [["해외영업 담당자","온라인 상담에서 고객 요구를 듣고 기록"]], // 실용영어청취
  "P010154": [["번역가","원문과 번역문을 대조해 표현과 정보 누락 검수"]], // 영한 번역
  "P012019": [["언어 데이터 기획자","문장 속 단어 간의 관계를 표시"]], // English Sentence Analysis
  "P010138": [["해외영업 담당자","해외 거래처와 견적 및 납기 협의"]], // Business English
  "P010141": [["영어 교재 개발자","발음 차이를 듣고 따라 하는 연습 자료 제작"]], // 영어발음의 실제 캡스톤디자인
  "P010189": [["언어 데이터 기획자","대화 기록에서 질문 의도와 응답 유형 분류"]], // 영어 대화 분석 캡스톤디자인
  "P012020": [["번역가","상황과 비유에 맞게 대화와 자막 번역"]], // 영어의 화용과 은유
  "CTH0027": [["한국어 교육 콘텐츠 기획자","학습 수준별 수업 목표와 단원 순서 설계"]], // 한국어교육의 이해
  "P010176": [["한국어 교육 콘텐츠 기획자","학습자가 자주 틀리는 순서에 맞춰 복습 활동 배치"]], // 외국어 습득의 이해
  "P010133": [["한국어 교육 콘텐츠 기획자","대화와 글쓰기 연습 문제 제작"]], // 한국어 표현교육의 원리와 실제
  "P010021": [["한국어 교육 콘텐츠 기획자","한국어 문장 구조를 초급 학습자 눈높이로 설명"]], // 한국어의 이해
  "P010162": [["한국어 교육 콘텐츠 기획자","상황별 인사와 예절을 소개하는 문화 수업 기획"]], // 한국 문화의 이해
  "P010124": [["한국어 교육 콘텐츠 기획자","읽기·듣기 지문과 이해 확인 질문 제작"]], // 한국어 이해교육의 원리와 실제
  "P013015": [["한국어 교육 콘텐츠 기획자","한국어 문장 구조를 초급 학습자 눈높이로 설명"]], // 한국어 문법의 이해
  "P010134": [["한국어 교육 콘텐츠 기획자","헷갈리는 발음을 구분하는 듣기 자료 제작"]], // 한국어 발음교육의 원리와 실제
  "P010177": [["한국어 교육 콘텐츠 기획자","뜻이 비슷한 표현의 용례 비교"]], // 한국어 의미 탐구
  "P013013": [["한국어 교육 콘텐츠 기획자","학습 수준별 수업 목표와 단원 순서 설계"]], // 한국어 교육과정의 이해와 적용
  "P013011": [["한국어 교육 콘텐츠 기획자","교재와 활동지를 제작하고 학습자 반응에 맞춰 수정"]], // 한국어 교재 연구
  "P013010": [["한국어 교육 콘텐츠 기획자","문법 규칙을 생활 속 예문으로 설명"]], // 한국어 문법교육의 원리와 실제
  "P010115": [["한국어 교육 콘텐츠 기획자","교재와 활동지를 제작하고 학습자 반응에 맞춰 수정"]], // 한국어교육자료 종합설계
  "P013014": [["한국어 교육 콘텐츠 기획자","수준별 평가 문항과 채점 기준 설계"]], // 한국어 평가의 원리와 실제
  "P010125": [["한국어 교육 콘텐츠 기획자","수업을 진행하고 학습 결과로 지도안 개선"]], // 한국어 교수법의 이해와 적용
  "P010116": [["한국어 교육 콘텐츠 기획자","수업을 진행하고 학습 결과로 지도안 개선"]], // 한국어교육실습
  "CTH0022": [["전시 기획자","전시 주제를 정하고 관련 사료 선별"]], // 역사문화 큐레이션의 이해
  "P010157": [["전시 기획자","사건별 연표와 시대 배경 해설 제작"]], // 격동의 20세기 서양
  "P010160": [["전시 기획자","생활용품과 당시 기록을 연결한 전시 구성"]], // 한국 근현대의 일상
  "P019001": [["전시 기획자","유물의 출토 배경과 쓰임을 설명하는 안내문 작성"]], // 유물·유적으로 본 중국문화
  "P010158": [["전시 기획자","유물의 출토 배경과 쓰임을 설명하는 안내문 작성"]], // 중국고대문명의 탄생
  "P019002": [["전시 기획자","인물의 선택을 비교하는 전시 동선 기획"]], // 한국 근현대의 라이벌
  "P010173": [["전시 기획자","일본 문화 전시의 시대 배경 검토"]], // 쇼군, 사무라이의 역사와 문화
  "P010175": [["전시 기획자","생활용품과 당시 기록을 연결한 전시 구성"]], // 중국인의 생활문화사
  "P019003": [["전시 기획자","전시 주제를 정하고 관련 사료 선별"]], // 역사 테마의 탐구와 연습
  "P010178": [["전시 기획자","종교와 미술의 변화를 작품별로 설명"]], // 르네상스와 종교개혁
  "P010180": [["전시 기획자","전시품 선정부터 공간 배치와 운영안까지 기획"]], // 문화유산 전시, 기획 실습 종합설계
  "P019004": [["전시 기획자","사건별 연표와 시대 배경 해설 제작"]], // 21세기의 여명, 서양근대
  "P019007": [["전시 기획자","지역 유산을 활용한 관람 프로그램 개발"]], // 역사문화 탐색과 활용
  "P019005": [["전시 기획자","상반되는 사료의 출처와 해석 대조"]], // 역사와 논쟁
  "P010186": [["전시 기획자","일본 문화 전시의 시대 배경 검토"]], // 테마로 보는 일본 역사 문화
  "P019006": [["전시 기획자","전시품 선정부터 공간 배치와 운영안까지 기획"]], // 역사 큐레이션 실습 종합설계
  "CTH0023": [["역사 콘텐츠 기획자","역사 자료를 영상과 체험 콘텐츠로 재구성"]], // 역사콘텐츠의 이해
  "P01A001": [["역사 콘텐츠 기획자","중세 배경 작품의 생활상 고증"]], // 중세유럽의 전쟁, 섹슈얼리티, 질병
  "P010161": [["역사 콘텐츠 기획자","고전 사료와 각색 내용의 차이 확인"]], // 서양 고전 읽기
  "P01A002": [["역사 콘텐츠 기획자","일본 사회의 변화를 다루는 콘텐츠 조사"]], // 현대 일본의 어제와 오늘
  "P01A008": [["역사 콘텐츠 기획자","고대 유적을 설명하는 이야기와 장면 기획"]], // 한국 고대사 콘텐츠 종합설계
  "P010183": [["역사 콘텐츠 기획자","역사 자료를 영상과 체험 콘텐츠로 재구성"]], // 역사콘텐츠 기획, 제작 실습
  "P01A005": [["역사 콘텐츠 기획자","인터뷰와 기록 영상을 엮어 다큐멘터리 구성"]], // 역사 다큐멘터리 제작하기
  "P01A007": [["역사 콘텐츠 기획자","실존 인물의 일대기를 장면별 대본으로 각색"]], // 일본사 인물 스토리텔링
  "P01A009": [["역사 콘텐츠 기획자","지역의 인물과 장소를 잇는 탐방 콘텐츠 기획"]], // 지역사와 콘텐츠 개발 종합설계
  "CTH0021": [["사서","정보의 신뢰도를 평가하는 이용자 교육 기획"]], // 정보미디어와 리터러시
  "P010166": [["사서","주민 수요에 맞춘 독서 모임 운영"]], // 도서관과 마을공동체
  "P010077": [["사서","자료마다 분류 기호를 정해 서가 배치"]], // 분류의 이해
  "P010164": [["사서","이용자의 질문에 맞는 자료를 검색해 안내"]], // 지식정보서비스
  "P017018": [["사서","주제별 참고자료 목록 구성"]], // 지식의 세계
  "P010170": [["사서","연령과 독서 수준별 추천 도서 선별"]], // 어린이청소년 북 큐레이션
  "P010168": [["사서","이용자의 질문에 맞는 자료를 검색해 안내"]], // 정보검색의 이해
  "P017021": [["사서","도서의 저자·판본·출판 정보 기록"]], // 서지정보의 이해
  "P010119": [["디지털 아키비스트","자료와 저자 정보를 연결하는 검색용 데이터베이스 구축"]], // 데이터베이스 기초
  "P010155": [["사서","출판 동향을 살펴 구입할 책 선정"]], // 출판과 책 생태계
  "P017019": [["사서","장서 이용률을 분석해 구입·보존 계획 수립"]], // 지식문화경영
  "P010143": [["디지털 아키비스트","검색용 주제어와 자료 설명 항목 설계"]], // 카테고리와 태그
  "P010167": [["사서","프로그램 참여율과 만족도 평가"]], // 프로그램 기획과 평가
  "P017020": [["사서","장서 이용률을 분석해 구입·보존 계획 수립"]], // 도서관과 지식자원 관리
  "P017011": [["사서","이용자 요구를 반영한 도서관 서비스 시범 운영"]], // 문헌정보학 캡스톤디자인
  "P017023": [["사서","자료 목록의 중복과 입력 오류 정리"]], // 도서관 데이터 구축 실습
  "CTH0016": [["디지털 아키비스트","디지털 자료를 주제별로 선별해 공개"]], // 디지털과 지식콘텐츠
  "P010075": [["디지털 아키비스트","이용자의 정보 탐색 방식에 맞춰 자료 구조 개선"]], // 정보학의 이해
  "P018020": [["디지털 아키비스트","자동 분류된 인문 자료의 주제와 출처 검수"]], // 인문콘텐츠와 AI
  "P010165": [["디지털 아키비스트","지역 주민의 구술 기록과 사진 수집"]], // 공동체 아카이빙
  "P010060": [["디지털 아키비스트","문서 분류와 보존 기간 관리"]], // 기록관리의 이해
  "P010092": [["데이터 분석가","게시물 반응을 분석해 이용자 관심사 변화 파악"]], // 소셜데이터의 이해
  "P018004": [["디지털 아키비스트","검색용 주제어와 자료 설명 항목 설계"]], // 메타데이터의 이해
  "P010053": [["프로덕트 디자이너","검색 결과 화면에서 이용자가 길을 잃는 지점 개선"]], // 이용자인터페이스
  "P018013": [["사서","연구자가 필요한 논문과 학술지 탐색 지원"]], // 학술커뮤니케이션의 이해
  "P010055": [["디지털 아키비스트","공개할 이미지와 원문의 이용 허락 범위 확인"]], // 문화콘텐츠와 저작권
  "P010169": [["디지털 아키비스트","소장 자료 검색 시스템을 설계하고 사용성 평가"]], // 정보시스템 설계와 평가
  "P018018": [["디지털 아키비스트","디지털 자료를 주제별로 선별해 공개"]], // 디지털 자원 큐레이션
  "P010156": [["디지털 아키비스트","문화유산의 사진과 기록을 연결해 보존"]], // 문화자원과 아카이브
  "P018010": [["디지털 아키비스트","소장 자료 검색 시스템을 설계하고 사용성 평가"]], // 디지털인문정보학 캡스톤 디자인
  "P018019": [["디지털 아키비스트","여러 기관의 문화 자료에서 표기 차이와 결측값 확인"]], // 문화자원데이터리터러시
  "CTH0013": [["한국화 작가","붓의 압력과 먹 농도로 대상의 윤곽 표현"]], // 동양화 기초회화
  "P021002": [["한국화 작가","붓의 압력과 먹 농도로 대상의 윤곽 표현"]], // 기초필묵
  "P020112": [["전시 기획자","동양 회화의 시대적 맥락을 전시 해설로 구성"]], // 동양미술사: 동시대 시각미술 읽기 1
  "P020094": [["한국화 작가","번짐과 여백을 조절해 공간감 표현"]], // 수묵기법Ⅰ
  "P021004": [["한국화 작가","안료를 겹쳐 작품의 색과 질감 구현"]], // 진채기법Ⅰ
  "P020115": [["전시 기획자","동양 회화의 시대적 맥락을 전시 해설로 구성"]], // 동양미술사: 동시대 시각미술 읽기 2
  "P020015": [["한국화 작가","안료를 겹쳐 작품의 색과 질감 구현"]], // 진채기법Ⅱ
  "P021014": [["한국화 작가","번짐과 여백을 조절해 공간감 표현"]], // 수묵기법Ⅱ
  "P020070": [["한국화 작가","인물과 사물의 형태를 채색화로 구성"]], // 진채형상1
  "P021013": [["한국화 작가","먹의 선과 농담으로 대상을 재구성"]], // 수묵형상Ⅰ
  "P020098": [["한국화 작가","먹의 선과 농담으로 대상을 재구성"]], // 수묵조형실습
  "P020116": [["전시 기획자","한국 미술 자료를 선별해 디지털 전시안 제작"]], // 한국미술사: AI 기반 시각문화 기획
  "P021010": [["한국화 작가","인물과 사물의 형태를 채색화로 구성"]], // 진채형상2
  "P020097": [["한국화 작가","수묵 기법을 실험해 개인전 연작 제작"]], // 수묵창작연구Ⅰ
  "P020086": [["한국화 작가","채색 기법을 발전시켜 전시용 작품 구성"]], // 진채창작연구Ⅰ
  "P020096": [["한국화 작가","수묵 기법을 실험해 개인전 연작 제작"]], // 수묵창작연구Ⅱ
  "P021012": [["한국화 작가","채색 기법을 발전시켜 전시용 작품 구성"]], // 진채창작연구Ⅱ
  "CTH0014": [["회화 작가","관찰한 형태와 명암을 작품 스케치로 제작"]], // 서양화 기초회화
  "P022002": [["회화 작가","관찰한 형태와 명암을 작품 스케치로 제작"]], // 기초드로잉
  "P020101": [["전시 기획자","서양 미술 사조별 대표작을 비교한 해설 작성"]], // 서양미술사1
  "P020023": [["회화 작가","재료별 표현을 시험해 작품 제작 방식 결정"]], // 회화워크샵
  "P022006": [["회화 작가","화면의 비례와 색 배치로 시선 유도"]], // 조형연구Ⅰ
  "P020102": [["전시 기획자","서양 미술 사조별 대표작을 비교한 해설 작성"]], // 서양미술사2
  "P020013": [["회화 작가","화면의 비례와 색 배치로 시선 유도"]], // 조형연구Ⅱ
  "P020117": [["회화 작가","재료별 표현을 시험해 작품 제작 방식 결정"]], // 회화워크샵Ⅱ
  "P020020": [["전시 기획자","현대 미술 작품의 기획 의도를 관객에게 소개"]], // 현대미술사
  "P020021": [["회화 작가","한 소재를 여러 표현 방식으로 비교 제작"]], // 회화연구Ⅰ
  "P022005": [["회화 작가","복수 제작할 작품의 인쇄 방식과 색상 시험"]], // 에디션워크샵Ⅰ
  "P020088": [["전시 기획자","전시 일정과 설치 계획을 정하고 현장 운영"]], // 미술현장 종합설계
  "P020012": [["회화 작가","복수 제작할 작품의 인쇄 방식과 색상 시험"]], // 에디션워크샵Ⅱ
  "P022007": [["회화 작가","한 소재를 여러 표현 방식으로 비교 제작"]], // 회화연구2
  "P020010": [["회화 작가","한정판 작품의 판본과 출력 품질 관리"]], // 에디션연구Ⅰ
  "P020085": [["회화 작가","개인 주제의 작품 연작과 전시 설명 구성"]], // 창작연구Ⅰ
  "P022008": [["회화 작가","한정판 작품의 판본과 출력 품질 관리"]], // 에디션연구Ⅱ
  "P022010": [["회화 작가","개인 주제의 작품 연작과 전시 설명 구성"]], // 창작연구Ⅱ(서양화)
  "CTH0010": [["무용수","기본 자세와 동작 전환을 반복해 합동 무대 준비"]], // 무용기본실기
  "P023002": [["한국무용가","장단에 맞춰 호흡과 기본 춤사위 표현"]], // 한국무용1-1
  "P023003": [["한국무용가","장단에 맞춰 호흡과 기본 춤사위 표현"]], // 한국무용1-2
  "P020025": [["무용수","기존 작품의 안무와 동선 재현"]], // 레파토리실습1
  "P020110": [["무용수","공연 일정에 맞춰 몸의 상태와 연습량 관리"]], // 무용 컨디셔닝
  "P020111": [["공연 기획자","공연 사례를 조사해 홍보 자료 작성"]], // 무용과 정보활용
  "P020027": [["공연 기획자","춤의 시대적 배경을 공연 프로그램에 소개"]], // 무용사
  "P020076": [["발레 무용수","음악에 맞춰 기본 발동작과 자세 구현"]], // 무용장르1(발레)
  "P023004": [["한국무용가","전통 춤사위를 연결해 무대 동선 구성"]], // 한국무용2-1
  "P020108": [["안무가","새 동작을 만들어 장면별 순서 결정"]], // 동작개발과 구성
  "P020029": [["무용수","기존 작품의 안무와 동선 재현"]], // 레파토리실습2
  "P020109": [["무용수","대사 없이 표정과 동작으로 배역 표현"]], // 무대연기
  "P020103": [["안무가","곡의 구조와 박자에 맞춰 군무 설계"]], // 무용음악의 활용
  "P020078": [["한국무용가","장단에 맞춰 호흡과 기본 춤사위 표현"]], // 무용장르2(한국무용)
  "P023005": [["한국무용가","전통 춤사위를 연결해 무대 동선 구성"]], // 한국무용2-2
  "P020033": [["무용수","단체 대형에 맞춰 동작과 타이밍 조율"]], // 레파토리실습3
  "P020113": [["공연 기획자","장면별 조명과 무대장치 전환 계획 수립"]], // 무대조명 및 장치
  "P020035": [["무용 강사","수준별 동작 지도안과 피드백 기준 작성"]], // 무용교육론
  "P020080": [["현대무용가","몸의 무게 이동으로 감정과 장면 표현"]], // 무용장르3(현대무용)
  "P023006": [["한국무용가","독무와 군무를 리허설하고 공연"]], // 한국무용3-1
  "P020037": [["무용수","단체 대형에 맞춰 동작과 타이밍 조율"]], // 레파토리실습4
  "P020040": [["무용 강사","수준별 동작 지도안과 피드백 기준 작성"]], // 무용교수학습방법
  "P020105": [["공연 기획자","공연 기록 영상과 홍보 영상 제작"]], // 무용영상의 활용
  "P020104": [["무용수","노래와 장면에 맞춰 뮤지컬 안무 공연"]], // 무용장르4(뮤지컬 댄스)
  "P023001": [["한국무용가","독무와 군무를 리허설하고 공연"]], // 무대공연실습(한국무용)
  "P020114": [["공연 기획자","공연 리뷰와 관람 가이드 작성"]], // 무용 감상 및 비평
  "P020087": [["무용 강사","교육 현장에 맞춘 무용 수업 개발과 시범 운영"]], // 무용교육프로그램개발 캡스톤디자인
  "P020043": [["무용수","관절의 움직임을 분석해 동작 정확도 개선"]], // 무용기능학
  "P020092": [["무용 강사","놀이로 기본 동작을 익히는 아동 수업 설계"]], // 유아발레
  "P020041": [["안무가","공연 주제에 맞춰 안무와 리허설 진행"]], // 작품제작실습1
  "P020106": [["분장사","무대 조명과 배역에 맞춰 얼굴 윤곽과 색 표현"]], // 무대분장
  "P020046": [["무용 강사","교육 현장에 맞춘 무용 수업 개발과 시범 운영"]], // 문화예술교육현장의 이해와 실습
  "P020107": [["무용수","공연 일정에 맞춰 몸의 상태와 연습량 관리"]], // 바디 컨디셔닝
  "P020045": [["안무가","공연 주제에 맞춰 안무와 리허설 진행"]], // 작품제작실습2
  "P024002": [["현대무용가","몸의 무게 이동으로 감정과 장면 표현"]], // 현대무용1-1
  "P024003": [["현대무용가","몸의 무게 이동으로 감정과 장면 표현"]], // 현대무용1-2
  "P024004": [["현대무용가","즉흥 동작을 발전시켜 공연 장면 구성"]], // 현대무용2-1
  "P024005": [["현대무용가","즉흥 동작을 발전시켜 공연 장면 구성"]], // 현대무용2-2
  "P024006": [["현대무용가","창작 작품의 동작을 다듬고 무대 공연"]], // 현대무용3-1
  "P024001": [["현대무용가","창작 작품의 동작을 다듬고 무대 공연"]], // 무대공연실습(현대무용)
  "M020029": [["편집 디자이너","프로그램북의 글자와 이미지 배치 설계"]], // 읽고 보기 쉬운 편집 디자인
  "P025002": [["발레 무용수","음악에 맞춰 기본 발동작과 자세 구현"]], // 발레1-1
  "P025003": [["발레 무용수","음악에 맞춰 기본 발동작과 자세 구현"]], // 발레1-2
  "P025004": [["발레 무용수","회전과 도약을 연결하고 파트너와 호흡 조율"]], // 발레2-1
  "P025005": [["발레 무용수","회전과 도약을 연결하고 파트너와 호흡 조율"]], // 발레2-2
  "P025006": [["발레 무용수","배역별 안무를 해석해 무대에서 공연"]], // 발레3-1
  "P025007": [["발레 무용수","배역별 안무를 해석해 무대에서 공연"]], // 무대공연실습(발레) 캡스톤디자인
  "CTS0001": [["무역사무 담당자","수출 대상국의 교역 환경과 거래 조건 파악"]], // 글로벌시대의 국제통상
  "R010019": [["시장조사 분석가","가격 변화가 수요에 미치는 영향 분석"]], // 경제학원론
  "R011007": [["무역사무 담당자","수출 대상국의 교역 환경과 거래 조건 파악"]], // 국제무역학원론
  "R010076": [["해외영업 담당자","해외 거래처와 견적 및 납기 협의"]], // 무역영어
  "R011004": [["무역사무 담당자","견적서·송장·포장 명세서 작성"]], // 국제무역실무론
  "R011003": [["무역사무 담당자","발주·출고 내역을 정리해 누락 확인"]], // 컴퓨터활용과 무역정보처리
  "R010024": [["무역사무 담당자","거래 조건별 결제 일정과 대금 회수 관리"]], // 국제무역대금결제론
  "R011005": [["무역사무 담당자","납기와 비용에 맞춰 국제 운송 경로 비교"]], // 국제무역운송론
  "R011008": [["무역사무 담당자","수출입 절차와 통상 정책 변경 사항 확인"]], // 무역법규론
  "R010023": [["무역사무 담당자","화물 운송 중 손실에 대비해 보험 조건 비교"]], // 국제무역보험론
  "R010074": [["시장조사 분석가","국가별 수출입 추세를 분석해 진출 시장 선정"]], // 무역시장분석
  "R011010": [["시장조사 분석가","국가별 수출입 추세를 분석해 진출 시장 선정"]], // 무역환경 데이터분석
  "R010075": [["무역사무 담당자","수출입 절차와 통상 정책 변경 사항 확인"]], // 국제통상정책론
  "R011009": [["무역 사무원","수출 견적부터 선적·대금 회수까지 일정 관리"]], // 무역 시뮬레이션 종합설계
  "CTS0002": [["해외사업 기획자","해외 거래처와 협상할 때 현지 관행 반영"]], // 글로벌 비즈니스 마인드
  "R012003": [["해외사업 기획자","직접 진출과 현지 업체 제휴의 비용 비교"]], // 국제경영학
  "R012006": [["해외사업 기획자","국가별 소비 변화로 진출 시장 선정"]], // 글로벌비즈니스트렌드
  "R012012": [["마케터","광고 채널별 구매 전환율 비교"]], // 디지털마케팅
  "R010020": [["데이터 분석가","매장별 매출 차이가 우연인지 검토"]], // 데이터통계분석과 비즈니스
  "R012009": [["해외사업 기획자","해외 진출 계획과 예상 손익 작성"]], // 글로벌시대 경영학 프리캡스톤
  "R010109": [["시장조사원","설문 응답을 정리해 고객 요구 보고"]], // 사회과학 프리인턴십
  "R010022": [["재무 담당자","자금 조달 비용과 투자 수익 비교"]], // 재무관리
  "R012010": [["마케터","국가별 고객에 맞춰 제품 홍보안 구성"]], // 국제마케팅캡스톤디자인
  "R010030": [["사업 기획자","고객 문제를 찾아 새 서비스의 수익 모델 설계"]], // 글로벌기업가정신
  "R012004": [["재무 담당자","외화 결제일에 따른 환율 변동 위험 계산"]], // 국제재무관리
  "R012011": [["시장조사원","해외 경쟁 제품의 판매처와 가격 조사"]], // 글로벌비즈니스프리인턴십
  "R010027": [["해외사업 기획자","다른 기업의 해외 진출 실패 원인 분석"]], // 글로벌비즈니스 케이스스터디
  "R010104": [["해외사업 기획자","해외 진출 계획과 예상 손익 작성"]], // 글로벌비즈니스캡스톤디자인
  "R010029": [["재무 담당자","선물과 옵션을 이용한 가격 변동 위험 관리"]], // 금융파생상품론
  "R010112": [["사업 기획자","현장 인터뷰로 운영 문제를 찾고 개선안 제시"]], // 현장주도비즈니스종합설계
  "CTS0013": [["경제 연구원","가격을 바꿀 때 소비자의 구매량 변화 추정"]], // 경제원론I(미시경제기초)
  "M020022": [["데이터 분석가","대량 거래 기록에서 이상치와 추세 확인"]], // 통계로 읽어보는 빅데이터
  "R013012": [["경제 연구원","보조금이 판매자와 구매자에게 미치는 영향 분석"]], // 미시경제학
  "R01F001": [["경제 연구원","물가와 경기 흐름에 따른 소비 전망 작성"]], // 거시경제학
  "R010110": [["경제 연구원","가격과 비용에 따른 이익 변화 계산"]], // 경제수학
  "R013013": [["경제 연구원","정부 지출이 가계에 미치는 효과 분석"]], // 재정학
  "R01F002": [["금융 분석가","투자 자산의 수익률과 변동 폭 계산"]], // 금융통계학
  "R010090": [["금융 분석가","기준금리 변화가 대출시장에 미치는 영향 분석"]], // 화폐금융론
  "R013008": [["경제 연구원","시장 점유율과 경쟁 강도 조사"]], // 산업조직이론
  "R013009": [["경제 연구원","세율 변경에 따른 소비·투자 변화 추정"]], // 조세경제학
  "R010009": [["금융 분석가","주식·채권 가격에 영향을 준 사건 분석"]], // 금융시장론
  "R010108": [["경제 연구원","경제 지표로 다음 분기 수요 예측"]], // 머신러닝 활용 경제분석
  "R010071": [["경제 연구원","플랫폼 요금과 가입자 수의 관계 분석"]], // 정보통신미디어경제학
  "R010012": [["데이터 분석가","통계 프로그램으로 조사 자료를 정리하고 집단별 차이 분석"]], // SAS데이터분석
  "R010005": [["경제 연구원","다른 요인을 통제해 정책 시행 효과 추정"]], // 계량경제학
  "R010113": [["금융 분석가","투자 목표에 따라 주식과 채권의 비중 조정"]], // 금융투자실무
  "R010111": [["사업 기획자","경쟁사와 업종 통계로 사업 확장 가능성 검토"]], // 산업빅데이터활용 기업경제전략(종합설계)
  "R013014": [["경제 연구원","임금과 고용 변화 분석"]], // 노동경제학
  "R010092": [["경제 연구원","경쟁사의 가격 대응을 가정해 전략 비교"]], // 게임이론
  "R013015": [["경제 연구원","정책 대안별 비용과 예상 효과 비교"]], // 경제정책 종합설계
  "R013006": [["경제 연구원","규제 도입으로 기업과 소비자가 부담할 비용 분석"]], // 법경제학
  "CTS0016": [["금융 분석가","경기 전망에 따라 업종별 투자 위험 점검"]], // 경제 금융투자 이해(거시경제기초)
  "R01F003": [["금융 분석가","환율과 해외 자금 이동 분석"]], // 국제금융론
  "R010011": [["경제 연구원","관세 인상에 따른 수출입 물량 변화 분석"]], // 국제경제학
  "R01F004": [["보험상품 기획자","고객군별 보장 수요와 경쟁 상품 비교"]], // 보험시장론
  "R010128": [["데이터 분석가","통계 프로그램으로 조사 자료를 정리하고 집단별 차이 분석"]], // DataScience(SAS&R)
  "R01F005": [["재무 담당자","선물과 옵션을 이용한 가격 변동 위험 관리"]], // 파생상품론(선물과 옵션)
  "R01F006": [["서비스 기획자","선택지의 표시 순서에 따라 가입률이 달라지는지 실험"]], // 행동경제학 캡스톤디자인
  "CTS0019": [["공공기관 행정직","반복되는 민원 업무 중 자동화할 단계 파악"]], // AI시대의 공공행정
  "R010120": [["정책 연구원","지역별 행정 통계의 차이 분석"]], // AI와 행정통계
  "R015005": [["공공기관 행정직","부서 간 업무 중복을 찾고 역할 조정"]], // 공공조직론
  "R010123": [["공공기관 행정직","자동 심사에서 발생할 수 있는 불공정 검토"]], // AI시대의 행정철학
  "R01C011": [["공공기관 행정직","예산 집행에서 과다 지출 항목 점검"]], // AI와 공공재정관리
  "R01C010": [["공공기관 행정직","온라인 민원에 필요한 정보와 담당자 연결"]], // 디지털사회의 공공인재
  "R010121": [["인사 담당자","직무별로 부족한 역량을 찾아 교육 설계"]], // AI시대의 인간개발
  "R010045": [["공공기관 행정직","지역 주민을 위한 사업 운영 계획 작성"]], // 지방행정론
  "R015004": [["정책 연구원","정책 만족도 조사를 위한 표본과 질문 설계"]], // 행정조사방법론
  "R015009": [["공공기관 행정직","반복 민원의 원인을 찾고 처리 절차 개선"]], // 문제기반행정학연습
  "R010122": [["공공기관 행정직","온라인 신청 절차를 줄이고 민원 분류 방식 설계"]], // AI와 디지털행정
  "R010118": [["경찰 행정 담당자","지역 치안 수요에 따른 순찰 인력 배치 검토"]], // 경찰행정론
  "R010119": [["정책 연구원","유사 지자체의 정책 결과 비교"]], // 행정 및 정책 사례연구
  "R01C012": [["공공기관 행정직","온라인 신청 절차를 줄이고 민원 분류 방식 설계"]], // AI기반 공공행정프로젝트 캡스톤디자인
  "CTS0020": [["정책 연구원","시민에게 미칠 영향과 기술 도입 위험 분석"]], // AI시대의 공공정책
  "R010127": [["정책 연구원","사업 성과 지표를 추적하고 개선점 발굴"]], // 정책관리와 AI활용
  "R016011": [["정책 연구원","주민 요구가 정책 의제로 채택되는 과정 분석"]], // 정책형성론
  "R016012": [["공공기관 행정직","행정 조치가 시민의 기본권에 미칠 영향 검토"]], // 헌법과 기본권
  "R016014": [["공공기관 행정직","인허가 처리의 근거와 절차 확인"]], // 공공관리자를 위한 행정법I
  "R010049": [["정책 연구원","지원 대상에서 빠진 가구의 특성 조사"]], // 복지정책론
  "R016005": [["정책 연구원","정책 시행 전후의 효과와 비용 비교"]], // 정책분석론
  "R010125": [["공공기관 행정직","처분에 대한 이의 신청 절차 안내"]], // 공공관리자를 위한 행정법II
  "R010126": [["공공기관 행정직","공기업의 사업 실적과 공공 서비스 목표 비교"]], // 공기업론 프리인턴십
  "R010052": [["정책 연구원","배출량 감축 정책별 비용 분석"]], // 환경정책론
  "R016015": [["공공기관 행정직","여러 부서가 참여하는 사업의 역할과 일정 조율"]], // AI시대의 공공리더십
  "R010124": [["국제협력 담당자","국제기구와 지역 기관이 참여하는 공동사업 조율"]], // 글로벌 거버넌스
  "R016013": [["정책 연구원","지역 데이터를 활용해 지원 정책 시나리오 비교"]], // AI활용 정책설계프로젝트 캡스톤디자인
  "R010054": [["공공기관 행정직","행정 절차 변경 전후의 처리 시간 비교"]], // 정부개혁론
  "CTS0007": [["부동산 자산관리자","건물의 유형과 이용 현황 조사"]], // 부동산학의 이해
  "R010032": [["부동산 자산관리자","임대 수입과 관리비 지출 정산"]], // 부동산회계론
  "R017003": [["부동산 개발 기획자","지역 수요와 공급으로 분양 전망 분석"]], // 부동산경제론
  "R017011": [["부동산 자산관리자","임대차 계약에 따른 권리와 의무 확인"]], // 부동산사법
  "R017004": [["부동산 개발 기획자","토지 용도와 건축 가능 범위 확인"]], // 부동산공법론
  "R017001": [["부동산 자산관리자","건물별 공실과 임대료를 표로 관리"]], // 부동산과 컴퓨터
  "R010036": [["부동산 자산관리자","부동산 보유·매각에 따른 세금 비용 검토"]], // 부동산조세론
  "R010072": [["지적측량 기술자","지적도와 현장 측량 결과를 대조해 토지 경계 확인"]], // 지적학 및 지적측량
  "R017005": [["부동산 개발 기획자","주변 거래 가격과 공실률로 입지 비교"]], // 부동산시장분석론
  "R010088": [["감정평가사","주변 거래 사례를 비교해 건물과 토지 가치 산정"]], // 감정평가론
  "R010069": [["부동산 개발 기획자","경매 물건의 소유권과 선순위 권리 확인"]], // 부동산권리분석 및 경매
  "R017009": [["부동산 개발 기획자","자금 조달 조건에 따른 개발 수익성 계산"]], // 부동산투자금융론
  "R010093": [["부동산 자산관리자","건물 점검 일정과 보수 예산 수립"]], // 부동산시설관리론
  "R017010": [["부동산 개발 기획자","후보지별 사업 규모와 개발 비용 비교"]], // 부동산개발캡스톤디자인
  "CTS0015": [["교통계획가","이동 데이터를 이용해 혼잡 구간 파악"]], // 스마트도시와 교통
  "P026015": [["도시계획가","주민 배경에 따른 공공시설 이용 차이 조사"]], // 다문화사회의 도시공간 탐구
  "R010080": [["도시계획가","개발 예정지의 환경 규제와 관련 절차 검토"]], // 도시 및 환경법
  "R018008": [["도시계획가","주거지와 상업지의 배치 계획 수립"]], // 도시계획론
  "R018012": [["교통계획가","이동 수요에 맞춰 도로와 대중교통 계획 수립"]], // 교통계획
  "R010107": [["도시계획가","일자리와 교통 접근성으로 상권 입지 비교"]], // 도시경제와 입지분석
  "R010091": [["도시계획가","지도에서 생활 시설이 부족한 지역 찾기"]], // 공간지리정보체계론
  "R018009": [["교통계획가","교차로 통행량을 분석해 차로와 신호 개선"]], // 교통분석및설계
  "R018014": [["도시계획가","개발 전후의 녹지와 에너지 사용 비교"]], // 지속가능도시개발론
  "R010082": [["교통계획가","정류장별 승하차 인원으로 배차 간격 조정"]], // 대중교통계획 및 운영
  "R018011": [["도시계획가","주거 단지의 보행로와 공용 공간 설계"]], // 도시설계와단지계획
  "R018015": [["도시계획가","주민 의견을 반영한 지역 재생 사업 기획"]], // 지역개발계획과 사회공헌
  "R010083": [["교통계획가","사고가 잦은 지점의 보행 시설 개선안 작성"]], // 교통시설과 안전
  "R010079": [["정책 연구원","주거 지원 정책이 지역 임대료에 미친 영향 분석"]], // 도시 및 부동산정책론
  "R01E001": [["도시계획가","도시 센서 데이터를 활용한 생활 불편 개선안 설계"]], // 스마트도시 캡스톤디자인
  "CTS0009": [["사업 기획자","제품 판매로 돈을 버는 구조와 운영비 정리"]], // 경영학의 이해
  "R010056": [["인사 담당자","팀 갈등과 동기 저하의 원인 조사"]], // 조직행동론
  "R010057": [["마케터","고객층을 나눠 가격과 판매 채널 결정"]], // 마케팅원론
  "R019003": [["인사 담당자","채용 요건과 평가 절차 설계"]], // 인적자원관리론
  "R019005": [["사업 기획자","경쟁 제품과 차별화할 투자 분야 선정"]], // 경영전략
  "R019004": [["유통 기획자","직영점과 온라인몰의 판매 비용 비교"]], // 유통관리론
  "R010058": [["인사 담당자","사업 확대에 맞춰 부서와 보고 체계 개편"]], // 거시조직론
  "R010059": [["마케터","고객이 구매 직전에 망설이는 이유 조사"]], // 소비자행동론
  "R019009": [["인사 담당자","노사 협의 안건과 근무 조건 변경안 정리"]], // 노사관계론
  "R019007": [["마케터","같은 제품을 매체별로 다르게 소개하는 광고 기획"]], // 마케팅커뮤니케이션
  "R019011": [["마케터","첫 방문부터 재구매까지 고객 경험 개선"]], // 서비스마케팅 캡스톤디자인
  "R019006": [["서비스 운영 담당자","고객 불만을 분류해 서비스 품질 기준 수립"]], // 서비스품질경영
  "R019012": [["마케터","신제품의 목표 고객과 출시 가격 결정"]], // 신상품 마케팅전략
  "R010117": [["마케터","캠페인 실적을 정리해 다음 광고 제안"]], // 마케팅프리인턴십
  "CTS0018": [["데이터 분석가","매출 목표를 추적할 지표 정의"]], // 비즈니스 애널리틱스의 이해
  "R010114": [["데이터 분석가","주문 데이터를 고객별로 나눠 구매 패턴 비교"]], // 비즈니스 애널리틱스 개론
  "R010061": [["IT 기획자","여러 부서가 공유할 주문·재고 시스템 요구사항 정리"]], // 경영정보학원론
  "R010063": [["사업 기획자","고객 문제를 찾아 새 서비스의 수익 모델 설계"]], // 기업가정신
  "R010055": [["서비스 운영 담당자","시간대별 방문량에 따라 대기 인력 배치"]], // 서비스운영관리
  "R01G012": [["데이터 분석가","고객과 주문 기록을 연결해 매출 조회"]], // 경영데이터 베이스론
  "R01G013": [["데이터 분석가","할인 행사 전후의 매출 변화 분석"]], // 비즈니스 애널리틱스 응용
  "R010065": [["마케터","새 기술을 처음 쓸 고객을 찾고 시연 기획"]], // 하이테크마케팅
  "R010115": [["데이터 분석가","이탈 가능성이 큰 고객군 탐색"]], // 비즈니스 데이터마이닝 캡스톤디자인
  "R010066": [["서비스 기획자","고객 행동과 직원 업무를 연결해 서비스 절차 설계"]], // 서비스사이언스
  "R01G016": [["데이터 분석가","광고비 대비 매출 분석"]], // 마케팅데이터분석
  "R01G011": [["데이터 분석가","방문자가 결제 전 어느 화면에서 나가는지 추적"]], // e-비즈니스와 웹 애널리틱스
  "R01G014": [["사업 기획자","기술 개발과 외부 도입의 비용·기간 비교"]], // 기술경영과 혁신전략
  "R010064": [["유통 기획자","품절을 줄이도록 공급처와 재고 배분 조정"]], // 공급사슬전략
  "R01G015": [["금융 분석가","재무제표를 읽고 기업의 상환 능력 평가"]], // 기업재무분석
  "CTS0011": [["재무회계 담당자","매출과 지출 내역을 재무제표에서 확인"]], // 회계의 이해
  "R010018": [["준법감시 담당자","거래 과정에서 생길 수 있는 이해 충돌 점검"]], // 기업윤리
  "R010013": [["재무 담당자","자금 조달 비용과 투자 수익 비교"]], // 재무관리
  "R010014": [["재무회계 담당자","거래 증빙을 보고 장부 작성"]], // 회계원리
  "R01B003": [["재무회계 담당자","제품별 재료비와 인건비 계산"]], // 원가회계
  "R010015": [["재무회계 담당자","예산과 실제 지출을 비교해 차이 설명"]], // 관리회계
  "R01B009": [["IT 기획자","결산 자료를 자동으로 모으는 업무 절차 설계"]], // 재무정보시스템 종합설계
  "R010016": [["금융 분석가","은행과 증권사의 수익 구조와 위험 비교"]], // 금융기관론
  "R01B008": [["재무회계 담당자","결산 때 자산과 부채의 평가액 검토"]], // 중급회계
  "R01B004": [["금융 분석가","투자 목표에 따라 주식과 채권의 비중 조정"]], // 투자론
  "R010073": [["재무회계 담당자","자회사를 포함한 연결 재무제표 작성"]], // 고급회계
  "R01B001": [["재무회계 담당자","법인세와 부가세 신고 자료 준비"]], // 세무회계실무
  "R01B002": [["재무 담당자","선물과 옵션을 이용한 가격 변동 위험 관리"]], // 파생금융상품
  "R01B007": [["금융 분석가","경쟁사 대비 수익성과 부채 비율 분석"]], // 경영분석
  "CTA0001": [["패션 MD","의류 생산부터 매장 판매까지 일정 조율"]], // 패션비지니스 이해
  "T010004": [["패션 MD","매장별 인기 상품과 경쟁 브랜드 가격 조사"]], // 패션시장조사
  "T011003": [["패션 마케터","고객층별 신상품 홍보 채널 선정"]], // 패션마케팅
  "T010029": [["패션 MD","품목과 사이즈별 판매량으로 추가 생산량 결정"]], // 패션데이터 어낼리틱스
  "T010008": [["패션 마케터","브랜드 이미지에 맞춰 화보와 광고 메시지 기획"]], // 패션브랜드와커뮤니케이션
  "T011009": [["패션 MD","상품 가격과 계절에 맞는 원단 선정"]], // 패션소재기획
  "T010014": [["패션 마케터","옷으로 표현하려는 이미지에 따라 고객층 분석"]], // 의복사회심리
  "T011012": [["패션 MD","시즌별 상품 구성과 예상 판매량 계획"]], // 패션상품기획 캡스톤디자인
  "T010023": [["패션 MD","해외 생산처와 납품 일정 조정"]], // 글로벌패션시스템
  "T010019": [["패션 마케터","구매 후기에서 옷을 고르는 기준 조사"]], // 소비자행동
  "T010032": [["패션 마케터","신상품을 소개할 짧은 영상과 이미지 제작"]], // AI 콘텐츠크리에이션 캡스톤디자인
  "T010033": [["패션 MD","디자인·생산·판매팀의 출시 일정 조율"]], // AI시대 패션리더십
  "T011010": [["패션 MD","온라인 의류몰의 첫 상품과 판매 계획 수립"]], // 온라인 패션스타트업 캡스톤디자인
  "CTA0002": [["패션 디자이너","시즌 주제에 맞춰 의상 디자인"]], // 패션디자인
  "T010001": [["패션 디자이너","옷의 형태와 봉제선을 스케치로 전달"]], // 패션드로잉기초
  "T012003": [["의류 패턴사","신체 치수에 맞춰 옷의 각 부분 설계"]], // 의복구성
  "T010010": [["패션 디자이너","마네킹에 천을 둘러 입체적인 옷 형태 제작"]], // 드레이핑
  "T010009": [["의류 패턴사","디자인을 재단용 옷본으로 변환"]], // 어패럴패턴디자인
  "T010007": [["패션 디자이너","모델이 옷을 입은 모습을 그림으로 제안"]], // 패션일러스트레이션
  "T012012": [["패션 디자이너","생성 도구로 만든 의상 시안을 비교하고 수정"]], // AI 패션디자인 프로세스
  "T010015": [["패션 디자이너","봉제 순서를 정하고 실물 샘플 제작"]], // 의복제작실무
  "T010002": [["패션 디자이너","컬렉션에 쓸 색상 조합 결정"]], // 칼라스튜디오
  "T012010": [["비주얼 머천다이저","매장 입구에서 계산대까지 상품 진열 계획"]], // 패션스토어플랜
  "T010018": [["패션 디자이너","편직 무늬와 실의 굵기로 니트 디자인"]], // 니트디자인
  "T012006": [["패션 디자이너","옷의 형태와 봉제선을 스케치로 전달"]], // 디자인스케치
  "T012009": [["패션 디자이너","의상에 맞는 가방과 액세서리 시제품 제작"]], // 토탈패션소품개발 캡스톤디자인
  "T012007": [["의류 패턴사","디지털 옷본을 사이즈별로 조정"]], // 패턴CAD
  "T012011": [["패션 디자이너","디자인 의도와 샘플 제작 과정을 제안서로 구성"]], // 패션디자인포트폴리오
  "T010021": [["의류 패턴사","샘플의 치수 오차를 찾아 생산 지시서 수정"]], // 테크니컬디자인
  "CTA0003": [["패션 마케터","의복 문화를 주제로 브랜드 콘텐츠 기획"]], // 패션 문화 콘텐츠
  "T010005": [["패션 MD","착용감과 세탁 조건을 비교해 소재 결정"]], // 의류소재의이해
  "T010003": [["패션 디자이너","컴퓨터로 의류 도식화와 색상별 시안 작성"]], // 패션CAD
  "T013011": [["텍스타일 디자이너","직물의 질감과 무늬를 바꿔 원단 샘플 제작"]], // 아트패브릭
  "T010006": [["의상 디자이너","시대극의 배경에 맞는 옷차림 고증"]], // 서양복식사
  "T010012": [["의상 디자이너","시대극의 배경에 맞는 옷차림 고증"]], // 한국복식사
  "T013013": [["텍스타일 디자이너","의류에 인쇄할 디지털 그래픽 시안 제작"]], // AI 디지털패션그래픽
  "T010017": [["의상 디자이너","작품 속 지역의 전통 복식 자료 조사"]], // 세계민속복식
  "T010030": [["패션 사진가","원단 질감과 착용감이 보이도록 화보 촬영"]], // 패션 포토
  "T010026": [["의상 디자이너","한복의 구조에 맞춰 의상 제작"]], // 한국의복구성
  "T010011": [["패션 마케터","유행의 변화를 분석해 새 시즌 콘셉트 제안"]], // 현대패션연구
  "T013006": [["의상 디자이너","조명과 배우의 움직임을 고려해 공연 의상 설계"]], // 무대복식디자인
  "T013014": [["스타일리스트","촬영 콘셉트에 따라 의상과 소품 조합"]], // 패션스타일링 캡스톤디자인
  "T013010": [["패션 MD","협력사와 샘플 품질과 생산 일정 협의"]], // 어패럴프로패셔널링크 캡스톤디자인
  "T013012": [["패션 마케터","신상품을 소개할 짧은 영상과 이미지 제작"]], // 패션 미디어 콘텐츠
  "T013009": [["패션 디자이너","새로운 소재나 제작 기술로 착용 샘플 시험"]], // 크리에이티브 패션테크놀로지
  "CTA0016": [["그래픽 디자이너","매체별 화면 크기에 맞게 이미지와 글자 배치"]], // 기초미디어디자인
  "T020073": [["프로덕트 디자이너","시선이 머무는 위치를 고려해 버튼 배치"]], // 디자인과인간심리
  "T02B010": [["프로덕트 디자이너","음성·채팅 입력에 대한 화면 반응 설계"]], // AI와 HCI
  "T020076": [["영상 디자이너","광고 장면의 순서와 전환 방식 설계"]], // 영상디자인
  "T02B020": [["프로덕트 디자이너","AI 추천을 사용자가 이해하고 수정하는 과정 설계"]], // AI와 UXD
  "T020074": [["그래픽 디자이너","통계 수치를 비교하기 쉬운 그래픽으로 변환"]], // 인포그래픽-캡스톤디자인
  "T02B016": [["영상 디자이너","로고와 글자에 움직임을 넣어 오프닝 제작"]], // 모션그래픽-캡스톤디자인
  "T020083": [["그래픽 디자이너","캠페인 메시지를 한 장의 포스터로 표현"]], // 커뮤니케이션그래픽-캡스톤디자인
  "T02B013": [["프로덕트 디자이너","모바일 결제 과정을 시제품으로 만들어 사용성 점검"]], // 모바일인터페이스종합설계
  "T02B017": [["미디어 아티스트","관람객 움직임에 따라 바뀌는 전시 화면 설계"]], // 미디어디자인종합설계1
  "T02B019": [["미디어 아티스트","전시장에서 영상과 센서가 함께 동작하는지 점검"]], // 미디어디자인종합설계2
  "CTA0005": [["애니메이터","이야기 흐름에 맞춰 장면별 스케치 제작"]], // 영상애니메이션 기초
  "T022011": [["영상 디자이너","영상 배경과 삽입 이미지를 제작하고 합성"]], // AI 영상·이미지 제작 스튜디오 (영상미디어 아트워크)
  "T022009": [["애니메이터","캐릭터의 걷기와 표정 변화 연출"]], // 디지털애니메이션 동작표현
  "T020082": [["그래픽 디자이너","생성 이미지의 구도와 색을 다듬어 광고 소재 제작"]], // AI 그래픽스 스튜디오
  "T020052": [["콘텐츠 기획자","관객층과 매체에 맞춰 이야기와 형식 선정"]], // 문화콘텐츠기획
  "T022005": [["영상 디자이너","영상의 메시지에 맞춰 장면과 자막 편집"]], // 영상커뮤니케이션
  "T020006": [["미디어 아티스트","관람객 움직임에 따라 바뀌는 전시 화면 설계"]], // 인터랙티브 미디어
  "T022007": [["영상 디자이너","실제 촬영 화면에 디지털 효과 합성"]], // 컴퓨터 특수시각효과
  "T022010": [["콘텐츠 기획자","캐릭터의 성격과 외형을 설정하고 활용안 작성"]], // 캐릭터 개발 프로세스
  "T022008": [["애니메이터","장면별 움직임과 소리를 맞춰 단편 완성"]], // 영상애니메이션 캡스톤디자인
  "T022002": [["콘텐츠 기획자","애니메이션 시리즈의 제작비와 유통 계획 수립"]], // 영상애니메이션 스타트업워크샵
  "CTA0017": [["그래픽 디자이너","도형과 색으로 시선을 끄는 광고 시안 제작"]], // 기초시각디자인
  "T020061": [["그래픽 디자이너","사진을 고르고 지면에 맞게 구도 조정"]], // 사진과디자인
  "T02C011": [["그래픽 디자이너","같은 주제로 서로 다른 시안 제작"]], // 크리에이티브워크숍
  "T020078": [["그래픽 디자이너","읽는 순서에 따라 글꼴과 크기 설정"]], // 타이포그래피
  "T02C019": [["그래픽 디자이너","종이 모형으로 인쇄물의 접힘과 형태 시험"]], // 구조와표현
  "T020077": [["그래픽 디자이너","책과 잡지의 본문·이미지 배치 설계"]], // 레이아웃디자인-캡스톤디자인
  "T02C015": [["그래픽 디자이너","제품 보호와 정보 전달을 고려한 포장 설계"]], // 패키지디자인-캡스톤디자인
  "T020071": [["그래픽 디자이너","로고와 브랜드 색상 사용 기준 정리"]], // 브랜드디자인
  "T02C018": [["그래픽 디자이너","캠페인 메시지를 한 장의 포스터로 표현"]], // 그래픽디자인-캡스톤디자인
  "T02C016": [["그래픽 디자이너","홍보물 시안을 만들고 인쇄·웹용 파일로 완성"]], // 시각디자인종합설계1
  "T02C017": [["그래픽 디자이너","홍보물 시안을 만들고 인쇄·웹용 파일로 완성"]], // 시각디자인종합설계2
  "CTA0008": [["인테리어 디자이너","가구·소품과 마감재 조합 제안"]], // 인테리어디자인과 코디네이션
  "T028015": [["인테리어 디자이너","공간 용도별 배치 시안 비교"]], // AI 공간디자인기초
  "T020013": [["인테리어 디자이너","실측 치수를 바탕으로 평면도 작성"]], // 드로잉과 CAD
  "T020080": [["인테리어 디자이너","조명과 재질을 반영해 완공 예상 이미지 제작"]], // AI 기반 공간렌더링
  "T025009": [["인테리어 디자이너","가족의 생활 방식에 맞춰 수납과 가구 배치"]], // 홈인테리어디자인
  "T020042": [["인테리어 디자이너","전통 문양과 재료를 현대 공간에 적용"]], // 한국전통디자인
  "T025008": [["인테리어 디자이너","고객 요구를 평면도와 마감재 목록으로 정리"]], // 실내디자인 종합설계
  "T025010": [["인테리어 디자이너","손님과 직원의 이동이 겹치지 않게 좌석과 주방 배치"]], // 레스토랑디자인
  "T028001": [["인테리어 디자이너","공간 모형으로 통로 폭과 시야 확인"]], // 실내디자인 스튜디오
  "TO28014": [["인테리어 디자이너","공간 설계 과정과 도면을 고객 제안용으로 정리"]], // 인테리어 취업 캡스톤디자인
  "T025002": [["인테리어 디자이너","고객 예산에 맞춰 설계 범위와 견적 작성"]], // 실내디자인과 창업
  "CTA0009": [["비주얼 머천다이저","매장과 행사장의 진열 공간 구성"]], // VMD와 전시무대디자인
  "T020023": [["전시 디자이너","전시 주제를 공간과 색으로 표현할 방향 설정"]], // 디자인컨셉
  "T026003": [["전시 디자이너","모형으로 전시 구조물의 비례와 크기 검토"]], // 공간 조형
  "T020007": [["가구 디자이너","사용자 자세와 공간 치수에 맞는 가구 설계"]], // 가구디자인
  "T026009": [["비주얼 머천다이저","주력 상품이 눈에 띄도록 쇼윈도 연출"]], // VMD스튜디오
  "T020081": [["공공 디자이너","주민 인터뷰를 바탕으로 거리 안내 시설 개선"]], // 지역문제해결 디자인랩(캡스톤디자인)
  "T026010": [["전시 디자이너","전시물 배치와 관람 순서 설계"]], // 전시디자인 스튜디오1
  "T020018": [["비주얼 머천다이저","매장에 사용할 색과 반복 무늬 조합"]], // 컬러와 패턴디자인
  "T026011": [["전시 디자이너","조명과 안내판을 반영한 전시장 도면 제작"]], // 전시디자인 스튜디오2
  "T026008": [["비주얼 머천다이저","진열물 제작 견적과 설치 일정 관리"]], // VMD창업과 실무 캡스톤디자인
  "T026012": [["비주얼 머천다이저","브랜드 이미지에 맞춰 매장 동선과 집기 배치"]], // 브랜드숍디자인
  "T026002": [["비주얼 머천다이저","매장별 진열 기준과 현장 설치 사례 정리"]], // 디스플레이 취업
  "CTA0012": [["게임 원화가","게임 분위기에 맞는 색과 형태 설정"]], // 게임그래픽기초
  "T020043": [["게임 원화가","인물의 자세와 원근감을 스케치로 표현"]], // 게임 드로잉기법연구1
  "T029021": [["게임 원화가","게임 규칙에 맞춰 캐릭터와 아이템 시안 제작"]], // AI게임디자인&아트
  "T027016": [["게임 3D 아티스트","게임 속 소품의 입체 모형 제작"]], // 게임3D그래픽기초
  "T029022": [["게임 원화가","게임 세계관에 맞춰 마을과 지형의 모습 설계"]], // AI게임배경콘셉트디자인
  "T027005": [["게임 원화가","캐릭터의 외형·의상·장비 설정화 제작"]], // 게임캐릭터콘셉트아트
  "T020079": [["게임 원화가","빛과 질감을 표현해 캐릭터 채색"]], // AI게임페인팅기법연구2
  "T029020": [["게임 원화가","제작팀이 참고할 배경과 소품 설정화 완성"]], // 콘셉트아트2
  "T020055": [["게임 3D 아티스트","캐릭터 모형에 표면 질감과 색 적용"]], // 게임 3D 그래픽
  "T027008": [["게임 원화가","작품 제작 과정을 온라인 포트폴리오로 구성"]], // 소셜미디어작품발표
  "T027015": [["게임 3D 아티스트","게임 장면에 배치할 캐릭터와 배경 제작"]], // 게임그래픽 캡스톤디자인
  "T027018": [["게임 3D 아티스트","실제 게임 화면에서 그래픽 크기와 스타일 조정"]], // 게임그래픽콘텐츠워크샵
  "CTA0014": [["프로덕트 디자이너","사용자 인터뷰로 제품의 불편한 점 파악"]], // UX 디자인의 이해
  "T02A001": [["프로덕트 디자이너","가입 화면을 설계하고 사용자가 막히는 단계 관찰"]], // UXUI 디자인프로젝트1
  "T02A002": [["프로덕트 디자이너","디자인 도구로 화면 요소와 아이콘 제작"]], // 컴퓨터응용디자인
  "TO20056": [["프로덕트 디자이너","스마트 기기와 앱을 연결하는 화면 설계"]], // IOT인터페이스디자인
  "T02A004": [["프로덕트 디자이너","시제품을 테스트해 결제 이탈 구간 개선"]], // UXUI디자인프로젝트2
  "T02A006": [["프로덕트 디자이너","제품 화면에 쓴 글꼴과 이미지 이용 권한 확인"]], // UXUI지식재산권
  "T02A005": [["프로덕트 디자이너","여러 화면에서 함께 쓸 버튼과 입력창 설계"]], // UXUI 디자인스튜디오1
  "T020057": [["디자인 컨설턴트","고객사의 서비스 문제를 진단하고 개선 방향 제안"]], // 디자인컨설팅
  "T02A007": [["프로덕트 디자이너","사용자 반응을 비교해 화면 흐름 개선"]], // UXUI 디자인스튜디오2
  "T02A009": [["프로덕트 디자이너","인터뷰부터 시제품 검증까지 제품 개선 과정 설계"]], // UX/UI 캡스톤디자인
  "T02A010": [["프로덕트 디자이너","초기 서비스 시안을 잠재 고객에게 보여주고 수요 검증"]], // UX/UI 창업스튜디오
  "CTA0013": [["뷰티 컨설턴트","얼굴형과 이미지에 맞는 스타일 제안"]], // 뷰티디자인기초
  "GEN0817": [["뷰티 컨설턴트","상담에서 고객이 원하는 인상과 상황 파악"]], // 자기연출과 인간관계
  "T030137": [["뷰티 컨설턴트","외국인 고객에게 관리 방식과 제품 설명"]], // 뷰티외국어
  "T030148": [["뷰티 컨설턴트","피부색에 어울리는 화장품 색조 비교"]], // 퍼스널컬러와 뷰티색채
  "T030139": [["헤어 디자이너","모발 상태를 고려해 염색 색상과 방법 선택"]], // 헤어컬러링
  "T030104": [["메이크업 아티스트","피부 톤에 맞춰 베이스와 색조 표현"]], // 기초메이크업
  "T030107": [["피부관리사","고객의 피부 상태에 따라 관리 순서 구성"]], // 기초에스테틱
  "T030102": [["메이크업 아티스트","의뢰인에게 보여줄 메이크업 시안 스케치"]], // 뷰티일러스트레이션
  "T030106": [["메이크업 아티스트","촬영 조명에 맞춰 색과 윤곽 조정"]], // 응용메이크업
  "T030146": [["네일 아티스트","손톱 모양과 색상에 맞춰 기본 디자인 시술"]], // 기초네일아트
  "T030142": [["헤어 디자이너","머리 길이와 기본 윤곽을 맞춰 커트"]], // 기초헤어커트
  "T030141": [["메이크업 아티스트","촬영 화면에서 색감과 질감을 점검하고 수정"]], // 뷰티스튜디오
  "T030124": [["메이크업 아티스트","객석 거리와 조명을 고려한 무대 분장"]], // 스테이지메이크업
  "T030126": [["피부관리사","고객 선호에 맞춰 관리 공간의 향 선택"]], // 아로마테라피
  "T030134": [["네일 아티스트","고객 요청에 따라 입체 장식과 무늬 조합"]], // 응용네일아트
  "T030140": [["헤어 디자이너","얼굴형에 맞춰 층과 볼륨 조절"]], // 응용헤어커트
  "T030135": [["화장품 상품 기획자","제품별 성분과 사용감 비교"]], // 기초코스메틱
  "T030143": [["헤어 디자이너","모발과 두피 상태에 맞는 펌 방식 결정"]], // 두피 및 퍼머넌트
  "T030109": [["화장품 상품 기획자","고객층에 맞는 화장품 제형과 가격 설정"]], // 뷰티상품기획
  "T030120": [["메이크업 아티스트","고객에게 보여줄 작업 사례를 스타일별로 구성"]], // 뷰티포트폴리오
  "T030132": [["뷰티 컨설턴트","고객 상담 내용을 정리하고 예약 일정 관리"]], // 뷰티현장프리인턴십
  "T030116": [["피부관리사","피부 특성에 맞는 관리 제품과 방법 선택"]], // 응용에스테틱
  "T030117": [["메이크업 아티스트","배역의 나이와 성격을 표현하는 분장 설계"]], // 캐릭터메이크업
  "T030127": [["피부관리사","피부 관리 전후의 고객 요청과 주의사항 기록"]], // 메디컬스킨케어
  "T030147": [["화장품 상품 기획자","시제품 고객 반응으로 출시 계획 수정"]], // 뷰티스타트업 캡스톤디자인
  "T030136": [["뷰티 마케터","화장품 사용법을 보여주는 영상 제작"]], // 뷰티콘텐츠제작
  "T030128": [["메이크업 아티스트","화보 콘셉트를 색과 무늬로 표현"]], // 아트메이크업
  "T030133": [["헤어 디자이너","촬영 콘셉트에 맞춰 헤어스타일 연출"]], // 헤어스타일링
  "T030145": [["메이크업 아티스트","모델별 메이크업과 촬영 연출 총괄"]], // 메이크업졸업작품연출
  "T030119": [["피부관리사","고객 상담을 바탕으로 신체 부위별 관리 계획 수립"]], // 바디트리트먼트
  "T030113": [["뷰티 마케터","국가별 소비자 선호에 맞춰 제품 홍보 전략 수립"]], // 뷰티글로벌마케팅
  "T030114": [["헤어 디자이너","헤어 작품의 전체 콘셉트와 촬영 순서 기획"]], // 헤어졸업작품연출
  "CTE0002": [["프론트엔드 개발자","웹페이지의 글·사진·입력 칸을 화면 크기에 맞게 배치"],["웹 개발자","가입 정보를 입력할 웹 양식 제작"]], // 웹프로그래밍기초
  "CTE0001": [["백엔드 개발자","입력한 날짜와 인원수가 유효한지 검사"]], // 컴퓨터프로그래밍
  "V020004": [["백엔드 개발자","오류가 난 입력을 다시 실행해 원인 확인"]], // 프로그래밍랩
  "V020001": [["백엔드 개발자","회원·상품·주문별로 코드를 분리"]], // 객체지향언어1
  "V020002": [["백엔드 개발자","대기 신청을 접수 순서대로 처리"],["데이터 엔지니어","밀려드는 주문 기록을 대기열에 넣어 순서대로 처리"]], // 자료구조
  "V020003": [["시스템 소프트웨어 개발자","CPU와 메모리 사이에서 처리 지연 원인 파악"]], // 컴퓨터구조
  "V020005": [["시스템 소프트웨어 개발자","언어별 실행 방식과 메모리 관리 차이를 비교"]], // 프로그래밍언어론
  "V020006": [["데이터 분석가","화면 변경 전후 구매율 차이가 우연인지 검토"]], // 확률및통계
  "V020007": [["백엔드 개발자","결제 방식이 추가돼도 기존 주문 기능을 재사용"]], // 객체지향언어2
  "V020008": [["네트워크 엔지니어","데이터 전송 지연과 누락이 발생한 구간 조사"]], // 데이터통신
  "V020009": [["머신러닝 엔지니어","이미지나 사용자 특징을 숫자 벡터로 연산"]], // 선형대수
  "V020010": [["백엔드 개발자","수많은 경로 중 가장 빠른 길을 탐색"]], // 알고리즘
  "V020011": [["시스템 소프트웨어 개발자","외부 라이브러리의 변경 이력과 사용 조건을 확인"]], // 오픈소스소프트웨어
  "V021003": [["모바일 앱 개발자","스마트폰 센서와 주변 기기를 연결"]], // 모바일&스마트시스템
  "V020012": [["백엔드 개발자","예약 정보를 저장하고 중복 예약 방지"],["데이터 분석가","SQL로 재방문 고객의 구매 기록 조회"],["데이터 엔지니어","대량 조회가 느려지지 않게 테이블과 색인 설계"],["웹 개발자","웹페이지에 보여줄 상품과 재고 정보 조회"]], // 데이터베이스
  "V020013": [["백엔드 개발자","새 기능의 요구사항을 정리하고 변경 영향 검토"]], // 소프트웨어공학
  "V020014": [["시스템 소프트웨어 개발자","여러 프로그램이 동시에 실행될 때 자원 사용량 조절"]], // 운영체제
  "V020015": [["게임 클라이언트 개발자","3차원 물체에 조명과 카메라 효과 구현"],["XR 개발자","시점에 맞춰 3D 공간을 화면에 표시"]], // 컴퓨터그래픽스
  "V021004": [["모바일 앱 개발자","안드로이드에서 화면 전환과 사용자 정보 저장 구현"]], // 안드로이드프로그래밍
  "V020038": [["소프트웨어 QA 엔지니어","기업 요구사항별 테스트 시나리오 작성"],["웹 개발자","사용자의 요청부터 데이터 저장까지 연결한 웹서비스 제작"]], // 기업연계 SW캡스톤디자인
  "V020017": [["백엔드 개발자","연결이 끊겨도 메시지가 중복 전송되지 않게 처리"],["네트워크 엔지니어","실시간 서비스의 연결 상태와 지연 측정"]], // 네트워크프로그래밍
  "V020018": [["백엔드 개발자","알림 방식이 바뀌어도 공통 로직을 유지"]], // 설계패턴
  "V020016": [["시스템 소프트웨어 개발자","파일·프로세스 사이의 데이터 처리 구현"]], // 시스템프로그래밍
  "V020019": [["컴퓨터 비전 엔지니어","카메라 영상에서 물체의 위치와 종류를 식별"]], // 컴퓨터비젼
  "V021006": [["모바일 앱 개발자","앱이 멈추거나 배터리를 많이 쓰는 원인 개선"]], // 고급모바일프로그래밍
  "V020024": [["백엔드 개발자","결제·주문·배송 기능을 연결해 통합 테스트"]], // SW 통합구현(IPP)
  "V020025": [["백엔드 개발자","화면에서 보낸 주문을 서버에 저장하고 결과를 전달"]], // 사용자인터페이스와 서버구현(IPP)
  "V020020": [["정보보호 담당자","서비스의 접근 권한과 개인정보 처리 기준 점검"]], // 정보보안
  "V020028": [["서비스 기획자","고객 인터뷰로 서비스의 수요와 차별점 검토"]], // 취창업 세미나
  "V020022": [["시스템 소프트웨어 개발자","소스 코드를 분석하고 문법 오류 위치 표시"]], // 컴파일러
  "V021005": [["모바일 앱 개발자","아이폰에서 화면 구성과 알림 기능 구현"]], // Ios프로그래밍
  "V020026": [["소프트웨어 QA 엔지니어","출시 전 오류를 재현하고 수정 후 다시 검사"]], // SW설계 및 테스트(IPP)
  "V021008": [["모바일 앱 개발자","여러 기능을 앱으로 통합해 기기별 동작 확인"]], // 모바일 캡스톤디자인
  "V020037": [["머신러닝 엔지니어","학습 모델을 서버에 배포하고 응답 지연 측정"],["클라우드 엔지니어","접속량에 맞춰 서버 용량을 조절하고 장애 감시"]], // AI/클라우드 온캠퍼스 인턴십
  "V020036": [["XR 개발자","여러 기기에서 가상 공간의 동작과 성능 점검"]], // XR 온캠퍼스 인턴십
  "V021009": [["모바일 앱 개발자","여러 기능을 앱으로 통합해 기기별 동작 확인"]], // 모바일시스템응용프로젝트
  "V022006": [["데이터 분석가","여러 출처의 고객 기록을 정리하고 지표 정의"],["데이터 엔지니어","여러 서비스의 기록을 모아 저장하는 흐름 설계"]], // 빅데이터기초
  "V022003": [["데이터 분석가","함께 팔리는 상품이나 이탈 고객의 행동 패턴 분석"]], // 데이터마이닝
  "V022004": [["백엔드 개발자","상품과 주문을 연결할 데이터 구조 설계"],["데이터 엔지니어","대량 조회가 느려지지 않게 테이블과 색인 설계"]], // 데이터베이스설계
  "V022008": [["데이터 분석가","분석 결과를 시각화하고 사업 개선안 제시"]], // 빅데이터 캡스톤디자인
  "V022005": [["데이터 엔지니어","대규모 로그를 나눠 처리하고 결과를 집계"]], // 빅데이터프로그래밍
  "V022009": [["머신러닝 엔지니어","문제에 맞는 예측 방법을 고르고 결과 비교"]], // 인공지능
  "V023003": [["게임 클라이언트 개발자","캐릭터의 움직임을 게임 장면에 연결"],["XR 개발자","3D 모델에 움직임을 넣어 실감형 장면을 구성"]], // 게임그래픽&애니메이션
  "V023009": [["게임 클라이언트 개발자","플레이어의 손동작과 화면 속 물체를 연동"],["XR 개발자","손과 컨트롤러의 움직임에 반응하는 가상 물체 구현"]], // XR 프로그래밍
  "V023004": [["컴퓨터 비전 엔지니어","영상의 잡음을 줄여 윤곽을 뚜렷하게 처리"]], // 영상처리
  "V023005": [["XR 개발자","머리 방향에 맞춰 시점이 바뀌는 가상 공간 개발"]], // 가상현실
  "V023008": [["XR 개발자","가상 체험 콘텐츠를 제작하고 사용자 동작을 검증"]], // 디지털콘텐츠·가상현실 캡스톤디자인
  "V023006": [["콘텐츠 기획자","사용자가 어떤 순서로 장면을 경험할지 설계"]], // 디지털콘텐츠기획및제작
  "V023011": [["컴퓨터 비전 엔지니어","인식된 물체의 위치에 가상 정보를 맞춰 표시"],["XR 개발자","실제 공간에 가상 물체와 안내 정보를 배치"]], // 지능형 증강현실 시스템
  "V024003": [["프론트엔드 개발자","날짜를 바꾸면 남은 예약 시간을 다시 표시"],["웹 개발자","검색 결과를 웹페이지에 동적으로 표시"]], // 웹프로그래밍
  "V024004": [["백엔드 개발자","예약 요청 처리와 권한 확인 기능을 API로 구현"],["웹 개발자","서버와 웹 화면 사이의 데이터 교환 구현"]], // 웹서버프로그래밍
  "V024005": [["프론트엔드 개발자","여러 화면에서 같은 예약 달력과 버튼을 재사용"],["웹 개발자","상품별로 달라지는 상세 화면 구현"]], // 웹프레임워크1
  "V024008": [["서비스 기획자","웹서비스의 문제를 정의하고 시제품으로 사용자 반응 확인"],["웹 개발자","사용자의 요청부터 데이터 저장까지 연결한 웹서비스 제작"]], // 웹공학 캡스톤디자인
  "V024006": [["백엔드 개발자","인증·조회·저장 기능을 조립해 서버 구축"],["웹 개발자","여러 서비스의 공통 인증·저장 기능을 관리"]], // 웹프레임워크2
  "V024009": [["클라우드 엔지니어","접속량에 맞춰 서버 용량을 조절하고 장애 감시"],["웹 개발자","웹사이트를 배포하고 방문자가 몰릴 때 부하 분산"],["백엔드 개발자","웹 서버를 배포하고 오류 기록을 모아 장애 원인 추적"]], // 클라우드 컴퓨팅
  "CTE0003": [["전자회로 설계자","전압과 전류를 계산해 부품 규격 선정"]], // 전자공학의 기초
  "V030053": [["디지털 회로 설계자","조합 회로 출력이 설계 결과와 일치하는지 측정"]], // 디지털회로 실험
  "V030051": [["전자회로 설계자","시간에 따라 변하는 장치의 응답 계산"]], // 공학수학
  "V035001": [["반도체 공정 엔지니어","소자의 전기적 특성과 성능 편차 분석"]], // 반도체소자
  "V030021": [["전자회로 설계자","회로 배치에 따른 전자기 간섭 검토"]], // 전자기학
  "V030052": [["임베디드 개발자","장치에 연결된 센서 값을 읽고 기록"]], // 프로그래밍언어
  "V031011": [["디지털 회로 설계자","입력 조건에 따라 동작하는 논리 회로 구성"]], // 논리회로
  "V031014": [["전자회로 설계자","전압과 전류를 계산해 부품 규격 선정"]], // 회로이론 Ⅰ
  "V030062": [["임베디드 개발자","센서 입력에 반응하는 기기 제어 프로그램 구현"]], // 임베디드시스템
  "V030023": [["전자회로 설계자","설계한 회로의 실제 출력과 계산값 비교"]], // 전기전자회로실험
  "V030055": [["전자회로 설계자","교류 신호의 주파수별 회로 응답 검토"]], // 회로이론 Ⅱ
  "V031013": [["신호처리 엔지니어","입력 신호가 장치를 거쳐 어떻게 변하는지 분석"]], // 신호 및 시스템
  "V030058": [["신호처리 엔지니어","소음과 원하는 음성 신호를 분리"]], // 디지털 신호처리
  "V030056": [["백엔드 개발자","대기 신청을 접수 순서대로 처리"]], // 자료구조
  "V030026": [["로봇 제어 엔지니어","설정한 속도나 위치를 유지하도록 제어기 조정"]], // 제어공학
  "V031006": [["시스템 소프트웨어 개발자","CPU와 메모리 사이에서 처리 지연 원인 파악"]], // 컴퓨터구조
  "V031012": [["신호처리 엔지니어","잡음이 있을 때 데이터의 전송 품질 비교"]], // 통신공학 Ⅰ
  "V030060": [["네트워크 엔지니어","데이터 전송 지연과 누락이 발생한 구간 조사"]], // 데이터통신 및 컴퓨터네트워크
  "V030061": [["컴퓨터 비전 엔지니어","영상의 잡음을 줄여 윤곽을 뚜렷하게 처리"]], // 디지털영상처리
  "V030025": [["임베디드 개발자","마이크로프로세서로 주변 장치 제어 및 시험"]], // 마이크로프로세서실험
  "V030037": [["머신러닝 엔지니어","문제에 맞는 예측 방법을 고르고 결과 비교"]], // 인공지능
  "V030059": [["신호처리 엔지니어","잡음이 있을 때 데이터의 전송 품질 비교"]], // 통신공학 Ⅱ
  "V030046": [["전자회로 설계자","센서와 제어 회로를 결합한 시제품 검증"]], // 전자종합설계프로젝트
  "V030027": [["신호처리 엔지니어","무선 환경에서 신호가 약해지는 구간 분석"]], // 무선통신공학
  "CTE0025": [["디지털 회로 설계자","칩 내부 연산·저장·제어 기능을 블록별로 분리"]], // 시스템 반도체의 기초
  "V030070": [["반도체 공정 엔지니어","새 소재와 소자 구조에 따른 성능 차이 검토"]], // 차세대 반도체소자
  "V035006": [["전자회로 설계자","작은 센서 신호를 증폭하는 회로 설계"]], // 전자회로
  "V035007": [["디지털 회로 설계자","디지털 회로의 동작 속도와 소비 전력 검토"]], // 디지털집적회로
  "V035003": [["반도체 공정 엔지니어","제조 단계별 불량 원인과 수율 변화 파악"]], // 반도체공정
  "V035005": [["아날로그 회로 설계자","센서의 출력 신호를 측정하고 오차 보정"]], // 반도체센서
  "V035004": [["아날로그 회로 설계자","작은 신호를 안정적으로 읽는 집적회로 설계"]], // 아날로그집적회로
  "V030063": [["디지털 회로 설계자","회로 기능을 설계하고 시뮬레이션으로 검증"]], // 시스템반도체설계및실습
  "V030068": [["디지털 회로 설계자","회로 기능을 설계하고 시뮬레이션으로 검증"]], // 시스템반도체캡스톤디자인
  "V030065": [["디지털 회로 설계자","여러 기능 블록을 칩 하나로 통합해 검증"]], // SoC캡스톤디자인
  "CTE0005": [["기구 설계자","고객의 요구를 기계 구조와 작동 방식으로 변환"]], // 창의적 기계설계
  "V030067": [["전자회로 설계자","시간에 따라 변하는 장치의 응답 계산"]], // 공업수학
  "V036011": [["기구 설계자","부품이 힘을 받을 때 휘거나 파손될 위험 검토"]], // 재료역학
  "V036010": [["기구 설계자","부품 치수를 정하고 설계 도면 작성"]], // CAD기초
  "V036009": [["열유체 엔지니어","장비의 열 손실과 에너지 효율 계산"]], // 열역학
  "V030013": [["열유체 엔지니어","장비의 열 손실과 에너지 효율 계산"]], // 열역학2
  "V030006": [["로봇 제어 엔지니어","센서 측정값에 따라 장비 동작 제어"]], // 컴퓨터기반계측 및 제어
  "V036008": [["기구 설계자","조립 모델에서 부품끼리 부딪히는 부분 확인"]], // CAD2
  "V036004": [["기구 설계자","축·기어·베어링의 크기와 조립 방식 결정"]], // 기계설계
  "V030015": [["기구 설계자","시제품의 변형과 반복 사용 오차 측정"]], // 기계실험및측정
  "V036006": [["기구 설계자","부품 형태에 맞는 가공·조립 방법 선택"]], // 기계제작법
  "V036001": [["기구 설계자","시제품을 조립하고 시험 결과를 설계에 반영"]], // 응용기계설계 및 실습
  "V036002": [["기구 설계자","시제품을 조립하고 시험 결과를 설계에 반영"]], // 기계설계 캡스톤 디자인
  "V036007": [["기구 설계자","하중이 집중되는 부분을 시뮬레이션으로 탐색"]], // 유한요소해석
  "V030018": [["열유체 엔지니어","에너지 생산·소비 성능을 비교해 개선안 설계"]], // 에너지공학
  "CTE0027": [["로봇 제어 엔지니어","로봇 팔의 축과 구동 장치 구성 검토"]], // 로봇공학기초
  "V037010": [["로봇 제어 엔지니어","힘을 가했을 때 로봇의 움직임 예측"]], // 동역학
  "V037009": [["백엔드 개발자","입력한 날짜와 인원수가 유효한지 검사"]], // 프로그래밍기초
  "V030066": [["로봇 제어 엔지니어","카메라 좌표를 로봇 팔의 좌표로 변환"]], // 로봇선형대수
  "V037011": [["로봇 제어 엔지니어","물체 인식 결과에 따라 로봇의 이동 경로 조정"]], // AI로봇프로그래밍응용
  "V037004": [["로봇 제어 엔지니어","복잡한 운동 방정식을 근삿값으로 계산"]], // 수치해석 및 실습
  "V037003": [["로봇 제어 엔지니어","설정한 속도나 위치를 유지하도록 제어기 조정"]], // 자동제어
  "V030016": [["로봇 제어 엔지니어","목표 위치에 도달하기 위한 관절 각도 계산"]], // 기구학
  "V037008": [["로봇 제어 엔지니어","모터·기계 구조·제어기를 연결해 동작 시험"]], // 메카트로닉스
  "V037005": [["로봇 제어 엔지니어","로봇이 흔들리는 구간을 찾고 진동 완화"]], // 진동학
  "V037002": [["로봇 제어 엔지니어","자동 조립 장비의 동작 순서를 설계하고 검증"]], // 기계자동화 캡스톤디자인
  "V037007": [["반도체 공정 엔지니어","미세 센서 구조의 제작 공정과 치수 검토"]], // 나노멤스공학
  "V030044": [["열유체 엔지니어","배관 안의 유량과 압력 손실 계산"]], // 유체역학2
  "V030049": [["열유체 엔지니어","실내 공기 흐름에 맞춰 환기 설비 배치"]], // 최적환기 설계실무
  "CTE0028": [["생산관리 담당자","공장 작업 흐름에서 대기 시간이 긴 단계 파악"]], // 산업공학개론
  "M033015": [["생산관리 담당자","제품별 제조 원가와 실제 지출 대조"]], // SAP 관리회계 프로세스
  "V070044": [["생산관리 담당자","생산 실적 집계 자동화"]], // 공학프로그래밍
  "V070045": [["생산관리 담당자","생산 이력과 출하 기록을 연결해 조회"]], // 데이터베이스 설계 및 활용
  "V074010": [["경영 컨설턴트","설비 투자비와 운영비를 비교해 대안 평가"]], // 공학경제개론
  "V074009": [["산업안전 담당자","반복 작업으로 신체 부담이 큰 자세와 동선 개선"]], // 인간공학
  "V070026": [["데이터 분석가","화면 변경 전후 구매율 차이가 우연인지 검토"]], // 공학확률과 통계
  "V073016": [["경영 컨설턴트","기술 개발 우선순위와 사업화 일정 수립"]], // 기술경영
  "V070075": [["기구 설계자","제품 형태를 양산하기 쉬운 구조로 조정"]], // 디자인과 제조
  "V070074": [["생산관리 담당자","자동화 전후 생산 속도와 병목 비교"]], // 제조 공정 및 자동화
  "V074012": [["생산관리 담당자","인력과 설비 제약에 맞춰 작업 순서 최적화"]], // 경영과학Ⅰ
  "V074013": [["생산관리 담당자","생산량과 납기에 맞춰 작업 일정 편성"]], // 생산경영
  "V070068": [["생산관리 담당자","인력과 설비 제약에 맞춰 작업 순서 최적화"]], // 경영과학2
  "V072007": [["물류 기획자","재고 상황에 맞춰 창고와 배송 경로 설계"]], // 물류경영
  "V076004": [["서비스 기획자","반복 업무 중 AI로 줄일 수 있는 단계 선정"]], // 인공지능의 이해와 활용
  "V070072": [["품질관리 담당자","불량률을 추적해 공정이 달라진 시점 확인"]], // 품질 및 공정관리
  "V074014": [["품질관리 담당자","공정 조건별 품질 차이를 통계로 검증"]], // 공학통계응용
  "V070073": [["생산관리 담당자","생산 주문과 자재 투입 내역을 시스템에서 관리"]], // SAP 생산 프로세스
  "V074011": [["생산관리 담당자","공장 모형에서 설비 추가 전후 처리량 비교"]], // 시스템 시뮬레이션
  "V074005": [["산업안전 담당자","작업장 위험 요인을 기록하고 예방 조치 점검"]], // 안전관리
  "M003013": [["물류 기획자","구매 요청부터 입고까지 발주 이력 추적"]], // SAP 구매프로세스
  "V070067": [["생산관리 담당자","공정 개선안을 현장 데이터로 검증"]], // 산업시스템공학 캡스톤디자인
  "V070078": [["CRM 마케터","구매 이력별로 고객을 나눠 재방문 캠페인 설계"]], // CRM (집중이수제 상)
  "CTE0029": [["데이터 분석가","지표의 기준과 누락값을 확인해 잘못된 해석 방지"]], // 데이터리터러시
  "V073008": [["경영 컨설턴트","기업의 비용 구조를 분석해 개선 과제 도출"]], // 기업진단방법론 (집중이수제-하)
  "V076009": [["머신러닝 엔지니어","이미지나 사용자 특징을 숫자 벡터로 연산"]], // 데이터공학 선형대수
  "V076017": [["서비스 기획자","고객 문의 요약 결과가 업무에 유용한지 검증"]], // 생성형 AI와 비즈니스 애널리틱스 (집중이수제-하)
  "V071014": [["경영 컨설턴트","특허 동향에서 경쟁사의 기술 투자 분야 파악"]], // 특허정보 분석 및 활용
  "V076016": [["데이터 분석가","매출과 재구매율을 대시보드로 시각화"]], // 데이터 시각화와 비즈니스인텔리전스 (집중이수제)
  "V076015": [["데이터 분석가","함께 팔리는 상품이나 이탈 고객의 행동 패턴 분석"]], // 비즈니스 애널리틱스 응용 (집중이수제 하)
  "V076003": [["생산관리 담당자","설비 기록에서 고장 전 이상 패턴 분석"]], // 생산 빅데이터
  "V076012": [["머신러닝 엔지니어","과거 사례로 수요 예측 모델을 만들고 오차 평가"]], // 인공지능 응용
  "V070069": [["데이터 분석가","여러 파일의 거래 내역을 자동으로 정리"]], // 기업데이터프로그래밍1 (집중이수제-상)
  "V070070": [["데이터 분석가","여러 부서의 데이터를 합쳐 분석 보고서 자동화"]], // 기업데이터프로그래밍2 (집중이수제-하)
  "V070071": [["데이터 분석가","현업 질문을 분석하고 의사결정용 보고서 제작"]], // 기업데이터캡스톤디자인
  "Y020001": [["콘텐츠 기획자","콘텐츠별 주요 이용자와 수익 구조 조사"]], // 문화콘텐츠의 이해
  "Y020040": [["콘텐츠 기획자","문학 작품을 디지털 콘텐츠로 바꾸는 제작안 설계"]], // AI 시대의 문학문화콘텐츠
  "M020004": [["콘텐츠 마케터","제품 특성을 짧은 광고 문구와 이미지로 전달"]], // 인쇄광고 비주얼과 카피
  "Y020042": [["콘텐츠 기획자","문학 작품을 디지털 콘텐츠로 바꾸는 제작안 설계"]], // AI 융합 디지털콘텐츠 기획 기초
  "Y020004": [["콘텐츠 기획자","원작에서 영상이나 웹툰으로 살릴 장면과 인물 선별"]], // 문학기반 대표콘텐츠 케이스스터디
  "Y020010": [["콘텐츠 기획자","콘텐츠별 주요 이용자와 수익 구조 조사"]], // 문화콘텐츠산업의 이해
  "Y020009": [["콘텐츠 기획자","작품이 쓰인 시대와 문화적 배경 조사"]], // 문화키워드로 읽는 한국 현대시
  "Y020011": [["콘텐츠 기획자","방송용 영상의 구성과 제작 일정 기획"]], // 방송영상 크리에이터의 세계
  "Y020039": [["콘텐츠 기획자","생성형 도구를 활용해 시안 제작과 검수 과정 정리"]], // 생성형 AI 제작툴과 디지털콘텐츠 워크플로우
  "Y020007": [["콘텐츠 기획자","작품이 쓰인 시대와 문화적 배경 조사"]], // 콘텐츠 자료로서의 문학문화사 읽기
  "Y020005": [["영상 작가","인물의 목표와 갈등을 중심으로 이야기 구성"]], // 스토리텔링의 세계
  "Y020012": [["영상 작가","옛이야기에서 현대 작품의 소재와 장면 발굴"]], // 고전소설 스토리텔링
  "Y020016": [["영상 작가","제작사에 제안할 줄거리와 등장인물 소개 작성"]], // 영화·드라마 트리트먼트 작성과 피칭 실습
  "Y020014": [["콘텐츠 기획자","플랫폼별 이용 방식에 맞춰 연재 형식 기획"]], // 웹콘텐츠와 플랫폼의 이해
  "Y020015": [["콘텐츠 기획자","해외 유통을 위한 문화 지원 사업 조사"]], // 한류 속의 K-콘텐츠와 문화정책
  "Y020041": [["문화 전문 에디터","소설의 주제와 독자 반응을 분석해 비평 작성"]], // 한류 시대의 K-문학 담론과 소설비평
  "Y020017": [["콘텐츠 기획자","플랫폼별 이용 방식에 맞춰 연재 형식 기획"]], // 미디어와 문화콘텐츠
  "Y020038": [["콘텐츠 기획자","대본과 이미지·음성을 결합한 장면 시안 제작"]], // 디지털 스토리텔링과 생성형 AI 활용 실습
  "Y020037": [["콘텐츠 기획자","대본과 이미지·음성을 결합한 장면 시안 제작"]], // 멀티모달 AI 콘텐츠 기획 제작 실습
  "Y020006": [["문화 전문 에디터","소설의 주제와 독자 반응을 분석해 비평 작성"]], // 세계문학 기반 콘텐츠 비평
  "Y020018": [["콘텐츠 기획자","원작에서 영상이나 웹툰으로 살릴 장면과 인물 선별"]], // 고전문학의 콘텐츠화 전략
  "Y020022": [["콘텐츠 기획자","조회와 공유 흐름을 분석해 다음 기획 소재 발굴"]], // 문화콘텐츠 트렌드 분석
  "Y020028": [["공연 기획자","공연장과 출연진의 일정 및 제작비 조율"]], // 공연·엔터테인먼트 산업의 실재
  "Y020030": [["콘텐츠 마케터","콘텐츠별 목표 독자와 홍보 채널 선정"]], // 문화콘텐츠 마케팅
  "Y020029": [["영상 작가","옛이야기에서 현대 작품의 소재와 장면 발굴"]], // 원형으로서의 구비문학
  "Y020031": [["영상 작가","인물의 목표와 갈등을 중심으로 이야기 구성"]], // 현대소설의 스토리텔링
  "Y020032": [["역사 콘텐츠 기획자","지역의 인물과 장소를 잇는 탐방 콘텐츠 기획"]], // 지역문화와 콘텐츠-캡스톤디자인
  "Y020027": [["콘텐츠 기획자","원작에서 영상이나 웹툰으로 살릴 장면과 인물 선별"]], // 현대문학의 콘텐츠화 전략
  "Y020034": [["콘텐츠 마케터","제품 특성을 짧은 광고 문구와 이미지로 전달"]], // 광고콘텐츠 실전 연습
  "Y020026": [["영상 작가","드라마 대본을 촬영 장면과 대사로 구체화"]], // 드라마콘텐츠 메이킹 실습-캡스톤디자인
  "Y020035": [["콘텐츠 기획자","제작비와 대상 독자를 포함한 제안서 작성"]], // 문화콘텐츠기획서실전연습-캡스톤디자인
  "Y020033": [["문화 전문 에디터","디지털 매체가 콘텐츠 소비에 미치는 영향 취재"]], // 스마트미디어 문화비평
  "Y020043": [["콘텐츠 기획자","앱 이용 순서에 맞춰 콘텐츠와 화면 시안 구성"]], // AID 앱 콘텐츠 캡스톤 디자인
  "Y030036": [["머신러닝 엔지니어","문제에 맞는 예측 방법을 고르고 결과 비교"]], // 인공지능 개론
  "Y030002": [["머신러닝 엔지니어","이미지나 사용자 특징을 숫자 벡터로 연산"]], // 선형대수
  "Y030003": [["데이터 분석가","화면 변경 전후 구매율 차이가 우연인지 검토"]], // 확률 및 통계
  "Y030008": [["시스템 소프트웨어 개발자","장치에서 읽은 데이터를 제한된 메모리로 처리"]], // C프로그래밍
  "Y030005": [["디지털 회로 설계자","입력 조건에 따라 동작하는 논리 회로 구성"]], // 디지털 논리 및 회로
  "Y030006": [["임베디드 개발자","센서 입력에 반응하는 기기 제어 프로그램 구현"]], // 오픈소스 HW
  "Y030007": [["프론트엔드 개발자","날짜를 바꾸면 남은 예약 시간을 다시 표시"]], // 웹프로그래밍
  "Y030004": [["머신러닝 엔지니어","모델의 오차를 줄이는 계산 과정 점검"]], // 인공지능 수학
  "Y030009": [["백엔드 개발자","회원·상품·주문별로 코드를 분리"]], // 객체지향프로그래밍
  "Y030012": [["백엔드 개발자","예약 정보를 저장하고 중복 예약 방지"],["데이터 분석가","SQL로 재방문 고객의 구매 기록 조회"]], // 데이터베이스
  "Y030011": [["시스템 소프트웨어 개발자","CPU와 메모리 사이에서 처리 지연 원인 파악"]], // 컴퓨터구조
  "Y030013": [["머신러닝 엔지니어","과거 사례로 수요 예측 모델을 만들고 오차 평가"]], // 머신러닝
  "Y030010": [["백엔드 개발자","대기 신청을 접수 순서대로 처리"]], // 자료구조 및 실습
  "Y030014": [["모바일 앱 개발자","휴대폰에서 입력한 내용을 서버와 동기화"]], // 모바일 프로그래밍
  "Y030016": [["백엔드 개발자","알림 방식이 바뀌어도 공통 로직을 유지"]], // 소프트웨어 설계 및 패턴
  "Y030015": [["백엔드 개발자","수많은 경로 중 가장 빠른 길을 탐색"]], // 알고리즘 및 실습
  "Y030037": [["서비스 기획자","AI의 추천 이유와 피드백 방식을 사용자에게 맞게 설계"]], // 지능HCI
  "Y030019": [["컴퓨터 비전 엔지니어","카메라 영상에서 물체의 위치와 종류를 식별"]], // 컴퓨터비전
  "Y030018": [["머신러닝 엔지니어","신경망 구조와 학습 조건을 바꿔 예측 성능 비교"]], // 딥러닝
  "Y030017": [["임베디드 개발자","기기 안에서 인식 모델이 빠르게 실행되도록 조정"]], // 지능형 임베디드 시스템
  "Y030034": [["로봇 제어 엔지니어","물체 인식 결과에 따라 로봇의 이동 경로 조정"]], // 로보틱스와 인공지능
  "Y030024": [["컴퓨터 비전 엔지니어","다양한 조명에서 물체 인식 정확도를 검증"]], // 시각지능 학습
  "Y030020": [["시스템 소프트웨어 개발자","파일·프로세스 사이의 데이터 처리 구현"]], // 시스템 프로그래밍
  "Y030021": [["시스템 소프트웨어 개발자","여러 프로그램이 동시에 실행될 때 자원 사용량 조절"]], // 운영체제
  "Y030026": [["네트워크 엔지니어","센서와 서버 사이의 통신 방식 설계"]], // 지능형 IoT 통신시스템
  "Y030022": [["클라우드 엔지니어","접속량에 맞춰 서버 용량을 조절하고 장애 감시"]], // 클라우드 컴퓨팅
  "Y030035": [["머신러닝 엔지니어","현장 데이터로 모델을 학습하고 시제품에서 검증"]], // 기업연계 AI캡스톤디자인
  "Y030029": [["백엔드 개발자","새 기능의 요구사항을 정리하고 변경 영향 검토"]], // 소프트웨어공학
  "Y030027": [["머신러닝 엔지니어","고객 문의 문장을 읽어 문의 유형별로 자동 분류"]], // 자연어처리
  "Y030028": [["머신러닝 엔지니어","현장 데이터로 모델을 학습하고 시제품에서 검증"]], // 인공지능 캡스톤 디자인
  "Y030038": [["머신러닝 엔지니어","학습 데이터 품질 점검과 모델 평가 자동화"]], // AI온캠퍼스인턴십
  "Y030030": [["머신러닝 엔지니어","시뮬레이션에서 보상을 기준으로 로봇 동작 개선"]], // 강화학습
  "Y030033": [["머신러닝 엔지니어","현장 요구사항을 모델 성능 평가 기준으로 구체화"]], // 산학협력프로젝트
  "Y040001": [["정보보호 담당자","서비스의 접근 권한과 개인정보 처리 기준 점검"]], // 정보보안개론
  "Y040002": [["머신러닝 엔지니어","이미지나 사용자 특징을 숫자 벡터로 연산"]], // 선형대수
  "Y040005": [["백엔드 개발자","입력한 날짜와 인원수가 유효한지 검사"]], // 컴퓨터 프로그래밍 기초
  "Y040004": [["데이터 분석가","화면 변경 전후 구매율 차이가 우연인지 검토"]], // 확률 및 통계
  "Y040033": [["데이터 분석가","여러 파일의 거래 내역을 자동으로 정리"]], // 파이썬프로그래밍
  "Y040009": [["백엔드 개발자","회원·상품·주문별로 코드를 분리"]], // 객체지향언어
  "Y040007": [["소프트웨어 개발자","데이터 규모에 따른 실행 시간과 메모리 사용량 비교"]], // 알고리즘 분석
  "Y040006": [["정보보호 담당자","업무에 맞는 표준 암호화 기능의 적용 요건 검토"]], // 암호학의 기초
  "Y040013": [["백엔드 개발자","예약 정보를 저장하고 중복 예약 방지"],["데이터 분석가","SQL로 재방문 고객의 구매 기록 조회"]], // 데이터베이스
  "Y040010": [["정보보호 담당자","서버 계정과 작업 기록의 보안 설정 점검"]], // 리눅스 시스템
  "Y040011": [["정보보호 담당자","업무에 맞는 표준 암호화 기능의 적용 요건 검토"]], // 암호학 고급
  "Y040027": [["정보보호 담당자","서비스 보안 요구사항과 점검 결과 문서화"]], // 융합보안 프리캡스톤 디자인
  "Y040015": [["정보보호 담당자","권한 관계와 허용 조건을 논리식으로 정리"]], // 이산수학
  "Y040012": [["정보보호 담당자","입력값 검증과 안전한 오류 처리 기준 점검"]], // 보안프로그래밍
  "Y040014": [["공간정보 개발자","위성 영상을 지도로 변환해 지표 변화 분석"]], // 위성정보 이해와 처리
  "Y040017": [["네트워크 엔지니어","데이터 전송 지연과 누락이 발생한 구간 조사"]], // 데이터 통신
  "Y040020": [["데이터 엔지니어","대량 조회 작업의 처리 시간과 데이터 일관성 점검"]], // 데이터베이스응용
  "Y040019": [["정보보호 담당자","프로그램 동작 기록으로 이상 원인 분석"]], // 역공학분석
  "Y040016": [["프론트엔드 개발자","날짜를 바꾸면 남은 예약 시간을 다시 표시"]], // 웹 프로그래밍
  "Y040018": [["정보보호 담당자","검증된 암호 라이브러리를 이용해 저장 자료 보호"]], // 암호프로그래밍 기초
  "Y040034": [["머신러닝 엔지니어","예측 모델을 서비스에 연결하고 응답 시간 점검"]], // AI 서비스 엔지니어링
  "Y040036": [["정보보호 담당자","사고 기록을 보존하고 발생 순서를 복원"]], // 디지털포렌식(AI활용)
  "Y040025": [["정보보호 담당자","검증된 암호 라이브러리를 이용해 저장 자료 보호"]], // 암호프로그래밍 고급
  "Y040026": [["공간정보 개발자","위치 데이터를 웹 지도에 겹쳐 표시"]], // 웹그래픽정보처리
  "Y040023": [["네트워크 엔지니어","데이터 전송 지연과 누락이 발생한 구간 조사"]], // 컴퓨터네트워크
  "Y040028": [["정보보호 담당자","네트워크 이상 징후를 점검하고 대응 절차 정리"]], // 네트워크 해킹 및 보안
  "Y040031": [["정보보호 담당자","AI 서비스에서 민감한 정보가 노출되는지 점검"]], // 인공지능 보안
  "Y040030": [["정보보호 담당자","업무에 맞는 표준 암호화 기능의 적용 요건 검토"]], // 차세대 암호시스템
  "Y040029": [["정보보호 담당자","서비스 보안 요구사항과 점검 결과 문서화"]], // 융합보안 캡스톤 디자인
  "Y040035": [["정보보호 담당자","개인정보 수집 항목과 보관 기간 검토"]], // 개인정보보호 실무 프리인턴십
  "Y040037": [["정보보호 담당자","보안 관제 기록을 정리하고 점검 보고서 작성"]], // 융합보안온캠퍼스인턴십
  "Y050001": [["모빌리티 기획자","차량과 대중교통을 연결하는 서비스 구조 검토"]], // 미래모빌리티개론
  "Y050002": [["모빌리티 기획자","이동 중 불편을 개선할 제품 시안 제작"]], // 모빌리티 창의설계
  "Y050003": [["시스템 소프트웨어 개발자","장치에서 읽은 데이터를 제한된 메모리로 처리"]], // C 프로그래밍
  "Y050032": [["모빌리티 기획자","지역별 교통 불편을 조사해 이동 서비스 설계"]], // 스마트모빌리티와 지역현안문제해결
  "Y050031": [["차량 제어 엔지니어","차량에 작용하는 힘과 제동 거리 계산"]], // 공학물리
  "Y050005": [["전자회로 설계자","시간에 따라 변하는 장치의 응답 계산"]], // 모빌리티 공학수학
  "Y050006": [["차량 제어 엔지니어","주행 기록을 읽어 차량 반응 분석"]], // 모빌리티 프로그래밍 실습
  "Y050008": [["디지털 회로 설계자","차량 제어 연산을 처리하는 하드웨어 구조 검토"]], // 논리회로 및 컴퓨터구조
  "Y050007": [["전자회로 설계자","차량 전원과 센서 사이의 회로 점검"]], // 모빌리티 전기전자회로
  "Y050023": [["차량 제어 엔지니어","목표 속도를 유지하도록 제어 동작 조정"]], // 모빌리티 제어설계
  "Y050019": [["머신러닝 엔지니어","이미지나 사용자 특징을 숫자 벡터로 연산"]], // 선형대수
  "Y050022": [["소프트웨어 개발자","주행 경로를 저장하고 빠르게 탐색"]], // 자료구조 및 알고리즘
  "Y050021": [["신호처리 엔지니어","센서 측정값에서 불규칙한 잡음의 크기 추정"]], // 확률 및 랜덤프로세스
  "Y050018": [["차량 제어 엔지니어","차량에 작용하는 힘과 제동 거리 계산"]], // 기초역학Ⅰ
  "Y050009": [["머신러닝 엔지니어","문제에 맞는 예측 방법을 고르고 결과 비교"]], // 인공지능 및 머신러닝 개론
  "Y050012": [["차량 제어 엔지니어","목표 속도를 유지하도록 제어 동작 조정"]], // 모빌리티 제어공학
  "Y050010": [["로봇 제어 엔지니어","센서 신호에 맞춰 모터의 회전 속도 조정"]], // 센서처리와 모터제어
  "Y050033": [["모빌리티 기획자","실증 운행 자료를 분석해 개선점 도출"]], // 스마트모빌리티 실증랩
  "Y050025": [["머신러닝 엔지니어","실제 주행 데이터로 예측 오류 사례 분류"]], // 인공지능 및 머신러닝 실습
  "Y050011": [["임베디드 개발자","여러 센서의 처리 순서와 실행 시간 조절"]], // 임베디드시스템 및 운영체제
  "Y050013": [["차량 제어 엔지니어","차량 가속과 회전 시 차체 움직임 예측"]], // 기초역학Ⅱ
  "M020041": [["차량 제어 엔지니어","가상 도로에서 여러 주행 조건을 재현"]], // Physical AI & 모빌리티 시뮬레이션
  "Y050027": [["기구 설계자","부품 치수를 정하고 설계 도면 작성"]], // 기계제품설계(CAD)
  "Y050024": [["차량 제어 엔지니어","차량 주변 거리 센서의 배치와 측정 오차 검토"]], // 모빌리티 센서 응용설계
  "Y050026": [["임베디드 개발자","차량 제어기의 입력과 출력 동작 검증"]], // 모빌리티 전자제어유닛 실습
  "Y050035": [["차량 제어 엔지니어","인식·판단·주행 제어를 연결하고 시나리오별 시험"]], // 자율주행 캡스톤디자인
  "M020045": [["모빌리티 기획자","이동 약자의 동선과 의견을 반영한 서비스 제안"]], // 이동편의 정책혁신 리빙랩 캡스톤디자인
  "Y070005": [["서비스 기획자","고객 인터뷰로 서비스의 수요와 차별점 검토"]], // 산업분석과 시장성 검증
  "Y070009": [["서비스 기획자","사업 단계와 지원 조건을 대조해 신청 계획 수립"]], // 창업지원정책의 이해와 활용
};

// 원티드 공개 공고 본문 확인일 2026-12-23. 과목과의 연결은 서비스의 예시다.
// prettier-ignore
const jobPostings = [
  {"company":"위시스트","position":"백엔드 개발자","field":"자격요건","summary":"SQL 데이터베이스를 이용해 서비스를 개발한 경험","url":"https://www.wanted.co.kr/wd/356003","codes":["V020012","V022004","Y030012","Y040013"]},
  {"company":"위시스트","position":"백엔드 개발자","field":"주요 업무","summary":"웹 요청을 처리하는 API와 실시간 통신 기능 설계·개발","url":"https://www.wanted.co.kr/wd/356003","codes":["V020017","V020025","V024004"]},
  {"company":"위시스트","position":"백엔드 개발자","field":"자격요건","summary":"클라우드 환경을 구축·운영하고 컨테이너로 배포한 경험","url":"https://www.wanted.co.kr/wd/356003","codes":["V020037","V024009","Y030022"]},
  {"company":"미리디","position":"데이터 분석가","field":"자격요건","summary":"SQL·Python 등으로 데이터를 정리·분석하고 대시보드로 제공한 경험","url":"https://www.wanted.co.kr/wd/280517","codes":["R010128","R01G012","V020012","V022006","V022008","V022005","V076016","Y030012","Y040013"]},
  {"company":"미리디","position":"데이터 분석가","field":"주요 업무","summary":"고객 행동을 분석하고 두 가지 안의 효과를 비교하는 실험 설계","url":"https://www.wanted.co.kr/wd/280517","codes":["R010020","R01F006","R010059","CTS0018","R010114","R01G013","R010115","R01G016","R01G011","V020006","V022003"]},
  {"company":"딥파인","position":"유니티 개발자","field":"주요 업무","summary":"Unity로 가상현실·증강현실 기기에서 실행되는 프로그램 개발","url":"https://www.wanted.co.kr/wd/375284","codes":["V020036","V023009","V023005","V023011"]},
  {"company":"딥파인","position":"유니티 개발자","field":"자격요건","summary":"Unity 사용 경험 3년 이상과 프로젝트 포트폴리오 1개 이상","url":"https://www.wanted.co.kr/wd/375284","codes":["V023008"]},
  {"company":"뱅크샐러드","position":"프로덕트 디자이너","field":"주요 업무","summary":"사용자 조사로 문제를 찾고 시제품 테스트로 개선안 검증","url":"https://www.wanted.co.kr/wd/155662","codes":["T020073","T02B013","CTA0014","T02A001","T02A004","T02A007","T02A009","T02A010"]},
  {"company":"트리거스","position":"Android 개발자 · 경력 2년 이상","field":"주요 업무","summary":"앱 화면과 기능 개발, 앱 멈춤과 과도한 배터리 소모 개선","url":"https://www.wanted.co.kr/wd/326410","codes":["V021004","V021006","V021008","V021009"]},
  {"company":"패스트뷰","position":"프론트엔드 개발자 · 경력 3년 이상","field":"주요 업무","summary":"화면 크기에 맞는 웹페이지 제작과 React 공통 요소 개발","url":"https://www.wanted.co.kr/wd/215409","codes":["CTE0002","V024003","V024005","Y030007","Y040016"]},
  {"company":"누아","position":"백엔드 개발자","field":"주요 업무","summary":"항공 예약 규칙과 데이터를 정리해 외부 서비스와 연결하는 API 개발","url":"https://www.wanted.co.kr/wd/327083","codes":["V022004","V024004","V024006"]},
  {"company":"누아","position":"백엔드 개발자","field":"주요 업무","summary":"Terraform으로 서버 등 클라우드 자원 관리 자동화","url":"https://www.wanted.co.kr/wd/327083","codes":["V024009","Y030022"]},
  {"company":"소셜에티켓","position":"기획 MD","field":"주요 업무","summary":"판매 추이를 보고 시즌별 상품 구성과 생산 수량·마진 조정","url":"https://www.wanted.co.kr/wd/357896","codes":["CTA0001","T010004","T010029","T011012","T011010"]},
  {"company":"엔라이튼","position":"재무회계 담당자 · 시니어","field":"주요 업무","summary":"월·분기·연 결산, 연결 재무제표 작성과 세금 신고 검토","url":"https://www.wanted.co.kr/wd/403271","codes":["CTS0011","R010014","R01B008","R010073","R01B001"]},
  {"company":"더픽스","position":"해외영업 담당자","field":"주요 업무","summary":"해외 거래처 발굴, 공급 가격 협상과 송장·포장 명세서 작성","url":"https://www.wanted.co.kr/wd/403146","codes":["R011004","R011009","CTS0002","R012011"]},
  {"company":"아워코퍼레이션","position":"콘텐츠 마케터","field":"주요 업무","summary":"고객 리뷰를 활용한 광고 문구 작성과 성과에 따른 이미지 수정","url":"https://www.wanted.co.kr/wd/400539","codes":["R012012","R019007","T013012","T020083","T02C018","M020004","Y020034"]},
  {"company":"블루닷","position":"디지털 회로설계 엔지니어 · 신입","field":"주요 업무","summary":"반도체 회로 블록을 설계·통합하고 시뮬레이션으로 동작 검증","url":"https://www.wanted.co.kr/wd/147584","codes":["V030063","V030068","V030065"]},
  {"company":"햅티","position":"제품 기구 설계 디자이너","field":"주요 업무","summary":"3D 모델 제작, 조립 시 허용 오차 설계와 시제품 변형 시험","url":"https://www.wanted.co.kr/wd/403157","codes":["V036008","V036001","V036002"]},
  {"company":"엘씨씨커넥트","position":"행사 기획·운영 매니저","field":"주요 업무","summary":"전시와 팝업 행사의 제안서 작성, 협력사 일정·예산 조율","url":"https://www.wanted.co.kr/wd/399786","codes":["P010180","P019006","P020088","CTA0009","T026010","T026008","Y020028"]},
  {"company":"링코","position":"교육 콘텐츠 PM","field":"주요 업무","summary":"한국어 학습 목표와 단원 순서를 정하고 대화 연습 자료 제작","url":"https://www.wanted.co.kr/wd/400796","codes":["CTH0027","P013013","P013011","P010115"]},
  {"company":"더픽스","position":"해외영업 담당자","field":"자격요건","summary":"해외영업 또는 기업 간 유통 경력 3년 이상, 영어 이메일과 업무 회의 진행 능력","url":"https://www.wanted.co.kr/wd/403146","codes":["P010182","P010184"]},
];
const postingsByCourse = new Map();
for (const post of jobPostings) {
  for (const code of post.codes) {
    if (!postingsByCourse.has(code)) postingsByCourse.set(code, []);
    postingsByCourse.get(code).push(post);
  }
}

function workRows(code) {
  const rows = courseWork[code] || [];
  const goal = d.jobGoal;
  return !goal ? rows : [...rows].sort(([a], [b]) => Number(b === goal) - Number(a === goal));
}
function workLines(code) {
  return workRows(code)
    .map(([role, task]) => `<span class="workLine"><strong>${h(role)}</strong><span>${h(task)}</span></span>`)
    .join('');
}
function courseWorkInfo(code) {
  const posts = postingsByCourse.get(code);
  if (!courseWork[code]) return '';
  return `<section class="workInfo"><h4>직무별 활용 예시</h4>${workLines(code)}
  ${
    posts
      ? `<div class="workSources"><h4>관련 채용공고 <small>2026.12.23 확인</small></h4>
  ${posts.map((p) => `<div>${anchor(p.url, p.company + ' · ' + p.position)}<p><b>${h(p.field)}</b> ${h(p.summary)}</p></div>`).join('')}
  <small>공고에 나온 업무·역량과 연결한 예시예요. 이 과목의 이수를 요구한다는 뜻은 아니에요.</small></div>`
      : ''
  }
  </section>`;
}

// discover
// 학부를 확정하지 않은 탐색과 실제 학적·이수 기록은 분리한다.
const firstExplore = () => !ui.pair.length && !ui.items.some(actual);
const savedTracks = () => d.savedTracks ?? [];
const compareTracks = () => (view.compareTracks ??= []);
const discoveryTracks = () =>
  entryTracks().length
    ? entryTracks()
    : tracks.filter((t) => DB[t].college === DB[ui.pair[0] || d.track].college);
const discoveryDept = (t) => (DB[t].dept === '(학과)' ? DB[t].college : DB[t].dept);
const curriculumOf = (t) => DB[t].courses.filter((r) => !r.mutual);
const distinctCourses = (rows) => {
  const seen = new Set();
  return rows.filter((r) => {
    if (seen.has(r.code)) return false;
    seen.add(r.code);
    return true;
  });
};
const examples = {
  모바일소프트웨어: [
    'Smartphone',
    '스마트폰 앱과 운영체제',
    '인터넷이 끊겨도 메모를 저장하고 다시 연결되면 동기화하는 앱을 만들어요.',
    '기기마다 다르게 발생하는 오류를 재현하고, 앱을 껐다 켜도 기록이 남는지 확인해요.',
    '프로그래밍 기초',
    '자료를 저장하고 처리하는 방법',
    '운영체제와 안드로이드 앱 개발',
    '여러 기능을 결합한 앱 프로젝트',
  ],
  웹공학: [
    'CodeXml',
    '웹 화면부터 서버와 클라우드까지',
    '스터디룸 예약 화면을 만들고 동시에 신청해도 한 사람만 예약되도록 서버를 설계해요.',
    '화면과 서버, 데이터베이스 중 어디서 오류가 났는지 요청 과정을 따라가며 찾아요.',
    '웹 페이지와 프로그래밍 기초',
    '자료구조와 웹 프로그래밍',
    '서버와 데이터베이스 연결',
    '웹 서비스 완성과 클라우드 운영',
  ],
  빅데이터: [
    'ChartNoAxesCombined',
    '통계와 데이터 분석, 인공지능',
    '대여 기록에서 자전거가 자주 부족해지는 시간과 장소를 찾아 재배치 방안을 제안해요.',
    '누락된 기록을 어떻게 처리하느냐에 따라 분석 결과가 달라지는지 검증해요.',
    '코드로 데이터 다루기',
    '확률과 통계, 선형대수',
    '데이터에서 패턴 찾기',
    '분석 프로젝트와 인공지능',
  ],
  '디지털콘텐츠·가상현실': [
    'Monitor',
    '3D 그래픽과 게임, 가상현실',
    '가상 캠퍼스에서 사용자가 걸어 다니며 강의실을 찾을 수 있게 만들어요.',
    '화면이 끊기거나 움직임이 어색할 때 좌표와 렌더링 과정을 점검해요.',
    '프로그래밍 기초',
    '게임 그래픽과 애니메이션',
    '3D 그래픽과 가상현실 구현',
    '증강현실과 콘텐츠 제작',
  ],
  전자: [
    'Layers',
    '회로와 신호 처리, 통신',
    '센서로 실내 소음을 측정하고 잡음을 줄이는 회로를 시험해요.',
    '계산한 전압과 실제 측정값이 왜 다른지 장비로 확인해요.',
    '회로의 기본 동작',
    '회로 계산과 실험',
    '신호를 처리하고 전달하는 원리',
    '전자 시스템 종합 설계',
  ],
  시스템반도체: [
    'Layers',
    '반도체 소자와 칩 설계',
    '전력 소모가 적은 디지털 회로를 설계하고 성능을 비교해요.',
    '전력과 속도 중 하나를 개선했을 때 다른 쪽에 생기는 손해를 계산해요.',
    '반도체의 작동 원리',
    '소자와 전자회로',
    '칩 설계와 제조 공정',
    '시스템반도체 설계 실습',
  ],
  기계시스템디자인: [
    'Pencil',
    '기계 구조와 재료, 3D 설계',
    '무게를 견디면서 부품 수를 줄인 접이식 거치대를 설계해요.',
    '화면에서 그린 구조가 실제 하중을 견디는지 역학으로 검토해요.',
    '기계 설계 입문',
    '재료와 열, CAD 기초',
    '기계 제작과 측정',
    '구조 해석과 종합 설계',
  ],
  AI로봇융합: [
    'Puzzle',
    '로봇의 움직임과 자동 제어',
    '물류 로봇이 장애물을 만나면 멈추고 경로를 바꾸도록 제어해요.',
    '센서 오차와 진동이 있어도 로봇이 목표 지점에 도착하도록 조정해요.',
    '로봇공학 입문',
    '운동과 프로그래밍',
    '제어와 기구 설계',
    '기계 자동화 프로젝트',
  ],
  산업공학: [
    'ArrowRightLeft',
    '사람과 생산 공정, 물류 최적화',
    '식당 대기열을 관찰하고 주문과 배식 순서를 바꿔 대기시간을 줄여요.',
    '시간을 줄였을 때 인력과 비용이 얼마나 더 필요한지 함께 따져요.',
    '산업공학과 경영 기초',
    '작업 방식과 생산 계획',
    '물류와 품질 관리',
    '모의실험과 공정 개선',
  ],
  응용산업데이터공학: [
    'ChartNoAxesCombined',
    '생산 데이터와 설비 이상 분석',
    '설비의 온도와 진동 기록으로 고장 징후를 찾아 대시보드에 표시해요.',
    '센서가 잘못 기록한 값과 실제 고장의 징후를 구별해요.',
    '데이터 읽기',
    '프로그래밍과 통계',
    '생산 데이터 시각화',
    '기업 데이터 분석 프로젝트',
  ],
};
// 편집한 프로젝트 시나리오. 실제 강의 과제나 특정 학생의 경험을 인용하지 않는다.
const practiceScenarios = {
  영미문화콘텐츠: [
    '같은 영화 장면을 한국과 미국 관객에게 맞게 두 가지로 번역해요.',
    '짧은 자막 안에 원문의 농담과 문화적 배경을 담아야 해요.',
  ],
  영미언어정보: [
    '인터뷰 녹취와 번역문을 나란히 놓고 어감이 달라지는 표현을 찾아요.',
    '화자의 의도와 전문 용어의 정확성을 함께 고려해요.',
  ],
  한국어교육: [
    '한국어를 처음 배우는 사람이 식당에서 주문할 수 있게 수업을 구성해요.',
    '학습자가 아직 모르는 표현을 피하면서 문법을 설명해요.',
  ],
  역사문화큐레이션: [
    '동네의 옛 생활용품으로 작은 전시를 기획해요.',
    '유물의 출처를 확인하고 관람객 눈높이로 설명을 써요.',
  ],
  역사콘텐츠: [
    '당시 신문 기사와 일기를 대조해 다큐멘터리 대본을 써요.',
    '서로 다른 증언에서 확인 가능한 사실을 골라내요.',
  ],
  지식정보문화: [
    '어린이가 원하는 도서를 찾기 쉽게 서가와 검색어를 재구성해요.',
    '여러 주제에 걸친 책도 일관된 방식으로 분류해요.',
  ],
  디지털인문정보학: [
    '옛 사진에 장소와 연도를 붙여 검색 가능한 기록관을 만들어요.',
    '같은 장소의 옛 지명과 현재 이름을 연결해요.',
  ],
  동양화전공: [
    '먹의 농도를 바꿔 같은 풍경의 아침과 저녁을 그려요.',
    '종이와 물의 양에 따라 번지는 정도를 조절해요.',
  ],
  서양화전공: [
    '한 장면을 여러 재료로 그려 표면과 색의 차이를 비교해요.',
    '전시장 조명에 따라 색과 질감이 어떻게 보이는지 확인해요.',
  ],
  한국무용전공: [
    '전통 춤사위를 활용해 짧은 군무를 구성해요.',
    '장단과 호흡을 맞추면서 각자의 동작을 살려요.',
  ],
  현대무용전공: [
    '일상의 반복 동작을 변형해 한 편의 안무로 만들어요.',
    '움직임만으로 관객에게 주제를 전달하고 동선을 조정해요.',
  ],
  발레전공: [
    '한 작품의 배역을 해석해 오디션 영상을 촬영해요.',
    '기술의 정확성과 캐릭터의 표현을 반복해서 점검해요.',
  ],
  국제무역: [
    '배송 조건별로 수출자가 부담하는 비용과 위험을 비교해요.',
    '계약서의 인도 조건을 실제 운송 절차와 연결해요.',
  ],
  글로벌비즈니스: [
    '같은 상품을 다른 국가에서 판매할 때 가격과 유통 전략을 정해요.',
    '현지 고객의 수요를 검증할 자료를 찾아요.',
  ],
  '기업·경제분석': [
    '경기 변화에 따라 산업별 매출이 어떻게 달라졌는지 분석해요.',
    '두 지표가 함께 움직인 이유를 다른 요인과 구별해요.',
  ],
  경제금융투자: [
    '여러 금리 시나리오에서 가상 기업의 자금 조달 비용을 비교해요.',
    '가정이 바뀔 때 계산 결과가 얼마나 달라지는지 확인해요.',
  ],
  공공행정: [
    '민원 접수에서 처리까지 불필요한 절차를 줄이는 안을 만들어요.',
    '처리 속도와 이용자의 접근성을 함께 고려해요.',
  ],
  '법&정책': [
    '조례의 한 문장을 바꾸면 어떤 사례에 영향이 있는지 조사해요.',
    '관련 법령과 판례의 적용 범위를 구분해요.',
  ],
  부동산: ['상권 두 곳의 유동 인구와 공실 자료를 비교해요.', '현장 조사 결과와 공개 통계의 차이를 설명해요.'],
  '스마트도시·교통계획': [
    '통학 시간대별 승하차 인원으로 버스 노선을 다시 그려요.',
    '일부 구간의 대기시간을 줄일 때 다른 이용자의 불편도 계산해요.',
  ],
  기업경영: [
    '고객 인터뷰를 바탕으로 상품의 판매 전략을 세워요.',
    '일부 고객의 의견을 전체 수요로 확대해석하지 않도록 검증해요.',
  ],
  비즈니스애널리틱스: [
    '할인 쿠폰을 사용한 고객의 재구매율을 비교해요.',
    '원래 자주 구매하던 고객의 영향을 분리해요.',
  ],
  '회계·재무경영': [
    '제품 하나가 만들어지는 비용을 항목별로 추적해요.',
    '여러 제품에 공통으로 들어간 비용을 합리적으로 나눠요.',
  ],
  패션마케팅: [
    '시즌별 판매량을 분석해 다음 시즌 상품 비중을 제안해요.',
    '유행 변화와 재고 부담을 함께 예상해야 해요.',
  ],
  패션디자인: [
    '스케치를 패턴으로 옮기고 실제로 입을 수 있는 샘플을 만들어요.',
    '원단에 따라 바뀌는 실루엣과 착용감을 조정해요.',
  ],
  패션크리에이티브디렉션: [
    '소재와 색을 고르고 촬영 콘셉트를 정해 룩북을 만들어요.',
    '의상과 조명, 사진의 분위기가 한 방향으로 보이게 조율해요.',
  ],
  미디어디자인: [
    '관람객의 움직임에 따라 화면이 변하는 전시를 구상해요.',
    '기기마다 다른 반응 속도와 화면 비율을 점검해요.',
  ],
  '영상·애니메이션디자인': [
    '대사 없이 감정이 전달되는 짧은 영상을 만들어요.',
    '장면의 길이와 움직임, 효과음의 타이밍을 맞춰요.',
  ],
  시각디자인: [
    '로고와 색상을 정해 포스터와 포장에 적용해요.',
    '작은 화면과 큰 인쇄물에서 같은 인상을 유지해요.',
  ],
  인테리어디자인: [
    '좁은 매장에 고객과 직원이 부딪치지 않는 동선을 설계해요.',
    '도면을 현장 치수에 맞추고 가구와 통로 폭을 조정해요.',
  ],
  'VMD·전시디자인': [
    '매장 입구에서 상품이 보이는 순서를 고려해 공간을 배치해요.',
    '관람객의 시선과 이동, 설치 비용을 함께 검토해요.',
  ],
  게임그래픽디자인: [
    '한 캐릭터의 여러 방향과 표정을 그려 제작 기준을 정해요.',
    '게임 화면에서 작게 보여도 동작과 인상을 구별할 수 있게 해요.',
  ],
  'UX/UI디자인': [
    '사용자가 예약을 중단하는 지점을 찾아 화면을 고치고 다시 관찰해요.',
    '취향과 실제 사용 중에 생긴 문제를 구분해요.',
  ],
  뷰티디자인매니지먼트학과: [
    '고객별 색채와 스타일을 분석해 여러 연출안을 제안해요.',
    '조명과 피부 톤에 따라 달라지는 색감을 조절해요.',
  ],
  문학문화콘텐츠학과: [
    '같은 이야기를 웹툰과 드라마의 첫 장면으로 각각 각색해요.',
    '매체에 맞춰 서술과 대사의 비중을 다르게 잡아요.',
  ],
  AI응용학과: [
    '사진을 분류하는 모델을 만들고 틀린 사례를 분석해요.',
    '학습할 때 보지 못한 환경에서도 결과가 유지되는지 확인해요.',
  ],
  융합보안학과: [
    '학교 앱의 개인정보 수집부터 삭제까지의 과정을 정리해요.',
    '각 기능에 꼭 필요한 정보와 접근 권한을 구분해요.',
  ],
  미래모빌리티학과: [
    '모형 차량이 장애물을 감지해 정지하는 과정을 시뮬레이션해요.',
    '조도와 속도에 따라 달라지는 센서 오차를 비교해요.',
  ],
  창업: [
    '인터뷰로 문제를 찾고 첫 제품의 기능과 비용을 정해요.',
    '호의적인 반응과 실제 구매 의사를 구별해요.',
  ],
};
function trackStory(t) {
  const r = pathOf.get(t),
    sample = examples[short(t)];
  return {
    icon:
      sample?.[0] || ['BookOpen', 'Landmark', 'Pencil', 'CodeXml', 'Puzzle'][colleges.indexOf(DB[t].college)],
    focus: sample?.[1] || r.skill,
    task: sample?.[2] || practiceScenarios[short(t)]?.[0] || r.work,
    challenge: sample?.[3] || practiceScenarios[short(t)]?.[1] || r.gap,
    years: sample?.slice(4) || [],
    ...r,
  };
}
function trackGroup(ts) {
  const result = new Map();
  for (const t of ts) {
    const label = discoveryDept(t);
    if (!result.has(label)) result.set(label, []);
    result.get(label).push(t);
  }
  return [...result];
}
function bookmarkTrack(t) {
  const on = savedTracks().includes(t);
  return `<button type="button" class="bookmarkTrack" data-a="saveTrack" data-v="${h(t)}" aria-label="${h(t)} 찜" aria-pressed="${on}" title="${on ? '찜 해제' : '찜하기'}">${ic('Bookmark', 19)}</button>`;
}
// 비교와 찜은 별도 상태다. 탐색 중인 트랙은 학적에 반영하지 않는다.
function trackTile(t, hit = '') {
  const r = trackStory(t),
    chosen = compareTracks().includes(t);
  return `<article class="trackTile" data-tone="${tracks.indexOf(t) % 4}" data-picked="${chosen}">
 ${b(`<i>${ic(r.icon, 21)}</i><span><b>${h(t)}</b><small>${h(r.focus)}</small>${hit ? '<em>' + h(hit) + '</em>' : ''}</span>`, 'trackDetail', t, 'tileMain')}
 <div class="tileActions">${bookmarkTrack(t)}<button type="button" data-a="comparePick" data-v="${h(t)}" aria-label="${h(t)} 비교" aria-pressed="${chosen}">${ic(chosen ? 'Check' : 'Plus', 15)}${chosen ? '선택됨' : '비교'}</button></div>
 </article>`;
}
function discoveryHome() {
  const groups = trackGroup(discoveryTracks());
  const [dep, rows] = groups.find(([k]) => k === view.homeDept) || groups[0];
  return `<div class="discoHome">
 <div class="discoHeading"><div><small>${h(state.unit)} · 트랙 선택 전</small><h1>전공마다 무엇을 배울까?</h1></div>${b(ic('Bookmark', 16) + ' 찜 ' + savedTracks().length, 'browse', 'saved', 'softPick')}</div>
 ${b(ic('Search', 18) + ' 트랙, 과목, 직무로 찾기', 'browse', 'find', 'openSearch')}
 <div class="discoNav">${groups.map(([s]) => b(h(s), 'homeDept', s, s === dep ? 'isOn' : '')).join('')}</div>
 <div class="trackTiles">${rows
   .slice(0, 4)
   .map((t) => trackTile(t))
   .join('')}</div>
 ${compareTracks().length ? explorerBar(true) : `<div class="discoFoot">${b('전체 단과대학', 'browse', 'all') + mainBtn('트랙 둘러보고 비교하기 ' + ic('ArrowRight', 16), 'browse', 'local')}</div>`}</div>`;
}
act.homeDept = (v) => {
  view.homeDept = v;
  renderExplorer(false);
};
function renderExplorer(reset = true) {
  const scroll = sheet.scrollTop,
    active = document.activeElement,
    { a, v } = active?.dataset || {};
  const expanded = [...sheet.querySelectorAll('.storySide details')].map((el) => el.open);
  const workScroll = sheet.querySelector('.yearPath')?.scrollTop;
  const sideScroll = sheet.querySelector('.storySide')?.scrollTop;
  draw();
  if (view.discover === 'detail') {
    if (!reset) sheet.querySelectorAll('.storySide details').forEach((el, i) => (el.open = !!expanded[i]));
    filterWork($('#workFilter'), false);
    sheet.querySelector('.yearPath').scrollTop = reset ? view.workScroll || 0 : workScroll || 0;
    sheet.querySelector('.storySide').scrollTop = reset ? 0 : sideScroll || 0;
  }
  sheet.scrollTop = reset ? 0 : scroll;
  const host = sheet.open ? sheet : $('main');
  const restored =
    !reset && a && [...host.querySelectorAll('[data-a]')].find((x) => x.dataset.a === a && x.dataset.v === v);
  (restored || sheet.querySelector('.discoHead button'))?.focus({ preventScroll: true });
}
act.browse = (v = 'local') => {
  if (!view.discover && !view.ai) focusTerm = term;
  const switching = view.discover === 'list';
  view.discover = 'list';
  view.scope = v === 'find' ? 'all' : v || 'local';
  view.listScroll = 0;
  view.fromComparison = false;
  view.homeReturn = false;
  if (!switching || v === 'find') view.searchTracks = '';
  renderExplorer();
  if (v === 'find') $('#exploreSearch').focus();
};
act.trackDetail = (t) => {
  if (!view.discover && !view.ai) focusTerm = term;
  if (view.discover === 'list') view.listScroll = sheet.scrollTop;
  view.homeReturn = !view.discover && !view.ai;
  view.fromComparison = view.discover === 'compare';
  if (view.fromComparison) view.compareScroll = sheet.scrollTop;
  view.discover = 'detail';
  view.detail = t;
  view.workScroll = 0;
  view.workYear = '';
  view.workAds = false;
  view.workQuery = '';
  renderExplorer();
};
act.discoveryBack = () => {
  if (view.discover === 'detail' && view.fromComparison) {
    view.discover = 'compare';
    view.fromComparison = false;
  } else if (view.discover === 'list' || view.homeReturn) return act.closeDiscovery();
  else {
    view.discover = 'list';
    view.fromComparison = false;
  }
  renderExplorer();
  if (view.discover === 'list') sheet.scrollTop = view.listScroll || 0;
  if (view.discover === 'compare') sheet.scrollTop = view.compareScroll || 0;
};
act.closeDiscovery = () => {
  view.discover = null;
  renderExplorer();
};
act.saveTrack = (t) => {
  const list = savedTracks();
  d.savedTracks = list.includes(t) ? list.filter((x) => x !== t) : [...list, t];
  if (!save()) toast('찜을 저장하지 못했어요.');
  renderExplorer(false);
};
act.comparePick = (t) => {
  const list = compareTracks();
  if (list.includes(t)) view.compareTracks = list.filter((x) => x !== t);
  else if (list.length >= 3) return toast('최대 3개까지 비교할 수 있어요. 하나를 빼고 추가하세요.');
  else list.push(t);
  renderExplorer(false);
};
act.compareNow = () => {
  if (compareTracks().length < 2) return toast('트랙을 2개 이상 선택하세요.');
  if (!view.discover) focusTerm = term;
  if (view.discover === 'list') view.listScroll = sheet.scrollTop;
  view.homeReturn = !view.discover;
  view.discover = 'compare';
  view.compareScroll = 0;
  view.compareMode = 'story';
  view.onlyDiff = false;
  view.courseFilter = '';
  renderExplorer();
};
act.comparePair = (t) => {
  view.compareTracks = [view.detail, t];
  act.compareNow();
};
function matchTrack(t, q) {
  if (!q) return '';
  const story = trackStory(t);
  if (
    [t, discoveryDept(t), DB[t].college, story.focus].some((s) => trackKey(s).includes(q)) ||
    (q === '컴공' && DB[t].dept === '컴퓨터공학부')
  )
    return '';
  const course = curriculumOf(t).find((r) => trackKey(r.name).includes(q) || trackKey(r.code).includes(q));
  if (course) return '과목 · ' + course.name;
  const role = paths.find(
    (r) => r.t === t && [r.role, r.words].some((word) => trackKey(word || '').includes(q)),
  );
  if (role) return '직무 · ' + role.role;
  for (const { code } of curriculumOf(t)) {
    const hit = courseWork[code]?.find(([role]) => trackKey(role).includes(q));
    if (hit) return '직무 · ' + hit[0];
  }
  return trackKey(story.task).includes(q) ? '활동 예시 · ' + story.work : null;
}
function explorerResults() {
  const q = trackKey(view.searchTracks || '');
  const source = view.scope === 'saved' ? savedTracks() : view.scope === 'all' ? tracks : discoveryTracks();
  const hits = new Map(source.map((t) => [t, matchTrack(t, q)]).filter(([, hit]) => hit !== null));
  const rows = [...hits.keys()];
  if (!rows.length) {
    const elsewhere = q && view.scope !== 'all' && tracks.some((t) => matchTrack(t, q) !== null);
    return `<div class="noMatches"><b>${!source.length ? '찜한 트랙이 없어요' : '검색 결과가 없어요'}</b>
 ${elsewhere ? btn('전체 대학에서 찾기', 'browse', 'all') : q ? btn('검색어 지우기', 'resetSearch', 'exploreSearch') : btn('트랙 둘러보기', 'browse', 'all')}</div>`;
  }
  return (
    `<div class="foundCount" role="status">${q ? '검색 결과' : '트랙·학과'} ${rows.length}개</div>` +
    trackGroup(rows)
      .map(
        ([dept, ts]) =>
          `<section class="discoGroup"><h3>${h(dept)}</h3><div class="trackTiles">${ts.map((t) => trackTile(t, hits.get(t))).join('')}</div></section>`,
      )
      .join('')
  );
}
function searchField(id, label, value) {
  return `<div class="findInput">${ic('Search', 18)}<input type="search" autocomplete="off" id="${id}" placeholder="${h(label)}" aria-label="${h(label)}" value="${h(value || '')}">${b(ic('X', 16), 'resetSearch', id, 'erase', '검색어 지우기')}</div>`;
}
act.resetSearch = (id) => {
  const node = document.getElementById(id);
  if (!node) return;
  node.value = '';
  node.dispatchEvent(new Event('input', { bubbles: true }));
  node.focus();
};
function explorerList() {
  const scope = view.scope || 'local';
  return `<div class="discoControls">${searchField('exploreSearch', '트랙, 과목, 직무 검색', view.searchTracks)}
 <div class="discoNav">${[
   ['local', DB[discoveryTracks()[0]].college],
   ['all', '전체 대학'],
   ['saved', '찜 ' + savedTracks().length],
 ]
   .map(
     ([key, label]) =>
       `<button data-a="browse" data-v="${key}" aria-pressed="${key === scope}" class="${key === scope ? 'isOn' : ''}">${h(label)}</button>`,
   )
   .join('')}</div></div>
 <div id="exploreResults">${explorerResults()}</div>`;
}
function explorerBar(home = false) {
  const list = compareTracks();
  if (!list.length) return '';
  return `<div class="compareBar"><div>${list.map((t) => b(h(short(t)) + ic('X', 14), 'comparePick', t, '', t + ' 비교에서 빼기')).join('')}</div>${home ? btn('더 찾기', 'browse', 'all') : ''}<button type="button" class="primary" data-a="compareNow" ${list.length < 2 ? 'disabled' : ''}>${list.length === 1 ? '하나 더 선택' : '비교하기'} (${list.length}/3)</button></div>`;
}
const guideLink = (t) => anchor(research.sources.N01.url, '2026 트랙가이드 ' + meta(t).page + '쪽');
const roleExamples = (t) =>
  [...new Set(paths.filter((x) => x.t === t).map((x) => x.role))].slice(0, 4).join(' · ');
// 이수 의무를 추정하지 않고 교육과정 행과 상호인정 행을 분리한다.
const topicExamples = {
  웹공학: '빈 시간을 보여 주고, 예약이 겹치지 않게 서버에서 처리해요.',
  모바일소프트웨어: '휴대폰으로 예약하고 이용 직전에 알림을 받는 앱을 만들어요.',
  빅데이터: '예약 기록을 분석해 자리가 부족한 시간대를 찾아요.',
  'UX/UI디자인': '처음 쓰는 학생도 빈 방을 찾기 쉽게 예약 화면을 설계해요.',
  전자: '센서로 방에 사람이 있는지 확인하는 회로를 만들어요.',
  '디지털콘텐츠·가상현실': '방 안을 미리 둘러볼 수 있는 가상 공간을 만들어요.',
  산업공학: '대기 시간이 줄도록 이용 시간과 방 배정 규칙을 조정해요.',
};
function courseButton(r, caption = h(r.name)) {
  return b(caption, 'exploreCourse', [r.code, r.year, r.semester].join('|'), 'discoSubject');
}
function programRows(t, code) {
  return DB[t].courses.filter((x) => x.code === code).map((r) => ({ ...r, track: t }));
}
function courseCell(t, code) {
  const rows = programRows(t, code);
  if (!rows.length) return '<span class="missing">편성표에 없음</span>';
  const groups = new Map();
  for (const r of rows) {
    const label = courseKind(r) + (r.mutual ? ' · 상호인정' : '');
    if (!groups.has(label)) groups.set(label, new Set());
    groups.get(label).add(r.year + '학년 ' + r.semester + '학기');
  }
  return [...groups]
    .map(
      ([kind, set]) =>
        `<span class="courseCell"><b>${h(kind)}</b><small>${[...set].join(' / ')}</small></span>`,
    )
    .join('');
}
function workCourse(r, t) {
  const kind = courseKind({ ...r, track: t });
  const n = postingsByCourse.get(r.code)?.length;
  const listings = programRows(t, r.code).filter((x) => !x.mutual);
  const halves = [...new Set(listings.filter((x) => x.year === r.year).map((x) => x.semester))].sort();
  const other = listings.find((x) => x.year !== r.year);
  const label = `<span class="workTitle"><b>${h(r.name)}</b><small>${h(kind)} · ${halves.join('·')}학기${other ? ' · ' + other.year + '학년에도 편성' : ''}</small>
  ${n ? `<span class="workLink">${ic('BriefcaseBusiness', 14)}공고 ${n}건</span>` : ''}</span>`;
  return courseButton(
    r,
    `${label}<span class="workBody">${workLines(r.code) || '<small>직무 예시 준비 중</small>'}</span>${ic('ChevronRight', 17)}`,
  );
}
function filterWork(input, reset = true) {
  view.workQuery = input.value;
  const q = trackKey(input.value),
    codes = new Set();
  const path = sheet.querySelector('.yearPath');
  for (const year of path.children) {
    const selected = !view.workYear || view.workYear === year.dataset.year;
    for (const item of year.querySelectorAll('.discoSubject')) {
      const code = item.dataset.v.split('|')[0];
      const jobs = postingsByCourse.get(code);
      const match = (s) => trackKey(s).includes(q);
      const lines = [...item.querySelectorAll('.workLine')];
      const matches = lines.filter((line) => match(line.textContent));
      const named =
        match(code) ||
        match(item.querySelector('.workTitle b').textContent) ||
        match(item.querySelector('.workTitle small').textContent) ||
        (jobs && match('채용공고'));
      const employer = jobs?.find((p) => match(p.company));
      item.hidden = !selected || (view.workAds && !jobs) || (!named && !matches.length && !employer);
      for (const line of lines) line.hidden = !!q && !named && matches.length > 0 && !matches.includes(line);
      const badge = item.querySelector('.workLink');
      if (badge)
        badge.lastChild.textContent =
          q && employer && !named && !matches.length
            ? employer.company + ' 공고'
            : '공고 ' + jobs.length + '건';
      if (!item.hidden) codes.add(code);
    }
    year.hidden = !year.querySelector('.discoSubject:not([hidden])');
  }
  $('#workCount').textContent = codes.size ? codes.size + '과목' : '일치하는 과목이 없어요';
  sheet.querySelector('.workEmpty').hidden = !!codes.size;
  sheet
    .querySelectorAll('.workFilters button')
    .forEach((el) =>
      el.setAttribute(
        'aria-pressed',
        String(el.dataset.a === 'workAds' ? view.workAds : el.dataset.v === view.workYear),
      ),
    );
  if (reset) path.scrollTop = 0;
}
act.workYear = (v) => {
  view.workYear = v;
  filterWork($('#workFilter'));
};
act.workAds = () => {
  view.workAds = !view.workAds;
  filterWork($('#workFilter'));
};
act.resetWork = () => {
  view.workYear = '';
  view.workAds = false;
  act.resetSearch('workFilter');
};
act.exploreCourse = (v) => {
  const [code, y, s] = v.split('|'),
    c = catalog.get(code);
  if (!c) return;
  const group = view.discover === 'detail' ? [view.detail] : compareTracks();
  const matches = group.flatMap((t) => programRows(t, code));
  const selected = (+y - 1) * 2 + Number(s) - 1;
  const choices = [...new Set(matches.filter((x) => !x.mutual).map(courseTerm))].sort((a, b) => a - b);
  const old = used(code);
  const simple =
    group.length === 1 && matches.length === 1 && choices.length === 1 && choices[0] === selected;
  const notes = [...new Set(matches.flatMap((x) => courseNotes(x)))];
  const info = choices
    .map(
      (i) => `<div class="planChoice"><div><b>${terms[i]}</b>
 <small>${matches
   .filter((x) => !x.mutual && courseTerm(x) === i)
   .map((x) => h(short(x.track)))
   .join(' · ')}</small></div>
 ${old ? '' : i < nowTerm ? '지난 학기' : mainBtn(terms[i] + ' 계획에 담기', 'exploreAdd', [code, Math.floor(i / 2) + 1, (i % 2) + 1].join('|'))}</div>`,
    )
    .join('');
  popup(
    h(c.name),
    `<div class="courseMeta">${[code, '2026 교육과정', ...(simple ? [short(group[0]), courseKind(matches[0]), terms[choices[0]]] : [])].map((val) => '<span>' + h(val) + '</span>').join('')}</div>${courseWorkInfo(code)}
 ${simple ? '' : `<div class="courseTracks">${group.map((t) => line(h(t), courseCell(t, code))).join('')}</div>`}
 ${notes.map((x) => tip(h(x))).join('')}
 ${old ? tip(terms[old.t] + ' · ' + stage(old)) : simple && choices[0] >= nowTerm ? `<div class="singlePlan">${mainBtn(ic('Plus', 18) + terms[choices[0]] + ' 계획에 담기', 'exploreAdd', v)}</div>` : info}
 ${matches.some((x) => x.mutual) ? tip('상호인정은 학번과 트랙 조합별 확인이 필요해요.') : ''}
 ${inlineAdvice(code, group, selected)}
 ${[...new Set(choices.map((i) => i % 2))].map((half) => `<details><summary>2026년 ${half + 1}학기 분반</summary>${sectionList(code, half)}</details>`).join('')}
 <div class="guideSources">${group.map((t) => '<span>' + h(short(t)) + ' · ' + guideLink(t) + '</span>').join(' ')}</div>`,
    'coursePopup',
  );
};
act.exploreAdd = (v) => {
  const [code, y, s] = v.split('|'),
    t = (+y - 1) * 2 + Number(s) - 1;
  dlg.close();
  addPlan(code, t);
};
function trackPartners(t) {
  const links = meta(t).links || [];
  const names = new Set();
  return links.flatMap(([, name, area]) => {
    const u = trackByName.get(short(name || ''));
    if (!u || u === t || names.has(u)) return [];
    names.add(u);
    return [{ u, area }];
  });
}
function explorerDetail(t) {
  const story = trackStory(t),
    rows = curriculumOf(t);
  const links = trackPartners(t);
  const related = links.length
    ? links
    : [...new Set([story.u, ...tracks.filter((u) => discoveryDept(u) === discoveryDept(t))])]
        .filter((u) => u && u !== t)
        .slice(0, 3)
        .map((u) => ({ u }));
  const years = [1, 2, 3, 4];
  const yearRows = years
    .map((y) => {
      const list = distinctCourses(rows.filter((r) => r.year === y)).sort(
        (a, b) => a.semester - b.semester || Number(b.kind === '전공필수') - Number(a.kind === '전공필수'),
      );
      return `<div data-year="${y}"><h4><b>${y}학년</b>${story.years[y - 1] ? '<span>' + h(story.years[y - 1]) + '</span>' : ''}</h4>${list.map((r) => workCourse(r, t)).join('')}</div>`;
    })
    .join('');
  const partners = related.map(({ u, area }) =>
    b(
      `<span><b>${h(u)}</b><small>${h(area || trackStory(u).focus)}</small></span>${ic('ChevronRight', 16)}`,
      'comparePair',
      u,
      'pairedTrack',
      t + ' + ' + u + ' 비교',
    ),
  );
  const sideItem = (icon, label, body) =>
    `<details class="profileExtra"><summary>${ic(icon, 18)}${label}${ic('ChevronDown', 16)}</summary><div>${body}</div></details>`;
  return `<div class="discoProfile">
    <aside class="storySide">
    <div class="storyIdentity">
    <i aria-hidden="true">${ic(story.icon, 27)}</i>
    <div><small>${h(discoveryDept(t))}</small><h2>${h(t)}</h2></div>${bookmarkTrack(t)}</div>
    <p class="studyFocus">${h(story.focus)}</p>
    <section class="practice"><small>${ic('Layers', 16)} 프로젝트 예시</small><p>${h(story.task)}</p>
    <details><summary>어떤 점이 어려울까? ${ic('ChevronDown', 15)}</summary>${h(story.challenge)}</details></section>
    ${sideItem('GraduationCap', '졸업 요건', degreeText(t) + guideLink(t))}
    ${sideItem('BriefcaseBusiness', '진출 분야', `<p>${h(roleExamples(t))}</p>${(meta(t).jobs || []).map((v) => '<p>' + h(v) + '</p>').join('')}${guideLink(t)}<p><b>가상 선배의 작업</b><br>${h(story.work)} · ${h(story.role)}<br>${h(story.employer)}</p>`)}
    <details class="profileExtra partnerBlock" ${matchMedia('(min-width:851px)').matches ? 'open' : ''}><summary>${ic('ArrowRightLeft', 18)}${links.length ? '연계 트랙' : '함께 비교할 트랙'}${ic('ChevronDown', 16)}</summary><div>${partners.join('')}</div></details>
    <div class="profileSource">${guideLink(t)}</div>
    </aside>
    <div class="workCatalog">
    <div class="workTools"><div><h3>과목별 직무 예시</h3><span id="workCount" role="status"></span></div>
    ${searchField('workFilter', '과목, 직무, 회사 검색', view.workQuery)}</div>
    <div class="workFilters"><div role="group" aria-label="학년별 보기">${
      b('전체', 'workYear', '') +
      years
        .filter((y) => rows.some((r) => r.year === y))
        .map((y) => b(y + '학년', 'workYear', y))
        .join('')
    }</div>
    ${rows.some((r) => postingsByCourse.has(r.code)) ? b('<span>' + ic('Check', 13) + '</span>채용공고 있는 과목', 'workAds') : ''}</div>
    <div class="workEmpty" hidden>${ic('Search', 25)}<p>검색어나 필터를 바꿔 보세요.</p>${btn('전체 과목 보기', 'resetWork')}</div>
    <div class="yearPath" tabindex="0" aria-label="학년별 과목과 직무">${yearRows}</div></div>
    </div>`;
}
function courseComparison(list) {
  const rows = distinctCourses(list.flatMap(curriculumOf));
  const q = trackKey(view.courseFilter || '');
  const grouped = rows
    .filter((r) => !q || trackKey(r.name + r.code).includes(q))
    .map((r) => {
      const cells = list.map((t) => courseCell(t, r.code));
      const identical = new Set(cells).size === 1;
      const overlap = list.every((t) => curriculumOf(t).some((x) => x.code === r.code));
      return { r, cells, identical, overlap };
    })
    .filter((x) => !view.onlyDiff || !x.identical);
  grouped.sort(
    (a, b) =>
      Number(a.identical) - Number(b.identical) ||
      Number(b.overlap) - Number(a.overlap) ||
      courseTerm(a.r) - courseTerm(b.r),
  );
  if (!grouped.length)
    return `<div class="noMatches">조건에 맞는 과목이 없어요.${btn('전체 과목 보기', 'clearCompare')}</div>`;
  return `<div class="tableScroll"><table class="courseMatrix"><thead><tr><th scope="col">과목 ${grouped.length}개</th>${list.map((t) => `<th scope="col">${h(t)}</th>`).join('')}</tr></thead>
 <tbody>${grouped.map(({ r, cells, identical, overlap }) => `<tr><th scope="row">${courseButton(r)}${!identical && overlap ? '<small>편성 차이</small>' : ''}</th>${cells.map((cell, k) => `<td><span class="mobileLabel">${h(short(list[k]))}</span>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function compareStory(list) {
  const same = list.every((t) => topicExamples[short(t)]);
  const links = list.flatMap((t) =>
    trackPartners(t)
      .filter(({ u }) => list.includes(u))
      .map(({ u, area }) => ({ t, u, area })),
  );
  return `<div class="matchSummary"><h3>${same ? '스터디룸 예약 서비스를 만든다면?' : '각 분야에서 하는 일'}</h3><small>프로젝트 예시</small></div>
 <div class="matchTable" style="--count:${list.length}">${list
   .map((t) => {
     const story = trackStory(t),
       rows = curriculumOf(t);
     const example =
       rows.find((r) => r.kind === '전공필수' && r.year === 3) ||
       rows.find((r) => r.kind === '전공필수') ||
       story.subject ||
       rows[0];
     return `<section><div class="matchTitle">${b(h(t) + ic('ChevronRight', 16), 'trackDetail', t)}${bookmarkTrack(t)}</div>
 <p>${h(same ? topicExamples[short(t)] : story.task)}</p>
 <div><small>수업 예시</small>${example ? courseButton(example) : '자료 없음'}</div>
 <div><small>진로 예시</small>${h(roleExamples(t))}</div>
 ${btn('학기별 수강계획', 'roadmap', t)}</section>`;
   })
   .join('')}</div>
 ${
   links.length
     ? `<div class="pairTopics"><h3>함께 공부하면</h3>${links
         .filter(
           ({ t, u, area }, i) => !links.slice(0, i).some((v) => v.u === t && v.t === u && v.area === area),
         )
         .map(({ t, u, area }) =>
           line(h(short(t)) + ' + ' + h(short(u)) + '<b>' + h(area) + '</b>', guideLink(t)),
         )
         .join('')}</div>`
     : ''
 }`;
}
function compareRequirements(list) {
  const byRule = new Map();
  for (const track of list) {
    const text = degreeText(track);
    // 같은 문구만 묶는다. 같은 학점으로 인정되는지는 판단하지 않는다.
    const key = requirement(track).text ? text : track;
    if (!byRule.has(key)) byRule.set(key, { text, names: [] });
    byRule.get(key).names.push(track);
  }
  return `<div class="matrixNote">${account.year}학번 · ${h(state.graduation)} 졸업 예정 · 트랙 조합별 인정 여부는 별도 확인</div>
 <div class="matchTable requirements" style="--count:${byRule.size}">${[...byRule.values()]
   .map(
     ({ text, names }) => `<section><h3>${names.map(h).join(' · ')}</h3>
 ${names.length > 1 ? '<small>졸업 안내 문구가 같아요. 각 트랙에서 충족할 횟수는 학부에 확인하세요.</small>' : ''}
 ${text}<div class="guideSources">${names.map((t) => guideLink(t)).join(' ')}</div></section>`,
   )
   .join('')}</div>`;
}
function explorerComparison() {
  const list = compareTracks(),
    mode = view.compareMode || 'story';
  const body =
    mode === 'story'
      ? compareStory(list)
      : mode === 'courses'
        ? `<div class="courseToolbar">${searchField('courseFilter', '과목명, 학수번호', view.courseFilter)}
 <button data-a="diffOnly" aria-pressed="${!!view.onlyDiff}">${ic('Check', 15)} 차이만 보기</button></div>
 <div class="matrixNote">2026 교육과정 · 전공필수 편성과 개인별 이수 의무는 달라질 수 있어요.</div><div id="courseComparison">${courseComparison(list)}</div>`
        : compareRequirements(list);
  return `<div class="discoNav compareModes">${[
    ['story', '하는 일'],
    ['courses', '과목별 차이'],
    ['graduation', '졸업 요건'],
  ]
    .map(
      ([v, label]) =>
        `<button data-a="compareMode" data-v="${v}" aria-pressed="${mode === v}" class="${mode === v ? 'isOn' : ''}">${label}</button>`,
    )
    .join('')}</div>${body}`;
}
act.compareMode = (v) => {
  view.compareMode = v;
  renderExplorer(false);
  sheet.scrollTop = 0;
};
act.diffOnly = () => {
  view.onlyDiff = !view.onlyDiff;
  renderExplorer(false);
};
act.clearCompare = () => {
  view.onlyDiff = false;
  view.courseFilter = '';
  renderExplorer();
};
function explorerPage() {
  const mode = view.discover;
  if (mode === 'detail') {
    const t = view.detail,
      selected = compareTracks().includes(t);
    return `<div class="discoHead profileHead">
    ${b(ic('ArrowLeft', 20) + (view.fromComparison ? '트랙 비교' : view.homeReturn ? '홈' : '트랙 탐색'), 'discoveryBack', '', 'goPrev')}
    <div class="profileActions">${b(ic(selected ? 'Check' : 'Plus', 17) + (selected ? '비교에서 빼기' : '비교에 추가'), 'comparePick', t, 'compareAction') + mainBtn('학기별 수강계획 ' + ic('ArrowRight', 16), 'roadmap', t)}</div>
    ${b(ic('X', 21), 'closeDiscovery', '', '', '탐색 닫기')}</div>${explorerDetail(t)}${explorerBar()}`;
  }
  return `<div class="discoHead">${mode !== 'list' ? b(ic('ArrowLeft', 20), 'discoveryBack', '', '', '뒤로 가기') : ic('Compass', 23)}<h2>${mode === 'compare' ? '트랙 비교' : '트랙 탐색'}</h2>
 ${mode === 'compare' ? b('비교 대상 변경', 'editComparison') : ''}
 ${b(ic('X', 21), 'closeDiscovery', '', '', '탐색 닫기')}</div>
 ${mode === 'list' ? explorerList() : explorerComparison()}
 ${mode !== 'compare' ? explorerBar() : ''}`;
}
act.editComparison = () => {
  view.homeReturn = false;
  act.discoveryBack();
};
act.roadmap = (t) => {
  if (view.discover === 'detail') view.workScroll = sheet.querySelector('.yearPath')?.scrollTop || 0;
  const previous = view.discover ? { ...view, returnTo: null, oldScroll: sheet.scrollTop } : null;
  const original = [g, p];
  d.track = t;
  save();
  go(0);
  view.ai = true;
  view.returnTo = previous;
  view.original = original;
  draw();
  sheet.scrollTop = 0;
};
act.backToTracks = () => {
  if (!view.returnTo) return act.browse('local');
  const previous = view.returnTo,
    original = view.original;
  go(...original);
  view = previous;
  renderExplorer();
  sheet.scrollTop = previous.oldScroll || 0;
};

// advice
// 다섯 기준의 근거를 독립적으로 계산한다. 성취도는 추천 순서와 이수 판정에 쓰지 않는다.
const adviceModes = ['전체', '졸업 요건', '진로 중요', '학업 연계', '성취도 예측', '흥미 적합'];
const jobOptions = [
  ...new Set([
    ...paths.map((x) => x.role),
    ...Object.values(courseWork)
      .flat()
      .map(([role]) => role),
  ]),
].sort((a, b) => a.localeCompare(b, 'ko'));
const mdnBackend =
  'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Server-side/First_steps/Introduction';
// 학업 연계는 공부 순서를 설명하는 예시다. 공식 수강 제한과 구분한다.
const studyLinks = {
  V020001: ['CTE0001 V020004', '함수로 작성한 짧은 프로그램을 객체 단위로 나눠 보세요.'],
  V020002: ['CTE0001 V020004', '배열에서 원하는 값을 찾는 코드를 작성하고 탐색 과정을 손으로 따라가 보세요.'],
  V020007: ['V020001 V020002', '클래스와 객체를 복습하고 목록을 담는 클래스를 구현해 보세요.'],
  V020010: ['V020002 V020001', '배열과 연결 리스트에서 같은 작업을 할 때 연산 횟수를 비교해 보세요.'],
  V020012: ['V020002 V020001', '학생·과목·수강 기록을 표 세 개로 나누고, 어떤 값으로 연결할지 적어 보세요.'],
  V020014: ['V020003 V020002', '메모리 구조와 큐를 복습하고 작업 순서를 그려 보세요.'],
  V020017: ['V020008 V020007', '요청을 보내고 응답을 받는 과정을 그림으로 정리해 보세요.'],
  V020018: ['V020001 V020007', '같은 기능을 서로 다른 두 클래스로 구현하고 공통 역할을 찾아보세요.'],
  V024003: ['CTE0002 CTE0001', '입력 폼을 만들고 사용자가 보낸 값을 화면에 표시해 보세요.'],
  V024004: ['V024003 V020007', '로그인 폼에서 서버까지 어떤 값이 전달되는지 표시해 보세요.'],
  V024005: ['V024003 V024004', '기존 웹 페이지를 재사용할 수 있는 구성 요소로 나눠 보세요.'],
  V024006: ['V024005 V024004 V024003', '이전에 만든 웹 화면에 서버의 목록 데이터를 연결해 보세요.'],
  V024008: ['V024003 V024004 V024005', '작품의 핵심 기능을 한 가지 고르고 화면부터 저장까지 구현해 보세요.'],
  V024009: ['V024004 V020017 V020014', '웹 서버 실행에 필요한 프로세스와 네트워크 설정을 정리해 보세요.'],
  V021004: ['V020001 V020007 V021003', '화면을 닫고 다시 열 때 유지할 상태를 정리해 보세요.'],
  V021006: ['V021004 V021003', '기존 앱에서 화면 전환과 데이터 저장을 각각 테스트해 보세요.'],
  V021008: ['V021004 V021006 V021003', '한 가지 기능으로 시제품을 만들고 서로 다른 기기에서 시험해 보세요.'],
  V021009: ['V021006 V021004', '앱에서 구현할 기능을 화면과 데이터 흐름으로 나눠 보세요.'],
  V022003: ['V020006 V020002', '작은 표에서 결측값을 처리하고 평균과 분포가 어떻게 달라지는지 살펴보세요.'],
  T02B020: ['T02B010 T020073', '한 화면에서 사용자가 망설이는 지점을 찾고 개선안을 그려 보세요.'],
  T02B013: ['T02B010 T02B020', '앱의 핵심 과업을 정한 뒤 화면 전환을 간단히 그려 보세요.'],
  T02B017: ['T02B016 T02B013 T020074', '이전 작업에서 전달하려던 정보와 사용자의 반응을 비교해 보세요.'],
  T02B019: ['T02B017 T02B013', '이전 설계의 피드백을 반영하고 시제품을 검토해 보세요.'],
  R019011: ['R010057 R010059 R019007', '고객이 서비스를 이용하는 단계를 나누고 단계별 개선안을 적어 보세요.'],
  R019012: ['R010057 R019005 R010059', '목표 고객과 경쟁 상품을 비교해 차별점을 정리해 보세요.'],
  R010117: ['R010057 R019007', '마케팅 캠페인의 목표와 성과 지표를 정리해 보세요.'],
  P010149: ['CTH0025 P010171', '영화 한 장면의 배경과 사건을 분리해 짧은 대본으로 옮겨 보세요.'],
  P01B006: ['P010149 P01B005 P010179', '소설 한 장면을 고르고 각색 과정에서 달라질 표현을 정리해 보세요.'],
};
const courseTerm = (r) => (r.year - 1) * 2 + Number(r.semester) - 1;
function studyEvidence(r, t, i) {
  const pool = curriculumOf(t),
    seq = studyLinks[r.code];
  const before = pool.filter((x) => courseTerm(x) < i && x.code !== r.code);
  const related = distinctCourses(
    before.filter(
      (x) =>
        seq?.[0].split(' ').includes(x.code) ||
        (/([2Ⅱ])$/.test(r.name) &&
          careerKey(x.name.replace(/[1Ⅰ]$/, '')) === careerKey(r.name.replace(/[2Ⅱ]$/, '')) &&
          /[1Ⅰ]$/.test(x.name)),
    ),
  );
  const after = distinctCourses(
    pool.filter((x) => courseTerm(x) > i && studyLinks[x.code]?.[0].split(' ').includes(r.code)),
  );
  const records = related
    .map((x) => ui.items.find((a) => a.code === x.code && a.t < i && actual(a) && a.grade !== 'F'))
    .filter(Boolean);
  const past = used(r.code);
  const done = past && actual(past);
  const scores = records
    .map((a) => ({ 'A+': 4.5, A0: 4, 'B+': 3.5, B0: 3 })[grade(a)])
    .filter(Number.isFinite);
  const mean = scores.length >= 2 && !done ? scores.reduce((a, b) => a + b, 0) / scores.length : null;
  const band =
    mean === null
      ? done
        ? '이수 완료'
        : '자료 부족'
      : mean >= 4
        ? '강점 예상'
        : mean >= 3.5
          ? '보통 예상'
          : '보완 권장';
  return { related, after, records, mean, band, practice: seq?.[1] || '', done };
}
function graduationEvidence(r, t) {
  const kind = courseKind({ ...r, track: t }),
    notes = courseNotes({ ...r, track: t });
  const own = ui.pair.includes(t);
  const cse = own && DB[t].dept === '컴퓨터공학부' && account.year >= 2017;
  const cap = cse && /^V02[1-4]008$/.test(r.code);
  const project =
    cse &&
    String(state.graduation) >= '2028-02' &&
    ['V020038', 'V020037', 'V020036', 'V021009'].includes(r.code);
  const required = own && kind === '전공필수' && !notes.length;
  const label = !own
    ? ui.pair.length
      ? '타 트랙 편성'
      : '트랙 선택 전'
    : cap
      ? '졸업 필수 요건'
      : project
        ? '졸업 선택 경로'
        : notes.length || kind.includes('확인')
          ? '학부 확인'
          : required
            ? '전필 학점'
            : kind;
  const text = !own
    ? ui.pair.length
      ? '현재 소속 밖의 트랙이에요. 개인별 인정은 별도로 확인하세요.'
      : '트랙 선택 전이에요. 편성 구분만 표시하며 전공 인정은 보류해요.'
    : cap
      ? '컴공은 캡스톤 수강과 작품 출품이 필요해요. 두 트랙에서 이 과목을 각각 들어야 하는지는 학부에 확인하세요.'
      : project
        ? '산학협력 프로젝트 요건을 채우는 방법 중 하나예요. 다른 인정 경로도 있어요.'
        : notes.length
          ? notes.join(' ')
          : required
            ? '소속 트랙의 전공필수 편성이에요. 영역 학점과 개별 과목 지정 여부를 구분해 졸업관리에서 확인하세요.'
            : '이 과목이 개인별 졸업 필수라는 근거는 확인되지 않았어요.';
  return {
    kind,
    label,
    text,
    cap,
    project,
    required,
    flag: cap || project || required,
    source: cap || project ? ref('S012') : guideLink(t),
  };
}
function careerEvidence(r) {
  const goal = d.jobGoal || '';
  if (!goal) return { text: '희망 직무를 선택하면 관련 수업이 표시돼요.' };
  const path = paths.find((p) => p.role === goal && p.subject?.code === r.code);
  const task = courseWork[r.code]?.find(([role]) => role === goal)?.[1];
  const why = task || (path ? path.skill + ' 역량과 연결된 예시 과목이에요.' : '');
  const link =
    why && ['백엔드 개발자', '웹 개발자'].includes(goal) && ['V020012', 'V024004'].includes(r.code)
      ? anchor(mdnBackend, 'MDN · 서버와 데이터베이스')
      : path
        ? guideLink(path.t)
        : '';
  return {
    task,
    match: !!why,
    text: why ? goal + ' · ' + why : goal + ' 직무와 직접 연결한 자료가 없어요.',
    link,
  };
}
function interestEvidence(r, t) {
  const terms = [
    ...(d.studyWords || '').split(','),
    ...keywords(),
    ...d.portfolio.flatMap((x) => [...(x.words || '').split(','), ...(x.title || '').split(/\s+/)]),
    ...research.programs.filter((p) => d.activities.includes(p.url)).flatMap((p) => p.title.split(/\s+/)),
  ];
  const word = terms
    .map((k) => k.trim())
    .find((k) => careerKey(k).length >= 2 && careerKey(r.name).includes(careerKey(k)));
  const saved = savedTracks().find((u) => u !== t && curriculumOf(u).some((x) => x.code === r.code));
  return {
    match: !!(word || saved),
    text: word
      ? '관심어 ‘' + word + '’가 과목명에 포함돼요.'
      : saved
        ? '찜한 ' + saved + '에도 편성된 과목이에요.'
        : '관심어 또는 다른 찜한 트랙과 일치하는 항목이 없어요.',
  };
}
function advise(r, t, i) {
  const grad = graduationEvidence(r, t),
    job = careerEvidence(r),
    study = studyEvidence(r, t, i),
    interest = interestEvidence(r, t);
  const linked = !!(study.related.length || study.after.length);
  return {
    r,
    t,
    i,
    grad,
    job,
    study,
    interest,
    linked,
    flags: [true, grad.flag, !!job.match, linked, study.mean !== null, interest.match],
  };
}
// 성취도를 제외한 기준을 순서대로 비교한다. 예상치가 낮아도 과목을 내리거나 누락하지 않는다.
function orderAdvice(a, b) {
  return (
    Number(!!used(a.r.code)) - Number(!!used(b.r.code)) ||
    Number(b.grad.cap) - Number(a.grad.cap) ||
    Number(b.grad.flag) - Number(a.grad.flag) ||
    Number(!!b.job.match) - Number(!!a.job.match) ||
    Number(b.linked) - Number(a.linked) ||
    Number(b.interest.match) - Number(a.interest.match)
  );
}

const evidenceTags = (a) =>
  [
    a.grad.flag || a.grad.label === '학부 확인' ? [1, a.grad.label] : null,
    a.job.match ? [2, '진로 중요'] : null,
    a.linked ? [3, '학업 연계'] : null,
    a.interest.match ? [5, '흥미 적합'] : null,
  ]
    .filter(Boolean)
    .map(([k, v]) => `<span class="reasonTag reason${k}">${h(v)}</span>`)
    .join('');
function adviceDetail(a, inline = false) {
  const { r, t, grad, job, study, interest } = a;
  const previous = study.related
    .map((x) => {
      const item = used(x.code);
      return x.name + (item ? ' (' + stage(item) + ')' : ' (미이수)');
    })
    .join(', ');
  const next = study.after.map((x) => x.name).join(', ');
  const history = study.records.map((x) => name(x.code) + ' ' + grade(x)).join(' · ');
  const academic = [previous ? '먼저 · ' + previous : '', next ? '다음 · ' + next : '']
    .filter(Boolean)
    .join('\n');
  const item = (k, title, text = '', extra = '') =>
    `<div class="evidenceItem"><div><span class="reasonTag reason${k}">${adviceModes[k]}</span><b>${h(title)}</b></div>${text ? '<p>' + h(text) + '</p>' : ''}${extra}</div>`;
  const predicted = study.mean === null ? '' : history + ' · 평균 ' + study.mean.toFixed(2) + ' / 4.5';
  const label = study.done ? '이수 완료' : study.mean === null ? '자료 부족' : study.band + ' · 모의';
  const gradInfo = ['트랙 선택 전', '타 트랙 편성'].includes(grad.label) ? '' : grad.text;
  return `<div class="evidencePanel">
 ${inline ? '<b>' + h(t) + '</b>' : `<small>${h(t)} · ${h(r.code)} · ${h(grad.kind)}</small><h3>${h(r.name)}</h3>${courseWorkInfo(r.code)}`}
 ${a.late ? tip(terms[courseTerm(r)] + ' 권장 · 2026년 분반 기준, 실제 개설 확인 필요') : ''}
 ${item(1, grad.label, gradInfo, grad.source)}
 ${job.match ? (!inline && job.task ? job.link || '' : item(2, '직무 연계 예시', job.task ? d.jobGoal : job.text, job.link || '')) : ''}
 ${academic ? item(3, '학습 순서 예시', academic) : ''}
 ${item(4, label, predicted)}
 ${study.practice && !study.done ? '<div class="studyTip"><b>수강 전 준비</b><p>' + h(study.practice) + '</p></div>' : ''}
 ${interest.match ? item(5, '관심사와 일치', interest.text) : ''}
 </div>`;
}
function inlineAdvice(code, group, i) {
  const active = [...new Set([...group.filter((t) => ui.pair.includes(t)), ...group])];
  for (const t of active) {
    const matches = curriculumOf(t).filter((r) => r.code === code);
    const r = matches.find((x) => courseTerm(x) === i) || matches[0];
    if (r)
      return (
        '<details class="inlineEvidence"><summary>졸업·진로·학습 기준으로 보기</summary>' +
        adviceDetail(advise(r, t, i ?? courseTerm(r)), true) +
        '</details>'
      );
  }
  return '';
}
function adviceRow(a, on, mode, showGrade) {
  const { r, grad, study } = a,
    old = used(r.code);
  const step = old ? stage(old) : a.i < nowTerm ? '지난 학기' : '';
  return `<div class="adviceRow${on ? ' chosenAdvice' : ''}" data-code-row="${h(r.code)}" data-match="${a.flags[mode]}">
 <button type="button" data-a="inspectAdvice" data-v="${h(r.code)}" aria-pressed="${on}"><span><b>${h(r.name)}</b><small>${h(grad.kind)} · ${h(r.credit ?? '미확인')}학점</small></span>
 <span>${evidenceTags(a)}${a.late ? '<small class="lateCourse">권장 ' + terms[courseTerm(r)] + ' · 미이수</small>' : ''}</span></button>
 ${showGrade ? `<span class="estimate ${study.band === '보완 권장' ? 'needsPractice' : ''}">${study.mean === null ? '—' : h(study.band)}</span>` : ''}
${step ? '<small>' + step + '</small>' : btn('담기', 'direct', r.code)}
 </div>`;
}
// 권장 학기를 놓쳤더라도 같은 학기에 실제 분반이 있던 중요 과목을 남긴다.
function earlierOptions(rows, i) {
  if (i < nowTerm || !nowTerm) return [];
  const seen = new Set(rows.map((r) => r.code));
  return distinctCourses(
    curriculumOf(d.track).filter((r) => {
      const existing = used(r.code);
      if (seen.has(r.code) || courseTerm(r) >= nowTerm || r.semester !== (i % 2) + 1) return false;
      if (existing && (existing.t !== i || existing.code !== r.code || stage(existing) !== '계획'))
        return false;
      if (checkBeforeSuggesting({ ...r, track: d.track })) return false;
      return optionsFor(r.code, i, [d.track]).some(
        (s) => s.track === d.track && s.slots && !blockedSection(s),
      );
    }),
  )
    .map((r) => ({ ...advise(r, d.track, i), late: true }))
    .filter((a) => a.grad.flag || a.job.match);
}
function adviceBoard(rows, i) {
  const mode = view.criterion || 0;
  const all = [...rows.map((r) => advise(r, d.track, i)), ...earlierOptions(rows, i)].sort(orderAdvice);
  const showGrade = all.some((a) => a.study.mean !== null);
  const matches = all.filter((a) => a.flags[mode]);
  const sorted = [...matches, ...all.filter((a) => !a.flags[mode])];
  const chosen = all.find((a) => a.r.code === view.inspectCode) || sorted[0];
  const labels = adviceModes
    .map(
      (key, k) =>
        `<button type="button" data-a="criterion" data-v="${k}" aria-pressed="${k === mode}">${key} <b>${all.filter((a) => a.flags[k]).length}</b></button>`,
    )
    .join('');
  const guidance = [
    '',
    '필수 영역과 개별 졸업 요건은 달라요.',
    d.jobGoal ? '' : '희망 직무를 설정하면 관련 과목을 먼저 볼 수 있어요.',
    '공식 선수 조건은 강의계획서에서 확인하세요.',
    '관련 과목 2개 이상 이수 시 모의 성취도를 표시해요.',
    '',
  ][mode];
  return `<section class="aiList adviceBoard">
 <div class="adviceTools"><div>${sel('adviceTerm', terms, i, '계획 학기')}${btn(ic('Map', 16) + ' 학기 지도', 'hideList')}</div>
 ${btn(ic('Target', 17) + ' ' + h(d.jobGoal || '희망 직무·관심어 설정') + ic('ChevronDown', 15), 'adviceProfile')}</div>
 <div class="adviceFilters"><small>먼저 보기</small>${labels}</div>${guidance ? '<p class="adviceGuide">' + guidance + '</p>' : ''}
 ${
   !all.length
     ? empty('이 학기 편성 자료가 없어요.') + (i >= nowTerm ? btn('과목 직접 찾기', 'searchTerm', i) : '')
     : `<div class="adviceLayout${showGrade ? '' : ' noEstimate'}">
 <div><div class="adviceHead"><span>과목 · 추천 이유</span>${showGrade ? '<span>성취도 · 모의</span>' : ''}<span>계획</span></div>
 ${sorted.map((a, j) => (mode && j === matches.length ? '<div class="otherAdvice">' + (matches.length ? '다른 과목' : '일치 항목 없음 · 전체 과목') + '</div>' : '') + adviceRow(a, a === chosen, mode, showGrade)).join('')}
 ${i >= nowTerm ? '<div class="adviceLinks">' + btn(ic('Search', 15) + ' 과목 직접 찾기', 'searchTerm', i) + '</div>' : ''}
 </div>
 <aside class="adviceAside">${adviceDetail(chosen)}${btn('분반 정보 보기', 'adviceSections', chosen.r.code)}</aside>
 </div>`
 }
 <details class="advicePolicy"><summary>추천 기준과 출처</summary>
 <p>${account.year}학번 · ${h(state.graduation)} 졸업 예정 · 2026 교육과정</p>
 <p>기준을 누르면 해당 수업이 위로 이동해요. 전공필수 편성만으로 개인의 졸업 의무를 판단할 수 없어요.</p>
 <p>진로 중요는 희망 직무와 관련된 활용 예시가 있는 과목이에요. 졸업이나 입사에 필수라는 뜻은 아니에요.</p>
 <p>성취도는 가상 성적의 단순 평균이에요. 관련 과목 2개 이상, 4.0 이상 강점, 3.5 이상 보통, 그 미만 보완 권장. 점수는 추천 순위에 쓰지 않아요.</p>${guideLink(d.track)}</details>
 </section>`;
}
function resetAdvice() {
  delete view.inspectCode;
  view.hideList = false;
}
fields.adviceTerm = (v) => {
  focusTerm = Number(v);
  resetAdvice();
  draw();
};
act.criterion = (v) => {
  view.criterion = +v;
  resetAdvice();
  draw();
};
act.inspectAdvice = (code) => {
  view.inspectCode = code;
  const scroll = sheet.scrollTop;
  draw();
  sheet.scrollTop = scroll;
  const target = sheet.querySelector('.adviceAside');
  if (window.innerWidth <= 790) target?.scrollIntoView({ block: 'start' });
  else sheet.querySelector('.chosenAdvice button')?.focus({ preventScroll: true });
};
act.adviceSections = (code) =>
  popup(
    h(name(code)),
    tip(terms[focusTerm] + ' · 2026년 ' + ((focusTerm % 2) + 1) + '학기 분반 자료') +
      sectionList(code, focusTerm),
    'wide',
  );
function filterJobs(input) {
  const q = trackKey(input.value);
  const local = new Set(paths.filter((x) => x.t === d.track || ui.pair.includes(x.t)).map((x) => x.role));
  for (const t of new Set([d.track, ...ui.pair])) {
    if (!DB[t]) continue;
    for (const { code } of curriculumOf(t)) for (const [role] of courseWork[code] || []) local.add(role);
  }
  const current = dlg.querySelector('[name=goal]').value;
  const option = (value, label = value) =>
    `<button type="button" data-a="pickJob" data-v="${h(value)}" aria-pressed="${current === value}">${h(label)}${value === current ? ic('Check', 16) : ''}</button>`;
  const group = (label, items) =>
    items.length ? '<small>' + label + '</small>' + items.map((x) => option(x)).join('') : '';
  const matches = jobOptions.filter((x) => trackKey(x).includes(q));
  const out = dlg.querySelector('.jobOptions');
  out.innerHTML = q
    ? group('검색 결과 ' + matches.length + '개', matches) ||
      '<div class="noMatches">일치하는 직무가 없어요.</div>'
    : option('', '아직 정하지 않았어요') +
      group('트랙 관련 직무', [...local]) +
      group(
        '다른 직무',
        matches.filter((x) => !local.has(x)),
      );
  out.scrollTop = 0;
}
act.pickJob = (v) => {
  dlg.querySelector('[name=goal]').value = v;
  const btn = dlg.querySelector('.jobTrigger span');
  btn.textContent = v || '아직 정하지 않았어요';
  dlg.querySelector('.jobList').hidePopover();
  dlg.querySelector('.jobTrigger').focus();
};
act.adviceProfile = () => {
  popup(
    '희망 직무와 관심어',
    form(
      'adviceProfile',
      `<div class="jobPick"><label>희망 직무</label><input type="hidden" name="goal" value="${h(d.jobGoal)}">
 <button type="button" class="jobTrigger" aria-label="희망 직무 선택" popovertarget="jobList"><span>${h(d.jobGoal || '아직 정하지 않았어요')}</span>${ic('ChevronDown', 16)}</button>
 <div popover="auto" id="jobList" class="jobList" aria-label="희망 직무">${searchField('jobLookup', '직무 검색', '')}<div class="jobOptions"></div></div></div>
 <label class="field">관심어<input name="words" value="${h(d.studyWords)}" maxlength="120" placeholder="쉼표로 구분해요. 예) 디자인, 마케팅"></label>`,
      '적용하기',
    ),
    'goalEditor',
  );
};
forms.adviceProfile = (o) => {
  d.jobGoal = o.goal;
  d.studyWords = o.words.trim();
  resetAdvice();
  finish('추천 기준을 저장했습니다.');
};

// sim
const plannedCodes = () =>
  ui.items.filter((i) => i.t === term && !i.section && i.status === 'planned').map((i) => i.code);
function suggested() {
  const group = pathOf.get(d.track),
    source = view.rec === 1 && group ? [d.track, group.u] : view.rec === 2 ? tracksIn() : [d.track];
  const available = source
    .flatMap((t) => DB[t].courses)
    .filter(
      (r) =>
        r.semester === semester() &&
        !used(r.code) &&
        !r.mutual &&
        optionsFor(r.code).some((s) => s.slots && !blockedSection(s)),
    );
  const common =
    view.rec === 2
      ? available.filter(
          (r) =>
            source.filter((t) =>
              DB[t].courses.some((x) => x.code === r.code && x.semester === semester() && !x.mutual),
            ).length > 1,
        )
      : available;
  const rank = new Map();
  if (!view.rec) for (const r of common) rank.set(r, advise(r, d.track, term));
  common.sort(
    (a, b) =>
      Math.abs(a.year - Math.floor(term / 2) - 1) - Math.abs(b.year - Math.floor(term / 2) - 1) ||
      (!view.rec ? orderAdvice(rank.get(a), rank.get(b)) : 0),
  );
  const shown = common.filter(
    (r, idx) =>
      idx < 5 ||
      (!view.rec && r.year <= Math.floor(term / 2) + 1 && (rank.get(r).grad.flag || rank.get(r).job.match)),
  );
  return [...new Set(shown.map((r) => r.code))];
}
function simulator() {
  const s = d.sims[term];
  if (sim === -1)
    return (
      (s ? line('<h3>저장한 시간표</h3>', btn('이전 결과 보기', 'restoreSim')) : '') +
      line('<h2>시간표 시뮬레이션</h2>', tmSel() + trSel()) +
      `<div class="start"><h2>시간표 시뮬레이션 유형을 선택해 주세요.</h2><div class="types">${[
        [
          'PLANNING',
          '내 학업계획',
          plannedCodes().length + '개 과목의 분반 조합 찾기',
          'Layers',
          'PATHWAY 수립하기',
        ],
        ['추천', 'AI 추천', d.track + '의 교과목 탐색', 'Sparkles', 'AI 추천으로'],
        ['MY PICK', '직접 만들기', '내가 직접 고른 수업으로 만들기', 'CalendarCheck', '직접 만들기'],
      ]
        .map(([type, note, desc, icon, cta], i) =>
          i === 1
            ? `<section class="simChoice"><b>${terms[term]}　추천</b><h2>AI 추천</h2>${tabs(['맞춤형 AI 추천', '롤모델 AI 추천', '여러 트랙에 있는 과목'], view.rec || 0, 'rec')}${mainBtn(cta + ' →', 'sim', 1)}</section>`
            : b(
                `<b>${terms[term]}　${type}</b>${ic(icon, 60)}<h2>${note}</h2><span>${desc}</span><strong>${cta}　→</strong>`,
                'sim',
                i,
              ),
        )
        .join('')}</div></div>`
    );

  const s0 = view.model;
  const list = sim === 0 ? plannedCodes() : sim === 1 ? suggested() : [];
  if (view.step === 1)
    return (
      line('<h2>시간표에 담을 과목을 선택하세요.</h2>', btn('유형 변경', 'sim', -1)) +
      tip(terms[term] + ' · 2026년 ' + semester() + '학기 기준') +
      (sim === 1
        ? trSel() + tabs(['맞춤형 AI 추천', '롤모델 AI 추천', '여러 트랙에 있는 과목'], view.rec || 0, 'rec')
        : '') +
      form(
        'selectCourses',
        list
          .map((c) => {
            const row = curriculumOf(d.track).find((x) => x.code === c && x.semester === semester());
            const why = sim === 1 && !view.rec && row ? evidenceTags(advise(row, d.track, term)) : '';
            return line(
              check('code', name(c), s0.codes.includes(c), c) + why,
              btn('추천 이유·분반', 'info', c),
            );
          })
          .join('') || empty('등록 가능한 과목이 없습니다. 직접 만들기를 이용하세요.'),
        '선택 완료',
      ) +
      btn('직접 만들기', 'sim', 2)
    );
  if (view.step === 2)
    return (
      title('선호 조건을 선택하세요', btn('이전', 'sim', sim === 2 ? -1 : sim)) +
      form(
        'conditions',
        panel(
          '수업 시간대',
          choose('part', options(['상관없음', '오전', '오후']), s0.part || '상관없음', '선호 시간대'),
        ) +
          panel(
            '제외할 요일',
            actions(...Array.from(days, (t) => check('off', t + '요일', s0.off.includes(t), t))),
          ) +
          replacementPicker(s0) +
          tip('시간대는 선호 조건이고 제외한 요일은 후보에서 빠집니다.'),
        '시뮬레이션 시작',
      )
    );
  const r = simulation(),
    v = r.variants[config] || r.variants[0],
    fixed = fixedRows(),
    rows = [...fixed, ...(v?.rows || [])];
  return (
    line(
      '<h2>' + terms[term] + ' 시간표 시뮬레이션</h2>',
      btn('다시 만들기', 'sim', -1) + btn('조건 변경', 'conditions') + mainBtn('과목 추가 ＋', 'simAdd'),
    ) +
    simSummary(rows) +
    actions(
      btn('친구 일정 보기', 'simFriend'),
      btn('친구에게 공유하기', 'share', 'sim'),
      btn('URL 생성', 'link', 'sim'),
      s0.token ? btn(s0.visible ? '공유 중지' : '공유 재개', 'visibility', 'sim') : '',
    ) +
    `<div class="two"><section>${line('<h3>후보 ' + (v ? config + 1 : 0) + ' / ' + r.variants.length + '</h3>', btn('‹', 'variant', -1, '이전 후보') + btn('›', 'variant', 1, '다음 후보'))}
 ${tip('선택 ' + s0.codes.length + ' / 10과목 · 분반 지정 ' + rows.length + '개 · ' + (s0.off.join('·') || '없음') + ' 공강')}
 ${s0.change ? panel('시간표 변경 알림 예시', h(s0.change)) : ''}
 ${r.unknown.length ? tip('기존 과목의 시간 미확인 · ' + h(r.unknown.map(name).join(', '))) : ''}
 ${fixed.length ? tip('계획에 이미 정한 분반 · ' + fixed.map((x) => h(name(x.code) + ' ' + x.group + '반')).join(', ')) : ''}
 ${fixed.some((x) => s0.off.some((t) => x.time.includes(t))) ? tip('기존 계획에 공강 요일 수업이 있습니다.') : ''}
 ${
   s0.codes
     .map((code) => {
       const opts = optionsFor(code).filter(
           (o) => o.slots && !blockedSection(o) && !s0.off.some((t) => o.time.includes(t)),
         ),
         chosen = v?.rows.find((o) => o.code === code);
       return `<section class="division">${line(b(h(name(code)), 'info', code, 'courseTitle'), b(ic('Trash2'), 'simDrop', code, '', '시간표에서 삭제'))}
 ${opts.length ? opts.map((o, i) => `<label class="check"><input type="radio" data-code="${h(code)}" name="section-${h(code)}" value="${h(sectionKey(o))}" ${chosen && sectionKey(o) === sectionKey(chosen) ? 'checked' : ''}>${h([o.group + '반', o.teacher, o.time, o.room].join('　'))}</label>`).join('') : tip('분반 시간이 없거나 제외 요일과 겹칩니다.')}
 ${s0.locks[code] ? btn('분반 고정 해제', 'unlock', code) : ''}${!chosen && opts.length ? tip('시간이 겹쳐 후보에서 제외됩니다.') : ''}</section>`;
     })
     .join('') || empty('과목 추가로 시작하세요.')
 }
 ${r.limit ? tip('탐색 범위 내에서 찾은 조합입니다.') : ''}
 ${v ? mainBtn('이 조합을 계획에 반영', 'apply') : ''}</section>
 <section>${schedule(rows)}${tip('2026학년도 분반 기준의 모의 시간표 · 수강신청과 연동되지 않습니다.')}${!s0.change && v ? btn('강의실 변경 알림 체험', 'changeDemo') : ''}</section></div>`
  );
}
const fixedRows = () =>
  ui.items
    .filter(
      (i) =>
        i.t === term && i.section && !view.model.codes.some((c) => c === i.code || equivalent(c, i.code)),
    )
    .map((i) => i.section);
function simulation() {
  const s = view.model;
  return solve(s.codes, { only: true, locks: s.locks, off: s.off, part: s.part });
}
function persistSim() {
  const s = view.model,
    r = simulation();
  if (config >= r.variants.length) config = 0;
  s.rows = fixedRows().concat(r.variants[config]?.rows || []);
  const signature = s.rows.map((r) => r.code + sectionKey(r)).join('|');
  if (s.signature !== signature) s.change = '';
  s.signature = signature;
  s.index = config;
  d.sims[term] = s;
  if (s.token) writeShare(s, 'sim');
  update();
}
act.restoreSim = () => {
  sim = 2;
  view.step = 3;
  view.model = d.sims[term];
  view.model.codes = view.model.codes.filter(
    (c) => !used(c) || (used(c).t === term && used(c).status === 'planned'),
  );
  config = view.model.index || 0;
  persistSim();
};
act.sim = (v) => {
  sim = +v;
  config = 0;
  view.step = sim === 2 ? 2 : 1;
  if (sim >= 0)
    view.model = {
      codes: (sim === 0 ? plannedCodes() : sim === 1 ? suggested() : bag()).slice(0, 10),
      locks: {},
      off: [],
      part: '',
      shared: [],
    };
  draw();
};
act.rec = (v) => {
  view.rec = +v;
  if (sim === 1) view.model.codes = suggested().slice(0, 10);
  draw();
};
act.conditions = () => {
  view.step = 2;
  draw();
};
forms.selectCourses = (o, v, fd) => {
  const codes = fd.getAll('code');
  if (!codes.length || codes.length > 10) return toast('과목을 1~10개 선택하세요.');
  view.model.codes = codes;
  view.step = 2;
  draw();
};
function replacementPicker(s) {
  return s.codes
    .map((code) => {
      const other = [...catalog.keys()].filter(
        (c) =>
          equivalent(c, code) &&
          optionsFor(c).some((x) => x.slots && !blockedSection(x)) &&
          (!used(c) || (used(c).code === code && used(c).t === term && used(c).status === 'planned')) &&
          !s.codes.includes(c),
      );
      if (!other.length) return '';
      return panel(
        '동일·대체과목 확인',
        choose(
          'sub-' + code,
          [code, ...other].map((c) => [c, name(c) + ' · ' + c]),
          code,
          '대체 과목',
        ) +
          tip(
            '분반표에 있는 동일교과목입니다. 전공 인정과 재수강 처리는 학부에 확인하세요. 원래 계획한 과목은 변경되지 않습니다.',
          ),
      );
    })
    .join('');
}
forms.conditions = (o, v, fd) => {
  const s = view.model;
  const codes = s.codes.map((c) => o['sub-' + c] || c);
  if (new Set(codes).size !== codes.length) return toast('같은 대체과목을 두 번 고를 수 없습니다.');
  s.codes = codes;
  s.off = fd.getAll('off');
  s.part = o.part === '상관없음' ? '' : o.part;
  s.locks = {};
  view.step = 3;
  config = 0;
  const old = d.sims[term];
  if (old && old !== s && old.token) localStorage.removeItem(astral + 'public-' + old.token);
  persistSim();
};
act.simDrop = (c) => {
  const s = view.model;
  s.codes = s.codes.filter((x) => x !== c);
  delete s.locks[c];
  s.change = '';
  if (sim === 2) ui.bags[term] = bag().filter((x) => x !== c);
  persistSim();
};
act.variant = (v) => {
  const n = simulation().variants.length;
  config = n ? (config + Number(v) + n) % n : 0;
  persistSim();
};
act.unlock = (v) => {
  delete view.model.locks[v];
  persistSim();
};
function lockSection(c, key) {
  const s = view.model,
    old = { ...s.locks },
    count = s.rows.length - fixedRows().length;
  s.locks[c] = key;
  const candidate = simulation().variants.findIndex(
    (x) => x.rows.some((r) => r.code === c) && x.rows.length >= count,
  );
  if (candidate < 0) {
    s.locks = old;
    toast('다른 수업과 겹칩니다. 분반 고정을 먼저 해제하세요.');
  } else config = candidate;
  persistSim();
}
act.returnSearch = () => popup('과목 추가', searchPanel(), 'wide');
act.simAdd = () => {
  view.onlyTrack = false;
  query = '';
  more = 40;
  popup('과목 추가', searchPanel(), 'wide');
};
act.simPut = (c) => {
  const s = view.model;
  if (s.codes.length >= 10 || s.codes.some((x) => x === c || equivalent(x, c)))
    return toast('동일 과목이 있거나 10개를 모두 담았습니다.');
  s.codes.push(c);
  s.change = '';
  config = 0;
  dlg.close();
  persistSim();
};
act.apply = () => {
  const rows = simulation().variants[config]?.rows;
  if (!rows?.length) return;
  if (rows.some((r) => used(r.code) && (used(r.code).t !== term || used(r.code).status !== 'planned')))
    return toast('다른 학기의 계획 또는 이수 기록과 겹칩니다. 중복 과목을 빼 주세요.');
  const edits = rows.filter((r) => used(r.code) && used(r.code).code !== r.code);
  if (edits.length)
    return popup(
      '동일교과목 확인',
      tip('중복 학점을 막기 위해 원래 계획한 과목을 대체할지 확인하세요.') +
        edits.map((r) => line(h(name(used(r.code).code)) + ' → ' + h(name(r.code)))).join('') +
        actions(btn('취소', 'close'), mainBtn('계획 과목 교체', 'replacePlan')),
    );
  applyRows(rows);
  go(0);
  toast('선택한 분반을 계획에 반영했습니다.');
};
act.replacePlan = () => {
  const rows = simulation().variants[config]?.rows || [];
  for (const r of rows) {
    const old = used(r.code);
    if (old && old.code !== r.code && (old.t !== term || old.status !== 'planned'))
      return toast('다른 학기에 등록된 동일과목이 있습니다.');
  }
  for (const r of rows) {
    const old = used(r.code);
    if (old && old.code !== r.code) Object.assign(old, assignment(r.code, ui.pair, term));
  }
  act.apply();
};
act.changeDemo = () => {
  const s = view.model,
    r = s.rows[0];
  s.change = name(r.code) + ' ' + r.group + '반 · ' + (r.room || '강의실 미정') + ' → 가상 강의실 301호';
  persistSim();
};
function simSummary(rows) {
  const items = rows.map((r) => assignment(r.code, ui.pair, term)),
    t = tally(items);
  const split = new Map();
  for (const it of items) {
    const r = resolve(it),
      kind = r.slot === 4 ? '분류 미정' : r.slot === 2 ? '교양' : r.kind;
    if (r.credit) split.set(kind, (split.get(kind) || 0) + r.credit);
  }
  return (
    '<div class="strip"><b>시간표 예상 ' +
    t.total +
    '학점</b>' +
    [...split].map(([k, n]) => '<span>' + h(k) + ' ' + n + '학점</span>').join('') +
    (t.missing ? '학점 확인 필요 ' + t.missing + '건' : '') +
    '</div>'
  );
}
function friendExample(i) {
  const busy = new Set(),
    rows = [],
    codes = new Set();
  const pool = DB[tracks[(i + term + 3) % tracks.length]].courses
    .filter((r) => r.semester === semester())
    .map((r) => r.code);
  for (const code of [...pool, ...today()]) {
    if (codes.has(code)) continue;
    const r = optionsFor(code, term).find(
      (r) => r.slots && !blockedSection(r) && !r.slots.some((k) => busy.has(k)),
    );
    if (!r) continue;
    rows.push(r);
    codes.add(code);
    r.slots.forEach((k) => busy.add(k));
    if (rows.length === 4) break;
  }
  return rows;
}
act.simFriend = () => {
  const i = view.friend,
    active = d.friends.includes(i);
  const mine = view.model.rows,
    other = active ? friendExample(i) : [];
  const show = (rows) => (rows.length ? schedule(rows) : empty('표시할 수업이 없습니다.'));
  const blocks = mine.flatMap((r) => r.slots || []);
  const common = other.filter((r) => r.slots.some((s) => blocks.includes(s)));
  popup(
    terms[term] + ' 시간표 비교',
    friendTabs() +
      tip('현재 선택한 후보와 같은 학기의 가상 친구 시간표입니다.') +
      (active
        ? '<div class="two"><section><h3>' +
          friends[i] +
          '의 시뮬레이션 · 예시</h3>' +
          show(other) +
          '</section>'
        : '') +
      '<section class="mineSim"><h3>내 시뮬레이션 · 후보 ' +
      (mine.length ? config + 1 : 0) +
      '</h3>' +
      show(mine) +
      '</section>' +
      (active
        ? '</div>' + tip('함께 수업이 있는 시간대 · ' + (common.map((r) => h(r.time)).join(', ') || '없음'))
        : ''),
    'wide',
  );
};
act.bag = (c) => {
  const msg = addBag(c);
  if (msg) return toast(msg);
  draw();
};
act.unbag = (c) => {
  ui.bags[term] = bag().filter((v) => v !== c);
  update();
};
function results() {
  const simPick = g === 1 && p === 5,
    filter = simPick ? '' : view.kind || '';
  const q = trackKey(query.trim());
  const schoolWide = filter === '교양' || (q && !view.onlyTrack);
  const arr = [];
  for (const c of catalog.values()) {
    if (c.code.startsWith('SAMPLE') || (q && !trackKey(c.name + c.code).includes(q))) continue;
    const matching = c.rows.filter(
      (r) =>
        (schoolWide || r.track === d.track) &&
        (q || r.semester === semester()) &&
        (!filter || courseKind(r) === filter),
    );
    const liberal = schoolWide && (!filter || filter === '교양') ? c.liberal : null;
    const r =
      matching.find((x) => x.track === d.track && x.semester === semester()) ||
      matching.find((x) => x.track === d.track) ||
      matching.find((x) => x.semester === semester()) ||
      matching[0] ||
      liberal;
    if (!r || ((view.fromPlan || simPick) && !optionsFor(c.code).length)) continue;
    arr.push({ c, r });
  }
  if (q) arr.sort((a, b) => Number(b.r.track === d.track) - Number(a.r.track === d.track));
  const controls = `<div class="resultSummary"><span role="status">${schoolWide ? '전체 대학' : h(short(d.track))} · <b>${arr.length}과목</b> · 2026년 ${semester()}학기 분반</span>
 ${q && filter !== '교양' ? b(view.onlyTrack ? '전체 대학에서 찾기' : '선택 트랙만 보기', 'courseScope') : ''}</div>`;
  if (!arr.length)
    return (
      controls +
      `<div class="noMatches"><b>조건에 맞는 과목이 없어요</b>${btn('검색 조건 초기화', 'clearCourses')}</div>`
    );
  return (
    controls +
    arr
      .slice(0, more)
      .map(({ c, r }) => {
        const sections = optionsFor(c.code);
        const status = used(c.code);
        const pick = status
          ? stage(status)
          : simPick
            ? view.model.codes.includes(c.code)
              ? '선택됨'
              : btn('시간표에 담기', 'simPut', c.code)
            : (bag().includes(c.code)
                ? btn('장바구니에서 빼기', 'unbag', c.code)
                : btn('장바구니', 'bag', c.code)) + mainBtn('계획에 담기', 'plan', c.code);
        const kind = r.track ? courseKind(r) : r.kind || '교양';
        return `<div class="result courseResult">${line(
          '<div>' +
            b(h(c.name), 'info', c.code, 'courseTitle') +
            '<small>' +
            h(c.code) +
            ' · ' +
            h(r.credit == null ? '학점 미확인' : r.credit + '학점') +
            ' · ' +
            h(r.track || '교양') +
            ' · ' +
            h(kind) +
            (r.mutual ? ' · 상호인정' : '') +
            '</small></div>',
          pick,
        )}
 ${sections.length ? `<details><summary>분반 ${sections.length}개</summary>${sectionList(c.code)}</details>` : '<small>분반 미확인</small>'}</div>`;
      })
      .join('') +
    (more < arr.length ? btn('더 보기', 'more') : '')
  );
}
function searchPanel() {
  return `<div class="search courseSearch">${trSel()}${p === 6 || view.fromPlan ? sel('kind', [['', '전체 이수구분'], ...options(['전공기초', '전공필수', '전공선택', '교양'])], view.kind, '이수구분') : ''}${searchField('query', '과목명, 학수번호 검색', query)}</div><div id="results">${results()}</div>`;
}
function refreshResults() {
  const host = $('#results');
  host.innerHTML = results();
  host.scrollTop = 0;
}
act.courseScope = () => {
  view.onlyTrack = !view.onlyTrack;
  refreshResults();
};
act.clearCourses = () => {
  view.onlyTrack = false;
  view.kind = '';
  query = '';
  more = 40;
  const node = $('#query');
  node.value = '';
  if ($('#kind')) $('#kind').value = '';
  refreshResults();
  node.focus();
};
act.more = () => {
  more += 40;
  $('#results').innerHTML = results();
};
function sectionList(code, t = term) {
  return (
    optionsFor(code, t)
      .map((s) =>
        tip(
          h([s.group + '분반', s.teacher, s.time, s.room, s.location].join('　')) +
            (blockedSection(s) ? ' · 코드 확인 필요' : ''),
        ),
      )
      .join('') || empty('분반 정보 미확인')
  );
}
act.info = (code) => {
  const c = catalog.get(code);
  if (!c) return;
  const t = ui.items.find((i) => i.code === code)?.t ?? term;
  popup(
    h(c.name),
    courseWorkInfo(code) +
      tip(code + ' · 2026년 ' + ((t % 2) + 1) + '학기 · 강의정보 책자') +
      table(
        ['소속', '권장 학기', '이수구분', '학점'],
        c.rows.map((r) => [h(r.track), r.year + '-' + r.semester, h(r.kind), r.credit ?? '?']),
      ) +
      inlineAdvice(code, [d.track, ...ui.pair], t) +
      sectionList(code, t) +
      (g === 1 && p === 5 && dlg.querySelector('#query') ? btn('검색 결과로', 'returnSearch') : ' '),
  );
};

// study
const dated = (n = 0) => {
  const t = new Date(year, month - 1, day + n, 12);
  return [t.getFullYear(), t.getMonth() + 1, t.getDate()]
    .map((x) => ('0' + x).slice(x > 99 ? 1 : -2))
    .join('-');
};
const dow = () => (new Date(year, month - 1, day).getDay() + 6) % 7;
function liveRows(offset = 0) {
  const assigned = new Set(),
    rows = [];
  for (const [i, c] of today().entries()) {
    let r = optionsFor(c, nowTerm)
      .filter((o) => o.slots && !blockedSection(o) && !o.slots.some((k) => assigned.has(k)))
      .sort((a, b) => (a.slots[0] >> 0) - (b.slots[0] >> 0))[offset];
    if (!r) {
      const seed = Array.from({ length: 20 }, (_, j) => (j + 4 * offset) % 20)
        .map((t) => (t % 5) * 50 + 2 + Math.floor(t / 5) * 5)
        .find((s) => [s, s + 1, s + 2].every((k) => !assigned.has(k)));
      if (seed === undefined) continue;
      r = {
        code: c,
        slots: [seed, seed + 1, seed + 2],
        time: days[Math.floor(seed / 50)] + ' ' + Math.floor((seed % 50) / 2) + '교시',
        room: '가상 강의실 ' + (i + 1),
      };
    }
    rows.push(r);
    for (const k of r.slots) assigned.add(k);
  }
  return rows;
}
function taskList(limit = 100, code = '', date = when()) {
  const arr = d.todos.filter((t) => (!date || t.date === date) && (!code || t.code === code));
  return (
    arr
      .slice(0, limit)
      .map(
        (t) =>
          `<div class="todo">${b(ic(t.done ? 'CircleCheck' : 'Circle'), 'done', t.id, '', '완료 상태 변경') + b('<span><small>' + h(t.type) + ' · ' + h(t.code ? name(t.code) : t.date) + '</small><br>' + h(t.title) + '</span>', 'editTask', t.id, t.done ? 'done' : '') + b(ic('Trash2', 15), 'delTodo', t.id, '', '할 일 삭제')}</div>`,
      )
      .join('') || empty('등록된 할 일이 없습니다.')
  );
}
act.done = (id) => {
  const t = d.todos.find((x) => x.id === id);
  t.done = !t.done;
  update();
};
act.delTodo = (id) => {
  d.todos = d.todos.filter((x) => x.id !== id);
  update();
};
function taskEditor(code = '', x = {}) {
  popup(
    '할 일 등록',
    form(
      'task',
      choose('code', [['', '개인 일정'], ...today().map((c) => [c, name(c)])], x.code || code, '과목') +
        choose('type', options(['개인', '과제', '평가', '퀴즈', '토론', '수업']), x.type || '과제', '유형') +
        input('title', '할 일', x.title) +
        input('date', '날짜', x.date || when(), 'date'),
      '저장',
      x.id || '',
    ),
  );
}
act.editTask = (id) =>
  taskEditor(
    '',
    d.todos.find((x) => x.id === id),
  );
act.task = (v) => taskEditor(v);
act.fromPlan = (v) => taskEditor('', { title: v });
forms.task = (o, id) => {
  if (id)
    Object.assign(
      d.todos.find((t) => t.id === id),
      o,
    );
  else d.todos.unshift({ ...o, id: uid(), done: false });
  [year, month, day] = o.date.split('-').map(Number);
  finish('할 일을 저장했습니다.');
};
function cards(all = false) {
  const list = liveRows().filter(
    (r) =>
      all ||
      (r.slots.some((s) => Math.floor(s / 50) === dow()) &&
        year === 2026 &&
        (nowTerm % 2 ? [9, 10, 11, 12] : [3, 4, 5, 6]).includes(month)),
  );
  return list.length
    ? `<div class="cards">${list
        .map(({ code: c, time, room, teacher }, i) => {
          const ts = d.todos.filter((t) => t.code === c),
            pending = ts.filter((t) => !t.done);
          return `<article style="--ink:${colors[i % 4]}">${line('<strong>' + h(resolve(me().find((x) => x.code === c)).kind) + '</strong>', noteBtn(c))}${b(h(name(c)), 'course', today().indexOf(c), 'courseTitle')}<small>${h(time)}<br>${h(room)}　${h(teacher)}</small><div class="marks"><div>진행 과제<br><strong>${pending.length}건</strong></div><div>미출석<br><strong>${i % 2}회</strong></div></div>${['과제', '평가'].map((type) => line(type, ts.filter((t) => t.type === type && t.done).length + ' / ' + ts.filter((t) => t.type === type).length)).join('')}${g === 1 ? actions(btn('할 일 추가', 'task', c), btn('자료 보기', 'info', c)) : ''}</article>`;
        })
        .join('')}</div>`
    : empty('이날은 등록된 수업이 없습니다.');
}
function classes() {
  return `<section>${line(tabs(['오늘의 수업', '강의노트', '수업시간표'], tab, 'tab'), b(ic('CirclePlus', 15) + ' 친구는 뭐하지?', 'go', '1,2', 'muted'))}${!tab ? cards() : tab === 1 ? noteList() : schedule(liveRows(), true)}</section>`;
}
function reminders(single = false) {
  const main = `<section class="tasks">${line('<h3>' + ic('Bell') + ' 주요 일정</h3>', b(ic('ChevronLeft'), 'move', -1, '', '전날') + b(ic('ChevronRight'), 'move', 1, '', '다음 날'))}${b(month + '.' + day + '　' + h(calRows().join(' · ') || '등록된 일정이 없습니다.'), 'go', '1,1', 'event')}</section>`;
  const tasks = `<section>${line('<h3>' + ic('CalendarCheck') + ' To Do List</h3>', b('more 〉', 'go', '1,1', 'muted'))}${taskList(3)}</section>`;
  return single ? tasks + main : '<div>' + main + tasks + '</div>';
}
function home() {
  const job = `<div class="hero grad">${overview()}${line('<b>평점　' + (averageGrade(ui.items.filter(actual))?.toFixed(2) ?? '이수 전') + '</b>', btn('졸업관리', 'graduation'))}<div class="strip">${areaGoals()
    .map((goal, i) => {
      const gap = left(goal, tally(ui.items.filter(actual)).buckets[i]);
      return (
        '<span>' +
        labels()[i] +
        '　' +
        (i < 2 && !ui.pair[i] ? '트랙 선택 전' : gap ? gap + '학점 부족' : '학점 충족') +
        '</span>'
      );
    })
    .join(
      '',
    )}</div></div><div class="jobgrid"><section><h3>나의 포트폴리오</h3>${historyList(3)}<h3>최근 이력서</h3>${d.reports[0] ? b(h(d.reports[0].title), 'preview', d.reports[0].id) : btn('이력서 작성', 'newReport')}</section>${calendar()}${reminders(true)}</div>`;
  const now = `<section>${tabs(['교과현황', '비교과현황'], prog, 'prog')}${
    prog
      ? d.extras
          .filter((x) => x.term === nowTerm)
          .map((x) => line(h(x.title), x.date || '계획'))
          .join('') || empty('이번 학기 비교과 활동이 없습니다.') + btn('계획 추가', 'extra')
      : cards(true)
  }</section>`;
  const banner = `<div class="banner">${b('My Planning　<b>' + ui.items.filter(actual).length + ' / ' + ui.items.length + '</b> 과목 이수', 'go', '0') + b('이수학점　<b>' + total() + '</b>', 'go', '0,1') + b('Major Map 추천 →', 'go', '0,2') + b(robot + ' 내 프로필 분석 →', 'go', '3')}</div>`;
  return (
    (d.mode === 2
      ? job
      : `<div class="split hero">${d.mode ? classes() : mapPane()}${calendar()}</div><div class="split body">${d.mode ? now : classes()}${reminders()}</div>${d.mode ? banner : ''}`) +
    bottom()
  );
}
function study() {
  const c = today()[course],
    ts = d.todos.filter((t) => t.code === c);
  return `<div class="trio"><section>${title('2026년 ' + ((nowTerm % 2) + 1) + '학기')}${panel('수강 현황', line('교과목', today().length + '개') + line('수강 학점', tally(me()).total + '학점') + line('남은 할 일', d.todos.filter((t) => !t.done).length + '건'))}<h3>학습 요소별 진행</h3>${['과제', '퀴즈', '평가', '토론'].map((type) => line(type, d.todos.filter((x) => x.type === type && x.done).length + ' / ' + d.todos.filter((x) => x.type === type).length)).join('')}</section>
 <section>${classMenu()}</section><section>${line('<h2>' + h(name(c)) + '</h2>', noteBtn(c))}${tip(h(liveRows().find((x) => x.code === c)?.time) + ' · 가상 출석 기록')}${gauge(6, 7, '출석 6 / 7회', 3)}
 ${line('<h3>학습 할 일</h3>', btn('＋ 등록', 'task', c))}${taskList(20, c, '')}${actions(btn('강의노트 ' + d.journal.filter((x) => x.code === c).length, 'courseNotes', c), btn('교과별 분석', 'analysis', course))}</section></div>`;
}
act.graduation = () => {
  go(0, 1);
  view.grad = 1;
  draw();
};
function agenda() {
  const weekStart = -dow();
  return (
    line('<h2>' + when() + ' ' + days[dow()] + '요일</h2>', optionTabs('time', ['TO-DO LIST', 'TIMELINE'])) +
    (view.time
      ? `<div class="week">${Array.from(days, (t, i) => b(t + ' ' + dated(i + weekStart).slice(5), 'pickDate', dated(i + weekStart), i === dow() ? 'primary' : '')).join('')}</div>${schedule(liveRows(), true)}${Array.from(
          days,
          (t, i) => {
            const date = dated(i + weekStart),
              arr = [
                ...(d.events[date] || []),
                ...d.todos.filter((x) => x.date === date).map((x) => x.title),
              ];
            return arr.length ? line(b(date, 'pickDate', date), h(arr.join(' · '))) : '';
          },
        ).join('')}`
      : `<div class="todayLayout"><section>${title('오늘의 수업', actions(btn('〈', 'move', -1), btn('〉', 'move', 1)))}${cards()}</section><section>${line('<h3>오늘의 할 일</h3>', mainBtn('＋ 등록', 'task'))}${taskList()}</section></div>`) +
    `<div class="agenda"><div>${calendar()}</div><section><h3>개인 일정</h3>${calRows()
      .map((r, i) =>
        line(h(r), i < (d.events[when()] || []).length ? btn('삭제', 'delEvent', i) : '학사일정 예시'),
      )
      .join(
        '',
      )}${inline('event', '일정 추가')}<h3>미완료 계획</h3>${[...newItems().map((x) => name(x.code)), ...d.extras.filter((x) => !x.date).map((x) => x.title)].map((t) => line(h(t), btn('＋', 'fromPlan', t))).join('') || empty('미완료 계획 없음')}</section></div>`
  );
}
act.timeline = () => {
  go(1, 1);
  view.time = 1;
  draw();
};
act.pickDate = (v) => {
  [year, month, day] = v.split('-').map(Number);
  view.time = 0;
  draw();
};
forms.event = (o) => {
  (d.events[when()] ??= []).unshift(o.text);
  update();
};
act.delEvent = (v) => {
  d.events[when()].splice(+v, 1);
  update();
};
act.course = (v) => {
  course = +v;
  if (g < 0) {
    go(1);
    course = +v;
  }
  draw();
};
act.analysis = (v) => {
  go(2, 1);
  course = +v;
  draw();
};
function friendPanel() {
  const t = view.fr || 0;
  return (
    tabs(['친구요청현황', '친구목록', '친구검색'], t, 'friendTab') +
    (t === 2
      ? check('visible', '친구 검색에 나를 표시', d.visible) +
        inline('friendSearch', '이름 검색', '', view.friendQ || '')
      : '') +
    friends
      .map((f, i) => {
        const detail = tip(f + ' · 가상 학생 2026-0' + (i + 1));
        if (t === 0)
          return d.requests.includes(i)
            ? line(detail, btn('수락', 'accept', i) + btn('거절', 'reject', i))
            : d.sent.includes(i)
              ? line(detail, btn('요청 취소', 'cancelFriend', i))
              : '';
        if (t === 1)
          return d.friends.includes(i)
            ? line(detail, btn('공유 범위', 'accept', i) + btn('삭제', 'unfriend', i))
            : '';
        return f.includes(view.friendQ || '')
          ? line(
              detail,
              d.friends.includes(i)
                ? '친구'
                : d.sent.includes(i)
                  ? '요청 중'
                  : d.requests.includes(i)
                    ? btn('요청 확인', 'friendTab', 0)
                    : btn('친구 요청', 'sendFriend', i),
            )
          : '';
      })
      .join('') +
    tip('친구와 공유는 현재 브라우저에서만 시연합니다.')
  );
}
act.friends = () => {
  view.my = 1;
  view.fr = 1;
  my();
};
act.friendTab = (v) => {
  view.fr = +v;
  my();
};
forms.friendSearch = (o) => {
  view.friendQ = o.text;
  my();
};
act.accept = (v) =>
  popup(
    friends[v] + ' · 공유 범위',
    form(
      'accept',
      check('time', '수업시간표', d.access[v]?.time) +
        check('notes', '강의노트', d.access[v]?.notes) +
        check('plan', '학업계획', d.access[v]?.plan),
      '저장',
      v,
    ),
  );
forms.accept = (o, v) => {
  if (!d.friends.includes(+v)) d.friends.push(+v);
  d.requests = d.requests.filter((i) => i !== +v);
  d.access[v] = { time: !!o.time, notes: !!o.notes, plan: !!o.plan };
  update();
  act.friends();
};
act.sendFriend = (v) => {
  d.sent.push(+v);
  save();
  my();
};
act.reject = (v) => {
  d.requests = d.requests.filter((i) => i !== +v);
  save();
  my();
};
act.cancelFriend = (v) => {
  d.sent = d.sent.filter((i) => i !== +v);
  save();
  my();
};
act.unfriend = (v) => {
  d.friends = d.friends.filter((i) => i !== +v);
  delete d.access[v];
  view.friend = null;
  for (const x of [...d.journal, ...Object.values(d.sims)])
    x.shared = (x.shared || []).filter((i) => i !== +v);
  update();
  my();
};
const friendTabs = () =>
  actions(
    btn('내 시간표', 'selectFriend', ''),
    ...d.friends.map((i) => b(friends[i], 'selectFriend', i, view.friend === i ? 'primary' : 'outline')),
    btn('친구관리', 'friends'),
  );
function friendSchedules() {
  const i = view.friend;
  return (
    friendTabs() +
    (!d.friends.includes(i)
      ? `<div class="two"><section>${today()
          .map((c) => line(b(h(name(c)), 'info', c, 'courseTitle'), btn('약칭', 'nick', c)))
          .join(
            '',
          )}${mainBtn('친구에게 공유하기', 'share', 'time')}</section>${schedule(liveRows(), true)}</div>`
      : `<div class="two"><section><h3>${friends[i]}의 시간표 · 예시</h3>${schedule(liveRows(i + 1))}</section><section><h3>나의 시간표</h3>${schedule(liveRows(), true)}</section></div>`)
  );
}
act.selectFriend = (v) => {
  view.friend = v === '' ? null : +v;
  if (dlg.open) act.simFriend();
  else draw();
};
act.nick = (c) =>
  popup(
    '나의 시간표에만 표시할 약칭',
    form('nick', input('text', '약칭', d.nick[c] || name(c), 'text', false), '저장', c),
  );
forms.nick = (o, c) => {
  d.nick[c] = o.text;
  finish();
};
function shareTargets(id) {
  if (id === 'sim') return view.model.shared;
  if (id === 'time') return d.friends.filter((i) => d.access[i]?.time);
  return d.journal.find((x) => x.id === id)?.shared || [];
}
act.share = (id) =>
  popup(
    '친구에게 공유하기',
    form(
      'share',
      d.friends.map((i) => check('person', friends[i], shareTargets(id).includes(i), i)).join('') +
        (id === 'time' ? check('notes', '강의노트 함께 공유') : '') +
        tip('선택을 해제해 공유를 중단합니다. 실제로 전송되지 않습니다.'),
      '공유 설정 저장',
      id,
    ),
  );
forms.share = (o, id, fd) => {
  const people = fd.getAll('person').map(Number);
  if (id === 'time')
    for (const i of d.friends) {
      d.access[i].time = people.includes(i);
      if (o.notes && people.includes(i)) d.access[i].notes = true;
    }
  else if (id === 'sim') view.model.shared = people;
  else d.journal.find((x) => x.id === id).shared = people;
  finish('공유 범위를 저장했습니다.');
};

function noteCourses() {
  return ui.items
    .filter((i) => stage(i) !== '계획' && i.t === Number(view.noteTerm ?? nowTerm))
    .map((i) => i.code);
}
fields.noteTerm = (v) => {
  view.noteTerm = +v;
  view.noteCode = '';
  draw();
};
act.filterNotes = (v) => {
  view.noteCode = v;
  draw();
};
function noteList() {
  const notes = d.journal
    .filter(
      (x) =>
        g !== 1 ||
        p !== 3 ||
        ((x.term ?? ui.items.find((i) => i.code === x.code)?.t ?? nowTerm) === (view.noteTerm ?? nowTerm) &&
          (!view.noteCode || x.code === view.noteCode)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    notes
      .map((x) =>
        line(
          b(h(x.title), 'readNote', x.id, 'courseTitle'),
          h(name(x.code)) + ' · ' + x.date + (x.draft ? ' · 임시저장' : ''),
        ),
      )
      .join('') || empty('작성한 노트가 없습니다.') + btn('강의노트 작성', 'note')
  );
}
function notes() {
  return (
    line(
      '<h2>강의노트</h2>',
      actions(
        sel(
          'noteTerm',
          terms
            .map((s, i) => [i, s])
            .filter(([i]) => ui.items.some((x) => x.t === i && stage(x) !== '계획'))
            .reverse(),
          view.noteTerm ?? nowTerm,
          '수강 학기',
        ),
        mainBtn('노트 작성', 'note', view.noteCode || ''),
      ),
    ) +
    optionTabs('nt', ['과목별 보기', 'TIMELINE 보기', '친구 강의노트 보기']) +
    (view.nt === 2
      ? actions(...d.friends.map((i) => btn(friends[i], 'noteFriend', i))) +
        (d.friends.includes(view.noteFriend)
          ? noteCourses()
              .map((c) => line(b(h(name(c)) + ' 수업 정리', 'friendNote', c), when()))
              .join('')
          : empty('친구를 선택하세요.'))
      : (view.nt !== 1
          ? '<div class="cards noteCards">' +
            noteCourses()
              .map(
                (c, i) =>
                  `<article style="--ink:${colors[i % 4]}">${line(chip(resolve(ui.items.find((x) => x.code === c)).kind), btn('✎ 작성', 'note', c))}${b(h(name(c)), 'filterNotes', c, 'courseTitle')}<small>${d.journal.filter((x) => x.code === c && (x.term ?? ui.items.find((j) => j.code === c)?.t) === (view.noteTerm ?? nowTerm)).length}개 노트</small></article>`,
              )
              .join('') +
            '</div>' +
            line(
              '<h3>' + h(view.noteCode ? name(view.noteCode) : '학기 전체') + '</h3>',
              view.noteCode ? btn('전체 보기', 'filterNotes') : '',
            )
          : '') + noteList())
  );
}
act.noteFriend = (v) => {
  view.noteFriend = +v;
  draw();
};
act.friendNote = (c) =>
  popup(
    friends[view.noteFriend] + '의 노트',
    panel(h(name(c)), tip('실습 예제 다시 풀기 · 다음 시간에 팀별로 풀이 발표하기. 가상 공유 노트입니다.')),
  );
act.courseNotes = (c) => {
  go(1, 3);
  view.noteCode = c;
  draw();
};
act.note = (code, x = {}) => {
  const codes = x.id
    ? ui.items
        .filter(
          (i) =>
            stage(i) !== '계획' && i.t === (x.term ?? ui.items.find((j) => j.code === x.code)?.t ?? nowTerm),
        )
        .map((i) => i.code)
    : noteCourses();
  code = code || view.noteCode || codes[0];
  if (code && !codes.includes(code)) codes.push(code);
  popup(
    '강의노트 작성',
    form(
      'note',
      choose(
        'code',
        codes.map((c) => [c, name(c)]),
        code,
        '과목',
      ) +
        input(
          'date',
          '수업일',
          x.date ||
            (view.noteTerm != null && view.noteTerm !== nowTerm
              ? account.year + Math.floor(view.noteTerm / 2) + (view.noteTerm % 2 ? '-09-01' : '-03-01')
              : when()),
          'date',
        ) +
        input('title', '제목', x.title || name(code || today()[0])) +
        area('text', '강의 내용', x.text) +
        input('task', '수업 할 일 추가 (선택)', x.pending || '', 'text', false) +
        btn('임시저장', 'draft'),
      '저장',
      x.id || '',
    ),
    'wide',
  );
};
function writeNote(o, id, draft) {
  const x = d.journal.find((x) => x.id === id) || { id: uid(), shared: [] };
  Object.assign(x, {
    code: o.code,
    term: x.term ?? view.noteTerm ?? ui.items.find((i) => i.code === o.code)?.t ?? nowTerm,
    title: o.title,
    date: o.date,
    text: o.text,
    draft,
    pending: draft ? o.task : '',
  });
  if (!d.journal.includes(x)) d.journal.unshift(x);
  if (!draft && o.task)
    d.todos.unshift({ id: uid(), title: o.task, code: o.code, date: o.date, type: '수업', done: false });
  if (!draft && g === 1 && p === 3 && view.noteCode) view.noteCode = o.code;
  if (draft) {
    const f = dlg.querySelector('form');
    f.dataset.v = x.id;
    f.querySelector('button[type=button]').textContent = '임시저장 완료';
    update();
  } else finish('강의노트를 저장했습니다.');
}
act.draft = () => {
  const f = dlg.querySelector('form');
  if (f.reportValidity()) writeNote(Object.fromEntries(new FormData(f)), f.dataset.v, true);
};
forms.note = (o, id) => writeNote(o, id, false);
act.readNote = (id) => {
  const x = d.journal.find((x) => x.id === id);
  popup(
    h(x.title),
    tip(h(name(x.code)) + ' · ' + x.date) +
      panel(
        '수업일',
        actions(
          ...d.journal
            .filter((t) => t.code === x.code && (t.term ?? x.term) === x.term)
            .map((t) => btn(t.date, 'readNote', t.id)),
        ),
      ) +
      '<p>' +
      h(x.text) +
      '</p>' +
      actions(
        btn('수정', 'editNote', id),
        btn('삭제', 'delNote', id),
        mainBtn('친구에게 공유하기', 'share', id),
      ),
  );
};
act.editNote = (id) => {
  const x = d.journal.find((x) => x.id === id);
  act.note(x.code, x);
};
act.delNote = (id) => {
  d.journal = d.journal.filter((x) => x.id !== id);
  finish();
};
const sampleBook = (c) => name(c) + ' 수업자료집';
act.bookInfo = (c) =>
  popup(
    h(name(c)),
    panel(
      '강의계획서 · 교재 예시',
      line('주교재', h(sampleBook(c))) +
        line('부교재', '강의별 배포 자료') +
        tip('가상 교재입니다. 실제 강의계획서와 소장·대출 상태는 연동되지 않습니다.'),
    ) +
      (d.books[c] ? panel('직접 등록한 교재', h(d.books[c])) : '') +
      actions(
        btn('도서 등록·수정', 'editBook', c),
        anchor('https://hsel.hansung.ac.kr/data_data.mir', '학술정보관 검색'),
      ),
  );
function books() {
  const t = view.bookTerm ?? nowTerm;
  return (
    line(
      '<h2>강의교재</h2>',
      sel('bookTerm', terms.slice(0, nowTerm + 1), t, '학기') +
        anchor('https://hsel.hansung.ac.kr/data_data.mir', '학술정보관 소장자료 검색'),
    ) +
    tip(
      '학기별 가상 강의계획서에 연결한 예시 교재입니다. 실제 수업에서 확인한 교재를 직접 등록할 수 있습니다.',
    ) +
    '<div class="tiles">' +
    ui.items
      .filter((x) => x.t === t && stage(x) !== '계획')
      .map(({ code }) =>
        panel(
          h(name(code)),
          b(h(d.books[code] || sampleBook(code)), 'bookInfo', code, 'courseTitle') +
            tip(d.books[code] ? '직접 등록' : '가상 강의계획서 · 예시') +
            (d.books[code] ? anchor('https://hsel.hansung.ac.kr/data_data.mir', '도서관 검색') + '　' : '') +
            btn('도서 등록·수정', 'editBook', code),
        ),
      )
      .join('') +
    '</div>'
  );
}
act.editBook = (c) =>
  popup(h(name(c)), form('book', input('text', '주교재와 부교재', d.books[c] || ''), '저장', c));
forms.book = (o, c) => {
  d.books[c] = o.text;
  finish();
};
const programState = (r) =>
  r.apply.slice(0, 10) > research.programAsOf
    ? '신청 예정'
    : r.apply.slice(-10) < research.programAsOf
      ? '신청 마감'
      : '신청 중';
const programType = (r) =>
  /취업|직무|진로|창업|면접|기업/.test(r.title)
    ? '진로·취업'
    : /공모|대회|경진/.test(r.title)
      ? '공모·대회'
      : /어학|영어|외국|글로벌/.test(r.title)
        ? '글로벌'
        : '기타 활동';
act.searchProgram = (v) => {
  view.pq = v;
  draw();
};
function curriculum() {
  const progs = research.programs
    .map((r, i) => ({ ...r, i }))
    .filter((r) => !view.saved || d.activities.includes(r.url))
    .filter(
      (r) =>
        (r.title + r.organizer).includes(view.pq || '') &&
        (!view.org || view.org === r.organizer) &&
        (!view.programState || programState(r) === view.programState) &&
        (!view.programType || programType(r) === view.programType),
    );
  return (
    line('<h2>교육과정 조회</h2>', optionTabs('catalog', ['비교과 프로그램', '개설과목'])) +
    (view.catalog
      ? line(
          tmSel(),
          btn('학업계획 보기', 'go', '0') + mainBtn('시간표 시뮬레이션 (' + bag().length + ')', 'go', '1,5'),
        ) + searchPanel()
      : actions(
          sel(
            'org',
            [['', '전체 주관 부서'], ...options([...new Set(research.programs.map((r) => r.organizer))])],
            view.org,
            '주관 부서',
          ),
          sel(
            'programState',
            [['', '전체 신청상태'], ...options(['신청 중', '신청 예정', '신청 마감'])],
            view.programState,
            '신청상태',
          ),
          sel(
            'programType',
            [['', '전체 유형'], ...options([...new Set(research.programs.map(programType))])],
            view.programType,
            '유형',
          ),
          check('saved', '관심만', view.saved),
        ) +
        form('pq', input('text', '프로그램 검색', view.pq || '', 'search', false), '조회', '', 'inline') +
        actions(
          '추천 키워드',
          ...['진로', '취업', '공모', '창업', '학습', '특강', '교육', '영어', '상담', '멘토링']
            .filter((k) => research.programs.some((r) => r.title.includes(k)))
            .slice(0, 5)
            .map((k) => btn(k, 'searchProgram', k)),
          btn('전체', 'searchProgram'),
        ) +
        tip(
          research.programAsOf +
            ' 기준 · 제목으로 유형을 분류한 예시입니다. 신청기간과 자격은 원문에서 확인하세요.',
        ) +
        panel('추천 프로그램 · 트랙 연계 예시', programBtn(pathOf.get(d.track).program)) +
        table(
          ['프로그램', '주관', '유형', '신청상태', '신청기간', '포인트'],
          progs.map((r) => [
            programBtn(research.programs[r.i]),
            h(r.organizer),
            programType(r),
            programState(r),
            h(r.apply),
            r.points,
          ]),
        ))
  );
}
const programBtn = (r) => (r ? b(h(r.title), 'post', research.programs.indexOf(r), 'courseTitle') : '');
act.post = (i) => {
  const r = research.programs[i];
  popup(
    '비교과 프로그램',
    panel(
      h(r.title),
      tip(h(r.organizer) + ' · ' + r.points + 'pt') +
        tip('신청 ' + h(r.apply) + '<br>운영 ' + h(r.run)) +
        anchor(r.url, '한성대 원문 확인'),
    ) +
      actions(
        btn(d.activities.includes(r.url) ? '관심 해제' : '관심 등록', 'star', i),
        mainBtn('비교과 계획 추가', 'extra', i),
      ),
  );
};
act.star = (i) => {
  const url = research.programs[i].url;
  d.activities = d.activities.includes(url)
    ? d.activities.filter((x) => x !== url)
    : d.activities.concat(url);
  update();
  act.post(i);
};
forms.pq = (o) => {
  view.pq = o.text;
  draw();
};
act.qCourse = (v) => {
  view.qCourse = v;
  draw();
};
function qna() {
  const list = d.qa.filter(
    (q) =>
      (!view.qCourse || view.qCourse === q.code) &&
      (!view.questions || today().includes(q.code) === (view.questions === 1)),
  );
  const section = (title, rows) =>
    panel(
      title,
      rows
        .map((q) =>
          line(
            b(h(q.title), 'readQ', q.id, 'courseTitle'),
            h(name(q.code)) + ' · 조회 ' + q.views + ' · 답변 ' + q.answers.length,
          ),
        )
        .join('') || empty('등록된 질문이 없습니다.'),
    );
  const courses = ui.items.filter(
    (x) =>
      stage(x) !== '계획' && (!view.questions || stage(x) === (view.questions === 1 ? '수강 중' : '이수')),
  );
  return (
    title('묻고 답하기', mainBtn('질문하기', 'question')) +
    tip('가상 익명 게시판 · 첨부는 파일명만 기록됩니다.') +
    tabs(['전체', '수강 중인 수업', '과거 수업'], view.questions || 0, 'qPeriod') +
    actions(
      btn('전체 과목', 'qCourse'),
      ...courses.map((x) =>
        b(h(name(x.code)), 'qCourse', x.code, x.code === view.qCourse ? 'primary' : 'outline'),
      ),
    ) +
    section(
      '내가 한 질문',
      list.filter((q) => !q.sample),
    ) +
    '<div class="two">' +
    section('많이 본 질문', [...list].sort((a, b) => b.views - a.views).slice(0, 5)) +
    section('최신 질문', list.slice(0, 5)) +
    '</div>'
  );
}
act.qPeriod = (v) => {
  view.questions = +v;
  view.qCourse = '';
  draw();
};
act.question = (id) => {
  const q = d.qa.find((q) => q.id === id) || {};
  popup(
    '질문 작성',
    form(
      'question',
      choose(
        'code',
        ui.items.filter((i) => stage(i) !== '계획').map((i) => [i.code, name(i.code)]),
        q.code || view.qCourse,
        '수업',
      ) +
        input('title', '제목', q.title) +
        area('text', '질문 내용', q.text) +
        '<input name="file" type="file" aria-label="파일명 첨부">',
      '저장',
      id,
    ),
  );
};
forms.question = (o, id) => {
  const q = d.qa.find((x) => x.id === id) || { id: uid(), answers: [], comments: [], views: 0 };
  Object.assign(q, { title: o.title, code: o.code, text: o.text, file: o.file?.name || q.file || '' });
  if (!id) d.qa.unshift(q);
  finish();
};
act.readQ = (id) => {
  const q = d.qa.find((x) => x.id === id);
  q.views++;
  save();
  popup(
    h(q.title),
    tip(h(name(q.code)) + ' · 익명') +
      '<p>' +
      h(q.text) +
      '</p>' +
      tip(h(q.file)) +
      (q.sample
        ? tip('가상 학생의 예시 질문입니다.')
        : actions(btn('수정', 'question', id), btn('삭제', 'delQ', id))) +
      panel(
        '답변',
        q.answers.map((t) => '<p>' + h(t) + '</p>').join('') + inline('answer', '답변 작성', id),
      ) +
      panel(
        '댓글',
        q.comments.map((t) => '<p>' + h(t) + '</p>').join('') + inline('comment', '댓글 남기기', id),
      ),
  );
};
act.delQ = (id) => {
  d.qa = d.qa.filter((x) => x.id !== id);
  finish();
};
for (const [key, slot] of [
  ['answer', 'answers'],
  ['comment', 'comments'],
])
  forms[key] = (o, id) => {
    const q = d.qa.find((x) => x.id === id);
    q[slot].push(o.text);
    q.views--;
    update();
    act.readQ(id);
  };
function support() {
  return [study, agenda, friendSchedules, notes, books, simulator, curriculum, qna][p]();
}

// report
const grades = ['A0', 'B+', 'A+', 'B0', 'A0'];
const grade = (i) => grades[ui.items.indexOf(i) % grades.length];
const legend = '<div class="legend">● 나　<span>● 평균</span>　<em>● 우수그룹</em></div>';
function classMenu() {
  return today()
    .map((c, i) =>
      b(
        h(name(c)) + '　<small>' + ((d.messages[c] || []).length || '') + '</small>',
        'classPick',
        i,
        'pick ' + (course === i ? 'selected' : ''),
      ),
    )
    .join('');
}
act.classPick = (v) => {
  course = +v;
  draw();
};
const benchmark = [82, 75, 68, 76, 38, 69, 73, 48];
const stats = (i, w) =>
  [96, 82, 90, 76, 58, 89, 90, 66].map((n, j) => n - (((i + 1) * 7 + w * (j + 1)) % 23));
const mean = (xs) => Math.round(xs.reduce((a, b) => a + b, 0) / xs.length);
const bars = (names, vals) =>
  names.map((s, i) => line(h(s), `<progress value="${vals[i]}" max="100"></progress> ${vals[i]}%`)).join('');
const measures = ['출결', '과제', '학습자료', '퀴즈·평가', '토론', '접속', '동영상', '게시글'];
const weekSel = () =>
  sel(
    'week',
    Array.from({ length: 15 }, (_, i) => [i + 1, i + 1 + '주차']),
    week,
    '주차',
  );
function trends() {
  const idx = view.metric || 0;
  const series = Array.from({ length: 15 }, (_, i) =>
    p ? stats(course, i + 1)[idx] : mean(today().map((_, j) => stats(j, i + 1)[idx])),
  );
  const lines = [
    series,
    series.map((_, i) => benchmark[idx] + (i % 4)),
    series.map((_, i) => Math.min(100, benchmark[idx] + 15 + (i % 5))),
  ];
  return panel(
    '주차별 학습 활용도',
    optionTabs('metric', measures) +
      legend +
      `<svg viewBox="0 0 460 220" class="radar" role="img" aria-label="${measures[idx]} · ${week}주차 내 점수 ${series[week - 1]}"><g font-size="11" fill="#838c98">${[0, 25, 50, 75, 100].map((y) => '<path stroke="#e7ecf3" d="M31 ' + (185 - y * 1.65) + 'h410"/><text x="4" y="' + (189 - y * 1.65) + '">' + y + '</text>').join('')}${series.map((_, i) => '<text x="' + (29 + i * 29) + '" y="207">' + (i + 1) + '</text>').join('')}</g>${lines.map((arr, j) => '<polyline fill="none" stroke="' + ['#ff7641', '#408dfe', '#9566d8'][j] + '" stroke-width="2.3" points="' + arr.map((t, i) => [34 + 29 * i, 185 - t * 1.65].join(',')).join(' ') + '"/>').join('')}<circle cx="${34 + 29 * (week - 1)}" cy="${185 - series[week - 1] * 1.65}" r="5" fill="#ff7641"/></svg>` +
      tip(week + '주차 · ' + measures[idx] + ' ' + series[week - 1] + '점 · 가상 주차별 점수') +
      btn('측정 방식', 'metricHelp'),
  );
}
act.metricHelp = () =>
  popup(
    '측정 방식',
    tip(
      '과목·주차·학습 요소별로 100점 만점의 가상 점수를 생성합니다. 종합 화면은 수강 과목의 산술평균입니다. 중앙대 내부 분석식이나 학생의 실제 기록을 사용하지 않습니다.',
    ),
  );
function pattern() {
  const colors = ['#3f82ef', '#856be6', '#21b9b8', '#ff966c'],
    labels = ['자료 열람형', '실습형', '참여형', '복습형'],
    counts = [0, 0, 0, 0];
  for (let w = 1; w <= week; w++) counts[(w + Math.floor(w / 3) + course) % 4]++;
  let sum = 0;
  const parts = counts.map((n, i) => {
    let from = sum;
    sum += (n / week) * 360;
    return colors[i] + ' ' + from + 'deg ' + sum + 'deg';
  });
  return panel(
    '학습 유형',
    `<div class="pieWrap"><div class="pie" style="background:conic-gradient(${parts.join(',')})"></div><div>${labels.map((l, i) => '<p><span style="color:' + colors[i] + '">●</span> ' + l + ' ' + counts[i] + '주</p>').join('')}</div></div>` +
      tip('1~' + week + '주차의 모의 학습 유형 분포'),
  );
}
function analytics() {
  const code = today()[course],
    xs = stats(course, week),
    avg = measures.map((_, i) => mean(today().map((c, j) => stats(j, week)[i])));
  const plot = (v) =>
    legend +
    radar(v) +
    tip(
      measures[v.indexOf(Math.min(...v))] + ' 활동이 상대적으로 낮습니다. 미완료된 항목을 먼저 확인하세요.',
    );
  const logs = () =>
    panel(
      '접속 현황',
      tip('주차별 요일·시간대별 e-Class 접속 횟수') +
        table(
          ['시간대', ...Array.from(days)],
          ['오전', '오후', '저녁'].map((t, i) => [
            t,
            ...Array.from(days, (_, j) => {
              const n = (i * 2 + week + j * 3 + course) % 8;
              return `<span class="heat" style="background:rgba(255,116,65,${n / 10})">${n}</span>`;
            }),
          ]),
        ),
    );
  const head = line('<h2>' + menus[2][p] + '　<small>가상 e-Class 기록</small></h2>', weekSel());
  if (!p)
    return (
      head +
      '<div class="two">' +
      panel('학습 몰입도', plot(avg)) +
      trends() +
      pattern() +
      panel(
        '과목별 분석',
        today()
          .map((c, i) => line(b(h(name(c)), 'analysis', i, 'courseTitle'), mean(stats(i, week)) + '점 〉'))
          .join(''),
      ) +
      logs() +
      panel('학습활동 종합현황', bars(measures, avg)) +
      '</div>'
    );
  const tab = optionTabs('an', [
    '종합분석',
    '학습활동 현황',
    '접속현황',
    '학습몰입도',
    '토론 및 상호작용',
    'e-Notice',
  ]);
  const views = [
    () =>
      plot(xs) +
      trends() +
      pattern() +
      panel('학습유형', tip('주차별 학습자료 열람과 과제 활동을 비교하세요.') + bars(measures, xs)),
    () =>
      panel('학습 요소별 진행률', bars(measures, xs)) +
      line('<h3>미완료 과제</h3>', btn('할 일 추가', 'task', code)) +
      taskList(20, code, ''),
    logs,
    () =>
      panel(
        '주차별 학습몰입도',
        actions(
          ...Array.from({ length: 15 }, (_, i) =>
            b(i + 1 + '주', 'week', i + 1, week === i + 1 ? 'primary' : 'outline'),
          ),
        ) +
          bars(measures, xs) +
          tip('가상 진단 · ' + (mean(xs) >= 74 ? '우수' : '보통')),
      ),
    () => discussion(code),
    () => messages(code),
  ];
  return (
    head +
    `<div class="analysis"><aside>${classMenu()}</aside><section>${tab}<h3>${h(name(code))} · ${week}주차</h3>${views[view.an || 0]()}</section></div>`
  );
}
function discussion(code) {
  const subjects = [
    ['팀 프로젝트 역할 분담', '협업', '역할', '소통'],
    ['실습 사례 분석', '설계', '데이터', '서비스'],
    ['발표 피드백', '발표', '토론', '개선'],
  ];
  const i = view.topic || 0,
    topic = subjects[i],
    data = stats(course + i, week);
  return (
    panel(
      '토론 선택',
      subjects
        .map(([s], j) =>
          line(
            b(week + '주차 · ' + h(name(code)) + ' · ' + s, 'topic', j, i === j ? 'primary' : 'outline'),
            3 + ((week + j) % 5) + '개 게시글',
          ),
        )
        .join(''),
    ) +
    panel(
      topic[0],
      '<div class="cloud">' +
        topic
          .slice(1)
          .map((k, j) => b(k, 'discussionWord', j, 'w' + j))
          .join('') +
        '</div>' +
        tip(
          '가상 토론 · ' +
            topic[1 + (view.discussionWord || 0)] +
            ' 관련 발언 ' +
            (1 + ((week + course + i + (view.discussionWord || 0)) % 3)) +
            '회',
        ) +
        table(
          ['주차', '기여도', '인기도', '활동 순위'],
          [[week, data[4] + '점', data[2] + '점', 1 + ((week + course + i) % 9) + '위']],
        ),
    )
  );
}
act.topic = (v) => {
  view.topic = +v;
  view.discussionWord = 0;
  draw();
};
act.discussionWord = (v) => {
  view.discussionWord = +v;
  draw();
};
act.week = (v) => {
  week = +v;
  draw();
};
function historyList(limit = 100) {
  const rows = [...d.portfolio].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
  return (
    rows
      .map((x) =>
        line(
          '<div><small>' + h(x.date) + ' · ' + h(x.kind) + '</small><p>' + h(x.title) + '</p></div>',
          limit === 100 ? btn('수정', 'record', x.id) + btn('삭제', 'delRecord', x.id) : '',
        ),
      )
      .join('') || empty('작성한 활동이 없습니다.')
  );
}
function profileTimeline() {
  const entries = terms.slice(0, nowTerm + 1).flatMap((t, i) => {
    const rows = ui.items.filter((x) => x.t === i && stage(x) !== '계획');
    if (!rows.length) return [];
    const avg = averageGrade(rows.filter(actual));
    return [
      {
        date: Number(account.year) + Math.floor(i / 2) + (i % 2 ? '-09-01' : '-03-01'),
        body: line(
          btn(t, 'inspect', i),
          tally(rows).total + '학점 · ' + (avg == null ? '수강 중' : '평점 ' + avg.toFixed(2)),
        ),
      },
    ];
  });
  for (const x of d.portfolio)
    entries.push({ date: x.date, body: line(btn(h(x.title), 'record', x.id), h(x.kind)) });
  return panel(
    'TIMELINE',
    tip('학기 시작월과 활동일 순으로 표시합니다.') +
      entries
        .sort((a, b) => b.date.localeCompare(a.date))
        .map((x) => '<small>' + h(x.date.slice(0, 7)) + '</small>' + x.body)
        .join(''),
  );
}
function profile() {
  const n = view.pf || 0;
  const list = ui.items
    .filter((i) => !valTab || stage(i) === ['', '이수', '수강 중', '계획'][valTab])
    .sort(byTime);
  const done = d.portfolio.filter((x) => x.kind === '비교과 프로그램');
  const body = [
    () =>
      optionTabs('profileView', ['요약', 'TIMELINE']) +
      (view.profileView ? profileTimeline() : overview() + panel('나의 활동', historyList(4))),
    () =>
      panel(
        '기본정보',
        line(avatar() + ' ' + account.name, btn('사진 변경', 'photo')) +
          line('학번', account.year + '학번 · 예시') +
          line('소속', state.unit) +
          line('학적', '재학 · ' + terms[nowTerm]),
      ),
    () =>
      line('<h3>상세 이수내역</h3>', sel('stage', ['전체', '이수', '수강 중', '계획'], valTab, '이수 상태')) +
      table(
        ['학기', '구분', '과목', '학점', '예시 성적', '상태'],
        list.map((x) => [
          terms[x.t],
          resolve(x).kind,
          b(h(name(x.code)), 'info', x.code),
          resolve(x).credit ?? '?',
          actual(x) ? grade(x) : '—',
          stage(x),
        ]),
      ),
    () =>
      panel(
        '비교과 · ' + points() + 'pt',
        done.map((x) => line(h(x.title), h(x.date))).join('') || empty('완료한 비교과 프로그램 없음'),
      ) + btn('비교과 프로그램 조회', 'go', '1,6'),
    () =>
      panel(
        '다전공 현황',
        ui.pair
          .map((t, i) => line(i + 1 + '트랙 · ' + t, tally(ui.items.filter(actual)).buckets[i] + '학점 이수'))
          .join('') || empty('트랙 선택 전'),
      ) + req(),
    () =>
      panel(
        '역량 현황 · 예시',
        bars(['기초역량', '전공역량', '직무역량'], [76, 65, 51]) +
          tip('한성대의 실제 인증 결과와 연동되지 않았습니다.'),
      ),
    () => line('<h2>학생활동</h2>', mainBtn('등록하기', 'record')) + historyList(),
  ];
  return (
    optionTabs('pf', ['요약정보', '기본정보', '교과', '비교과', '다전공', '역량', '학생활동']) + body[n]()
  );
}
act.quickRecord = (v) => act.record('', v);
act.record = (id, kind) => {
  const x = d.portfolio.find((r) => r.id === id) || {};
  popup(
    '학생활동 등록',
    form(
      'record',
      choose('kind', options(kinds), x.kind || kind, '구분') +
        input('title', '활동명', x.title) +
        input('date', '활동일', x.date || when(), 'date') +
        area('text', '내용과 나의 역할', x.text, false),
      '저장',
      id,
    ),
  );
};
forms.record = (o, id) => {
  const x = d.portfolio.find((r) => r.id === id);
  if (x) Object.assign(x, o);
  else d.portfolio.unshift({ ...o, id: uid() });
  finish('학생활동을 저장했습니다.');
};
act.delRecord = (id) => {
  d.portfolio = d.portfolio.filter((x) => x.id !== id);
  finish();
};
const reportFields = ['기본정보', '교과 이력', '비교과 및 학생활동', '자기소개서'];
function reports() {
  return (
    line('<h2>포트폴리오 Report</h2>', mainBtn('추가하기 ＋', 'newReport')) +
    '<div class="tiles">' +
    b(ic('CirclePlus', 28) + ' 이력서 추가하기', 'newReport', '', 'blank') +
    d.reports
      .map((r) =>
        panel(
          h(r.title),
          tip(r.date + ' · ' + (r.visible ? '공개' : '비공개')) +
            actions(
              btn('수정', 'newReport', r.id),
              btn('삭제', 'deleteReport', r.id),
              btn('고유 URL', 'link', r.id),
              r.token ? btn(r.visible ? '비공개 전환' : '공개 전환', 'visibility', r.id) : '',
              mainBtn('인쇄 미리보기', 'preview', r.id),
            ),
        ),
      )
      .join('') +
    '</div>' +
    line('<h2>자기소개서</h2>', btn('새로 작성', 'essay')) +
    d.essays
      .map((x) => line(h(x.title), btn('수정', 'essay', x.id) + btn('삭제', 'delEssay', x.id)))
      .join('') +
    tip('공유 주소는 같은 브라우저에서만 열립니다. 실제 개인정보는 입력하지 마세요.')
  );
}
act.essay = (id) => {
  const x = d.essays.find((r) => r.id === id) || {};
  popup(
    '자기소개서',
    form('essay', input('title', '제목', x.title) + area('text', '자기소개', x.text), '저장', id),
  );
};
forms.essay = (o, id) => {
  if (id)
    Object.assign(
      d.essays.find((r) => r.id === id),
      o,
    );
  else d.essays.unshift({ ...o, id: uid() });
  finish();
};
act.delEssay = (id) => {
  d.essays = d.essays.filter((x) => x.id !== id);
  finish();
};
const bioParts = ['사진', '이름', '소속', '학번', '트랙'];
const courseKey = (x) => x.t + '-' + x.code;
function reportPicker(r) {
  const checked = (key, v) => !r[key] || r[key].includes(v);
  const list = [
    bioParts.map((k, i) => check('bio', k, checked('bio', String(i)), i)).join(''),
    ui.items
      .filter(actual)
      .sort(byTime)
      .map((x) =>
        check('courses', terms[x.t] + ' · ' + name(x.code), checked('courses', courseKey(x)), courseKey(x)),
      )
      .join('') || tip('이수한 과목이 없습니다.'),
    d.portfolio
      .map((x) => check('activity', x.kind + ' · ' + x.title, checked('activities', x.id), x.id))
      .join('') || tip('학생활동에서 기록을 추가하세요.'),
    choose(
      'essay',
      [['', '자기소개서 선택'], ...d.essays.map((x) => [x.id, x.title])],
      r.essay,
      '자기소개서',
    ),
  ];
  const on = (i) => checked('fields', String(i));
  return (
    '<div class="reportEditor"><div>' +
    reportFields
      .map(
        (k, i) =>
          '<div data-area="' +
          i +
          '" ' +
          (on(i) ? '' : 'hidden') +
          '>' +
          panel(
            k,
            (i < 3 ? actions(btn('전체 선택', 'reportAll', i), btn('전체 해제', 'reportNone', i)) : '') +
              list[i],
          ) +
          '</div>',
      )
      .join('') +
    '</div><aside><b>공개할 영역</b>' +
    reportFields.map((k, i) => check('field', k, on(i), i)).join('') +
    '</aside></div>'
  );
}
function reportChecks(i, on) {
  dlg.querySelectorAll('[data-area="' + i + '"] input').forEach((x) => (x.checked = on));
}
act.reportAll = (i) => reportChecks(i, true);
act.reportNone = (i) => reportChecks(i, false);
act.loadReport = () => {
  const f = dlg.querySelector('form'),
    r = d.reports.find((x) => x.id === f.elements.source.value);
  if (!r) return toast('불러올 이력서를 선택하세요.');
  f.querySelector('.reportEditor').outerHTML = reportPicker(r);
  f.elements.intro.value = r.intro || '';
  toast('소개와 공개 항목을 불러왔습니다.');
};
act.newReport = (id) => {
  const r = d.reports.find((x) => x.id === id) || {};
  const others = d.reports.filter((x) => x.id !== id);
  popup(
    '포트폴리오 Report 만들기',
    form(
      'report',
      input('title', 'Report 제목', r.title) +
        (others.length
          ? actions(
              choose(
                'source',
                [['', '기존 이력서 선택'], ...others.map((x) => [x.id, x.title])],
                '',
                '기존 이력서',
              ),
              btn('불러오기', 'loadReport'),
            )
          : '') +
        area('intro', '지원 직무와 소개', r.intro, false) +
        tip('제목과 소개는 항상 표시됩니다. 체크한 영역에서 선택한 항목만 인쇄와 공유에 포함됩니다.') +
        reportPicker(r),
      '저장',
      id,
    ),
    'wide',
  );
};
forms.report = (o, id, fd) => {
  const r = d.reports.find((x) => x.id === id) || { id: uid(), visible: false };
  Object.assign(r, {
    title: o.title,
    intro: o.intro,
    essay: o.essay,
    activities: fd.getAll('activity'),
    bio: fd.getAll('bio'),
    courses: fd.getAll('courses'),
    fields: fd.getAll('field'),
    date: when(),
  });
  d.reports = [r, ...d.reports.filter((x) => x.id !== r.id)];
  if (r.token) writeShare(r, r.id);
  save();
  go(3, 2);
};
act.deleteReport = (id) => {
  const r = d.reports.find((x) => x.id === id);
  if (r.token) localStorage.removeItem(astral + 'public-' + r.token);
  d.reports = d.reports.filter((x) => x !== r);
  finish();
};
function resume(r) {
  const has = (i) => r.fields.includes('' + i),
    essay = d.essays.find((x) => x.id === r.essay);
  const bio = [
    () => avatar(),
    () => '<b>' + h(account.name) + '</b>',
    () => h(state.unit),
    () => h(account.year) + '학번',
    () => h(ui.pair.join(' / ')),
  ]
    .filter((_, i) => !r.bio || r.bio.includes(String(i)))
    .map((f) => f())
    .filter(Boolean);
  return `<div class="resume"><h1>${h(r.title)}</h1><p>${h(r.intro)}</p>
 ${has(0) ? '<p>' + bio.join('　') + '</p>' : ''}
 ${
   has(1)
     ? '<h2>교과 이력</h2>' +
       table(
         ['학기', '과목', '학점'],
         ui.items
           .filter((x) => actual(x) && (!r.courses || r.courses.includes(courseKey(x))))
           .sort(byTime)
           .map((x) => [terms[x.t], h(name(x.code)), resolve(x).credit ?? '?']),
       )
     : ''
 }
 ${
   has(2)
     ? '<h2>학생활동</h2>' +
       d.portfolio
         .filter((x) => r.activities.includes(x.id))
         .map((x) => line('<div><b>' + h(x.title) + '</b><p>' + h(x.text) + '</p></div>', h(x.date)))
         .join('')
     : ''
 }
 ${has(3) && essay ? '<h2>' + h(essay.title) + '</h2><p>' + h(essay.text) + '</p>' : ''}</div>`;
}
act.preview = (id) =>
  popup(
    '인쇄 미리보기',
    resume(d.reports.find((x) => x.id === id)) + mainBtn('A4 인쇄', 'print'),
    'wide print',
  );
act.print = () => window.print();
function writeShare(r, id) {
  const key = astral + 'public-' + r.token;
  if (!r.visible) {
    localStorage.removeItem(key);
    return;
  }
  const out =
    id === 'sim'
      ? { type: 'sim', rows: r.rows.map(({ code, room, time, slots }) => ({ code, room, time, slots })) }
      : { type: 'report', html: resume(r) };
  localStorage.setItem(key, JSON.stringify(out));
}
function sharedPage() {
  $('header').innerHTML = '';
  document.body.className = 'sub';
  const data = read('public-' + location.hash.slice(6));
  $('main').innerHTML =
    '<div class="content"><h3>한성대학교 e-Advisor · 로컬 공유</h3><div id="shared"></div></div>';
  if (!data) return ($('#shared').innerHTML = empty('비공개이거나 만료된 주소입니다.'));
  if (data.type === 'sim') $('#shared').innerHTML = schedule(data.rows);
  else {
    const frag = new DOMParser().parseFromString(data.html, 'text/html');
    for (const el of [...frag.body.querySelectorAll('*')]) {
      if (
        !['DIV', 'H1', 'H2', 'B', 'P', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'BR'].includes(
          el.nodeName.toUpperCase(),
        )
      ) {
        el.remove();
        continue;
      }
      for (const attr of [...el.attributes])
        if (
          attr.name !== 'class' &&
          !(el.tagName === 'IMG' && attr.name === 'src' && attr.value.startsWith('data:image/jpeg;base64,'))
        )
          el.removeAttribute(attr.name);
    }
    $('#shared').replaceChildren(...frag.body.childNodes);
  }
  $('main')
    .querySelectorAll('button')
    .forEach((b) => (b.disabled = true));
}
const shareItem = (id) => (id === 'sim' ? view.model : d.reports.find((r) => r.id === id));
act.link = (id) => {
  const r = shareItem(id);
  if (!r.token) {
    r.token = uid();
    r.visible = true;
    writeShare(r, id);
    update();
  }
  const url = location.href.split('#')[0] + '#view/' + r.token;
  popup(
    '로컬 공유 주소',
    tip('같은 브라우저에서만 열립니다. 외부로 전송되지 않습니다.') +
      `<input id="url" readonly value="${h(url)}">` +
      actions(
        btn('복사', 'copy'),
        anchor(url, '미리보기'),
        btn(r.visible ? '공유 중지' : '공유 재개', 'visibility', id),
      ),
  );
};
act.copy = async () => {
  const el = $('#url');
  el.select();
  try {
    await navigator.clipboard.writeText(el.value);
    el.select();
    el.insertAdjacentText('afterend', ' 복사 완료');
  } catch {
    el.select();
  }
};
act.visibility = (id) => {
  const r = shareItem(id);
  r.visible = !r.visible;
  writeShare(r, id);
  finish(r.visible ? '공유를 재개했습니다.' : '공유를 중지했습니다.');
};
const steps = ['나의 가치관', '나의 목표', '나의 계획', '커리어 방향', '역량 개발', '사회 진출'];
function valuesPage() {
  const card = (i, label = steps[i]) => {
    const x = d.valueSteps[i];
    return b(
      '<b>' +
        label +
        '</b><small>' +
        h(x ? '완료 · ' + x.date : '미작성') +
        '</small><span>' +
        (x ? '1건 · 상세 보기' : '작성하기') +
        '</span>',
      'valueStep',
      i,
    );
  };
  return (
    line('<h2>Rainbow 가치관 설정</h2>', btn('가치관 설정 가이드 보기', 'valueHelp')) +
    tip('활동일과 건수를 선택해 기록을 확인하세요.') +
    '<div class="rainbow">' +
    [
      card(0),
      card(1) + card(2),
      card(3),
      '<h3>역량개발활동</h3>' +
        btn('교과활동 · ' + ui.items.filter(actual).length + '건', 'toProfile', 2) +
        btn('비교과활동 · ' + d.portfolio.filter((x) => x.kind === kinds[0]).length + '건', 'toProfile', 3) +
        card(4, '개인활동'),
      '<h3>성공적인 사회진출</h3>' +
        card(5, '지원 계획') +
        btn('나의 이력서 · ' + d.reports.length + '건', 'go', '3,2'),
    ]
      .map((t) => '<section>' + t + '</section>')
      .join('') +
    '</div>'
  );
}
act.toProfile = (i) => {
  go(3, 1);
  view.pf = +i;
  draw();
};
function portfolio() {
  if (p === 1) return profile();
  if (p === 2) return reports();
  if (p === 3) return valuesPage();
  if (p === 4) return employment();
  const similar = [4.1, 3.75, 3.4, 3.8, 1.9],
    high = [4.85, 4.5, 4.15, 4.55, 2.65];
  const categories = ['교과', '비교과', '학습활동', '역량', '어학'],
    v = [
      Math.min(5, 1 + total() / 28),
      Math.min(5, 1 + points() / 200),
      3.5,
      Math.min(5, 1 + d.portfolio.length * 0.65),
      d.portfolio.some((x) => x.kind === '어학') ? 4 : 1,
    ];
  return (
    line(
      '<h2>나의 프로필을 완성해 보세요</h2>',
      actions(
        ...['비교과 프로그램', '해외 경험', '학생활동', '수상'].map((k) =>
          btn((k === '해외 경험' ? '해외연수/경험' : k) + ' ＋', 'quickRecord', k),
        ),
      ),
    ) +
    tip('학업 기록을 5점 척도로 환산한 모의 비교입니다. 실제 학생 통계와 다릅니다.') +
    `<div class="two"><section>${
      legend +
      radar(
        v,
        categories,
        5,
        similar.map((t) => t * 20),
        high.map((t) => t * 20),
      )
    }</section><section>${table(
      ['영역', '나', '유사그룹', '우수그룹'],
      categories.map((s, i) => [s, v[i].toFixed(1), similar[i], high[i]]),
    )}</section></div>` +
    panel(
      categories[v.indexOf(Math.min(...v))] + ' 활동 보완하기',
      tip('관심 트랙과 연결된 비교과 프로그램을 살펴보세요.') +
        trSel() +
        programBtn(pathOf.get(d.track).program),
    ) +
    profileDetails()
  );
}
function profileDetails() {
  const count = (k) => d.portfolio.filter((x) => x.kind === k).length;
  return (
    '<div class="two">' +
    panel('교과 · 평점 비교', gradeComparison(ui.items.filter(actual))) +
    panel(
      '비교과 · 활동 횟수',
      line('나', count(kinds[0]) + '회') +
        line('유사그룹 · 가상', '4회') +
        line('우수그룹 · 가상', '7회') +
        actions(btn('추천 프로그램 보기', 'go', '1,6'), btn('활동 기록', 'toProfile', 3)),
    ) +
    panel(
      '어학 · 가상 집단 점수 예시',
      table(
        ['유형', '유사그룹', '우수그룹'],
        [
          ['TOEIC', '735', '855'],
          ['OPIc', 'IM2', 'IH'],
        ],
      ) + tip('내 어학 기록 ' + count('어학') + '건 · 졸업 기준과 무관합니다.'),
    ) +
    panel(
      '기타 학습활동',
      line('프로젝트', count('프로젝트') + '건') +
        line('자격증', count('자격증') + '건') +
        line('학생활동', count('학생활동') + '건') +
        btn('학생활동 관리', 'toProfile', 6),
    ) +
    '</div>'
  );
}
act.valueHelp = () =>
  popup(
    '가치관 설정 가이드',
    tip('중요한 직업 가치와 목표를 정하고 학기별 실천 계획, 필요한 역량과 지원할 직무를 차례로 기록하세요.'),
  );
act.valueStep = (i) =>
  popup(steps[i], form('step', area('text', '나의 기록', d.valueSteps[i]?.text), '저장', i));
forms.step = (o, i) => {
  d.valueSteps[i] = { text: o.text, date: when() };
  finish();
};
function employment() {
  const head = title('Rainbow 취업통계') + optionTabs('jobs', ['졸업생 사전조사', '정보공시']);
  if (view.jobs)
    return (
      head +
      panel(
        '취업 상세 통계',
        tip('학교 공시 수치 미연동 · 자료가 없는 값은 — 로 표시합니다.') +
          anchor('https://www.academyinfo.go.kr/', '대학알리미 원문 확인') +
          table(
            ['졸업 연도', '졸업자', '취업 대상자', '취업자', '취업률'],
            [2025, 2024, 2023].map((y) => [y, '—', '—', '—', '—']),
          ),
      ) +
      panel('최근 3개년 취업률 추이', empty('검증된 공시 자료가 필요합니다.'))
    );
  const n = view.survey || 0,
    period = [1, 3, 5][view.period || 0],
    endYear = Number(view.endYear || 2025),
    ix = tracks.indexOf(d.track);
  const sample = Array.from({ length: period * 20 }, (_, i) => {
    const k = (ix * 13 + i * 3 + Math.floor(i / 20) + 2025 - endYear) % 17;
    return {
      year: endYear - Math.floor(i / 20),
      status: k < 10 ? '취업' : k < 13 ? '진학' : k < 16 ? '준비 중' : '기타',
      company: ['가상기업 A', '가상기업 B', '가상기업 C', '가상기업 D'][k % 4],
      type: ['대기업', '중견기업', '중소기업', '공공기관'][k % 4],
      role: pathOf.get(d.track).role,
    };
  });
  const hired = sample.filter((x) => x.status === '취업'),
    summary = (arr, key) =>
      [...new Set(arr.map((x) => x[key]))]
        .map((k) => {
          const len = arr.filter((x) => x[key] === k).length;
          return line(
            h(k),
            '<progress value="' + len + '" max="' + arr.length + '"></progress>' + len + '명',
          );
        })
        .join('');
  return (
    head +
    optionTabs('survey', ['졸업생 취업현황', '주요 취업처(기업명)', '취업결과(기업규모)']) +
    line(
      sel('endYear', options([2025, 2024, 2023]), endYear, '종료 연도') +
        sel('period', ['최근 1년', '최근 3년', '최근 5년'], view.period || 0, '조사 기간'),
      majorFilters(),
    ) +
    tip(
      '화면 체험용 가상 응답 ' +
        sample.length +
        '건 · ' +
        (endYear + 1 - period) +
        '~' +
        endYear +
        '년 · 실제 한성대 통계와 무관합니다.',
    ) +
    (n === 0
      ? '<div class="two">' +
        panel('졸업 후 상태 · 가상', summary(sample, 'status')) +
        panel('취업처 유형 · 가상', summary(hired, 'type')) +
        '</div>'
      : n === 1
        ? panel('주요 취업처 · 가상', summary(hired, 'company') + tip('진로 예시 · ' + h(hired[0].role)))
        : panel(
            '기업규모별 취업 결과 · 가상',
            table(
              ['졸업 연도', '대기업', '중견기업', '중소기업', '공공기관'],
              Array.from({ length: period }, (_, i) => [
                2025 - i,
                ...['대기업', '중견기업', '중소기업', '공공기관'].map(
                  (t) => hired.filter((x) => x.year === 2025 - i && x.type === t).length + '명',
                ),
              ]),
            ),
          ))
  );
}

// notice
const boards = ['전체', '학사일정', '비교과', '생활', '채용'];
const news = research.facts
  .filter((f) => f.refs?.[0]?.[0] === 'S011' && typeof f.value === 'string' && f.period?.startsWith('2026'))
  .map((f) => ({ type: 1, title: f.item, date: f.period, text: f.value, url: research.sources.S011.url }))
  .concat(research.programs.map((r, i) => ({ title: r.title, type: 2, i, date: r.apply.slice(0, 10) })))
  .concat(
    [
      ['상상광장', '트랙 선택 경험을 나눌 스터디원을 찾습니다'],
      ['분실물', '학생회관에서 파란 우산을 찾습니다'],
      ['주거정보', '학교 근처 자취방 구할 때 확인할 점'],
      ['아르바이트', '학과 행사 안내 도우미를 모집합니다'],
      ['벼룩시장', '전공 교재를 나눕니다'],
      ['맛집/상권', '정문 근처 점심 메뉴 추천'],
    ].map(([category, title]) => ({
      type: 3,
      title,
      category,
      date: '가상 게시글',
      text: category + ' 게시판을 체험하는 가상 글입니다.',
    })),
  )
  .concat(
    pathCards.map((c, i) => ({
      type: 4,
      title: c.employer + ' · ' + c.role,
      date: '가상 채용',
      area: ['서울', '경기', '인천'][i % 3],
      job: ['인턴', '정규직'][i % 2],
      exp: i % 4 ? '신입' : '경력',
      text: '필요 역량 · ' + c.skill + '\n과제 예시 · ' + c.work,
    })),
  );
const cloud = (words) =>
  '<div class="cloud">' + words.map((s, i) => b(h(s), 'word', s, 'w' + (i % 4))).join('') + '</div>';
const keywords = (kind) =>
  (d.channel[kind]?.words ?? d.keywords)
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
const contains = (s, q) => s.toLowerCase().includes(q.toLowerCase());
function filteredNews(type) {
  return news.filter(
    (x) =>
      (!type || x.type === type) &&
      (!view.mine || keywords([0, 7, 1, 8, 9][type]).some((k) => contains(x.title, k))) &&
      contains(x.title, view.word || '') &&
      ['job', 'area', 'exp', 'category'].every((k) => !view[k] || view[k] === x[k]),
  );
}
function posts(n, type = board) {
  const arr = g < 0 ? news.filter((x) => !type || x.type === type) : filteredNews(type);
  return (
    arr
      .slice(0, n)
      .map((x) =>
        b(
          '<span>· ' + h(x.title) + '</span><small>' + h(x.date) + '</small>',
          'news',
          news.indexOf(x),
          'post',
        ),
      )
      .join('') || empty('조건에 맞는 글이 없습니다.')
  );
}
act.news = (i) => {
  const r = news[i];
  if (r.type === 2) return act.post(r.i);
  popup(
    boards[r.type],
    panel(
      h(r.title),
      tip([r.date, r.category, r.area, r.exp, r.job].filter(Boolean).join(' · ')) +
        '<p>' +
        h(r.text) +
        '</p>' +
        (r.url ? anchor(r.url, '원문 확인') : ''),
    ),
  );
};
const controls = [
  '수업 시작',
  '비교과 신청',
  '개인 일정',
  '친구 요청',
  '과제 마감',
  '시간표 변경',
  '학업지도',
  '주요공지',
  '생활정보',
  '채용정보',
];
function enabled(i) {
  return d.channel[i]?.method ?? (i < 4 ? d.settings[i] : 1);
}
function alerts() {
  const result = [];
  const add = (kind, id, msg, a, v = '') => {
    if (enabled(kind)) result.push({ kind, id, msg, a, v });
  };
  liveRows()
    .filter((r) => r.slots.some((s) => Math.floor(s / 50) === dow()))
    .forEach((r) => add(0, 'lecture' + when() + r.code, name(r.code) + ' · ' + r.time, 'go', '1,1'));
  d.todos.filter((t) => !t.done).forEach((t) => add(4, t.id, t.date + ' · ' + t.title, 'editTask', t.id));
  calRows().forEach((x) => add(2, when() + x, x, 'go', '1,1'));
  d.requests.forEach((i) => add(3, 'request' + i, friends[i] + '님의 친구 요청', 'requests'));
  Object.entries(d.sims).forEach(([i, s]) => {
    if (s.change) add(5, 'change' + i, s.change, 'changed', i);
  });
  add(6, 'advisor', '지도교수님의 정보공유 요청 · 가상', 'permissions');
  for (const t of [1, 2, 3, 4]) {
    const words = keywords([0, 7, 1, 8, 9][t]);
    const matches = news.filter(
      (x) => x.type === t && (!words.length || words.some((k) => contains(x.title, k))),
    );
    matches
      .slice(0, 3)
      .forEach((x) => add([0, 7, 1, 8, 9][t], 'news' + news.indexOf(x), x.title, 'news', news.indexOf(x)));
  }
  return result;
}
function alertRows(rows) {
  return (
    rows
      .map((x) =>
        line(
          b(h(x.msg), 'alert', x.id, 'pick ' + (d.read.includes(x.id) ? 'muted' : '')),
          d.read.includes(x.id) ? '읽음' : '<strong>NEW</strong>',
        ),
      )
      .join('') || empty('알림이 없습니다.')
  );
}
act.bell = () =>
  popup(
    '알림메시지',
    alertRows(alerts().slice(0, 8)) + actions(btn('모두 읽음', 'markAll'), mainBtn('전체 보기', 'go', '4,0')),
    'sidebox',
  );
act.alert = (id) => {
  const x = alerts().find((x) => x.id === id);
  if (!x) return;
  if (!d.read.includes(id)) d.read.push(id);
  d.seen = alerts().every((x) => d.read.includes(x.id));
  save();
  dlg.close();
  draw();
  if (x.a === 'go') go(...x.v.split(',').map(Number));
  else act[x.a](x.v);
};
act.markAll = () => {
  d.read = alerts().map((x) => x.id);
  d.seen = true;
  finish();
};
act.requests = () => {
  view.my = 1;
  view.fr = 0;
  my();
};
act.changed = (v) => {
  term = +v;
  go(1, 5);
  act.restoreSim();
};
act.permissions = () =>
  popup(
    '학업지도 정보공유 설정',
    form(
      'perm',
      tip('가상 지도교수의 조회 요청입니다. 항목별로 동의하거나 철회할 수 있습니다.') +
        ['학업계획', '이수내역', '비교과 활동', '포트폴리오']
          .map((t, i) => check('p' + i, t, d.permissions['p' + i]))
          .join(''),
    ),
  );
forms.perm = (o) => {
  d.permissions = o;
  finish('공유 설정을 변경했습니다.');
};
function messages(code) {
  return panel(
    h(name(code)) + ' · 학업지도 메시지',
    tip('교수님과의 대화 예시입니다. 실제 발송되지 않습니다.') +
      '<p>이번 학기 목표와 궁금한 점을 남겨 주세요.</p>' +
      (d.messages[code] || []).map((x) => '<p class="bubble">' + h(x) + '</p>').join('') +
      inline('msg', '메시지 작성', code) +
      btn('정보공유 설정', 'permissions'),
  );
}
forms.msg = (o, c) => {
  (d.messages[c] ??= []).push(o.text);
  update();
};
const lifeGroups = ['상상광장', '주거정보', '맛집/상권', '벼룩시장', '아르바이트', '분실물'];
const schoolGroups = ['홈페이지 · 학사일정', 'e-Advisor', '포털 · 비교과', '단과대학 / 학부'];
const boardTags = ['학기', '수강', '취업', '진로', '졸업', '트랙'];
function boardRows() {
  if (p === 2)
    return lifeGroups.map((k) =>
      news.filter((x) => x.category === k).map((x) => ({ ...x, action: 'news', v: news.indexOf(x) })),
    );
  const dept = DB[d.track].dept;
  const sources = new Set(
    research.facts
      .filter((f) => f.unit === dept || f.track === d.track)
      .flatMap((f) => (f.refs || []).map((row) => row[0])),
  );
  const fromSource = [...sources]
    .map((k) => research.sources[k])
    .filter((s) => s?.url && s.title && /^https?:/.test(s.url));
  const records = [...new Map(fromSource.map((s) => [s.url, s])).values()].map((s) => ({
    title: s.title,
    date: s.date || '원문',
    url: s.url,
  }));
  const pick = (t) =>
    news.filter((x) => x.type === t).map((x) => ({ ...x, action: 'news', v: news.indexOf(x) }));
  return [
    pick(1),
    [
      ['학업계획 수립 안내', '0,3'],
      ['졸업요건과 학점 확인', '0,1'],
      ['진로와 교과목 추천', '0,2'],
      ['시간표 시뮬레이션', '1,5'],
      ['통합알림설정', '4,4'],
    ].map(([title, v]) => ({ title, v, action: 'go', date: '이용 안내' })),
    pick(2),
    records,
  ];
}
act.boardMore = (v) => {
  view.boardDetail = v === '' ? null : +v;
  draw();
};
function noticeBoards() {
  const names = p === 1 ? schoolGroups : lifeGroups,
    idx = view.boardDetail;
  const groups = boardRows();
  return (
    title(
      menus[4][p],
      actions(
        check('mine', '관심 분야만 보기', view.mine),
        btn('관심어 설정', 'channel', p === 1 ? 7 : 8),
        p === 1 ? trSel() : '',
      ),
    ) +
    (p === 1
      ? panel(
          '주요 키워드',
          cloud(boardTags) +
            tip(
              '학사일정과 비교과는 수집 자료입니다. ' +
                h(DB[d.track].dept) +
                ' 관련 원문은 선택한 트랙에 따라 달라집니다.',
            ),
        )
      : tip('학교생활 게시판 체험용 가상 글입니다.')) +
    form('findNews', input('text', '제목 검색', view.word || '', 'search', false), '검색', '', 'inline') +
    (idx != null ? btn('전체 게시판', 'boardMore') : '<div class="two noticeBoards">') +
    groups
      .map((group, i) => {
        if (idx != null && i !== idx) return '';
        const rows = group.filter(
          (x) =>
            contains(x.title, view.word || '') &&
            (!view.mine || keywords(p === 1 ? 7 : 8).some((k) => contains(x.title, k))),
        );
        return panel(
          line(names[i], idx == null ? btn('더보기 〉', 'boardMore', i) : rows.length + '건'),
          rows
            .slice(0, idx == null ? 5 : rows.length)
            .map((x) =>
              x.url && !x.action
                ? line(anchor(x.url, h(x.title)), h(x.date))
                : b(
                    '<span>· ' + h(x.title) + '</span><small>' + h(x.date) + '</small>',
                    x.action,
                    x.v,
                    'post',
                  ),
            )
            .join('') || empty('해당 게시글이 없습니다.'),
        );
      })
      .join('') +
    (idx == null ? '</div>' : '')
  );
}
function alertCards(arr) {
  const cats = ['전체', '수업·과제', '일정·시간표', '친구·학업지도', '공지·비교과', '생활·채용'];
  const groups = [
    arr,
    ...[
      [0, 4],
      [2, 5],
      [3, 6],
      [1, 7],
      [8, 9],
    ].map((ids) => arr.filter((x) => ids.includes(x.kind))),
  ];
  const list = groups[view.alertKind || 0];
  const cards = (rows) =>
    '<div class="noticeCards">' +
    (rows
      .map((x) =>
        b(
          '<strong>' +
            controls[x.kind] +
            (d.read.includes(x.id) ? ' · 읽음' : ' · NEW') +
            '</strong><span>' +
            h(x.msg) +
            '</span>',
          'alert',
          x.id,
          d.read.includes(x.id) ? 'muted' : '',
        ),
      )
      .join('') || empty('알림이 없습니다.')) +
    '</div>';
  return (
    actions(
      ...cats.map((k, i) =>
        b(
          k + '　' + groups[i].length + '건',
          'tab-alertKind',
          i,
          (view.alertKind || 0) === i ? 'primary' : 'outline',
        ),
      ),
    ) +
    '<h3>중요알림</h3>' +
    cards(list.filter((x) => x.kind < 7)) +
    '<h3>일반알림</h3>' +
    cards(list.filter((x) => x.kind >= 7))
  );
}
const presetLabels = ['Easy · 기본 알림', 'Normal · 많이 쓰는 알림', 'Hard · 직접 설정'];
function choosePreset() {
  popup(
    '어느 방법으로 알림을 설정할까요?',
    tip('설정은 이 브라우저에만 적용됩니다. 나중에 알림별로 변경할 수 있습니다.') +
      '<div class="presets">' +
      presetLabels.map((s, i) => b(s, 'preset', i)).join('') +
      '</div>',
    'wide',
  );
}
function notices() {
  if (p === 1 || p === 2) return noticeBoards();
  if (p === 4)
    return (
      title('통합알림설정') +
      tip('기기 전송은 시연용이며 알림함에만 표시됩니다.') +
      '<div class="presets">' +
      presetLabels.map((s, i) => b(s, 'preset', i, d.preset === i ? 'selected' : '')).join('') +
      '</div>' +
      form(
        'keywords',
        input('text', '공통 관심 키워드 · 항목별 설정이 우선합니다', d.keywords, 'text', false),
        '저장',
        '',
        'inline',
      ) +
      controls
        .map((s, i) =>
          line(
            s,
            btn(
              ['받지 않음', '알림함', '알림함 + 푸시'][enabled(i)] +
                (d.channel[i]?.lead ? ' · ' + d.channel[i].lead + ' 전' : ''),
              'channel',
              i,
            ),
          ),
        )
        .join('')
    );
  if (!p) {
    const arr = alerts(),
      k = view.alerts || 0;
    return (
      line('<h2>오늘의 알림</h2>', btn('모두 읽음', 'markAll')) +
      optionTabs('alerts', ['오늘의 알림', '학업지도 메시지', '전체 알림']) +
      (k === 1
        ? sel(
            'messageCourse',
            today().map((c) => [c, name(c)]),
            view.messageCourse,
            '수업',
          ) + messages(view.messageCourse || today()[0])
        : k === 2
          ? alertRows(arr)
          : alertCards(arr) +
            '<div class="two">' +
            panel('주요 키워드', cloud(['학업', '진로', '공모전', '평가', '창업', '취업', '학기', '설계'])) +
            panel('나의 관심 키워드', cloud(keywords()) + btn('관심어 설정', 'go', '4,4')) +
            '</div>')
    );
  }
  const type = 4,
    filters = ['area', 'job', 'exp'];
  return (
    line(
      '<h2>' + menus[4][p] + '</h2>',
      check('mine', '관심 분야만 보기', view.mine) + btn('관심어 설정', 'channel', 9),
    ) +
    tip('기능 확인을 위한 가상 게시글입니다.') +
    actions(
      ...filters.map((k) =>
        sel(
          k,
          [
            ['', { area: '전체 지역', job: '전체 근무형태', exp: '전체 경력', category: '전체 분야' }[k]],
            ...options([...new Set(news.filter((x) => x.type === type).map((x) => x[k]))]),
          ],
          view[k],
          k,
        ),
      ),
    ) +
    jobCharts(filteredNews(type)) +
    form('findNews', input('text', '제목 검색', view.word || '', 'search', false), '검색', '', 'inline') +
    posts(100, type)
  );
}
function jobCharts(rows) {
  const palette = ['#ff6978', '#6c62ed', '#32b8b5', '#4385ed'];
  return (
    '<div class="donuts">' +
    [
      ['job', '근무형태'],
      ['exp', '경력구분'],
      ['area', '근무지역'],
    ]
      .map(([k, title]) => {
        let deg = 0;
        const items = [...new Set(rows.map((x) => x[k]))].map((v, i) => {
          const n = rows.filter((x) => x[k] === v).length,
            start = deg;
          deg += (360 * n) / rows.length;
          return {
            color: palette[i],
            label: h(v) + ' ' + n + '건',
            slice: palette[i] + ' ' + start + 'deg ' + deg + 'deg',
          };
        });
        return panel(
          title,
          '<div class="pieWrap"><div class="pie" style="background:conic-gradient(' +
            (items.map((x) => x.slice).join(',') || '#eee 0deg 360deg') +
            ')"></div><div>' +
            items
              .map((x) => '<div><span style="color:' + x.color + '">●</span> ' + x.label + '</div>')
              .join('') +
            '</div></div>',
        );
      })
      .join('') +
    '</div>'
  );
}
act.word = (v) => {
  if (g !== 4 || p !== 1) go(4, 1);
  view.word = view.word === v ? '' : v;
  view.boardDetail = null;
  draw();
};
forms.findNews = (o) => {
  view.word = o.text;
  draw();
};
act.preset = (v) => {
  dlg.close();
  d.presetSet = true;
  d.preset = +v;
  controls.forEach(
    (s, i) =>
      (d.channel[i] = {
        ...d.channel[i],
        method: +v === 2 ? 0 : +v === 1 || [0, 2, 3, 4, 6].includes(i) ? 1 : 0,
      }),
  );
  update();
};
act.channel = (v) =>
  popup(
    controls[v],
    form(
      'channel',
      choose('method', ['받지 않음', '알림함', '알림함 + 푸시'], enabled(v), '수신 방식') +
        ([0, 2, 4].includes(+v)
          ? choose(
              'lead',
              [['', '시각 선택'], ...options(['10분', '30분', '1시간', '2시간'])],
              d.channel[v]?.lead,
              '사전 알림',
            )
          : [1, 7, 8, 9].includes(+v)
            ? input(
                'words',
                '이 항목의 관심 키워드 · 쉼표로 구분',
                d.channel[v]?.words ?? d.keywords,
                'text',
                false,
              ) + tip('비워 두면 이 항목의 전체 글을 받습니다.')
            : ''),
      '저장',
      v,
    ),
  );
forms.channel = (o, v) => {
  d.channel[v] = { method: +o.method, lead: o.lead, words: o.words };
  d.preset = 2;
  finish('항목별 알림을 저장했습니다.');
};
forms.keywords = (o) => {
  d.keywords = o.text;
  update();
};
const topQuestions = ['졸업까지 몇 학점 남았어?', '다음 학기 시간표를 짜고 싶어', '나에게 맞는 비교과는?'];
function chat() {
  const list = view.bot === 1 ? d.stars : topQuestions;
  popup(
    robot + ' 찰리',
    tabs(['실시간 TOP · 예시', '즐겨찾기', '의견 보내기'], view.bot || 0, 'botTab') +
      (view.bot === 2
        ? form('feedback', area('text', '체험판에 남길 의견') + tip('의견은 현재 기기에만 기록됩니다.'))
        : list
            .map((q) => line(b(h(q), 'ask', q), b(d.stars.includes(q) ? '★' : '☆', 'favorite', q)))
            .join('') +
          '<div class="conversation">' +
          stream
            .map(
              ([q, t, a]) =>
                '<p>' + h(q) + '</p>' + line(h(t), b('☆', 'favorite', q)) + btn('자세히 보기', 'go', a),
            )
            .join('') +
          '</div>' +
          inline('chat', '학업·진로 관련 질문')),
    'sidebox',
  );
  const el = dlg.querySelector('input');
  if (el) el.focus();
}
act.botTab = (v) => {
  view.bot = +v;
  chat();
};
act.favorite = (q) => {
  if (!d.stars.includes(q) && d.stars.length >= 10) return toast('즐겨찾기는 10개까지 가능합니다.');
  d.stars = d.stars.includes(q) ? d.stars.filter((x) => x !== q) : d.stars.concat(q);
  save();
  chat();
};
act.ask = (q) => {
  const [, txt, to] = [
    [
      /졸업|학점/,
      '공통 기준 ' + creditGoal.credit + '학점 중 ' + total() + '학점 이수 · 영역별 요건을 확인하세요.',
      '0,1',
    ],
    [/시간표|공강/, '계획 과목을 가져오거나 직접 선택한 뒤 제외할 요일을 지정하세요.', '1,5'],
    [/비교과/, '가상 기록은 ' + points() + 'pt입니다. 트랙 연계 프로그램을 확인하세요.', '1,6'],
    [/이력서|자기소개|포트폴리오/, '프로필에서 완료한 활동을 골라 Report로 만들 수 있습니다.', '3,2'],
    [
      /일정|과제/,
      '선택한 날의 할 일이 ' + d.todos.filter((x) => x.date === when() && !x.done).length + '건 있습니다.',
      '1,1',
    ],
    [/친구/, '친구와 내 시간표를 나란히 비교할 수 있습니다.', '1,2'],
    [/트랙|진로/, '전공을 선택하고 지도 위의 학기를 누르세요.', '0,2'],
    [/.+/, '모의 도우미가 답을 찾지 못했습니다. 학업계획 안내를 확인해 보세요.', '0,3'],
  ].find(([r]) => r.test(q));
  stream.push([q, txt, to]);
  view.bot = 0;
  chat();
};
forms.chat = (o) => act.ask(o.text);
forms.feedback = (o) => {
  d.feedback.push(o.text);
  finish('이 브라우저에 기록했습니다.');
};

// events
function positionTracks(menu) {
  const jobs = menu.classList.contains('jobList');
  const trigger = menu.parentElement.querySelector(jobs ? '.jobTrigger' : '.trackTrigger');
  const rect = trigger.getBoundingClientRect();
  const inset = 12,
    gap = 6;
  if (jobs) menu.style.width = rect.width + 'px';
  const spaceAbove = rect.top - gap - inset,
    spaceBelow = innerHeight - rect.bottom - inset - gap;
  const below = spaceBelow >= Math.min(jobs ? 320 : 390, innerHeight * 0.5) || spaceBelow >= spaceAbove;
  const space = below ? spaceBelow : spaceAbove;
  menu.style.maxHeight = Math.min(innerHeight - inset * 2, Math.max(205, space)) + 'px';
  const left = Math.max(inset, Math.min(rect.left, innerWidth - menu.offsetWidth - inset));
  const top = Math.max(
    inset,
    Math.min(
      below ? rect.bottom + gap : rect.top - menu.offsetHeight - gap,
      innerHeight - menu.offsetHeight - inset,
    ),
  );
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
}
document.addEventListener(
  'beforetoggle',
  (e) => {
    const menu = e.target;
    if (e.newState !== 'open') return;
    if (menu.matches('.jobList')) {
      const input = menu.querySelector('input');
      input.value = '';
      filterJobs(input);
      requestAnimationFrame(() => {
        if (menu.matches(':popover-open')) {
          positionTracks(menu);
          input.focus({ preventScroll: true });
        }
      });
      return;
    }
    if (!menu.matches('.trackMenu')) return;
    menu.dataset.college = DB[d.track].college;
    menu.querySelector('input').value = '';
    menu.querySelector('.collegeRail').innerHTML = colleges
      .map((c) => `<button type="button" data-college="${h(c)}">${h(c)}${ic('ChevronRight', 14)}</button>`)
      .join('');
    renderTrackOptions(menu);
    requestAnimationFrame(() => {
      if (!menu.matches(':popover-open')) return;
      positionTracks(menu);
      renderTrackOptions(menu);
      menu.querySelector('input').focus({ preventScroll: true });
    });
  },
  true,
);
window.addEventListener('resize', () =>
  document.querySelectorAll('.trackMenu:popover-open,.jobList:popover-open').forEach(positionTracks),
);
document.addEventListener(
  'scroll',
  (e) => {
    if (e.target !== document && e.target !== sheet && e.target !== dlg) return;
    const menu = document.querySelector('.trackMenu:popover-open,.jobList:popover-open');
    if (menu) positionTracks(menu);
  },
  true,
);
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  const nav = e.target.closest('.navitem');
  if (nav) {
    const items = [...nav.querySelectorAll('button')],
      i = items.indexOf(e.target);
    if (e.key === 'Escape') {
      e.preventDefault();
      items[0].focus();
      nav.classList.add('dismissed');
      return;
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      nav.classList.remove('dismissed');
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      return;
    }
  }
  if (e.key === 'Escape' && e.target.type === 'search' && e.target.value) {
    e.preventDefault();
    e.target.value = '';
    e.target.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const searchTargets = {
    workFilter: '.yearPath .discoSubject:not([hidden])',
    exploreSearch: '#exploreResults .tileMain',
    courseFilter: '.courseMatrix .discoSubject',
    query: '#results .courseTitle',
  };
  if (Object.hasOwn(searchTargets, e.target.id) && ['ArrowDown', 'Enter'].includes(e.key)) {
    const matches = document.querySelectorAll(searchTargets[e.target.id]);
    if (matches.length) {
      e.preventDefault();
      if (e.key === 'Enter' && matches.length === 1) matches[0].click();
      else matches[0].focus();
    }
    return;
  }
  const menu = e.target.closest('.trackMenu,.jobList');
  if (!menu) return;
  const options = [...menu.querySelectorAll('[data-track],[data-a=pickJob]')];
  const input = menu.querySelector('input');
  if (e.key === 'Escape') {
    e.preventDefault();
    menu.hidePopover();
    menu.parentElement.querySelector('.trackTrigger,.jobTrigger').focus();
    return;
  }
  if (e.key === 'Enter' && e.target === input) {
    e.preventDefault();
    (input.value
      ? options[0]
      : options.find((b) => b.getAttribute('aria-pressed') === 'true') || options[0]
    )?.click();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const index = options.indexOf(e.target);
    const next =
      e.key === 'ArrowDown'
        ? Math.min(index + 1, options.length - 1)
        : index < 0
          ? options.length - 1
          : index - 1;
    (options[next] || input).focus();
  }
});
document.addEventListener('pointerover', (e) => {
  const nav = e.target.closest('.navitem');
  if (nav && !nav.contains(e.relatedTarget)) nav.classList.remove('dismissed');
});
document.addEventListener('focusout', (e) => {
  const nav = e.target.closest('.navitem');
  if (nav && !nav.contains(e.relatedTarget)) nav.classList.remove('dismissed');
});
function selectTrack(button) {
  const menu = button.closest('.trackMenu');
  const host = menu.closest('dialog') || $('main');
  d.track = button.dataset.track;
  if (host.querySelector('#query') && query.trim()) {
    view.onlyTrack = true;
    more = 40;
  }
  menu.hidePopover();
  if (host === dlg && g === 1 && p === 5) {
    save();
    dlg.querySelector('#results').innerHTML = results();
    dlg.querySelector('.trackTrigger').innerHTML = trackCaption();
  } else {
    if (view.ai) resetAdvice();
    if (g === 1 && p === 5 && sim === 1 && view.step === 1) view.model.codes = suggested().slice(0, 10);
    update();
  }
  host.querySelector('.trackTrigger')?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const choice = e.target.closest('.trackMenu [data-track],.trackMenu [data-college]');
  if (choice) {
    if (choice.dataset.track) return selectTrack(choice);
    const menu = choice.closest('.trackMenu');
    menu.dataset.college = choice.dataset.college;
    renderTrackOptions(menu);
    return;
  }
  if (e.target === sheet) {
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      if (view.discover) act.closeDiscovery();
      else go(0);
    }
    return;
  }
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    return;
  }
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const { a, v = '' } = el.dataset,
    n = Number(v),
    [j, k] = v.split(',').map(Number),
    scroll = $('#results')?.scrollTop;
  switch (a) {
    case 'home':
      return go();
    case 'close':
      return dlg.close();
    case 'chat':
      return chat();
    case 'my':
      return my();
    case 'mode':
      d.mode = n;
      save();
      return go();
    case 'dept':
      d.track = local().find((t) => DB[t].dept === v) || tracks.find((t) => DB[t].dept === v);
      break;
    case 'tab':
      tab = n;
      break;
    case 'lib':
      lib = n;
      break;
    case 'zone':
      zone = n;
      break;
    case 'seat':
      return popup(
        '희망좌석 선택',
        `<p>가상 좌석 · 실제 예약은 진행되지 않습니다.</p>${['제1 열람실', '제2 열람실', '노트북실']
          .filter((l) => !v || l === v)
          .map(
            (l) =>
              '<h3>' +
              l +
              '</h3>' +
              [1, 2, 3, 4, 5].map((i) => b(i, 'pickSeat', l + ' ' + i + '번', 'outline')).join(''),
          )
          .join('')}${b('선택 해제', 'pickSeat', '', 'outline')}`,
      );
    case 'pickSeat':
      d.seat = v;
      dlg.close();
      break;
    case 'prog':
      prog = n;
      break;
    case 'board':
      board = n;
      break;
    case 'month': {
      const dt = new Date(year, month - 1 + n, 1);
      month = dt.getMonth() + 1;
      year = dt.getFullYear();
      day = 1;
      break;
    }
    case 'move': {
      const dt = new Date(year, month - 1, day + n);
      month = dt.getMonth() + 1;
      year = dt.getFullYear();
      day = dt.getDate();
      break;
    }
    case 'day':
      day = n;
      break;
    case 'inspect':
      return popup(terms[n], semesterItems(n) || empty('등록 과목이 없습니다.'));

    case 'go':
      return go(j, k || 0);
    default:
      if (a.startsWith('tab-')) {
        view[a.slice(4)] = n;
        if (a === 'tab-nt') view.noteCode = '';
        draw();
        return;
      }
      if (!act[a]) throw Error('Unknown action ' + a);
      return act[a](v);
  }
  update();
});
document.addEventListener('change', (e) => {
  const x = e.target,
    { value: v, id } = x;
  if (
    id === 'workFilter' ||
    id === 'courseFilter' ||
    id === 'jobLookup' ||
    id === 'exploreSearch' ||
    id === 'query' ||
    id === 'url' ||
    x.closest('.trackMenu')
  )
    return;
  if (x.dataset.code) return lockSection(x.dataset.code, v);
  if (x.name === 'visible') {
    d.visible = x.checked;
    return update();
  }
  if (x.name === 'field' && x.closest('.reportEditor')) {
    x.closest('.reportEditor').querySelector('[data-area="' + v + '"]').hidden = !x.checked;
    return;
  }
  if (x.closest('form')) return;
  if (fields[id]) return fields[id](v);
  if (id === 'track' || id === 'localtrack') {
    d.track = v;
  } else if (id === 'semester') {
    term = +v;
    config = 0;
    sim = -1;
  } else if (id === 'stage') valTab = +v;
  else if (id === 'week') week = +v;
  else if (id === 'bookTerm' || id === 'period') view[id] = +v;
  else if (['saved', 'open', 'mine'].includes(x.name)) view[x.name] = x.checked;
  else if (id) view[id] = v;
  else return;
  update();
});
document.addEventListener('input', (e) => {
  if (e.target.matches('.trackSearch input')) {
    const menu = e.target.closest('.trackMenu');
    renderTrackOptions(menu);
    return;
  }
  if (e.target.id === 'courseFilter') {
    view.courseFilter = e.target.value;
    sheet.scrollTop = 0;
    $('#courseComparison').innerHTML = courseComparison(compareTracks());
    return;
  }
  if (e.target.id === 'workFilter') return filterWork(e.target);
  if (e.target.id === 'jobLookup') return filterJobs(e.target);
  if (e.target.id === 'exploreSearch') {
    sheet.scrollTop = 0;
    view.searchTracks = e.target.value;
    $('#exploreResults').innerHTML = explorerResults();
    return;
  }
  if (e.target.id === 'query') {
    query = e.target.value;
    if (!query.trim()) view.onlyTrack = false;
    more = 40;
    refreshResults();
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target,
    fd = new FormData(f);
  for (const x of f.querySelectorAll('input[required],textarea[required]'))
    if (!x.value.trim()) {
      x.focus();
      return;
    }
  try {
    await forms[f.dataset.id](Object.fromEntries(fd), f.dataset.v, fd);
  } catch (error) {
    console.error(error);
    toast('입력값과 저장 공간을 확인해 주세요.');
  }
});
window.addEventListener('hashchange', () => {
  dlg.close();
  sheet.close();
  if (!d && !location.hash.startsWith('#view/')) init();
  draw();
});
window.addEventListener('storage', () => {
  if (location.hash.startsWith('#view/')) sharedPage();
});
if (location.hash.startsWith('#view/')) sharedPage();
else {
  init();
  draw();
}

})();
