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
