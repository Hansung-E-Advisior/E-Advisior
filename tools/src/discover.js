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
