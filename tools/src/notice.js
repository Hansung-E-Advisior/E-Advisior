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
