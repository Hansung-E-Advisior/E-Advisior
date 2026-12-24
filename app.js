(() => {
  'use strict';
  const $ = (s) => document.querySelector(s),
    root = $('#app'),
    modal = $('dialog');
  const h = (x) =>
    String(x ?? '').replace(
      /[&<>"']/g,
      (k) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[k],
    );
  const i = (name, s = 19) =>
    `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.Circle}</svg>`;
  const btn = (a, t, c = '', label = '') =>
    `<button type="button" class="${c}" data-do="${h(a)}" ${label ? 'aria-label="' + h(label) + '" title="' + h(label) + '"' : ''}>${t}</button>`;
  const arrow = i('ArrowRight', 18),
    chevron = i('ChevronRight', 16),
    add = i('Plus', 17);
  icons.Messages = '<path d="M14 14H8l-5 4V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2ZM8 18h8l5 3V9h-1M7 8h5"/>';
  const brandName = '부기’s Road';
  const mark = `<i class="schoolSeal" aria-hidden="true"></i>
    <span aria-hidden="true"><img src="boogi-road.png" width="2172" height="724" alt=""></span>`;
  const nav = [
    ['home', 'LayoutDashboard', '홈'],
    ['discover', 'Compass', '진로 탐색'],
    ['compare', 'Layers', '트랙 조합 비교'],
    ['plan', 'Map', '학업계획'],
    ['1,5', 'CalendarDays', '시간표'],
    ['study', 'BookOpen', '학습관리'],
    ['grad', 'GraduationCap', '졸업요건'],
    ['portfolio', 'BriefcaseBusiness', '포트폴리오'],
    ['notice', 'Bell', '맞춤 알림'],
    ['community', 'Messages', '커뮤니티'],
    ['all', 'Menu', '전체 메뉴'],
  ];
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
  const groups = ['학업계획', '학습 지원', '학습 분석', '포트폴리오', '맞춤 알림'];
  const variants = { a: '오늘', b: '발견', c: '비교' };
  const tags = ['앱·웹', '데이터', '영상', '전자', '디자인', '도시'];
  const id = (t) => tracks.indexOf(t);
  const initialPair = [id(webT), id(uxT), id(mobT)];
  let design,
    page,
    category = '전체',
    picker = '',
    tab = location.hash.endsWith('/discover/jobs') ? 3 : 0,
    termPick = 0,
    filter = '',
    timer;
  const storeKey = () => 'boogi-v2-studio-' + account.id;
  let prefs;
  function refresh() {
    if (freshman() && !ui.entry) {
      ui.entry = { ...admissions.demo.first };
      syncEntry();
      ui.items = ['CTE0001', 'CTE0002'].map((code) => ({ ...assignment(code, [], 0), status: 'current' }));
      sync();
      save();
    }
    prefs = JSON.parse(localStorage.getItem(storeKey()) || 'null') || {
      trio: initialPair,
      saved: [],
      checks: [],
    };
  }
  refresh();
  const persist = () => localStorage.setItem(storeKey(), JSON.stringify(prefs));
  const track = (n) => tracks[prefs.trio[n]],
    label = (n) => short(track(n));
  const prefix = () =>
    [state.unit, terms[nowTerm], ui.pair.length ? ui.pair.map(short).join(' · ') : '트랙 미정'].join(
      '  ·  ',
    );
  const go = (target, basketTerm) => {
    modal.close();
    if (target === 'classic' || /^\d,\d$/.test(target)) {
      sessionStorage.setItem('boogi-return', location.hash || '#a/home');
      if (target === '1,5') {
        const planned = ui.items.filter((x) => x.status === 'planned' && !x.section && x.t >= nowTerm);
        sessionStorage.setItem(
          'studio-term',
          String(basketTerm ?? planned.find((x) => x.t === prefs.lastTerm)?.t ?? planned[0]?.t ?? nowTerm),
        );
      }
      location.assign(target === 'classic' ? 'tools/index.html' : 'tools/index.html?menu=' + target + (basketTerm == null ? '' : '&basket='+encodeURIComponent(account.id)));
      return;
    }
    const next = target.startsWith('#') ? target : '#' + design + '/' + target;
    if (location.hash === next) {
      render();
      window.scrollTo(0, 0);
    } else location.hash = next;
  };
  const navButton = ([key, ico, title]) =>
    btn(
      'go:' + key,
      i(ico) + `<span>${title}</span>`,
      'navbtn ' +
        ((page === key && !(design === 'c' && key === 'home')) ||
        (design === 'c' && page === 'home' && key === 'compare')
          ? 'active'
          : ''),
      title,
    );
  const brand = () => btn('go:home', mark, 'brand', '한성대학교 ' + brandName + ' 홈');
  const profile = () =>
    btn(
      'profile',
      `<span class="avatar">${account.name.slice(1)}</span><span>${account.name}<small>${state.unit}</small></span>${i('ChevronDown', 15)}`,
      'profile',
      '가상 학생 변경',
    );
  function header() {
    const rail = `<aside>${brand()}<nav>${nav.map((v, k) => (k === 1 || k === 5 || k === 9 ? '<hr>' : '') + navButton(v)).join('')}</nav>${profile()}</aside>`;
    const swap = `<div class="switch" aria-label="시안 전환">${Object.entries(variants)
      .map(
        ([v, n]) =>
          `<button data-do="swap:${v}" aria-pressed="${v === design}">${v.toUpperCase()}<span> ${n}</span></button>`,
      )
      .join('')}</div>`;
    const search = btn(
      'search',
      i('Search', 17) + '<span>트랙, 직무, 과목 검색</span><kbd>⌘ K</kbd>',
      'search',
      '통합 검색',
    );
    const tools =
      btn('saved', i('Bookmark'), 'icon', '저장한 조합') + btn('go:4,0', i('Bell'), 'icon', '오늘의 알림');
    return (
      rail +
      `<header><div class="bar">${btn('rail', i('PanelLeft'), 'icon fold', '메뉴 열기 또는 접기')}${
        design === 'b'
          ? brand() +
            nav
              .filter((_, j) => [0, 1, 2, 3, 9, 10].includes(j))
              .map(navButton)
              .join('')
          : search
      }<div class="spacer"></div>${swap}${design === 'b' ? btn('search', i('Search'), 'icon', '통합 검색') : ''}${tools}${design === 'b' ? profile() : ''}</div></header>${btn('rail', '', 'veil', '메뉴 닫기')}`
    );
  }
  const title = (a, b = '', action = '') =>
    `<div class="title"><div><h1>${a}</h1>${b ? `<p>${b}</p>` : ''}</div>${action}</div>`;
  const sub = (a, action = '', b = '전체 보기') =>
    `<div class="sub"><h2>${a}</h2>${action ? btn(action, b + chevron, 'link') : ''}</div>`;
  const badge = (ico, c = '') => `<span class="badge ${c}">${i(ico, 21)}</span>`;
  const empty = (t) => `<p class="empty">${t}</p>`;
  const pickProject = (k) => {
    let [, a, b, c] = demos[k];
    prefs.trio = [id(a), id(b), id(c)];
    persist();
    tab = 0;
    go('compare');
  };
  const miniCard = (k) =>
    btn(
      'example:' + k,
      `<div class="art">${projectArt(k)}</div><div class="cap"><strong>${h(compareCopy[k][0].title)}</strong>${i('ArrowUpRight', 18)}</div><small>${short(demos[k][1])} + ${short(demos[k][2])}</small>`,
      'project',
    );
  function home() {
    const tasks = freshman()
      ? [
          '우리 대학에서 고를 수 있는 트랙 보기',
          '두 가지 트랙 조합 비교하기',
          '관심 과목 한 개 계획에 담기',
        ]
      : ['내 학업 진행현황 확인하기', '남은 졸업요건 살펴보기', '포트폴리오에 활동 정리하기'];
    const routes = freshman() ? ['discover', 'compare', 'plan'] : ['0,1', 'grad', '3,2'];
    const tally = prefs.checks.length;
    return `<div class="hero"><div class="heroCopy"><p>${h(prefix())}</p><h1>${account.name.slice(1)}님, ${freshman() ? '어떤 트랙부터<br>살펴볼까요?' : '이번 학기 계획을<br>점검해 볼까요?'}</h1>${btn('go:' + (freshman() ? 'discover' : 'plan'), (freshman() ? '트랙 둘러보기' : '내 계획 보기') + arrow, 'primary')}</div></div>
 <div class="gridHome"><section>${sub('이번 학기 할 일')}<div class="tasks"><div class="progress"><b>${tally} / 3 완료</b><span><em style="width:${(tally / 3) * 100}%"></em></span></div>
 ${tasks.map((t, k) => `<div class="row">${btn('check:' + k, i('Check', 14), 'tick ' + (prefs.checks.includes(k) ? 'checked' : ''), t + ' 완료 전환')}${btn('go:' + routes[k], t + chevron, 'flexline')}</div>`).join('')}</div></section>
 <section>${sub('내 수업', 'go:plan', '학업계획')}<div class="tasks classes"><p>${terms[nowTerm]} · 가상 수강 내역</p>${
   ui.items
     .filter((x) => x.t === nowTerm)
     .slice(0, 3)
     .map((x, k) =>
       btn(
         'course:' + x.code,
         badge(['CodeXml', 'Monitor', 'BookOpen'][k], ['mint', 'violet', ''][k]) +
           `<span>${h(catalog.get(x.code)?.name || x.code)}<small>${stage(x)}${byCode.get(x.code)?.[0]?.credit ? ' · ' + byCode.get(x.code)[0].credit + '학점' : ''}</small></span>` +
           chevron,
         'courseRow',
       ),
     )
     .join('') || empty('등록한 수업이 없어요.')
 }</div></section></div>
 ${community.homeLink()}
 ${sub('두 트랙을 함께 배우면', 'go:gallery', '모두 보기')}<div class="projects">${[0, 1, 2].map(miniCard).join('')}</div>`;
  }
  function gallery() {
    const cats = ['전체', ...tags];
    return `<section class="gallery"><div class="lead"><div><p class="kicker">${account.name} · ${state.unit} · ${terms[nowTerm]}</p><h1>어떤 일을 해 보고<br>싶나요<span>?</span></h1></div><div>${btn('search', i('Search', 19) + '직무나 과목으로 찾기' + arrow, 'findJob')}</div></div>
 <div class="chips">${cats.map((t) => btn('category:' + t, t, category === t ? 'selected' : '')).join('')}</div>
 <div class="projects">${compareCopy.map((_, k) => (category === '전체' || category === tags[k] ? miniCard(k) : '')).join('')}</div></section>`;
  }

  const sample = (t) => pathOf.get(t)?.skill || meta(t).goal?.[0] || '자료 확인 필요';
  const norm = (s) =>
    String(s || '')
      .normalize('NFC')
      .toLowerCase()
      .replace(/[\s·/,.-]/g, '');
  const rowsFor = (t) => DB[t].courses.filter((r) => !r.mutual).map((r) => ({ ...r, track: t }));
  const byCode = new Map();
  for (const t of tracks)
    for (const c of rowsFor(t)) {
      if (!byCode.has(c.code)) byCode.set(c.code, []);
      byCode.get(c.code).push({ ...c, track: t });
    }
  const sections = [...byCode.entries()];
  const yearLabel = (year) => year ? year + '학년' : '전 학년';
  const listedYear = (r) => r.anyYear ? 0 : r.year;
  function showCourse(r, group = null) {
    const slot = r.anyYear ? null : (r.year - 1) * 2 + r.semester - 1;
    const entry = used(r.code);
    const when = group ? '' : `${yearLabel(listedYear(r))} ${r.semester}학기 · `;
    let stateTag = chevron;
    if (entry) {
      const sameTerm = c => c.semester === entry.t % 2 + 1 &&
        (c.anyYear || c.year === Math.floor(entry.t / 2) + 1);
      // 편성 학기와 실제 이수 학기가 다르면 첫 항목에 실제 학기를 명시한다.
      const matches = group ? group.filter(c => c.code === r.code) : [r];
      const target = matches.find(sameTerm) || matches[0];
      if (target === r) {
        const term = sameTerm(r) ? '' : terms[entry.t] + ' ';
        const equivalentNote = entry.code !== r.code ? '동일 교과목 ' : '';
        stateTag = `<small class="course-state">${h(term + equivalentNote + stage(entry))}</small>`;
      }
    }
    return btn(
      'course:' + r.code + (group && slot !== null ? ':' + slot : ''),
      `<span><b>${h(r.name)}</b><small>${when}${h(courseKind(r))} · ${r.credit}학점</small></span>${stateTag}`,
      'courseRow',
    );
  }

  function curriculum(rows, compact = false) {
    if (!rows.length) return empty('직접 편성 과목 정보가 없어요.');
    const years = [1, 2, 3, 4, 0].filter((y) => rows.some((r) => listedYear(r) === y));
    const blocks = years.map((y) => {
      const yearRows = rows.filter((r) => listedYear(r) === y);
      const semesters = [1, 2].map((s) => {
        const courses = yearRows.filter((r) => r.semester === s);
        if (!courses.length) return '';
        const current = y && (y - 1) * 2 + s - 1 === nowTerm;
        return `<section class="course-term"><h4>${s}학기${current ? '<span>이번 학기</span>' : ''}</h4>
          ${courses.map((r) => showCourse(r, rows)).join('')}</section>`;
      }).join('');
      return `<section class="course-year" ${compact ? '' : 'id="grade-' + y + '"'}>
        <h3>${yearLabel(y)}</h3><div class="course-terms">${semesters}</div></section>`;
    }).join('');
    if (compact) return `<div class="curriculum condensed">${blocks}</div>`;
    const jumps = years.map((y) => btn('grade:' + y, yearLabel(y))).join('');
    return `<div class="sub curriculum-title"><h2>학년별 수업</h2><nav aria-label="학년 바로가기">${jumps}</nav></div>
      <div class="curriculum">${blocks}</div>`;
  }
  function discover() {
    return (
      title('진로 탐색', prefix(), btn('search', i('Search') + ' 직무·과목 검색', 'soft')) +
      `<div class="tabs">${['우리 대학', '전교', '직무별', '채용공고'].map((s, k) => btn('tab:' + k, s, tab === k ? 'active' : '')).join('')}</div>` +
      (tab === 3 ? positionList() : tab === 2
        ? `<div class="trlist">${paths.map((x, index) => btn('job:' + index, `<span>${x.role}<small>${x.work}</small></span>${chevron}`, 'courseRow')).join('')}</div>`
        : Object.entries(HSU_DATA.structure)
            .filter(([college]) => tab === 1 || college === (DB[ui.pair[0]]?.college || ui.entry?.unit))
            .map(
              ([college, depts]) =>
                `<section class="college"><h2>${college}</h2>${Object.entries(depts)
                  .map(
                    ([dept, list]) =>
                      `<h3>${dept === '(학과)' ? '학과' : dept}</h3><div class="trlist">${list
                        .filter((t) => DB[t])
                        .map((t) =>
                          btn(
                            'go:track/' + id(t),
                            `<span>${h(t)}<small>${h(sample(t))}</small></span>${chevron}`,
                            'courseRow',
                          ),
                        )
                        .join('')}</div>`,
                  )
                  .join('')}</section>`,
            )
            .join('') || empty('전교 탭에서 다른 대학을 살펴보세요.'))
    );
  }
  function standard(t) {
    const guide = meta(t),
      text = guide.standard?.join('\n') || requirement(t).text;
    const pending = pendingRules(t, state.year);
    return `<div class="standard"><b>${h(t)}</b><p>${h(text || '학부 확인 필요')}</p>${pending.map((p) => `<details><summary class="warn">학부 확인 · ${h(p.plan)}</summary><p>${h(p.why)}</p>${p.tel ? '<small>' + h(p.tel) + '</small>' : ''}</details>`).join('')}<small>${guide.standard?.length ? '2026 트랙가이드 ' + guide.page + '쪽' : '졸업요건 자료'} · 개인별 졸업 판정 전</small></div>`;
  }
  function detail(t) {
    const data = meta(t);
    return (
      btn('go:discover', i('ArrowLeft', 16) + ' 트랙 탐색', 'link') +
      title(
        h(t),
        DB[t].college + ' · ' + DB[t].dept,
        btn('base:' + id(t), '이 트랙으로 비교' + arrow, 'primary'),
      ) +
      `<section class="panel"><h2>${h(sample(t))}</h2><p>${h(data.goal?.join(' ') || '트랙 소개 확인 필요')}</p><small>2026 트랙가이드 ${data.page || '확인 필요'}쪽</small></section>` +
      community.link([id(t)]) +
      sub('어떤 일을 할 수 있나요?') +
      `<div class="trlist">${paths.map((r, k) => (r.t === t ? btn('job:' + k, `<span>${h(r.role)}<small>${h(r.work)}</small></span>${chevron}`, 'courseRow') : '')).join('')}</div>` +
      curriculum(rowsFor(t)) +
      sub('졸업요건') +
      standard(t)
    );
  }
  // 트랙별 역할은 demos의 기준 트랙과 상대 트랙 순서다. 예시는 수업과 계획에 연결한다.
  function career(title, benefit, first, second, jobs, project, story) {
    return {title, benefit, first, second, jobs, project, story};
  }
  const compareCopy = [
    [
      career(
        "사용하기 쉬운 웹 화면 설계하고 구현하기",
        "사용자가 막히는 지점을 찾아 화면을 고치고, 실제 웹에서 더 쉽게 쓰는지 확인해요.",
        "웹 화면과 버튼 동작 구현",
        "사용자 관찰과 화면 설계",
        "UX 디자이너 · 프론트엔드 개발자",
        "축제 공연 예매 화면",
        "친구들이 좌석 선택에서 헤매는 이유를 찾아 예매 화면을 고쳐요."
      ),
      career(
        "모바일 앱부터 서버까지 직접 개발하기",
        "휴대폰 앱에서 저장한 내용을 PC 웹에서도 바로 볼 수 있게 앱과 서버를 연결해요.",
        "웹 화면 개발과 서버의 데이터 처리",
        "안드로이드·아이폰 앱 개발",
        "모바일 앱 개발자 · 백엔드 개발자 · 풀스택 개발자",
        "모바일 축제 입장권",
        "앱에서 예매하면 서버가 빈 좌석을 확인하고 입장권을 보내요."
      ),
    ],
    [
      career(
        "고객 데이터를 분석해 마케팅 전략 짜기",
        "구매 습관이 비슷한 고객을 묶고 그룹마다 다른 판매 전략을 세워요.",
        "구매 패턴 분석",
        "고객별 판매 전략 수립",
        "고객 데이터 분석가 · 마케팅 기획자",
        "재구매 캠페인",
        "첫 구매 고객과 단골 고객에게 각각 어떤 혜택을 줄지 정해요."
      ),
      career(
        "판매량을 예측해 재고 계획 세우기",
        "과거 판매량으로 수요를 예측하고 남거나 부족할 물량을 따져 발주량을 정해요.",
        "판매 데이터 분석과 예측 모델 개발",
        "예측 결과를 활용한 의사결정",
        "수요 예측 분석가 · 재고 관리 담당자",
        "월별 발주 계획",
        "지난해 판매 기록으로 다음 달 상품별 주문량을 정해요."
      ),
    ],
    [
      career(
        "역사 기록을 영상으로 재현하기",
        "기록에서 당시의 생활상을 찾고 사진만 남은 장면을 영상과 애니메이션으로 되살려요.",
        "사진과 구술 기록 해석",
        "영상 연출과 애니메이션 제작",
        "다큐멘터리 PD · 애니메이터",
        "우리 동네 다큐",
        "옛 사진 속 골목을 주민 인터뷰와 애니메이션으로 재현해요."
      ),
      career(
        "역사 자료로 참여형 전시 설계하기",
        "관람객이 직접 시대와 장소를 고르며 변화를 살펴볼 수 있게 기록을 구성해요.",
        "사료 조사와 이야기 구성",
        "관람객의 선택에 반응하는 화면 설계",
        "전시 기획자 · 미디어 디자이너",
        "동네의 변천사",
        "연표에서 연도를 누르면 같은 거리의 옛 모습과 현재가 겹쳐 보여요."
      ),
    ],
    [
      career(
        "반도체 회로를 설계하고 성능 검증하기",
        "설계한 회로가 예상대로 작동하는지 전류와 신호를 측정해 확인해요.",
        "반도체 회로 설계",
        "전기 신호 측정과 분석",
        "반도체 설계 엔지니어 · 회로 검증 엔지니어",
        "저전력 회로 검증",
        "전력 소모를 줄이도록 회로를 바꾼 뒤 실제로 줄었는지 측정해요."
      ),
      career(
        "센서 신호로 로봇 움직임 제어하기",
        "주변을 감지하는 회로와 로봇의 움직임을 연결해 장애물에 반응하게 해요.",
        "센서 신호 처리 회로 설계",
        "로봇 동작 제어",
        "임베디드 개발자 · 로봇 제어 엔지니어",
        "장애물을 피하는 로봇",
        "센서가 벽을 감지하면 속도를 줄이고 방향을 바꾸게 해요."
      ),
    ],
    [
      career(
        "고객 취향에 맞춰 패션 브랜드 디자인하기",
        "어떤 고객에게 옷을 팔지 정하고 매장과 포장에서 같은 인상을 주도록 디자인해요.",
        "로고와 패키지 디자인",
        "패션 소비자와 판매 채널 분석",
        "브랜드 디자이너 · 패션 마케터",
        "패션 브랜드 출시",
        "고객 조사 결과로 옷에 붙이는 태그와 쇼핑백을 디자인해요."
      ),
      career(
        "브랜드 디자인과 사업 전략 함께 짜기",
        "제품의 판매 가격과 제작 비용을 따져 실제로 생산할 디자인을 결정해요.",
        "브랜드 이미지와 포장 설계",
        "제품 가격과 수익성 분석",
        "브랜드 매니저 · 패키지 디자이너",
        "상품 패키지 제안",
        "두 가지 포장 시안의 인상과 제작비를 비교해 하나를 골라요."
      ),
    ],
    [
      career(
        "주민 의견을 반영해 교통 정책 설계하기",
        "교통 기록과 주민이 겪는 불편을 함께 살펴 대중교통 개선안을 만들어요.",
        "노선과 배차 분석",
        "주민 의견 조사와 정책 기획",
        "교통 계획가 · 공공정책 연구원",
        "버스 노선 개편안",
        "승하차량과 주민 설문을 바탕으로 배차 간격을 조정해요."
      ),
      career(
        "이동 데이터를 분석해 교통 혼잡 예측하기",
        "이동 기록과 도로 구조를 함께 살펴 언제 어디가 붐빌지 예측해요.",
        "교통망과 공간 분석",
        "시간대별 이동량 예측",
        "교통 데이터 분석가 · 교통 계획가",
        "혼잡 예측 지도",
        "다음 출근 시간에 붐빌 정류장을 지도에 표시해요."
      ),
    ],
  ];
  const novel = career(
        "독자의 선택에 따라 바뀌는 웹 콘텐츠 만들기",
        "이야기의 갈림길을 직접 쓰고 독자가 고른 길에 따라 다음 장면이 바뀌도록 구현해요.",
        "독자의 선택에 반응하는 화면 개발",
        "인물과 줄거리 기획",
        "웹소설 기획자 · 프론트엔드 개발자",
        "독자가 결말을 고르는 웹소설",
        "주인공이 편지를 열지, 돌려줄지 고르면 다른 결말이 펼쳐져요."
      );
  function pairIndex(pair) {
    const demo = demos.findIndex(a => pair.includes(a[1]) && a.slice(2,4).some(t => pair.includes(t)));
    if (demo < 0) return null;
    return [demo, pair.includes(demos[demo][2]) ? 0 : 1];
  }
  function result(k) {
    const pair = [track(0),track(k)];
    const idx = pairIndex(pair);
    const story = idx ? compareCopy[idx[0]][idx[1]] :
      pair.includes(webT) && pair.includes('문학문화콘텐츠학과') ? novel : null;
    if (story) {
      const base = idx ? demos[idx[0]][1] : webT;
      return {...story, skills: pair.map(t=>t===base ? story.first : story.second)};
    }
    const [t,u]=pair;
    const seed = paths.find(x => pair.includes(x.t) && pair.includes(x.u) && x.task);
    if (seed) return {title:seed.role, benefit:seed.task, type:'관련 직무', project:seed.work};
    for (const [from, to] of [[t,u],[u,t]]) {
      const link = meta(from).links?.find((row) => row[3]?.includes(to) && row[2]);
      if (link) return {title:link[2],benefit:short(from)+' 트랙가이드 '+meta(from).page+'쪽에 나온 연계 분야예요.',type:'학교 연계 분야'};
    }
    return {title:'트랙별로 배우는 내용',skills:pair.map(sample), type:'개별 트랙 정보'};
  }
  function outcomeText(k,info){
    return `<h2>${h(info.title)}</h2>${info.benefit?`<p>${h(info.benefit)}</p>`:''}
      ${info.skills?.map((skill,j)=>`<p><b>${h(label(j?k:0))}</b> ${h(skill)}</p>`).join('')||''}
      ${info.jobs?`<p><b>관련 직무</b> ${h(info.jobs)}</p>`:''}`;
  }
  // 순서는 compareCopy의 왼쪽·오른쪽과 대응한다. 과목명과 편성 학기는 DB에서 읽는다.
  // prettier-ignore
  const projectLessons = [
    [
      [['CTE0002','공연 목록과 예매 버튼 만들기'], ['T02A001','친구가 예매 중 막히는 지점 찾기'], ['V024003','좌석을 고르면 결제 금액 바꾸기']],
      [['CTE0002','모바일 예매 화면 구성하기'], ['V021004','휴대폰에 입장권 표시하기'], ['V024004','중복 예매를 막는 서버 만들기']],
    ],
    [
      [['V022006','구매 내역을 품목별로 정리하기'], ['R010059','다시 구매하는 이유 가설 세우기'], ['V022003','소비 패턴이 비슷한 고객끼리 묶기']],
      [['V022006','월별 판매량 정리하기'], ['R01G013','상품별 수요 예측하기'], ['V022003','예측과 실제 판매량 비교하기']],
    ],
    [
      [['P010160','옛 사진에서 생활의 변화 찾기'], ['P01A005','주민 인터뷰로 이야기 엮기'], ['T022009','과거 장면을 애니메이션으로 재현하기']],
      [['P010160','시대별로 지역 기록 분류하기'], ['T020076','연표에 들어갈 짧은 영상 만들기'], ['T02B013','관람객이 눌러 보는 화면 설계하기']],
    ],
    [
      [['V030023','회로에 흐르는 전류 측정하기'], ['V035007','전력을 줄이는 회로 구상하기'], ['V030063','설계와 측정 결과 대조하기']],
      [['CTE0027','로봇의 움직임 파악하기'], ['V030063','센서 신호를 처리하는 회로 설계하기'], ['V037011','장애물을 만나면 방향 바꾸기']],
    ],
    [
      [['T010004','고객이 선호하는 포장 조사하기'], ['T020071','제품의 색과 로고 정하기'], ['T02C015','포장 시안 제작하기']],
      [['R010057','목표 고객과 판매 방식 정하기'], ['T020071','브랜드 인상 설계하기'], ['T02C015','제작비에 맞는 패키지 비교하기']],
    ],
    [
      [['R015004','주민에게 물어볼 설문 설계하기'], ['R010082','정류장별 배차 간격 조정하기'], ['R010119','주민 의견을 정책 제안서에 담기']],
      [['V022006','시간대별 승하차 기록 정리하기'], ['R018009','혼잡한 구간을 지도에 표시하기'], ['V022003','다음 혼잡 시간대 예측하기']],
    ],
  ];
  const novelLessons = [
    ['CTE0002', '소설 한 장면과 선택 버튼 만들기'],
    ['Y020005', '주인공의 선택에 따라 결말 나누기'],
    ['V024003', '선택한 결말로 화면 전환하기'],
  ];
  const sameCourse = (a, b) => a === b || equivalent(a, b);
  const slotOf = (r) => (r.anyYear ? 0 : r.year - 1) * 2 + r.semester - 1;
  function lessonSet(k) {
    const pair = [track(0), track(k)];
    const idx = pairIndex(pair);
    const custom = idx ? projectLessons[idx[0]][idx[1]] :
      pair.includes(webT) && pair.includes('문학문화콘텐츠학과') ? novelLessons : null;
    const rows = [];
    function include(t, code, purpose) {
      const r = byCode.get(code)?.find((c) => c.track === t);
      if (!r || rows.some((c) => sameCourse(c.code, code))) return false;
      rows.push({ ...r, purpose: purpose || courseWork[code]?.[0]?.[1] || sample(t) });
      return true;
    }
    if (custom) {
      for (const [code, purpose] of custom) {
        // 두 트랙에 함께 실린 실험 과목은 이 예시에서 맡은 역할로 표시한다.
        const owners = code === 'V030023' ? ['전자트랙'] : pair;
        owners.some((t) => include(t, code, purpose));
      }
    } else {
      // 별도 예시가 없는 조합은 각 트랙의 직무 예시를 구분해서 제공한다.
      for (const t of pair) {
        const subject = pathOf.get(t)?.subject;
        if (!include(t, subject?.code))
          rowsFor(t)
            .filter((c) => courseWork[c.code])
            .some((c) => include(t, c.code));
      }
    }
    return { rows: rows.sort((a, b) => slotOf(a) - slotOf(b)), custom: !!custom };
  }
  function qualification(t) {
    const requirement = prereq(t);
    if (!freshman() || account.year < 2023 || !requirement?.value?.grade_min) return '';
    const { course, grade_min } = requirement.value;
    const source = research.sources[requirement.refs[0][0]];
    return `<a class="qualify" target="_blank" rel="noopener noreferrer" href="${h(source.url)}">${h(short(t))} 선택 조건 · ${h(course)} ${h(grade_min)} 이상 ${i('ArrowUpRight', 14)}</a>`;
  }
  function projectPanel(k, info = result(k)) {
    const { rows, custom } = lessonSet(k);
    if (!rows.length) return empty('관련 수업 자료를 확인하고 있어요.');
    const count = rows.filter((c) => !used(c.code)).length;
    const roles = [...new Set(rows.map((c) => courseWork[c.code]?.[0]?.[0]).filter(Boolean))];
    return `<div class="inner lessonSet">
      ${info.project?`<small>프로젝트 예시</small><h3>${h(info.project)}</h3>${info.story?`<p>${h(info.story)}</p>`:''}`:''}
      <div class="row"><h3>${custom ? '관련 수업' : '트랙별 수업 예시'}</h3>
      <small>${rows.length}과목</small></div>
      ${rows
        .map((c) => {
          const old = used(c.code);
          const semesters = byCode
            .get(c.code)
            .filter((r) => r.track === c.track && listedYear(r) === listedYear(c))
            .map((r) => r.semester);
          const when = yearLabel(listedYear(c)) + ' ' + [...new Set(semesters)].sort().join('·') + '학기';
          return btn(
            'course:' + c.code,
            `<span><small>${h(short(c.track))} · ${h(when)}</small>
          <b>${h(c.name)}</b><small>${h(c.purpose)}</small></span>${old ? '<em>' + stage(old) + '</em>' : chevron}`,
            'courseRow',
          );
        })
        .join('')}
      ${qualification(track(k))}
      <div class="lessonActions">
        ${btn('evidence:' + k, i('BriefcaseBusiness', 17) + '직무와 공고' + chevron, 'link')}
        ${btn('bundle:' + k, count ? '수업 골라 담기' + add : '담은 수업 보기' + chevron, 'soft')}
      </div>${!info.jobs && roles.length ? `<small>${h(roles.join(' · '))}</small>` : ''}
    </div>`;
  }

  // 통합 시안의 추가 공고 사례. 직무별 활용은 교육과정과 연결한 예시다.
  // prettier-ignore
  const studioPosts = [
    ['테일크루','웹소설 PD · 경력 1년 이상','작가와 이야기 방향을 정하고 원고 다듬기',258386,['Y020005','Y020031']],
    ['이브로드캐스팅','콘텐츠 PD · 경력 1년 이상','현장 다큐멘터리 촬영과 편집, 직접 편집한 영상 포트폴리오 제출',335164,['P01A005']],
    ['빌드블록','유튜브 영상 콘텐츠 PD','인터뷰와 다큐멘터리의 기획부터 후반 제작까지 진행',394860,['T020076','P01A005']],
    ['이동의즐거움','데이터 분석가 · 분석 경력 5년 이상','대중교통 이용 데이터를 분석해 노선 운영 개선',219882,['R018009','R010082']],
  ].map(([company,position,summary,id,codes])=>({company, position, summary, codes, field:'업무·요건', url:'https://www.wanted.co.kr/wd/'+id}));
  const allPosts = [...jobPostings, ...studioPosts];
  const postsFor = (code) => allPosts.filter((p) => p.codes.includes(code));
  function postSummary(post) {
    return `<a class="jobSource" href="${h(post.url)}" target="_blank" rel="noopener noreferrer"><span>
      <b>${h(post.company)} · ${h(post.position)}</b><small>${h(post.field)} · ${h(post.summary)}</small>
    </span>${i('ArrowUpRight', 17)}</a>`;
  }
  const postNote = '<small>2026년 12월에 확인한 공고예요. 소개한 과목은 기업의 필수 이수 조건이 아니에요.</small>';
  function evidence(k) {
    const { rows } = lessonSet(k);
    const posts = allPosts.filter((p) => rows.some((c) => p.codes.includes(c.code)));
    pop(
      '직무와 채용공고',
      rows
        .map(
          (c) => `<section class="lessonJob">
        <small>${h(short(c.track))}</small>${btn('course:' + c.code, h(c.name) + chevron, 'link')}
        ${(courseWork[c.code] || []).map(([role, task]) => `<p><b>${h(role)}</b> · ${h(task)}</p>`).join('') || empty('확인한 직무 사례가 없어요.')}
      </section>`,
        )
        .join('') +
        sub('공고에서 찾은 역량') +
        (posts.length
          ? postNote +
            posts
              .map(
                (p) =>
                  `<div class="jobMatch">${postSummary(p)}<small>관련 수업 · ${h(
                    rows
                      .filter((c) => p.codes.includes(c.code))
                      .map((c) => c.name)
                      .join(', '),
                  )}</small></div>`,
              )
              .join('')
          : empty('이 수업과 연결한 공고는 아직 없어요.')),
      btn('positions', '다른 공고 보기', 'link') + btn('bundle:' + k, '수업 골라 담기' + chevron, 'primary'),
    );
  }
  const positions = [...new Set(allPosts.map((p) => p.url))].map((url) =>
    allPosts.filter((p) => p.url === url),
  );
  function positionList() {
    return (
      postNote +
      '<div class="trlist">' +
      positions
        .map(([p], j) =>
          btn(
            'position:' + j,
            `<span>${h(p.position)}<small>${h(p.company)}</small></span>${chevron}`,
            'courseRow',
          ),
        )
        .join('') +
      '</div>'
    );
  }
  function position(j) {
    const posts = positions[j];
    pop(
      posts[0].position,
      postNote +
        posts
          .map((p) => {
            const codes = p.codes.filter((code) => byCode.has(code));
            return `<section class="jobMatch">${postSummary(p)}
        ${codes.map((code) => showCourse(byCode.get(code)[0])).join('') || empty('전공 편성 자료 확인 필요')}</section>`;
          })
          .join(''),
      btn('positions', '공고 목록', 'soft'),
    );
  }

  function eligibleTerms(r) {
    const rows = byCode.get(r.code).filter((c) => c.track === r.track);
    return terms.map((_, n) => n).filter((n) => n >= nowTerm && rows.some((c) => c.semester === (n % 2) + 1));
  }
  function bundle(k) {
    const { rows } = lessonSet(k);
    let count = 0;
    const body = rows
      .map((r) => {
        const old = used(r.code),
          options = eligibleTerms(r);
        const n = options.find((t) => t >= slotOf(r)) ?? options[0];
        const ready = !old && options.length;
        if (ready) count++;
        const title = `<b>${h(r.name)}</b><small>${h(short(r.track))} · ${h(r.credit ?? '미확인')}학점</small>`;
        return `<div class="bundleRow">${
          ready
            ? `<label><input type="checkbox" value="${h(r.code)}" checked><span>${title}</span></label>
        <select aria-label="${h(r.name)} 계획 학기">${options.map((t) => `<option value="${t}" ${n === t ? 'selected' : ''}>${terms[t]}</option>`).join('')}</select>`
            : `<span>${title}</span><small>${old ? (old.code !== r.code ? '동일 과목 · ' : '') + terms[old.t] + ' ' + stage(old) : '남은 학기 편성 없음'}</small>`
        }</div>`;
      })
      .join('');
    pop(
      '학업계획에 담기',
      `<small>${h(label(0))} + ${h(label(k))} · 수업 예시</small>${body}
      <p class="planHint">2026년 편성 기준이에요. 다음 해 개설과 수강 자격은 신청 전에 확인하세요.</p>`,
      count
        ? btn('commitBundle:' + k, count + '과목 담기', 'primary')
        : btn('go:plan', '학업계획 보기', 'primary'),
    );
  }
  function selectedLessons() {
    return Array.from(modal.querySelectorAll('.bundleRow input:checked'), (el) => ({
      code: el.value,
      t: Number(el.closest('.bundleRow').querySelector('select').value),
    }));
  }
  function addToPlan(items, source) {
    const before = JSON.stringify(ui);
    for (const { code, t } of items) {
      if (used(code) || !catalog.has(code) || !Number.isInteger(t) || t < nowTerm || t >= terms.length)
        continue;
      ui.items.push(assignment(code, ui.pair, t));
      recordIntent(code, t, source);
    }
    for (const key in ui.bags) ui.bags[key] = ui.bags[key].filter((c) => !used(c));
    sync();
    if (!save()) {
      ui = JSON.parse(before);
      sync();
      return false;
    }
    prefs.lastTerm = Math.min(...items.map((x) => x.t));
    persist();
    return true;
  }
  function commitBundle(k) {
    const items = selectedLessons(),
      { rows, custom } = lessonSet(k);
    if (
      !items.length ||
      items.some(
        (x) => !rows.some((r) => r.code === x.code && eligibleTerms(r).includes(x.t)) || used(x.code),
      )
    )
      return bundle(k);
    if (!addToPlan(items, custom ? result(k).project : label(0) + ' + ' + label(k)))
      return pop('저장하지 못했어요', '브라우저 저장 공간을 확인하세요.');
    go('plan');
    toast(items.length + '과목을 학업계획에 담았어요.');
  }

  // 가상 계정의 실제 이수 내역은 그대로 둔다. 원안과 비교할 수 있도록 계획만 별도로 기억한다.
  function recordIntent(code, t, source = '') {
    const log = (ui.intent ??= []);
    if (!log.some((x) => x.code === code && x.t === t)) log.push({ code, t, source });
  }
  function intents() {
    const rows = [...(ui.intent || [])];
    for (const x of ui.items.filter((x) => x.status === 'planned'))
      if (!rows.some((r) => r.code === x.code && r.t === x.t)) rows.push({ code: x.code, t: x.t });
    return rows.sort(byTime);
  }
  function progressView(t) {
    const goals = intents().filter((x) => x.t === t);
    const enrolled = ui.items.filter((x) => x.t === t && x.status !== 'planned');
    const matched = (x) => enrolled.find((e) => sameCourse(x.code, e.code));
    const others = enrolled.filter((e) => !goals.some((x) => sameCourse(x.code, e.code)));
    const goalRow = (x) => {
      const done = matched(x),
        current = done || used(x.code);
      const label = current
        ? x.t === current.t
          ? stage(current)
          : terms[current.t] + ' ' + stage(current)
        : t < nowTerm
          ? '이수 기록 없음'
          : '계획에서 뺌';
      const note = [
        x.source,
        current && current.code !== x.code
          ? '동일 과목 · ' + (catalog.get(current.code)?.name || current.code)
          : '',
      ].filter(Boolean);
      return btn(
        'course:' + x.code + ':' + t,
        `<span>${h(catalog.get(x.code)?.name || x.code)}<small>${h(note.join(' · '))}</small></span><em class="${done ? 'on' : ''}">${h(label)}</em>`,
        'courseRow',
      );
    };
    pop(
      '계획과 실제 수강',
      `<select class="progressTerm" aria-label="비교 학기">${terms.map((v, n) => `<option value="${n}" ${n === t ? 'selected' : ''}>${v}</option>`).join('')}</select>
      <div class="planHint">${t > nowTerm ? '아직 시작하지 않은 학기예요.' : '가상 계정의 수강 중·이수 내역과 비교해요.'}</div>` +
        sub('담았던 수업 ' + goals.length + '개') +
        (goals.length ? goals.map(goalRow).join('') : empty('이 학기에 저장한 계획이 없어요.')) +
        (others.length
          ? sub('계획 기록이 없는 수강 내역') + others.map((x) => goalRow({ ...x, source: '' })).join('')
          : '') +
        (t <= nowTerm && goals.length
          ? `<p class="planHint">계획한 수업 중 ${goals.filter(matched).length}개를 듣고 있거나 이수했어요.</p>`
          : ''),
      btn('close', '닫기', 'soft'),
    );
  }
  function basketView(t) {
    const list = ui.bags[t] || [];
    const rows = list.map((code) => {
      const opts = optionsFor(code, t).filter((s) => s.slots && !blockedSection(s));
      const fixed = ui.items.filter((x) => x.t === t).flatMap((x) => x.section?.slots || []);
      const peer = list.find(
        (other) =>
          other !== code &&
          opts.length &&
          optionsFor(other, t).some((s) => s.slots && !blockedSection(s)) &&
          optionsFor(other, t)
            .filter((s) => s.slots && !blockedSection(s))
            .every((b) => opts.every((a) => a.slots.some((slot) => b.slots.includes(slot)))),
      );
      const why = !opts.length
        ? '분반 시간 확인 필요'
        : opts.every((o) => o.slots.some((slot) => fixed.includes(slot)))
          ? '고정한 시간표와 겹침'
          : peer
            ? (catalog.get(peer)?.name || peer) + ' · 시간 겹침'
            : opts.length + '개 분반';
      return `<div class="row">${btn('course:' + code + ':' + t, `<span>${h(catalog.get(code)?.name || code)}<small>${h(why)}</small></span>`, 'courseRow')}
        ${btn('dropBag:' + t + ':' + code, i('X'), 'icon', '장바구니에서 ' + code + ' 빼기')}</div>`;
    });
    pop(
      '시간표 장바구니',
      `<select class="basketTerm" aria-label="장바구니 학기">${terms.map((v, n) => (n >= nowTerm ? `<option value="${n}" ${n === t ? 'selected' : ''}>${v} · ${(ui.bags[n] || []).length}/10</option>` : '')).join('')}</select>
      <p class="planHint">시간이 겹쳐도 담을 수 있어요. 가능한 조합은 시간표에서 확인하세요.</p>` +
        (rows.join('') || empty('이 학기에 담은 후보가 없어요.')),
      btn('addpick:' + t, '수업 찾기' + add, 'soft') +
        (list.length ? btn('simBag:' + t, '시간표 만들기' + arrow, 'primary') : ''),
    );
  }
  function updateBasketButton() {
    const button = modal.querySelector('[data-do^="candidate:"]');
    const selected = modal.querySelector('.when input:checked');
    if (!button || !selected) return;
    const code = button.dataset.do.split(':')[1];
    const list = ui.bags[+selected.value] || [];
    const held = list.some((x) => sameCourse(x, code));
    button.textContent = held ? '장바구니 보기' : '시간표 장바구니';
    modal.querySelector('.bagError').textContent = '';
  }
  function addCandidate(code) {
    const t = Number($('input[name=when]:checked')?.value);
    if (!Number.isInteger(t) || t < nowTerm || t >= terms.length) return;
    if ((ui.bags[t] || []).some((x) => sameCourse(x, code))) return basketView(t);
    const old = term;
    term = t;
    const error = addBag(code);
    term = old;
    if (error) {
      modal.querySelector('.bagError').textContent = error;
      return;
    }
    basketView(t);
  }

  function comparison() {
    const choose = (n) =>
      btn(
        'pick:' + n,
        h(label(n)) + i('ChevronDown', 16),
        'trackbtn',
        ['공통 트랙', '왼쪽 트랙', '오른쪽 트랙'][n] + ' 바꾸기',
      );
    const tabs = ['진로와 수업', '과목 차이', '졸업요건'];
    const panel = (k) => {
      const t = track(k),
        other = track(3 - k);
      const info = result(k);
      const cover = demos.findIndex((d) => d[1] === track(0) && d[2] === t);
      const outcomeIcon =
        t === uxT
          ? 'Pencil'
          : t === mobT
            ? 'Smartphone'
            : t === '빅데이터트랙'
              ? 'ChartNoAxesCombined'
              : 'Puzzle';
      const codes = new Set(rowsFor(other).map((c) => c.code));
      const shared = new Set(rowsFor(track(0)).map((c) => c.code));
      const specific = rowsFor(t).filter((r) => !codes.has(r.code) && !shared.has(r.code));
      const saved = prefs.saved.some((x) => x[0] === id(track(0)) && x[1] === id(t));
      return `<article class="pair pair${k}"><div class="row"><span class="letter">${k === 1 ? '1' : '2'}</span><b>${h(label(0))}</b><span>+</span>${choose(k)}${btn('bookmark:' + k, i('Bookmark'), 'icon pin ' + (saved ? 'pinned' : ''), saved ? '조합 저장 해제' : '조합 저장')}</div>
  ${
    tab === 0
      ? `<div class="outcome">${cover >= 0 ? projectArt(cover) : ''}<div class="cap"><small>${h(info.type || '함께 배우면')}</small>${cover < 0 ? i(outcomeIcon, 22) : ''}</div>${outcomeText(k,info)}</div>
  ${projectPanel(k,info)}`
      : tab === 1
        ? `<div class="inner"><h3>${h(short(t))} 직접 편성 수업</h3><small>${h(short(other))} 및 공통 트랙과 겹치는 코드 제외</small>${specific.length ? curriculum(specific, true) : empty('직접 편성 과목에 차이가 없어요.')}</div>`
        : standard(t)
  }
  <div class="pair-links">${btn('go:track/' + id(t), '트랙 자세히 보기' + chevron, 'link')}${community.link([id(track(0)),id(t)])}</div></article>`;
    };
    return (
      title(
        '트랙 조합 비교',
        '탐색용 조합 · 내 소속과 전공은 그대로예요.',
        btn('go:plan', '학업계획 보기' + arrow, 'primary'),
      ) +
      `<div class="baseline">${badge('Layers')}<b>공통 트랙</b>${choose(0)}<span class="baseRole">${h(sample(track(0)))}</span>${btn('go:track/' + id(track(0)), '트랙 소개' + chevron, 'link')}</div>
 ${qualification(track(0))}
 <div class="tabs">${tabs.map((v, j) => btn('tab:' + j, v, tab === j ? 'active' : '')).join('')}</div>
 <div class="pairs">${panel(1) + panel(2)}</div>` +
      (tab === 2
        ? sub('두 조합에 공통인 졸업요건') +
          standard(track(0)) +
          `<p>같은 요건의 중복 인정 및 실제 이수 기준은 학부 확인이 필요해요.</p>`
        : tab === 0 ? '' : sub(label(0) + ' 수업', 'go:track/' + id(track(0))) +
          `<div class="trlist">${rowsFor(track(0))
            .filter((r, j, a) => a.findIndex((c) => c.code === r.code) === j)
            .slice(0, 4)
            .map((r) => showCourse(r))
            .join('')}</div>`)
    );
  }
  function plan() {
    const candidates = Object.values(ui.bags).reduce((total,list) => total+list.length,0);
    return (
      title(
        '나의 학업계획',
        '2026학년도 편성 기준 · 계획은 이수 학점에 포함되지 않아요.',
        btn('go:1,5', '시간표 시뮬레이션' + arrow, 'primary'),
      ) +
      `<div class="intentActions">${btn('progress',i('ChartNoAxesCombined')+'계획과 실제 수강','link')}${btn('basket',i('CalendarDays')+'시간표 장바구니'+(candidates ? ' '+candidates : ''),'link')}</div>
      <div class="row planTools">${btn('search', '과목 찾기' + add, 'soft')}${btn('go:0,0', '학기 이동·상세 편집' + chevron, 'link')}</div><div class="years">${[
        0, 1, 2, 3,
      ]
        .map(
          (y) =>
            `<section><h2>${y + 1}학년</h2>${[2 * y, 2 * y + 1]
              .map((n) => {
                const list = ui.items.filter((x) => x.t === n);
                return `<article class="term"><h3>${(n % 2) + 1}학기 ${n === nowTerm ? '<em>현재</em>' : ''}</h3>${list.map((x) => btn('course:' + x.code, `<span>${h(catalog.get(x.code)?.name || x.code)}<small>${stage(x)}</small></span>`, 'courseRow')).join('') || '<small>등록된 수업 없음</small>'}${n >= nowTerm ? btn('addpick:' + n, add + ' 수업', 'link') : ''}</article>`;
              })
              .join('')}</section>`,
        )
        .join('')}</div>`
    );
  }
  function tools() {
    const show = { study: [1, 2], portfolio: [3], notice: [4], all: [0, 1, 2, 3, 4] }[page];
    return (
      title(
        nav.find((x) => x[0] === page)[2],
        '중앙대형 체험판과 가상 학생의 학업계획을 공유해요.',
        btn('go:classic', '중앙대형 홈' + arrow, 'soft'),
      ) +
      `<div class="toolgrid">${
        page === 'all'
          ? `<article class="panel"><h2>${brandName}</h2>` +
            nav
              .slice(1, -1)
              .map(([k, icon, t]) => btn('go:' + k, t + chevron, 'courseRow'))
              .join('') +
            '</article>'
          : ''
      }${show.map((g) => `<article class="panel"><h2>${groups[g]}</h2>${menus[g].map((t, j) => btn('go:' + g + ',' + j, t + chevron, 'courseRow')).join('')}</article>`).join('')}</div>`
    );
  }
  function graduation() {
    const pair = ui.pair.length ? ui.pair : [track(0), track(1)];
    return (
      title(
        '졸업요건',
        ui.pair.length ? prefix() : '비교 중인 조합 1 기준 · 트랙 미정',
        btn('go:0,1', '이수 내역 확인' + arrow, 'primary'),
      ) +
      `<section class="panel"><h2>${pair.map(short).map(h).join(' + ')}</h2><p>학번과 전공 이수 유형에 따라 필요한 학점이 달라져요. 아래는 트랙별 요건이에요.</p>${btn('go:compare', '다른 조합과 비교' + chevron, 'link')}</section><div class="pairs">${pair.map(standard).join('')}</div>`
    );
  }

  function render() {
    const [v = 'a', key = 'home', arg] = location.hash.slice(1).split('/');
    design = Object.hasOwn(variants, v) ? v : 'a';
    page = key || 'home';
    modal.close();
    document.body.className = design + (localStorage.getItem('rail-' + design) === '1' ? ' compact' : '');
    const content = {
      home: design === 'a' ? home : design === 'b' ? gallery : comparison,
      discover,
      track: () => detail(tracks[+arg] || webT),
      compare: comparison,
      community: () => community.page(arg),
      plan,
      grad: graduation,
      all: tools,
      portfolio: tools,
      study: tools,
      notice: tools,
      gallery,
    };
    document.title = (page === 'community' ? '커뮤니티 · ' : '') + brandName + ' · ' + design.toUpperCase() + ' ' + variants[design];
    root.innerHTML =
      header() +
      `<main><div class="content">${(Object.hasOwn(content, page) ? content[page] : home)()}<footer>한성대학교 ${brandName}　·　가상 학생 체험판　·　2026학년도 자료</footer></div></main>`;
  }
  function pop(t, html, foot = '') {
    modal.innerHTML = `<div class="modalHead"><h2 id="modalTitle" tabindex="-1">${h(t)}</h2>${btn('close', i('X', 22), 'icon', '닫기')}</div><div class="scroll">${html}</div>${foot ? '<div class="modalFoot">' + foot + '</div>' : ''}`;
    if (!modal.open) modal.showModal();
    (modal.querySelector('.find input') || $('#modalTitle')).focus({ preventScroll: true });
  }
  function toast(t) {
    clearTimeout(timer);
    $('#toast').textContent = t;
    $('#toast').className = 'visible';
    timer = setTimeout(() => ($('#toast').className = ''), 2350);
  }
  function results() {
    const q = norm(filter),
      group = picker.startsWith('pick');
    const match = (s) => !q || norm(s).includes(q) || (q === '문문콘' && s.includes('문학문화콘텐츠'));
    const item = (cmd, name, sub) =>
      btn(cmd, `<span>${h(name)}<small>${h(sub)}</small></span>${chevron}`, 'courseRow');
    const titleBlock = (t, html) => (html ? `<h3>${t}</h3>${html}` : '');
    const choices = [...tracks]
      .sort((a, b) => Number(DB[b].college === state.unit) - Number(DB[a].college === state.unit))
      .filter(
        (t) =>
          match(DB[t].college + DB[t].dept + t + (DB[t].dept === '컴퓨터공학부' ? '컴공' : '')) &&
          (!group || q || !prefs.trio.includes(id(t))),
      );
    const jobs = paths
      .map((x, k) => ({ ...x, k }))
      .filter((x) => match(x.role + x.words + x.work))
      .sort((a, b) => Number(match(b.role)) - Number(match(a.role)))
      .map((x) => item('job:' + x.k, x.role, x.work));
    const courses = sections.filter(
      ([code, r]) =>
        match(code + r[0].name) &&
        (!picker.startsWith('add') || r.some((c) => c.semester === (termPick % 2) + 1)),
    );
    let out = '';
    if (group) {
      const depts = [
        ...new Set(choices.map((t) => (DB[t].dept === '(학과)' ? DB[t].college : DB[t].dept))),
      ];
      for (const dept of depts)
        out += titleBlock(
          dept,
          choices
            .filter((t) => (DB[t].dept === '(학과)' ? DB[t].college : DB[t].dept) === dept)
            .map(t => {
              const other = prefs.trio.indexOf(id(t));
              if (other < 0) return item('choose:'+id(t),t,sample(t));
              const place = ['공통 트랙','왼쪽 트랙','오른쪽 트랙'][other];
              return item('choose:'+id(t), t, place + (other === +picker.slice(-1) ? ' · 선택 중' : ' · 위치 바꾸기'));
            })
            .join(''),
        );
    } else {
      if (!picker.startsWith('add')) {
        out += titleBlock(
          '트랙',
          choices
            .slice(0, q ? 12 : 3)
            .map((t) => item('go:track/' + id(t), t, DB[t].dept + ' · ' + sample(t)))
            .join(''),
        );
        out += titleBlock('직무', jobs.slice(0, q ? 10 : 3).join(''));
        if (q) out += titleBlock('채용공고', positions.map((list,j) => list.some(p => match(p.company+p.position+p.summary)) ?
          item('position:'+j,list[0].position,list[0].company) : '').join(''));
      }
      out += titleBlock(
        '과목',
        courses
          .slice(0, 40)
          .map(([code, r]) => item('course:' + code, r[0].name, code + ' · ' + r[0].track))
          .join(''),
      );
      if (courses.length > 40 && q)
        out += '<small>과목 40개를 먼저 표시했어요. 검색어를 더 입력해 보세요.</small>';
    }
    $('#matches').innerHTML =
      out || empty('검색 결과가 없어요. 다른 단어로 찾아보세요.') + btn('clear', '검색어 지우기', 'soft');
    $('#matches').scrollTop = 0;
  }
  function search(which = '') {
    picker = which;
    filter = '';
    const group = which.startsWith('pick'),
      termMode = which.startsWith('add');
    const prompt = group
      ? '대학, 학부, 트랙 이름'
      : termMode
        ? '과목명 또는 과목 코드'
        : '트랙, 직무, 과목 이름';
    pop(
      group ? '비교할 트랙 바꾸기' : termMode ? terms[termPick] + ' 수업 찾기' : '통합 검색',
      `<div class="find">${i('Search')}<input type="search" aria-label="${prompt}" placeholder="${prompt}" autocomplete="off"></div><div id="matches"></div>`,
    );
    results();
  }
  function job(k) {
    const r = paths[k];
    const jobs = positions.map(([p],j) => {
      const role = norm(p.position.split(' · ')[0]);
      if (role !== norm(r.role) && !positions[j].some(post=>post.codes.includes(r.subject?.code))) return '';
      return btn('position:'+j, h(p.company+' · '+p.position)+chevron,'courseRow');
    }).join('');
    pop(
      r.role,
      `<section class="job"><small>프로젝트 예시</small><h2>${h(r.work)}</h2><p>${h(r.task || r.skill)}</p></section>${sub('연결된 트랙')}${[
        r.t,
        r.u,
      ]
        .filter(Boolean)
        .map((t) => btn('go:track/' + id(t), h(t) + chevron, 'courseRow'))
        .join(
          '',
        )}${r.subject ? sub('관련 수업') + showCourse(r.subject) : ''}${jobs ? sub('관련 채용공고')+jobs : ''}${r.program ? sub('비교과 사례') + `<a class="external" target="_blank" rel="noopener" href="${h(r.program.url)}">${h(r.program.title)} ${i('ArrowUpRight')}</a><p>${h(r.program.apply)} 모집</p>` : ''}`,
      btn('pair:' + k, '이 조합으로 비교하기' + arrow, 'primary'),
    );
  }
  function offerings(rows) {
    const items = new Map();
    for (const r of rows) {
      const name = courseKind(r),
        key = [r.track, listedYear(r), name].join('|');
      if (!items.has(key))
        items.set(key, { track: r.track, year: listedYear(r), kind: name, semesters: new Set() });
      items.get(key).semesters.add(r.semester);
    }
    return (
      [...items.values()]
        .map(
          (r) =>
            `<div class="courseRow"><span>${h(r.track)}<small>${yearLabel(r.year)} ${[...r.semesters].sort().join('·')}학기 · ${h(r.kind)}</small></span></div>`,
        )
        .join('') || empty('편성 자료가 없어요.')
    );
  }
  function course(code, preferred) {
    const rows = byCode.get(code) || [],
      c = rows[0] || catalog.get(code),
      old = used(code);
    const jobs = courseWork[code] || [],
      posts = postsFor(code),
      notes = [...new Set(rows.flatMap(courseNotes))];
    const options = terms
      .map((s, k) => (k >= nowTerm && rows.some((r) => r.semester === (k % 2) + 1) ? k : -1))
      .filter((k) => k >= 0);
    const pick = options.includes(preferred) ? preferred : picker.startsWith('add') && options.includes(termPick)
      ? termPick
      : (options.find((k) =>
          rows.some((r) => r.year === Math.floor(k / 2) + 1 && r.semester === (k % 2) + 1),
        ) ?? options[0]);
    const time = old
      ? `<p>${terms[old.t]} · ${stage(old)}${old.code !== code ? ' (동일 교과목)' : ''}</p>`
      : options.length
        ? `<fieldset class="when"><legend>계획 학기</legend>${options.map((k) => `<label><input type="radio" name="when" value="${k}" ${k === pick ? 'checked' : ''}><span>${terms[k]}</span></label>`).join('')}</fieldset>`
        : '';
    pop(
      c?.name || code,
      `<small>${h(code)} · ${c?.credit ?? '확인 필요'}학점</small>
 ${sub('직무에서 이렇게 써요')}${jobs.length ? jobs.map(([role, task]) => `<div class="job"><b>${h(role)}</b><p>${h(task)}</p></div>`).join('') + '<small>직무 활용 예시 · 공식 강의계획서와 다를 수 있어요.</small>' : empty('확인된 직무 예시가 없어요.')}
 ${posts.length ? sub('공고에서 찾은 역량') + postNote + posts.map(postSummary).join('') : ''}
 ${sub('2026학년도 편성')}${notes.map((n) => '<p>' + h(n) + '</p>').join('')}${offerings(rows)}`,
      time +
        (old
          ? old.status === 'planned' && old.code === code && !old.section
            ? btn('remove:' + code, '계획에서 빼기', 'soft')
            : btn('go:plan', '학업계획 보기', 'primary')
          : options.length
            ? '<div class="bagError" role="status"></div><div class="intentActions">' + btn('candidate:'+code, '시간표 장바구니', 'soft') + btn('add:' + code, '계획에 담기', 'primary') + '</div>'
            : btn('close', '닫기', 'soft')),
    );
    updateBasketButton();
  }
  function compareSet(a, b) {
    if (a === b || a < 0 || b < 0) {
      toast('다른 트랙을 선택해 주세요.');
      return;
    }
    const third = [...prefs.trio, ...initialPair].find((x) => x !== a && x !== b);
    prefs.trio = [a, b, third];
    persist();
    tab = 0;
    go('compare');
  }
  function saved() {
    pop(
      '저장한 조합',
      prefs.saved
        .map(
          ([a, b], j) =>
            `<div class="row">${btn('load:' + j, h(short(tracks[a]) + ' + ' + short(tracks[b])) + chevron, 'courseRow')}${btn('forget:' + j, i('Trash2'), 'icon', '저장 해제')}</div>`,
        )
        .join('') || empty('비교 화면의 북마크를 누르면 여기에 모여요.'),
      btn('go:compare', '트랙 조합 비교' + arrow, 'primary'),
    );
  }
  function act(cmd, button) {
    if (cmd.startsWith('club:')) return community.act(cmd.slice(5), button);
    const [key, x] = cmd.split(':'),
      k = Number(x);
    switch (key) {
      case 'rail':
        if (innerWidth <= 950 || design === 'b') document.body.classList.toggle('drawer');
        else localStorage.setItem('rail-' + design, document.body.classList.toggle('compact') ? '1' : '0');
        return;
      case 'swap':
        category = '전체';
        tab = 0;
        go('#' + x + '/home');
        return;
      case 'go':
        tab = 0;
        category = '전체';
        go(x);
        return;
      case 'example':
        pickProject(k);
        return;
      case 'tab':
        tab = k;
        render();
        return;
      case 'category':
        category = x;
        render();
        return;
      case 'check':
        prefs.checks = prefs.checks.includes(k)
          ? prefs.checks.filter((n) => n !== k)
          : [...prefs.checks, k];
        persist();
        render();
        return;
      case 'profile':
        return pop(
          '가상 학생 선택',
          accounts
            .map((a, j) =>
              btn(
                'person:' + j,
                `<span>${a.name}<small>${j ? a.unit : 'IT공과대학'} · ${terms[a.term]}</small></span>` +
                  (account.id === a.id ? i('Check') : chevron),
                'courseRow',
              ),
            )
            .join(''),
        );
      case 'person':
        community.reset();
        enter(accounts[k]);
        refresh();
        tab = 0;
        go('home');
        return;
      case 'search':
        return search();
      case 'pick':
        return search('pick' + k);
      case 'choose': {
        const index = +picker.slice(-1), other = prefs.trio.indexOf(k);
        if (other >= 0) prefs.trio[other] = prefs.trio[index];
        prefs.trio[index] = k;
        persist();
        render();
        return;
      }
      case 'base':
        return compareSet(
          k,
          [...prefs.trio, ...initialPair].find((x) => x !== k),
        );
      case 'job':
        return job(k);
      case 'pair':
        return compareSet(id(paths[k].t), id(paths[k].u));
      case 'bookmark': {
        const a = prefs.trio[0],
          b = prefs.trio[k],
          idx = prefs.saved.findIndex((v) => v[0] === a && v[1] === b);
        if (idx < 0) prefs.saved.push([a, b]);
        else prefs.saved.splice(idx, 1);
        persist();
        render();
        toast(idx < 0 ? '조합을 저장했어요.' : '저장을 해제했어요.');
        return;
      }
      case 'saved':
        return saved();
      case 'load':
        return compareSet(...prefs.saved[k]);
      case 'forget':
        prefs.saved.splice(k, 1);
        persist();
        render();
        return saved();
      case 'grade': {
        const year = document.getElementById('grade-' + k);
        if (year) {
          year.scrollIntoView({block: 'start'});
          year.querySelector('button')?.focus({preventScroll: true});
        }
        return;
      }
      case 'bundle':
        return bundle(k);
      case 'evidence':
        return evidence(k);
      case 'commitBundle':
        return commitBundle(k);
      case 'position':
        return position(k);
      case 'positions':
        tab = 3;
        return go('discover/jobs');
      case 'progress':
        return progressView(intents().find((x) => x.t >= nowTerm)?.t ?? nowTerm);
      case 'basket': {
        const first = terms.findIndex((_, n) => n >= nowTerm && ui.bags[n]?.length);
        return basketView(first < 0 ? nowTerm : first);
      }
      case 'candidate':
        return addCandidate(x);
      case 'dropBag':
        ui.bags[k] = ui.bags[k].filter((c) => c !== cmd.split(':')[2]);
        save();
        return basketView(k);
      case 'simBag':
        return go('1,5', k);
      case 'course':
        return course(x, Number(cmd.split(':')[2]));
      case 'addpick':
        termPick = k;
        return search('add');
      case 'add': {
        const n = Number($('input[name=when]:checked').value);
        if (used(x) || n < nowTerm || !catalog.has(x)) return;
        if (!addToPlan([{code:x, t:n}])) return pop('저장하지 못했어요','브라우저 저장 공간을 확인하세요.');
        modal.close();
        render();
        toast(terms[n] + ' 계획에 담았어요.');
        return;
      }
      case 'remove':
        for (const item of ui.items) if (item.code === x && item.status === 'planned' && !item.section) recordIntent(x, item.t);
        ui.items = ui.items.filter((c) => !(c.code === x && c.status === 'planned' && !c.section));
        sync();
        save();
        render();
        toast('학업계획에서 뺐어요.');
        return;
      case 'close':
        modal.close();
        return;
      case 'clear':
        $('.find input').value = filter = '';
        $('.find input').focus();
        results();
        return;
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b) act(b.dataset.do, b);
    else if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
        modal.close();
    }
  });
  modal.addEventListener('close', () => {
    if (!modal.open) picker = '';
  });
  modal.addEventListener('change', (e) => {
    if (e.target.matches('.when input')) return updateBasketButton();
    if (e.target.matches('.progressTerm')) return progressView(+e.target.value);
    if (e.target.matches('.basketTerm')) return basketView(+e.target.value);
    if (e.target.matches('.bundleRow input')) {
      e.target.closest('.bundleRow').querySelector('select').disabled = !e.target.checked;
      const n = selectedLessons().length;
      const submit = modal.querySelector('[data-do^="commitBundle:"]');
      submit.disabled = !n;
      submit.textContent = n + '과목 담기';
    }
  });
  modal.addEventListener('input', (e) => {
    if (e.target.matches('.find input')) {
      filter = e.target.value;
      results();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      search();
      return;
    }
    if (e.key === 'Escape' && !modal.open) document.body.classList.remove('drawer');
    if (!modal.open || !$('#matches')) return;
    const list = Array.from(document.querySelectorAll('#matches button')),
      n = list.indexOf(document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      (e.key === 'ArrowDown' ? list[n + 1] || list[0] : n <= 0 ? $('.find input') : list[n - 1])?.focus();
    }
    if (e.key === 'Enter' && e.target.matches('.find input')) {
      e.preventDefault();
      list[0]?.click();
    }
  });
  const community = createCommunity({btn, i, h, go, pop, toast, modal, norm, byCode, compareSet, savedPairs: () => prefs.saved});
  window.addEventListener('hashchange', () => {
    tab = location.hash.endsWith('/discover/jobs') ? 3 : 0;
    render();
    window.scrollTo(0, 0);
  });
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload();
  });
  render();
})();
