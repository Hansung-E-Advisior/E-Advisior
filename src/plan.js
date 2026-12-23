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
