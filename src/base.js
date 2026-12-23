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
