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
