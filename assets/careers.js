// 직무명·역량·프로젝트는 탐색용 예시, 과목과 프로그램은 기존 교내 자료를 참조한다.
const careerKey=s=>s.toLowerCase().replace(/[^가-힣a-z0-9]/g,'');
const trackByName=new Map(tracks.map(t=>[short(t),t]));
const pathCards=pathSeeds.split('\n').map(line=>{
 const [name,role,words,skill,work,gap,course,partner,id,employer]=line.split('|');
 const t=trackByName.get(name),u=trackByName.get(partner);
 const subject=DB[t].courses.find(c=>!c.mutual&&careerKey(c.name).includes(careerKey(course)));
 const program=research.programs.find(p=>p.url.endsWith('/'+id));
 return {t,u,role,words,skill,work,gap,subject,program,employer}
});
const pathOf=new Map(pathCards.map(r=>[r.t,r]));
const projects=[
 ['앱 서비스 기획자','예약 화면에서 이탈한 이유를 조사하고, 화면을 고쳐 다시 측정해요.','예약 단계별 이탈률을 낮춘 앱 시안','사용성 조사와 구현을 모두 설명할 수 있어요.','모바일 기기별 동작 테스트'],
 ['비즈니스 분석가','구매 기록을 고객군별로 나누고, 재구매를 높일 캠페인을 제안해요.','고객 이탈 분석과 캠페인 제안서','분석 결과를 매출 개선 전략으로 연결해요.','실험 설계와 효과 검증'],
 ['영상 콘텐츠 PD','지역의 오래된 사진을 조사해 인터뷰와 애니메이션으로 재구성해요.','지역사 다큐멘터리 예고편','사료 조사부터 장면 구성까지 보여줄 수 있어요.','장편 편집과 사운드 제작'],
 ['반도체 엔지니어','설계한 회로와 실측 파형을 비교해 오차가 생긴 지점을 찾아요.','저전력 회로 설계와 측정 보고서','설계 목표와 실제 신호의 차이를 설명할 수 있어요.','공정 장비 운용 경험'],
 ['브랜드 마케터','고객층을 조사해 패션 브랜드의 패키지를 다시 설계해요.','브랜드 패키지 시안과 선호도 조사','디자인 결정을 구매자 조사로 뒷받침해요.','광고 집행과 전환율 분석'],
 ['도시 데이터 분석가','버스 혼잡도와 주민 의견을 묶어 배차 간격 변경안을 만들어요.','버스 배차 개선 정책 제안서','교통 계획을 공공서비스 운영 관점에서 설명해요.','대규모 이동 데이터 처리']
];
const paths=[...pathCards,...projects.map(([role,task,work],i)=>({...pathOf.get(demos[i][1]),role,work,task,u:demos[i][2],words:['서비스 기획자 PM 프로덕트 매니저','경영 분석','영상 PD','반도체 개발자','브랜드 기획','교통 데이터'][i],employer:null}))];
const extraPaths=[
 ['백엔드 개발자','웹공학','빅데이터','웹서버프로그래밍','동시 예약을 처리하는 서버 API','예약이 몰려도 중복 접수가 생기지 않게 서버와 데이터 저장 방식을 설계해요.','서버 개발자 backend'],
 ['프론트엔드 개발자','웹공학','UX/UI디자인','웹프레임워크1','키보드로도 예약할 수 있는 반응형 웹','사용자 테스트 결과를 반영해 예약 화면을 직접 구현해요.','프론트 개발자 frontend'],
 ['데이터 엔지니어','빅데이터','웹공학','데이터베이스설계','수강 기록 수집과 품질 검사 도구','여러 서비스의 데이터를 모으고 중복과 누락을 걸러내요.','데이터베이스 개발자'],
 ['반도체 공정 엔지니어','시스템반도체','응용산업데이터공학','반도체공정','공정 조건별 불량률 분석표','장비 기록과 불량률을 비교해 점검할 공정을 찾아요.','공정기술 하이닉스']
];
for(const [role,mainUnit,other,course,work,task,words] of extraPaths){
 const t=trackByName.get(mainUnit),u=trackByName.get(other);
 const focus={'백엔드 개발자':'서버 요청과 응답 처리','프론트엔드 개발자':'웹 화면과 상호작용 구현','데이터 엔지니어':'데이터 저장 구조 설계','반도체 공정 엔지니어':'공정 조건과 수율 분석'};
 paths.push({...pathOf.get(t),role,u,task,work,words,skill:focus[role],employer:null,subject:DB[t].courses.find(c=>careerKey(c.name)===careerKey(course))})
}
const programWhy={
 14019:'기사·영상 제작 과정 경험',14298:'다른 문화권과의 협업 연습',14302:'한국어 교육과정 이해',14270:'역사 자료 조사와 발표 사례 탐색',
 14018:'주장을 글로 정리하는 연습',14290:'AI 도구의 활용 방식 탐색',14305:'포트폴리오의 시각 자료 제작',14282:'무용 작품 분석과 발표 사례 탐색',14277:'공연 구성과 무대 표현 살펴보기',
 14085:'지원 기업과 직무 조사',14133:'정책 대안을 문서로 제안하는 연습',14259:'목표 직무별 준비 과정 설계',14273:'소비재 기업의 직무 과제 경험',
 14303:'패션 분야 협업 사례 탐색',14268:'팀 단위로 동작하는 서비스 구현',14299:'융합 프로젝트의 결과 발표 방식 참고',14283:'콘텐츠 분야의 활동 사례 탐색',14215:'AI와 법제도 쟁점 이해'
};
let careerMode='tracks',careerScope='local',careerQuery='';
function startDiscovery(mode='tracks',scope='local'){
 careerMode=mode;careerScope=scope;careerQuery='';ui.college='소속 미정';draw('find')
}
function careerPair(r){
 const own=entryTracks();
 return (r.t==='창업트랙'||(!own.includes(r.t)&&own.includes(r.u)&&r.u!=='창업트랙'))?[r.u,r.t]:[r.t,r.u]
}
function goalButton(i){
 const saved=ui.career===paths[i].role;
 return btn(icon(saved?'Check':'Bookmark',17)+(saved?'관심 직무 저장됨':'관심 직무 저장'),'careerSave:'+i,'soft wide','aria-pressed="'+saved+'"')
}
function savedGoal(){
 const i=paths.findIndex(r=>r.role===ui.career);
 return i<0?'':btn(icon('Target',18)+' 관심 직무 · '+esc(paths[i].role)+' '+chev,'career:'+i,'goalLink')
}
function find(){
 const own=entryTracks();
 const actions=[['tracks','트랙별로 보기'],['jobs','직업으로 찾기'],['alumni','선배 취업 사례']];
 const local=own.length&&careerScope==='local';
 return title('진로 탐색','전공에서 배우는 일과 이어지는 직업을 살펴보세요.',savedGoal()||entryLink())+
 `<div class="careerTabs">${actions.map(([key,text])=>btn(text,'discover:'+key,'','aria-pressed="'+(careerMode===key)+'"')).join('')}</div>
 <div class="careerSearch">${icon('Search',21)}<input id="searchT" type="search" aria-label="진로 검색" placeholder="${careerMode==='alumni'?'직무, 트랙, 가상 회사명 검색':'직업, 트랙, 수업 검색'}" value="${esc(careerQuery)}"></div>
 <div class="careerFilters">${own.length?btn(esc(entryLabel(ui.entry)),'scope:local','','aria-pressed="'+!!local+'"'):''}
 ${btn('전체 대학','scope:all','','aria-pressed="'+!local+'"')}
 ${select('college',[['소속 미정','대학별로 보기'],...new Set(tracks.map(t=>DB[t].college))],ui.college,'관심 대학')}
 ${btn('선택 조건 '+chev,'rules','text')}</div>
 <div id="allT">${tracksView(careerQuery)}</div>`
}
const alumniName=r=>careerMode==='alumni'?r.employer:'';
function careerScore(r,q){
 if(!q)return 1;
 const fields=[r.role,r.t,r.words,alumniName(r),r.skill,r.work,r.subject?.name||'',DB[r.t].dept,DB[r.t].college];
 if(careerMode==='alumni')fields.push(r.u);
 if(careerMode==='tracks')fields.push(...(meta(r.t).jobs||[]),...(meta(r.t).certs||[]),...DB[r.t].courses.map(c=>c.name));
 const keys=fields.map(careerKey);
 if(keys[0]===q)return 100;
 const idx=keys.findIndex(k=>k.includes(q));
 return idx<0?0:50-Math.min(45,idx)
}
function tracksView(query){
 const q=careerKey(query),own=entryTracks(),local=own.length&&careerScope==='local';
 const alumni=careerMode==='alumni',jobMode=careerMode==='jobs';
 const source=jobMode?paths:pathCards;
 const list=source.map((r,i)=>({r,i,score:careerScore(r,q)})).filter(({r,score})=>score&&
 (local?own.includes(r.t):ui.college==='소속 미정'||ui.college===DB[r.t].college)).sort((a,b)=>b.score-a.score);
 const tip=alumni?'가상 사례 · 회사와 취업 이력은 모두 예시예요.':jobMode?'직무별 추천 예시 · 수업과 비교과를 함께 확인하세요.':local?'입학 소속 기준 · 2026년 수업 자료로 둘러보세요.':'2026년 교육과정 기준 · 트랙과 직업을 연결한 예시예요.';
 const reset=local||ui.college!=='소속 미정'?btn('전체 대학에서 찾기 '+chev,'scope:all','text'):btn('검색어 지우기','careerReset','text');
 const head=`<div class="resultCount"><b>${alumni?'가상 선배':jobMode?'직무':'트랙·학과'} ${list.length}${alumni?'명':'개'}</b><small>${tip}</small></div>`;
 if(!list.length)return head+blank('일치하는 결과가 없어요.'+reset);
 return head+`<div class="pathList">${list.map(({r,i})=>{
  const label=alumni?r.employer:jobMode?r.role:short(r.t);
  const dept=DB[r.t].dept==='(학과)'?DB[r.t].college:DB[r.t].dept;
  const heading=alumni?'가상 선배 · '+r.role:jobMode?careerPair(r).map(short).join(' + '):dept;
  const detail=alumni?routeCopy(alumniPair(r)):jobMode?esc(r.task||r.work):esc(r.skill);
  return `<article class="pathCell">${btn(`<div><small>${esc(heading)}</small><b>${esc(label)}</b><p>${detail}</p></div><span>${alumni?'선배 로드맵':jobMode?'추천 수업과 비교과':esc(r.role)} ${chev}</span>`,(alumni?'alum:':'career:')+i,'pathOpen')}${!alumni&&!jobMode?btn('트랙 소개','info:'+tracks.indexOf(r.t),'pathInfo'):''}</article>`
 }).join('')}</div>`+(local?btn('다른 대학도 둘러보기 '+chev,'scope:all','soft wide'):'')
}
function relatedSubjects(r){
 const first=foundations(r.t)[0],second=pathOf.get(r.u).subject;
 const rows=[first&&[catalog.get(first)?.rows.find(x=>x.track===r.t),short(r.t)+' 기초'],[r.subject,r.skill],[second,pathOf.get(r.u).skill]];
 const seen=new Set();
 return rows.filter(x=>x?.[0]&&!seen.has(x[0].code)&&seen.add(x[0].code)).sort(([a],[b])=>a.year-b.year||a.semester-b.semester)
}
function pathActions(r,i){
 const pair=careerPair(r),caution=entryCaution(pair[0]);
 return (caution?note(esc(caution)):'')+btn(routeCopy(pair)+' 비교하기 '+arrow,'careerCompare:'+i,'primary wide')+goalButton(i)
}
function presentCareer(i){
 const r=paths[i],s=pathOf.get(r.u),pair=careerPair(r);
 const acts=[...new Set([r.program,s.program].filter(Boolean))];
 const profiles=pathCards.filter(p=>p.t===r.t||p.t===r.u);
 pop(esc(r.role),`<div class="jobIntro"><b>${routeCopy(pair)}</b><p>${esc(r.task||r.skill+' 역량으로 준비할 수 있는 직무예요.')}</p><small>포트폴리오 예시</small><strong>${esc(r.work)}</strong></div>
 <h3>어떤 트랙을 살펴볼까?</h3>
 ${pair.map(t=>row(esc(short(t)),esc(t===r.t?r.skill:pathOf.get(t).skill),btn('소개 '+chev,'info:'+tracks.indexOf(t),'text'))).join('')}
 <h3>추천 수업</h3><small>2026년 편성 예시 · 과목을 누르면 분반과 담기 메뉴가 열려요.</small>
 ${relatedSubjects(r).map(([c,why])=>row(btn(cname(c.code)+' '+chev,'careerCourse:'+i+':'+c.code,'course'),esc(why),tag(c.year+'학년 '+c.semester+'학기'))).join('')}
 <h3>함께 볼 비교과</h3><small>학교 포털의 운영 사례예요. 대상과 현재 모집 여부는 원문을 확인하세요.</small>
 ${acts.map(p=>row(link(p.title,p.url),esc(programWhy[p.url.split('/').pop()]+' · '+p.run))).join('')}
 <h3>관련 선배 로드맵 · 가상</h3>
 ${profiles.map(p=>btn(esc(p.role)+' '+chev,'alum:'+pathCards.indexOf(p)+':'+i,'choice')).join('')}
 ${pathActions(r,i)}<small>직무와 조합은 탐색 예시예요. ${link('트랙가이드',guide)}</small>`)
}
const alumniPair=r=>r.t==='창업트랙'?[r.u,r.t]:[r.t,r.u];
function showAlum(i,from){
 const r=pathCards[i],p=pathOf.get(r.u);
 const milestones=[
 ['1학년','전공 탐색',foundations(r.t)[0]?courseButton(foundations(r.t)[0]):esc(r.skill)],
 ['2학년','두 분야 연결',esc(r.skill+' · '+p.skill)],
 ['3학년','직무 프로젝트',esc(r.work)],
 ['4학년','지원 준비',esc(r.gap)+' 경험을 보완하고 프로젝트에서 맡은 역할을 정리했어요.']
 ];
 pop('선배의 취업 로드맵',tag('가상 선배 · 가상 기업')+`<div class="jobIntro"><small>${esc(r.employer)} · 2026년 입사 예시</small><h3>${esc(r.role)}</h3><p>${routeCopy(alumniPair(r))}</p></div>
 <div class="alumSteps">${milestones.map(([year,label,text])=>`<div><b>${year}</b><div><strong>${label}</strong><small>${text}</small></div></div>`).join('')}</div>
 <small>실제 취업 통계나 졸업생 이력이 아니에요. 수업은 2026년 자료로 재구성했어요.</small>
 ${btn('이 직무의 수업과 비교과 보기 '+arrow,'career:'+i,'primary wide')}${btn('선배의 조합 살펴보기','alumniPair:'+i,'soft wide')}${from!=null?btn(esc(paths[from].role)+' 메뉴로 돌아가기','career:'+from,'text wide'):''}`)
}
function careerAction(k,v,w){
 const i=Number(v);
 switch(k){
 case 'discover':startDiscovery(v,v==='tracks'?'local':'all');break;
 case 'scope':careerScope=v;ui.college='소속 미정';draw();break;
 case 'careerReset':careerQuery='';draw();break;
 case 'career':presentCareer(i);break;
 case 'alum':showAlum(i,w);break;
 case 'alumniPair':draft=alumniPair(pathCards[i]);draw('compare');break;
 case 'careerCourse':
  showCourse(w);
  modal.querySelector('.split').insertAdjacentHTML('afterend',btn(icon('ArrowLeft',16)+esc(paths[i].role)+' 추천으로 돌아가기','career:'+i,'text'));
  break;
 case 'careerCompare':{
   const r=paths[i],pair=careerPair(r);
   const other=ui.pair[0]===pair[0]?ui.pair[1]:null;
   draft=other&&!pair.includes(other)?[...pair,other]:pair;draw('compare');break}
 case 'careerSave':
  ui.career=ui.career===paths[i].role?null:paths[i].role;
  if(!save()){modal.close();notify('이 창에서만 유지돼요.');break}
  modal.close();draw();notify(ui.career?'관심 직무를 홈과 로드맵에 저장했어요.':'관심 직무를 해제했어요.');break;
 default:return false
 }
 return true
}


const pairExamples=[
 ['웹공학','모바일소프트웨어','앱과 서버를 직접 연결해 로그인부터 알림까지 구현할 수 있어요.','사용성 조사를 직접 설계하는 경험','모바일 앱 개발자'],
 ['웹공학','빅데이터','서비스에 쌓이는 기록을 분석해 기능 개선으로 이어갈 수 있어요.','화면 설계와 사용자 인터뷰','데이터 엔지니어'],
 ['시스템반도체','AI로봇융합','센서가 보낸 신호를 읽어 장치가 움직이는 과정까지 설명할 수 있어요.','반도체 공정과 소자 측정','로봇 개발자'],
 ['빅데이터','스마트도시·교통계획','이동 기록으로 노선별 수요를 추정하고 변경 효과를 비교할 수 있어요.','정책 협의와 주민 의견 수렴','도시 데이터 분석가'],
 ['빅데이터','비즈니스애널리틱스','구매 패턴을 찾아 매출과 재구매율이 변한 이유를 검증할 수 있어요.','서비스 배포와 운영','비즈니스 분석가'],
 ['역사콘텐츠','미디어디자인','지역의 이야기를 관람객이 직접 조작하는 전시로 만들 수 있어요.','장편 영상 편집','미디어 디자이너'],
 ['시각디자인','기업경영','브랜드 시안을 타깃 고객과 판매 전략에 맞춰 제안할 수 있어요.','소재와 생산 공정에 대한 이해','브랜드 마케터']
];
function specificCourse(t,u,other){
 if(!other)return '';
 const common=new Set([...DB[t].courses,...DB[other].courses].map(c=>c.code));
 const unit=pathOf.get(u);
 const extra=[unit.subject,...DB[u].courses.filter(c=>!c.mutual&&c.kind==='전공필수'),...DB[u].courses.filter(c=>!c.mutual)].find(c=>!common.has(c.code));
 return extra?'<small>다른 안의 편성표에 없는 과목</small>'+courseButton(extra.code):'';
}
function careerAnalysis(t,u,other){
 const a=pathOf.get(t),b=pathOf.get(u);
 const pair=[t,u],idx=demos.findIndex(d=>pair.includes(d[1])&&pair.includes(d[2]));
 const ex=pairExamples.find(([x,y])=>pair.includes(trackByName.get(x))&&pair.includes(trackByName.get(y)));
 const official=pair.flatMap((x,i)=>(meta(x).links||[]).filter(r=>r[1]===pair[1-i]||r[3]?.includes(pair[1-i])).map(r=>r[2])).filter(Boolean);
 const role=projects[idx]?.[0]||ex?.[4]||a.role;
 const goal=paths.find(x=>x.role===ui.career);
 const fit=goal?[goal.t,goal.u].filter(x=>pair.includes(x)):[];
 const pathIndex=paths.findIndex(x=>x.role===role);
 const shared=new Set(DB[t].courses.filter(c=>!c.mutual).map(c=>c.code));
 const overlap=new Set(DB[u].courses.filter(c=>!c.mutual&&shared.has(c.code)).map(c=>c.code)).size;
 const skill=projects[idx]?.[3]||ex?.[2]||(official.length?
  '트랙가이드의 연계 분야인 ‘'+official[0]+'’에서 두 전공을 함께 활용할 수 있어요.':
  a.role+' 지원 시 ‘'+a.work+'’에 더해 ‘'+b.skill+'’ 경험도 제시할 수 있어요.');
 const gap=projects[idx]?.[4]||ex?.[3]||(a.gap+' · '+b.gap);
 const related=official.length?'연계 분야 · '+official[0]:'함께 편성된 과목 코드가 없어 두 분야의 수업량을 따로 살펴보세요.';
 return `<div class="pairPros"><b>진로와 취업 준비</b>
 <div>${btn(esc(role)+chev,'career:'+pathIndex,'jobJump')}${role!==b.role?btn(esc(b.role)+chev,'career:'+paths.indexOf(b),'jobJump'):''}</div>
 <p><strong>강점</strong>${esc(skill)}</p><p><strong>보완할 점</strong>${esc(gap)}</p>
 ${goal?'<p><strong>관심 직무 · '+esc(goal.role)+'</strong>'+(fit.length?'추천 경로와 겹치는 전공은 '+routeCopy(fit)+'예요.':'다른 경로예요. '+esc(goal.skill)+' 경험을 따로 준비해 보세요.')+'</p>':''}
 ${specificCourse(t,u,other)}
 <small>${overlap?'함께 편성된 과목 '+overlap+'개 · 이중 학점 인정과는 달라요.':esc(related)}</small>
 <small>${official.length?'트랙가이드 연계 분야 참고 · ':''}직무 연결은 탐색용 제안이에요.</small></div>`
}
