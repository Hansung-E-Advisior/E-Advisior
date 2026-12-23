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
