// 한성대 2026학년도 가공 과목표 + 가상 학생. 학기는 0부터 센다.
const DB = window.HSU_DATA.tracks;
const research = window.HSU_RESEARCH;
// 추가로 확인한 안내는 기존 안내 뒤에 붙인다. 앞의 규칙 이름이 먼저 찾히도록 순서를 지킨다.
research.facts=[...research.facts,...window.HSU_FACTS.facts];
research.sources={...research.sources,...window.HSU_FACTS.sources};
const trackInfo=window.HSU_TRACKS;
// 2026 트랙가이드 132쪽에 명시된 횟수를 적용하고 종합정보 원문은 보존한다.
const mobilityTrack='미래모빌리티학과';
const mobilityProject=research.facts.find(f=>f.track===mobilityTrack&&f.item==='종합설계프로젝트');
if(mobilityProject){
  mobilityProject.value='모빌리티 종합설계 프로젝트는 1·2학기 중 한 학기만 이수하면 돼요.';
  mobilityProject.status='트랙가이드 기준';
  mobilityProject.refs=[['N01','2026 트랙가이드 132쪽'],['S088','학과 졸업요건']];
  mobilityProject.note='학과 홈페이지와 종합정보시스템에는 ‘I, II 이수’로 표기돼 있어요.';
}
// 동일교과목 표는 한쪽 과목에만 적힌 경우가 있어 양쪽에서 찾는다.
const listsSame=(a,b)=>(trackInfo.same[a]||[]).some(([code])=>code===b);
const equivalent=(a,b)=>a!==b&&(listsSame(a,b)||listsSame(b,a));
const ruleFor = (item,unit='학교 공통')=>research.facts.find(f=>f.item===item && f.unit===unit);
const cseRule = item=>ruleFor(item,'컴퓨터공학부');
const creditGoal=ruleFor('졸업 최소 기준').value;
const pointLimit=ruleFor('학기 포인트 한도').value;
const majorGoal=ruleFor('융합전공Ⅰ 전공 최소학점').value;
const liberalGoal=ruleFor('교양 최소학점').value;
const unitInfo=new Map(research.units.map(u=>[u.name,u]));
const cseTracks=research.units.filter(u=>u.unit==='컴퓨터공학부').map(u=>u.name);
const foundation=new Map(research.curriculum.filter(r=>cseTracks.includes(r.track)&&r.kind==='전기').map(r=>[r.track,r.code]));
const sharedBase=pair=>pair[0]!==pair[1] && !!foundation.get(pair[0]) && foundation.get(pair[0])===foundation.get(pair[1]);
const tracks = Object.keys(DB);
const baseTracks = ['웹공학트랙','모바일소프트웨어트랙'];
const accounts=[
  {id:'first',name:'이새봄',group:'신입생',unit:'소속 미정',year:2026,term:0,prior:0,tracks:[],symbol:'Sparkles',about:'관심 분야로 첫 로드맵 만들기'},
  {id:'design',name:'한유진',group:'디자인대학',unit:'ICT디자인학부',year:2025,term:3,prior:180,tracks:['미디어디자인트랙','시각디자인트랙'],symbol:'Pencil',about:'포트폴리오와 공모전 계획하기'},
  {id:'engineering',name:'김지우',group:'IT공과대학',unit:'컴퓨터공학부',year:2024,term:5,prior:440,tracks:baseTracks,symbol:'Monitor',about:'캡스톤과 졸업요건 확인하기'},
  {id:'business',name:'박도윤',group:'미래융합사회과학대학',unit:'사회과학부',year:2023,term:7,prior:680,tracks:['기업경영트랙','회계·재무경영트랙'],symbol:'ChartNoAxesCombined',about:'졸업 전 남은 학점 확인하기'},
  {id:'culture',name:'최가을',group:'크리에이티브인문예술대학',unit:'크리에이티브인문학부',year:2025,term:3,prior:240,tracks:['영미문화콘텐츠트랙','역사콘텐츠트랙'],symbol:'BookOpen',about:'문화 콘텐츠 진로와 활동 탐색하기'}
];
const sessionKey='hsu-boogi-active';
let account,nowTerm,key,state;
const freshman=()=>account.id==='first';
const terms = Array.from({length:8}, (_,i)=> (Math.floor(i/2)+1)+'학년 '+(i%2+1)+'학기');
const names = ['전공기초','전공필수','전공선택'];
// 편성표로 시간표를 추정하지 않는다. 실제 분반에 따라 이수구분이 다르면 분반 선택 전까지 확정하지 않는다.
const sectionKinds=new Map();
for(const r of research.schedule){
  if(!DB[r.track]||!r.kind||r.conflict)continue;
  const id=[r.track,r.code,r.semester].join('|');
  if(!sectionKinds.has(id))sectionKinds.set(id,new Set());
  sectionKinds.get(id).add(r.kind.replace(/\s/g,'').replace('전공','전').slice(0,2));
}
const curriculumOnly=r=>!sectionKinds.has([r.track,r.code,r.semester].join('|'));
// 책자와 학과 교육과정 표의 이수구분이 다르면 전공 합계에만 넣고 전공필수로는 세지 않는다.
const kindName={전기:'전공기초',전필:'전공필수',전선:'전공선택'};
const tableRows=new Map();
for(const r of research.curriculum)for(const s of r.terms||[r.semester]){
  const id=[r.track,r.code,s].join('|');
  if(!tableRows.has(id))tableRows.set(id,[]);
  tableRows.get(id).push(r);
}
const kindUnsure='전필·전선 확인 필요';
function tableKind(row){
  const kinds=[...new Set((tableRows.get([row.track,row.code,row.semester].join('|'))||[]).map(r=>kindName[r.kind]).filter(Boolean))];
  return kinds.length&&!kinds.includes(row.kind)?kinds[0]:null;
}
function tableYear(row){
  const years=(tableRows.get([row.track,row.code,row.semester].join('|'))||[]).map(r=>Number(r.year)).filter(Boolean);
  return !row.anyYear&&years.length&&!years.includes(row.year)?years[0]:null;
}
// 책자 학점이 교육과정보다 크면 적은 쪽으로 계산하고 책자 값은 안내에만 쓴다.
function safeCredit(row){
  const credits=(tableRows.get([row.track,row.code,row.semester].join('|'))||[]).map(r=>Number(r.credit)).filter(Boolean);
  const low=credits.length?Math.min(...credits):row.credit;
  return low<row.credit?{credit:low,bookCredit:row.credit}:{};
}
// 학교 자료가 서로 달라 학과 답변이 필요한 졸업 기준. 답을 받으면 data/확인필요.json에서 지운다.
const pendingRules=(track,year)=>trackInfo.pending.filter(p=>p.tracks.includes(track)&&(!year||(!p.from||year>=p.from)&&(!p.to||year<=p.to)));
function courseKind(row){
  if(!row)return '분류 미정';
  if(tableKind(row))return kindUnsure;
  return sectionKinds.get([row.track,row.code,row.semester].join('|'))?.size>1?'분반별 확인':row.kind;
}
// 2026년 분반표와 편성표의 차이를 해당 소속에서만 안내한다.
const ippNote='SW설계 및 테스트(V020026)는 전공필수로 편성됐어요. IPP에 참여하지 않는 학생도 이 과목을 반드시 들어야 하는지는 학부에 확인하세요.';
function courseNotes(r){
  const {code,track,semester}=r, notes=[];
  const table=tableRows.get([track,code,semester].join('|'))||[];
  const notice=r.notice||table.find(x=>x.notice)?.notice;
  if(notice)notes.push(notice);
  if(code==='V020026'&&cseTracks.includes(track))notes.push(ippNote);
  if(code==='Y040028'&&track==='사이버보안트랙')
    notes.push('구 사이버보안트랙은 학과 교육과정에 전공필수, 1학기 책자 108쪽에 전공선택으로 나와요.');
  if(code==='V023005'&&track==='ICT융합엔터테인먼트트랙')
    notes.push('구 ICT융합엔터테인먼트트랙 교육과정에는 전공필수지만 2학기 책자 102쪽에는 이수구분이 비어 있어요.');
  if(code==='Y040013'&&track==='정보시스템트랙')
    notes.push('2학기 책자 91쪽 전필표와 상호인정표의 구분이 달라요. 전필 대체 인정과 재수강 가능 여부를 따로 확인하세요.');
  if(code==='R018011'&&track==='부동산학과'&&semester===2)
    notes.push('2학기 책자 156쪽에 같은 코드가 두 번 나와요. 50쪽은 도시경제와 입지분석 R010107, 도시설계와단지계획 R018011이에요. 7분반 수강 코드를 확인하세요.');
  if(code==='V073008'&&semester===1)
    notes.push('1학기 책자 113·117쪽에 두 과목의 코드가 같아요. 교육과정의 컨설팅방법론(상) V073003과 기업진단방법론(하) V073008을 구분해 신청하세요.');
  if(['T022011','T022012'].includes(code)&&['영상·애니메이션디자인트랙','게임그래픽디자인트랙'].includes(track))
    notes.push('AI 영상·이미지 제작 스튜디오는 1학기 책자에 T022011, 교육과정에 T022012로 나와요. 동일교과목으로 묶여 있지만 신청할 분반의 코드는 확인하세요.');
  if(!code&&track==='구 학부(과)제 역사문화학부'&&semester===1&&r.title?.includes('역사콘텐츠 기획'))
    notes.push('1학기 A·N분반은 과목코드가 비어 있어요. 2학기 코드 P010183으로 자동 연결하지 않아요.');
  if(code==='T020043'&&['영상·애니메이션디자인트랙','게임그래픽디자인트랙'].includes(track))
    notes.push('게임 드로잉기법연구1 N분반은 책자 71·72쪽에 3학점과 2학점으로 다르게 나와요. 교육과정 기준 2학점으로 계산해요.');
  return notes;
}
// 분반표·교육과정에서 원문 구분을 보존하되 로드맵과 같은 경고를 보여 준다.
function recordNotes(r){
  const notes=courseNotes(r);
  const row=catalog.get(r.code)?.rows.find(v=>v.track===r.track&&v.semester===r.semester);
  const other=row&&tableKind(row);
  if(other)notes.push('책자는 '+row.kind+', 학과 교육과정은 '+other+'이에요. 학과 확인 전에는 전공 합계에만 반영해요.');
  return notes;
}
const checkBeforeSuggesting=r=>courseKind(r)===kindUnsure||courseNotes(r).length>0;
const catalog = new Map();
for(const [track,group] of Object.entries(DB)){
  for(const c of group.courses){
    if(!catalog.has(c.code)) catalog.set(c.code,{code:c.code,name:c.name.replace(/\s*\(.*(트랙|개설|전필).*\)\s*$/,''),rows:[]});
    catalog.get(c.code).rows.push({...c,track,...safeCredit({...c,track})});
  }
}
// 책자 앞쪽의 실제 교양·일반선택. 트랙 전공으로 인정되지 않으면 교양(2) 또는 자유선택(3)으로 센다.
for(const c of window.HSU_LIBERAL){
  const entry=catalog.get(c.code)||{code:c.code,name:c.name,rows:[]};
  catalog.set(c.code,Object.assign(entry,{name:c.name,liberal:c,credit:c.credit,category:c.kind==='일반선택'?3:2}));
}
// 아래 예시 과목은 가상 학생의 이수 기록에만 쓰고, 새로 담는 목록에는 내보내지 않는다.
const extra = [
  [['영어커뮤니케이션 독해/작문',2],['AI와 SW 기초',3],['예술의 이해',3],['생활 속 심리학',3]],
  [['사고와 표현',3],['영어커뮤니케이션 청취/회화',2],['한성 이마기난스',3],['과학과 사회',3],['진로 탐색',2,3]],
  [['문화와 여행',3]],
  [['디자인과 생활',3],['사진의 기초',3,3]],
  [['창의적 문제 해결',3,3]],
  [['철학과 일상',3]],
  [['창업 실습',3,3]],
  [['글로벌 커뮤니케이션',3,3],['취업 포트폴리오',3,3]]
];
const demoCourses = [
  ['CTE0002','CTE0001'],['V020004'],
  ['V020001','V020002','V020003','V020005','V020006'],['V024003','V021003','V020010','V020007'],
  ['V024004','V021004','V022003','V020014'],
  ['V024005','V021006','V020017','V020018'],
  ['V024006','V021005','V024008','V021008'],['V024009','V021009']
];
extra.forEach((list,t)=>list.forEach(([name,credit,category=2],i)=>{
  const code='SAMPLE-'+t+i;
  catalog.set(code,{name,credit,category,code,rows:[]});
}));
// 자유선택 계획을 다양한 학점 단위로 시험할 수 있는 가상 과목
for(const [i,name,credit] of [[1,'문화로 읽는 도시',2],[2,'실전 영어 회화',2],[3,'커리어 디자인',1],[4,'창의적 글쓰기',3]]){
  const code='DEMO-'+i;
  catalog.set(code,{name,code,category:3,credit,rows:[]});
}
function juniorSample(){
  const plan=[];
  demoCourses.forEach((list,t)=>{
    list.forEach((code,i)=>plan.push({code,t,slot:code==='V020006'?1:i%2}));
    extra[t].forEach((_,i)=>plan.push({code:'SAMPLE-'+t+i,t}));
  });
  return {plan,tracks:[...baseTracks],graduation:'2028-02',bookmarks:[],tasks:[
    {name:'다음 학기 수강 계획 세우기',date:'12-23'},
    {name:'포트폴리오 프로젝트 정리',date:'12-26'},
    {name:'비교과 프로그램 신청',date:'12-28'},
    {name:'지도교수 상담 신청',date:'12-18',done:true}
  ],read:false,activities:[
    {name:'학습 멘토링 프로그램',point:60,type:'학습',state:1},
    {name:'IT 기업 현직자 직무 특강',point:40,type:'진로',state:0},
    {name:'겨울방학 코딩 캠프',point:80,type:'전공',state:0},
    {name:'포트폴리오 클리닉',point:50,type:'취업',state:0},
    {name:'캡스톤 아이디어 워크숍',point:60,type:'전공',state:0},
    {name:'교내 연합 해커톤',point:80,type:'전공',state:2},
    {name:'진로 탐색 워크숍',point:40,type:'진로',state:2}
  ]};
}
// 2026년 과목표에서 학년·학기가 일치하는 예시만 고른다. 같은 코드는 한 번만 사용한다.
function samplePlan(selected,existing=[],limit=1){
  const seen=new Set(existing.map(i=>i.code)),result=[];
  for(let t=0;t<8;t++){
    selected.forEach((track,slot)=>{
      const options=DB[track].courses.filter(r=>r.year===1+Math.floor(t/2)&&r.semester===t%2+1&&
        r.credit && !checkBeforeSuggesting({...r,track}) && choices(catalog.get(r.code),selected).includes(slot));
      options.sort((a,b)=>names.indexOf(a.kind)-names.indexOf(b.kind));
      let count=0;
      for(const r of options){
        if(seen.has(r.code)||[...seen].some(code=>equivalent(code,r.code)))continue;
        result.push({t,slot,code:r.code,status:'planned'});
        seen.add(r.code);
        if(++count===limit)break;
      }
    });
  }
  return result;
}
function initial(){
  const a=account;
  const defaults={year:a.year,unit:a.unit,graduation:(a.year+4)+'-02',interests:[],goals:[],bookmarks:[],
    tracks:[...a.tracks],plan:[],tasks:[],activities:[],read:true,started:!freshman()};
  if(freshman())return defaults;
  if(a.id==='engineering')return {...defaults,...juniorSample()};
  const plan=samplePlan(a.tracks,[],2);
  extra.forEach((list,t)=>list.forEach((_,i)=>plan.push({code:'SAMPLE-'+t+i,t})));
  const tasks={
    design:['공모전 출품 증빙 정리','포트폴리오 피드백 받기'],
    business:['학과 졸업심사 서류 확인','회계 직무 상담 신청'],
    culture:['역사 콘텐츠 기획안 정리','문화산업 직무 탐색']
  }[a.id].map((name,i)=>({name,date:['12-23','12-29'][i]}));
  return {...defaults,plan,tasks,activities:[
    {name:tasks[1].name,type:'진로',point:20,state:1},
    {name:'학습 멘토링',type:'학습',point:60,state:2}
  ]};
}
function loadAccount(next){
  account=next;
  nowTerm=account.term;
  key=account.id==='engineering'?'hsu-boogi-demo-v1':'hsu-boogi-'+account.id+'-v1';
  state=initial();
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved && Array.isArray(saved.plan)&&saved.tracks.every(t=>tracks.includes(t)))state={...state,...saved};
  }catch{}
}
let signedIn=false;
try{
  const user=accounts.find(a=>a.id===sessionStorage.getItem(sessionKey));
  if(user){loadAccount(user);signedIn=true}
}catch{}
if(!signedIn)loadAccount(accounts[0]);
const statusOf=it=>freshman()?(it.status||'planned'):it.t<nowTerm?'done':it.t===nowTerm?'current':'planned';
const statusName=it=>({planned:'계획 중',current:'수강 중',done:'이수 완료'})[statusOf(it)];
const locked=it=>!freshman()&&it?.t<nowTerm;
const startTerm=()=>freshman()?0:nowTerm;
const nextTerm=()=>freshman()?0:Math.min(7,nowTerm+1);
function getItem(code){return state.plan.find(item=>item.code===code)}
// 기존 가상 완료 기록은 승인 이력으로 유지한다. 포털에서 담은 계획은 합산하지 않는다.
function pointStats(){
  const earned=state.activities.reduce((sum,a)=>sum+(a.state===2?a.point:0),0);
  const limit=nowTerm===7?400:pointLimit.semester;
  return {earned,limit,applied:Math.min(earned,limit),carry:Math.min(pointLimit.carry_to_next,Math.max(0,earned-limit))};
}
function points(){return account.prior+pointStats().applied}
function matchRows(c,pair){return c.rows.filter(r=>pair.includes(r.track))}
function choices(c,pair=state.tracks){
  return pair.map((track,i)=>c.rows.some(r=>r.track===track &&
    !(r.kind==='전공기초' && foundation.has(track) && foundation.get(track)!==c.code))?i:-1).filter(i=>i>=0);
}
function resolve(item,pair=state.tracks){
  const c=catalog.get(item.code);
  const slots=choices(c,pair);
  if(c.category&&!slots.length) return {...c,...item,slot:c.category,kind:c.liberal?.kind||(c.category===2?'교양':'자유선택'),
    off:!!c.liberal&&!c.liberal.semesters.includes(item.t%2+1)};
  const slot=slots.includes(item.slot)?item.slot:slots[0]??4;
  const matches=c.rows.filter(r=>r.track===pair[slot]);
  const row=matches.find(r=>r.semester===item.t%2+1)||matches[0];
  const credits=new Set((row?[row]:c.rows).map(r=>r.credit).filter(Boolean));
  return {...item,name:c.name,slot,kind:courseKind(row),credit:credits.size===1?[...credits][0]:null,
          off:matches.length>0 && !matches.some(r=>r.semester===item.t%2+1)};
}
function tally(items,pair=state.tracks){
  const buckets=[0,0,0,0,0], breakdown=[[0,0,0],[0,0,0]];
  const seen=new Set();
  let total=0,missing=0;
  for(const item of items){
    if(seen.has(item.code)||item.grade==='F'||[...seen].some(code=>equivalent(code,item.code))) continue;
    seen.add(item.code);
    const {slot,kind,credit}=resolve(item,pair);
    if(!credit){missing++;continue}
    total+=credit; buckets[slot]+=credit;
    if(slot<2 && names.includes(kind))breakdown[slot][names.indexOf(kind)]+=credit;
  }
  return {total,buckets,breakdown,missing};
}
// 2024~2026학번 선택필수교양(배분이수): 5개 영역 중 4개 이상에서 15학점. 가상 교양은 영역을 몰라 세지 않는다.
const areaGoal={count:4,credit:liberalGoal.distribution};
function liberalAreas(items){
  const seen=new Map();
  for(const item of items){
    const c=catalog.get(item.code);
    if(c?.liberal?.area&&item.grade!=='F'&&resolve(item).slot===2)seen.set(item.code,c.liberal);
  }
  const list=[...seen.values()];
  return {areas:[...new Set(list.map(c=>c.area))],credit:list.reduce((n,c)=>n+c.credit,0)};
}
const inScope=(x,until)=>x.grade!=='F'&&(until===-2?statusOf(x)==='done':until===-1?statusOf(x)!=='planned':x.t<=until);
const progress=(until=-2,pair=state.tracks)=>tally(state.plan.filter(x=>inScope(x,until)),pair);
const percent=(x,y)=>Math.min(100,Math.round(100*x/y));
const short=t=>t.replace(/트랙$/,'');
const left=(goal,val)=>Math.max(0,goal-val);
const labels=()=>[...Array.from({length:2},(_,i)=>state.tracks[i]?short(state.tracks[i]):'트랙 미정'),'교양','자유선택','분류 미정'];
