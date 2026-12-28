// 상태, 메뉴, 창, 그림. 다른 파일은 C에 화면(V)과 동작(A)을 더한다.
window.C=(()=>{
const KEY='hsu-eadvisor-new2'+location.search,$=s=>document.querySelector(s),S={},V={},A={},F={},U={}; // U: 저장하지 않는 화면 상태
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const jo=(w,a,b)=>{const c=[...String(w)].reverse().find(x=>/[가-힣A-Za-z0-9]/.test(x))?.charCodeAt(0)||0,k=c>=44032&&c<=55203?(c-44032)%28:/[lmnrLMNR013678]/.test(String.fromCharCode(c))?1:0;return a==='으로'?(k&&k!==8?a:b):k?a:b};
const clone=x=>JSON.parse(JSON.stringify(x)),uid=()=>Math.random().toString(36).slice(2,9);
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const rnd=(k,a,b)=>a+hash(k+'x')%997/997*(b-a);

/* ---------- 날짜: 수업은 학기 중인 예시 날짜로, 비교과 신청은 실제 날짜로 본다 ---------- */
const DEMO='2026-11-11',START='2026-08-31',WEEKS=16;
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,dt=s=>new Date(s+'T00:00');
const REAL=iso(new Date()),plus=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const dow=s=>(dt(s).getDay()+6)%7,WD='월화수목금토일',dayText=s=>{const d=dt(s);return `${d.getMonth()+1}월 ${d.getDate()}일 ${WD[dow(s)]}요일`};
const weekNo=s=>Math.floor((dt(s)-dt(START))/6048e5+.01)+1,inTerm=s=>s>=START&&weekNo(s)<=WEEKS;
const termName=t=>`${Math.floor(t/2)+1}학년 ${t%1?(Math.floor(t)%2?'겨울':'여름')+' 계절학기':t%2+1+'학기'}`;

/* ---------- 메뉴: 중앙대 원본의 하위 메뉴 24개를 모두 두고 이름만 쉬운 말로 바꿨다. '트랙 찾기'는 부기로드맵에만 있다 ---------- */
const MENU=[
 {id:'plan',ko:'내 계획',en:'Planning',sub:[['plan','학기별 계획','My Plan'],['progress','졸업까지 남은 것','Progress'],['map','전공 지도','Major Map'],['guide','계획 세우는 법','Guide']]},
 {id:'learn',ko:'수업',en:'Learning',sub:[['study','이번 학기 수업','Courses'],['today','오늘 할 일','Today'],['friends','친구 일정','Friends'],['notes','강의노트','Notes'],['books','강의교재','Textbooks'],['sim','시간표 짜기','Timetable'],['catalog','과목·비교과 찾기','Catalog'],['qna','묻고 답하기','Q&A']]},
 {id:'stat',ko:'학습 분석',en:'Analytics',sub:[['stats','한눈에 보기','Overview'],['stat','과목별로 보기','By Course']]},
 {id:'port',ko:'포트폴리오',en:'Portfolio',sub:[['compare','선배와 비교','Insights'],['profile','내가 해 온 것','Profile'],['report','이력서 만들기','Report'],['values','내 가치관','Values'],['jobs','취업 통계','Careers']]},
 {id:'note',ko:'소식',en:'eNotice',sub:[['alerts','오늘의 알림','Today'],['notices','학교 공지','Notices'],['life','생활 정보','Campus Life'],['hire','채용 정보','Jobs'],['alertset','알림 설정','Settings']]}];
MENU.unshift({id:'find',ko:'트랙 찾기',en:'Find Tracks',sub:[['web','트랙 두 개 고르기','Pick Two'],['explore','나에게 맞는 트랙','Find My Track'],['combo','트랙 조합 예시','Track Pairs'],['facts','학교생활 길잡이','Campus Guide'],['tel','학과 연락처','Contacts']]});
const areaOf=v=>MENU.find(m=>m.sub.some(s=>s[0]===({vs:'combo',track:'explore'}[v]||v))),tr=(ko,en)=>S.lang==='en'?en:ko;

/* ---------- 과목 ---------- */
// 학교 시간표에 같은 이름의 분반이 두 개 있으면 뒤의 것을 A(2)처럼 구분한다. 안 그러면 시간이 바뀌어 보인다.
for(const c in SEC)for(const s in SEC[c]){const n={};SEC[c][s]=SEC[c][s].map(x=>{n[x[0]]=(n[x[0]]||0)+1;return n[x[0]]>1?[`${x[0]}(${n[x[0]]})`,x[1],x[2]]:x})}
const LIB=window.HSU.liberal,REQ=[['q1','사고와 표현',3],['q2','영어커뮤니케이션 청취/회화',2],['q3','영어커뮤니케이션 독해/작문',2],['q4','기초 AI·SW',3],['q5','한성 이마기난스',3],['q6','AI+X 전공탐색',3]];
const reqOf=()=>RULE.must(S.entry,S.unit).filter(q=>!(S.engFree&&['q2','q3'].includes(q))).map(q=>REQ.find(x=>x[0]===q));
const AREAS=[...new Set(LIB.map(c=>c[3]).filter(Boolean))].sort(),BOOK={};
for(const c of LIB)BOOK[c[0]]={code:c[0],name:c[1],credit:c[2],area:c[3],lib:true,sems:c[4]};
for(const q of REQ)BOOK[q[0]]={code:q[0],name:q[1],credit:q[2],must:true,lib:true,sems:[1,2]};
const course=code=>NAME[code]?{code,name:NAME[code].name,credit:NAME[code].credit,sems:[1,2].filter(s=>S.pair.concat(Object.keys(INDEX)).some(n=>n&&INDEX[n].get(code)?.sems[s]!==undefined))}:BOOK[code];
/* 1학년은 모집단위로 들어온다(2026 모집요강). 학부 입학생은 트랙이 없고 1학년 2학기에 고른다. 학과와 예술학부 전공은 입학할 때 정해진다. */
const UN={};
const unitOf=n=>T[n].unit==='(학과)'||T[n].unit==='예술학부'?n:T[n].unit;
UN.UNITS=(()=>{const m={'IT공과대학':n=>T[n].college==='IT공과대학','미래융합사회과학대학':n=>T[n].college==='미래융합사회과학대학','상상력인재학부':n=>n!=='창업트랙'};for(const u of ['크리에이티브인문학부','글로벌패션산업학부','ICT디자인학부'])m[u]=n=>T[n].unit===u;for(const n in T)if(unitOf(n)===n&&n!=='창업트랙')m[n]=x=>x===n;
  const r={};for(const u in m){const g={};for(const n in T)if(m[u](n))(g[u==='상상력인재학부'&&T[n].unit==='예술학부'?'예술학부':unitOf(n)]??=[]).push(n);r[u]=Object.entries(g)}return r})();
UN.groups=()=>{if(!S.pair[0]&&!UN.UNITS[S.unit])S.unit='IT공과대학';return UN.UNITS[S.unit]||UN.UNITS['IT공과대학']};
UN.fixed=()=>UN.groups().length===1&&UN.groups()[0][1].length===1;
UN.colOf=()=>S.pair[0]?T[S.pair[0]].college:S.unit==='상상력인재학부'?'상상력인재학부':T[UN.groups()[0][1][0]].college;
// 학부 공통으로 보여 줄 과목: 1학년 교양필수와 전공기초. 2학년부터는 트랙을 골라야 정해진다.
UN.groupRows=(g,t)=>{const l=(UN.groups().find(x=>x[0]===g)||UN.groups()[0])[1],one=l.length===1,m=new Map();
  if(t<2)reqOf().forEach(q=>m.set(q[0],{code:q[0],kind:'교양필수'}));
  if(one||t<2)for(const n of l)for(const c of INDEX[n].values())if(c.sems[t%2+1]===t&&(one||c.kind==='전공기초'||l.every(x=>INDEX[x].get(c.code)?.sems[t%2+1]===t))&&m.get(c.code)?.kind!=='전공기초')m.set(c.code,{code:c.code,kind:c.kind});
  return [...m.values()]};
UN.laterNote=t=>t>1&&!S.pair[0]&&!UN.fixed()?'<p class="nodata">전공과목은 트랙을 고른 뒤 정해져요.<br>트랙은 1학년 2학기에 골라요.</p>':'';
const kindOf=code=>{const b=BOOK[code];if(b&&!NAME[code])return b.must&&RULE.must(S.entry,S.unit).includes(code)?'교양필수':b.area&&S.entry>=2019?'선택필수교양':'일반교양';
  // 트랙을 고르기 전에는 내 학부 트랙들의 교육과정표로 본다. 졸업 계산도 전공으로 세므로 '자유'로 적지 않는다
  if(!S.pair[0]){const k=UN.groups().flatMap(g=>g[1]).map(n=>INDEX[n].get(code)?.kind).filter(Boolean);return k.includes('전공기초')?'전공기초':UN.fixed()&&k[0]||((S.courses[code]?.pair||S.wish||[]).some(n=>INDEX[n].get(code)?.kind==='전공필수')?'전공필수':'전공선택')};
  const k=S.pair.filter(Boolean).map(n=>INDEX[n].get(code)?.kind).filter(Boolean);
  return k.includes('전공필수')?'전공필수':k.includes('전공기초')?'전공기초':k.length?'전공선택':'자유선택'};
const badge=code=>C.kindTag(kindOf(code));
const listOf=f=>Object.entries(S.courses).filter(([,c])=>f(c)).map(([code,c])=>({code,...course(code),...c})).sort((a,b)=>a.t-b.t);
const now=()=>listOf(c=>c.s==='now'),credits=l=>l.reduce((a,c)=>a+c.credit,0);
// 이번 학기 분반. 겹치지 않는 조합을 한 번 찾아 상태에 담아 둔다.
const mine=()=>now().map(c=>({...c,sec:(SEC[c.code]?.[Math.floor(c.t)%2+1]||[]).find(s=>s[0]===S.sec[c.code])})).filter(c=>c.sec);
// 대면 여부: 학교 시간표의 비대면 시간. 모르면 빈 글자
const modeOf=(code,sem,g)=>{const h=window.HSU.online?.[code]?.[sem]?.[g];return h===undefined?'':h?`주 ${h}시간 비대면`:'대면'};
const classesOn=day=>inTerm(day)?mine().flatMap(c=>c.sec[2].filter(x=>x[0]===dow(day)).map(x=>({...c,a:x[1],b:x[2],prof:c.sec[1]}))).sort((a,b)=>a.a-b.a):[];
const nick=c=>S.nick[c.code]||c.name;

/* ---------- 저장 ---------- */
let memo=null;
const keep=()=>{memo=null;try{localStorage.setItem(KEY,JSON.stringify(S));C.keepWho?.()}catch{toast('이 브라우저에 저장할 자리가 없어요')}};
const put=o=>{Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,o);keep()};
let old=null,timer;
function toast(text,back){const t=$('#toast');t.hidden=false;t.innerHTML=`<span>${esc(text)}</span>${back?'<button data-a="undo">되돌리기</button>':''}`;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,4500)}
const change=(text,fn)=>{const o=clone(S);fn();keep();old=o;if(text)toast(text,true);render()};
A.undo=()=>{if(old){put(old);old=null;$('#toast').hidden=true;render()}};

/* ---------- 졸업 계산 ---------- */
/* 한 번만 나눠 담고 어느 화면이든 같은 결과를 쓴다. 영역마다 마친 학점(done), 듣는 중(now), 계획(plan), 비어 있는 학점(open)을 따로 둔다. */
const ORDER={done:0,now:1,plan:2};
function count(){
  const l=listOf(c=>c.s!=='miss').sort((a,b)=>ORDER[a.s]-ORDER[b.s]||a.t-b.t),E=S.entry,rows=[],add=(o)=>rows[rows.push({codes:[],done:0,now:0,plan:0,...o})-1];
  const b=S.pair.some(Boolean)?build({pair:S.pair,way:S.way,entry:E,now:0,done:l.filter(c=>NAME[c.code]).map(c=>({code:c.code,t:Math.floor(c.t)})),auto:false}):null;
  const slot={},P=S.pair.filter(Boolean),maj=P.map((n,i)=>{const r={},g=b.goal[i];
    for(const [k,name] of [['base','전공기초'],['must','전공필수'],['pick','전공선택']])if(g[k])r[k]=add({group:short(n),name:E<=2016?'전공':name,need:g[k],kind:k,slot:i});return r});
  if(b)b.items.forEach(x=>slot[x.code]=x);
  else maj.push({pick:add({group:'전공',name:'전공',need:78})});
  const lib={};RULE.liberal(E).forEach(([name,need,areas])=>lib[name]=add({group:'교양',name,need,areas}));
  // 영어가 면제되면 그 4학점은 다른 교양으로 채운다
  if(S.engFree&&E>=2019){lib['교양필수'].need-=4;lib['일반교양'].need+=4}
  const free=add({group:'자유',name:'자유선택',need:RULE.total(E)-rows.reduce((a,r)=>a+r.need,0)});
  const room=r=>r?Math.max(0,r.need-r.done-r.now-r.plan):0;
  const put=(c,list)=>{let left=c.credit,first=true;for(const r of list){if(!r)continue;const k=r===free?left:Math.min(left,room(r));if(!k)continue;r[c.s]+=k;if(first){r.codes.push(c.code);first=false}left-=k;if(!left)return}};
  const mustSet=new Set(RULE.must(E,S.unit)),areas=new Set();
  for(const c of l){
    if(NAME[c.code]){const x=slot[c.code];if(!b){put(c,[maj[0].pick,free]);continue}
      if(!x||x.slot<0){put(c,[free]);continue}
      const m=maj[x.slot],k=x.kind;put(c,[k==='전공기초'?m.base:k==='전공필수'?m.must:null,m.pick,free])}
    else if(c.must&&mustSet.has(c.code)&&!(S.engFree&&['q2','q3'].includes(c.code)))put(c,[lib['교양필수'],lib['일반교양'],free]);
    else if(c.area&&lib['선택필수교양']){areas.add(c.area);put(c,[lib['선택필수교양'],lib['일반교양'],free])}
    else put(c,[lib['일반교양'],free])}
  rows.forEach(r=>{r.sum=r.done+r.now+r.plan;r.open=Math.max(0,r.need-r.sum);r.left=Math.max(0,r.need-r.done)});
  const L=lib['선택필수교양'];if(L){const doneA=new Set(l.filter(c=>c.area&&c.s==='done').map(c=>c.area));L.areaAll=areas.size;L.areaDone=doneA.size;
    if(areas.size<L.areas)L.extra=`5개 영역 중 ${L.areas}개 영역에서 들어야 해요. 지금은 ${areas.size}개 영역이에요.`}
  const by=k=>l.filter(c=>c.s===k).reduce((a,c)=>a+c.credit,0),done=by('done'),nw=by('now'),plan=by('plan'),need=RULE.total(E);
  return {rows,build:b,need,done,now:nw,plan,all:done+nw+plan,left:Math.max(0,need-done),leftAfter:Math.max(0,need-done-nw),
    pointsNeed:RULE.points(E),points:S.acts.filter(a=>a.points).reduce((a,x)=>a+x.points,0)}}
const rname=r=>r.group===r.name||['교양','자유'].includes(r.group)?r.name:r.group+' '+r.name;
// grad(false)는 마친 과목만, grad(true)는 계획까지. 둘 다 같은 나눔에서 나온다.
const grad=all=>{memo??={};const g=memo.base??=count();return memo[!!all]??={...g,total:all?g.all:g.done,left:Math.max(0,g.need-(all?g.all:g.done)),rows:g.rows.map(r=>({...r,got:all?r.sum:r.done,codes:all?r.codes:r.codes.filter(c=>S.courses[c]?.s==='done')}))}};
const GR={'A+':4.5,A0:4,'B+':3.5,B0:3,'C+':2.5};
const gpa=l=>{const g=l.filter(c=>c.g);return g.length?(g.reduce((a,c)=>a+GR[c.g]*c.credit,0)/credits(g)).toFixed(2):'-'};

/* ---------- 창 ---------- */
let last=null;
function open(html,cls=''){if($('#modal').hidden)last=document.activeElement;const m=$('#modal');const h=`<button class="x" data-a="close" aria-label="닫기">✕</button>${html}`,same=!m.hidden&&m.className===cls.replace(/\bside\b/,'mdl'),run=C.modalOpen(m,h,cls);m.hidden=$('#shade').hidden=false;if(!same)m.scrollTop=0;C.after();run?.();document.body.classList.add('lock');if(!same||!m.contains(document.activeElement))(m.querySelector('[autofocus]')||m).focus({preventScroll:same})}
function close(){C.modalClose($('#modal'));$('#modal').hidden=$('#shade').hidden=true;$('#modal').innerHTML='';document.body.classList.remove('lock');last?.isConnected&&last.focus()}
A.close=close;
const ask=(title,text,act,label)=>open(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><div class="btns"><button class="btn" data-a="close">그대로 둘게요</button><button class="btn main" data-a="${act}">${esc(label)}</button></div>`,'small');

/* ---------- 조각 ---------- */
const eg='';
const card=(h,b,more='',cls='')=>`<section class="card ${cls}">${h?`<div class="hd"><h2>${h}</h2>${more}</div>`:''}${b}</section>`;
const empty=(t,b='')=>`<div class="empty"><p>${t}</p>${b}</div>`;
const tabs=(key,list,cur)=>`<div class="tabs" role="tablist">${list.map(([k,n])=>`<button role="tab" aria-selected="${k===cur}" data-a="tab:${key}:${k}">${n}</button>`).join('')}</div>`;
A.tab=(k,v)=>{U[k]=v;render(true)};
const link=(url,t)=>`<a href="${esc(url)}" target="_blank" rel="noopener">${t}</a>`;
const field=(l,h)=>`<label class="fd"><span>${l}</span>${h}</label>`;
const sel=(name,list,cur,at='')=>`<select name="${name}" ${at}>${list.map(x=>{const [v,n]=Array.isArray(x)?x:[x,x];return `<option value="${esc(v)}" ${String(v)===String(cur)?'selected':''}>${esc(n)}</option>`}).join('')}</select>`;
const val=(k,d)=>U[k]??=d;


/* ---------- 달력 ---------- */
// 2027년 2월 졸업사정 안내(2026-12-11 공지)에 적힌 날짜만 넣는다.
const SCHOOL=[['2026-11-02','다음 학기 트랙 선택 시작'],['2026-11-20','다음 학기 트랙 선택 마감'],['2027-01-10','졸업인정 비교과 마감'],['2027-01-11','트랙 간 이수구분 변경 (13일까지)'],['2027-01-18','트랙 변경 신청 (22일까지)']];
// 입학할 때 전공이 정해진 학생에게는 트랙 일정을 보이지 않는다
const school=()=>C.fixed()?SCHOOL.filter(x=>!x[1].includes('트랙')):SCHOOL;
const eventsOn=d=>[...school().filter(x=>x[0]===d).map(x=>({k:'학사',text:x[1]})),...S.todos.filter(t=>t.day===d).map(t=>({k:t.code?'할 일':'개인',text:t.text,todo:t}))];
/* ---------- 주소와 그리기 ---------- */
let view='home',arg='';
const go=(v,a='')=>{const h='#'+v+(a?'/'+a:'');if(location.hash===h)render();else location.hash=h};
A.go=(v,a)=>{close();go(v,a)};
function top(){return C.frame(view)}
A.hist=n=>history.go(+n);A.zoom=n=>{S.zoom=Math.max(.9,Math.min(1.3,Math.round(((S.zoom||1)+n*.1)*10)/10));keep();$('#page').style.zoom=S.zoom;toast(`화면 크기 ${Math.round(S.zoom*100)}%`)};
function render(stay){
  const y=scrollY,name=document.activeElement?.dataset?.keep,pos=document.activeElement?.selectionStart,keepS=stay?[...document.querySelectorAll('#page [id].slr,#page .mpb')].map(e=>[e.id||'.mpb',e.scrollLeft,e.scrollTop]):[],dt0=stay?[...document.querySelectorAll('#page details[data-k]')].map(e=>[e.dataset.k,e.open]):[];
  if(view!=='share'&&!S.in)view='login';else if(view==='login'||!V[view])view='home';
  top();$('#page').className='v-'+view;$('#page').style.zoom=S.zoom||'';const run=C.paint(V[view](arg),view,arg,stay);
  dt0.forEach(([k,o])=>{const e=$(`#page details[data-k="${k}"]`);if(e)e.open=o});C.after();
  keepS.forEach(([k,l,t])=>{const e=$(k==='.mpb'?'#page .mpb':'#'+k);if(e){e.scrollLeft=l;e.scrollTop=t}});
  run?.();if(stay&&Math.abs(scrollY-y)>1&&!run)scrollTo(0,y);
  if(name){const e=$(`[data-keep="${name}"]`);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch{}}}}
const route=()=>{const [v,a]=decodeURIComponent(location.hash.slice(1)).split('/');view=v||'home';arg=a||'';if(view!=='share')U.back=view;render();scrollTo(0,0)};
A.lang=()=>{S.lang=S.lang==='en'?'ko':'en';keep();close();render(true)};

function start(){
  try{const s=JSON.parse((localStorage.getItem(KEY)||'null').replace(/김예시/g,'김한성').replace(/이예시/g,'이하늘').replace(/박예시/g,'박지우').replace(/최예시/g,'최서준').replace(/정예시/g,'정다은').replace(/강예시/g,'강민재'));if(s&&s.v===1)Object.assign(S,s)}catch{}
  if(!S.v)put(C.seed());
  const act=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const [n,...a]=b.dataset.a.split(':');if(A[n]){e.preventDefault();C.btn=b;A[n](...a)}else console.error('동작 없음',n)};
  document.addEventListener('click',act);$('#shade').addEventListener('click',close);
  document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;const o=C.sync(f);F[f.dataset.f]?.(o,f)});
  document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(c){const [n,...a]=c.split(':');A[n](...a,e.target.type==='checkbox'?e.target.checked:e.target.value,e.target)}});
  document.addEventListener('input',e=>{const c=e.target.dataset?.i;if(c){const [n,...a]=c.split(':');A[n](...a,e.target.value,e.target)}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#modal').hidden)close();else if(!$('#bot').hidden)C.A.bot()}
    if(e.key==='Tab'&&!$('#modal').hidden){const l=[...$('#modal').querySelectorAll('button,a,input,select,textarea,summary,g[tabindex],[contenteditable]')].filter(x=>!x.disabled&&x.getClientRects().length);if(!l.length)return;const i=l.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();l.at(-1).focus()}else if(!e.shiftKey&&i===l.length-1){e.preventDefault();l[0].focus()}}});
  const show=e=>{const t=e.target.closest?.('[data-tip]'),b=$('#tip');if(!t){b.hidden=true;return}const r=t.getBoundingClientRect();b.textContent=t.dataset.tip;b.hidden=false;b.style.left=Math.max(70,Math.min(innerWidth-70,r.left+r.width/2))+'px';b.style.top=r.top-8+'px'};
  document.addEventListener('pointerover',show);document.addEventListener('focusin',show);
  addEventListener('hashchange',()=>{close();C.trans?C.trans(route):route()});route()}
A.set=(k,v)=>{U[k]=v;render(true)};
return {...UN,reqOf,RULE,fresh:()=>{memo=null},jo,rname,modeOf,$,S,V,A,F,U,esc,clone,uid,hash,rnd,DEMO,START,WEEKS,REAL,iso,plus,dow,WD,dayText,weekNo,inTerm,termName,MENU,areaOf,tr,LIB,REQ,AREAS,BOOK,course,kindOf,badge,listOf,now,credits,mine,classesOn,nick,keep,put,toast,change,grad,gpa,GR,open,close,ask,eg,card,empty,tabs,link,field,sel,val,SCHOOL,eventsOn,go,render,start,view:()=>view}})();
