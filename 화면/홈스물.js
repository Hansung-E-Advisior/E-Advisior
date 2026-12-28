// 홈 시안 16~20. 파랑에서 청록으로 가는 바탕과 과목 색은 같고, 첫 화면에서 무엇을 먼저 보여 주는지가 다르다
{const {S,U,esc,DEMO,plus,dow,WD,tr}=C,M=C.MENU,lab=C.labOf,lnk=C.lnk,H=C.H,HV=C.HV;
const ink=s=>s,skin=c=>ink(H.paint(c));
const week=()=>ink(H.week(U.day||DEMO)).replace(/캡스톤디자인/g,'캡스톤<wbr>디자인');
const pend=()=>S.todos.filter(t=>!t.done&&t.day>=DEMO);
const chk=t=>`<button class="ck" role="checkbox" aria-checked="${!!t.done}" data-a="todoDone:${t.id}" aria-label="${esc(t.text)} 완료"></button>`;
const af=l=>l.reduce((s,x)=>s+Math.max(0,x.need-x.done-x.now),0);
const parts=g=>{const r=g.rows,P=S.pair.filter(Boolean);return P.length===2&&r.length===10?[[lab(P[0]),af(r.slice(0,3))],[lab(P[1]),af(r.slice(3,6))],['교양',af(r.slice(6,9))],['자유선택',af(r.slice(9))]]:[]};
const links=()=>`${lnk('noteNew','강의노트 쓰기')}${C.link('https://learn.hansung.ac.kr','e-Class').replace('<a','<a class="lk"')}${lnk('go:friends','친구 시간표')}`;
const card=(h='h1')=>`<section class="wkc"><header><${h}>이번 주 시간표</${h}><span>${links()}</span></header>${week()}</section>`;
const subs=m=>m.sub.map(x=>`<button data-a="go:${x[0]}">${tr(x[1],x[2])}</button>`).join('');
const stat=(id,g)=>{const s=HV[5]('now',{me:'',g,P:C.homeParts}).match(new RegExp(`data-a="go:${M.find(m=>m.id===id).sub[0][0]}">[\\s\\S]*?</b>([^<]*)</span>`));return s?s[1]:''};
const menu=()=>`<nav class="mu" aria-label="전체 메뉴">${M.map(m=>`<section><button data-a="go:${m.sub[0][0]}">${C.pic(m.pic,44)}<b>${tr(m.ko,m.en)}</b></button>${subs(m)}</section>`).join('')}</nav>`;
const pair=()=>`<div class="x-2">${H.todo()}${H.cal()}</div>`,now=()=>ink(H.now());
const tail=(grad=1)=>now()+(grad?`<div class="h-2 g">${H.grad()}${H.acts()}</div>`:`<div class="h-1">${H.acts()}</div>`)+H.plan();
const only=f=>(mode,o)=>mode==='now'?f(o):HV[5](mode,o);

const hire=s=>{const r=S.reports.at(-1);return s.replace(/<h1>[^<]*<\/h1>/,`<h1>마감이 가까운 공고${C.eg}</h1>`).replace(/<div class="m5-v">[\s\S]*?<\/div>/,`<div class="mz-j">${C.HIRE.slice(0,3).map(x=>`<button data-a="hireOpen:${x.id}"><b>${esc(x.title)}</b><time>${H.left(x.day)}일 남음</time><span>${esc(x.co)}, ${esc(x.area)} ${esc(x.type)}</span></button>`).join('')}<button class="xb" data-a="${r?'reportEdit:'+r.id:'reportNew'}">${r?'이력서 이어서 쓰기':'이력서 만들기'}</button></div>`)};
/* 14·15안을 신입생과 취준생에게도 맞춘다. 순서와 내용은 5안 그대로 */
for(const n of [14,15]){const f=HV[n];HV[n]=(mode,o)=>mode==='now'?ink(f(mode,o)):(mode==='job'?hire:x=>x)(ink(HV[5](mode,o))).replace('class="m5"',`class="m5 m12 m13 m14${n===15?' m15':''} mz mz-${mode}"`)}

/* 16. 15안에서 설명 글을 덜고, 메뉴마다 지금 내 상태를 크게 */
HV[16]=only(({g})=>`<div class="sk s16">${card()}${M.filter(m=>m.id!=='term').map(m=>`<section class="mq"><button data-a="go:${m.sub[0][0]}">${C.pic(m.pic,52)}<span>${tr(m.ko,m.en)}<b>${esc(stat(m.id,g))}</b></span></button><div>${subs(m)}</div></section>`).join('')}</div>${pair()}${tail()}`);

/* 17. 카드는 시간표 하나뿐. 메뉴는 색 위에 바로 놓인다 */
HV[17]=only(({g})=>`<div class="sk s17">${card()}<nav aria-label="전체 메뉴">${M.filter(m=>m.id!=='term').map(m=>`<section><button data-a="go:${m.sub[0][0]}">${C.pic(m.pic,60)}<b>${tr(m.ko,m.en)}</b></button><p>${esc(stat(m.id,g))}</p><div>${subs(m)}</div></section>`).join('')}</nav></div>${pair()}${tail()}`);

/* 18. 일주일을 옆으로 눕힌다. 그날 수업 옆에 그날까지 할 일이 붙는다 */
const lay=()=>{const mon=plus(DEMO,-dow(DEMO)),ds=Array.from({length:7},(_,i)=>plus(mon,i)).filter((x,i)=>i<5||H.span(x).length),f=ds.flatMap(H.span),lo=Math.floor(Math.min(10,...f.map(x=>x.a))),hi=Math.ceil(Math.max(18,...f.map(x=>x.b))),n=hi-lo,sel=U.day||DEMO;
 return `<div class="ly" style="--n:${n}"><div class="ly-h"><i></i><p>${Array.from({length:n},(_,i)=>`<span>${lo+i}시</span>`).join('')}</p><b>할 일</b></div>${ds.map(d=>{const c=H.span(d),t=S.todos.filter(t=>t.day===d&&!t.from);return `<div class="ly-r ${d===sel?'on':''}"><button class="ly-d" data-a="day:${d}" aria-pressed="${d===sel}"><b>${d===DEMO?'오늘':WD[dow(d)]}</b>${+d.slice(8)}일</button><div class="ly-t">${c.map(x=>`<button class="gb ${x.code?'':'me'}" data-a="${x.code?'zStudy:'+x.code:'todoEdit:'+x.id}" style="${x.code?skin(x.code)+';':''}left:${(x.a-lo)/n*100}%;width:${(x.b-x.a)/n*100}%"><b>${H.wb(x.n)}</b><span>${H.hh(x.a)}~${H.hh(x.b)}${x.p&&x.b-x.a>=2?', '+x.p:''}</span></button>`).join('')||'<em>수업 없음</em>'}</div><div class="ly-w">${t.map(x=>`<div class="${x.done?'dn':''}">${chk(x)}<button data-a="todoEdit:${x.id}">${esc(x.text)}</button></div>`).join('')}</div></div>`}).join('')}</div>`};
HV[18]=only(({g})=>`<div class="sk s18"><section class="wkc"><header><h1>이번 주</h1><span>${lnk('todoNew','일정 추가')}${links()}</span></header>${lay()}</section></div>${menu()}<div class="x-2">${H.acts()}${H.cal()}</div>${now()}<div class="x8-g">${H.grad()}</div>${H.plan()}`);

/* 19. 졸업까지 남은 것과 이번 주를 나란히 */
const ring=g=>{const L=2*Math.PI*84,a=Math.min(1,g.done/g.need)*L,b=Math.min(1,(g.done+g.now)/g.need)*L;return `<svg viewBox="0 0 200 200" role="img" aria-label="${g.need}학점 중 ${g.done}학점을 마쳤고 ${g.now}학점을 듣는 중"><g fill="none" stroke-width="17" stroke-linecap="round" transform="rotate(-90 100 100)"><circle cx="100" cy="100" r="84" stroke="#ffffff33"/><circle cx="100" cy="100" r="84" stroke="#ffc27a" stroke-dasharray="${b} ${L}"/><circle cx="100" cy="100" r="84" stroke="#fff" stroke-dasharray="${a} ${L}"/></g></svg>`};
HV[19]=only(({g})=>`<div class="sk s19"><section class="gd"><button class="gd-r" data-a="go:progress">${ring(g)}<span><b>${g.done}</b>마친 학점</span></button><div><h1>이번 학기를 마치면<br>${g.leftAfter?g.leftAfter+'학점이 남아요':'학점을 다 채워요'}</h1><p>지금 ${g.now}학점을 듣고 있어요</p></div><dl>${parts(g).map(x=>`<div><dt>${esc(x[0])}</dt><dd>${x[1]?x[1]+'학점':'다 채워요'}</dd></div>`).join('')}</dl><button class="xb" data-a="go:progress">남은 요건 보기</button></section>${card('h2')}</div>${menu()}${pair()}${tail(0)}`);

/* 20. 내가 고른 두 트랙이 양옆에, 이번 주가 가운데에 */
const wing=(i,g)=>{const n=S.pair[i],r=g.rows.length===10?g.rows.slice(i*3,i*3+3):[],q=x=>Math.max(0,x.need-x.done-x.now),l=r.filter(q);return `<section class="wg"><button class="wg-p" data-a="trk:${n}"><img src="${C.tpic(n)}" alt=""><h2>${esc(lab(n))}</h2></button><button class="wg-n" data-a="go:progress">${!r.length?'남은 요건 보기':l.length?`<b>${af(r)}</b>학점 남음`:'이번 학기에 다 채워요'}</button>${l.length?`<dl>${l.map(x=>`<div><dt>${esc(x.name)}</dt><dd>${q(x)}</dd></div>`).join('')}</dl>`:''}</section>`};
HV[20]=only(o=>S.pair[1]?`<div class="sk s20">${wing(0,o.g)}${card()}${wing(1,o.g)}</div>${menu()}${pair()}${tail()}`:HV[16]('now',o));

/* 21·22. 15안에 얇은 옆면(21), 옅게 번지는 그림자(22), 카드 위로 나온 그림(23). 내용은 같다 */
for(const n of [21,22,23])HV[n]=(mode,o)=>HV[15](mode,o).replace(' m15',' m15 m'+n);
/* 24. 22안의 그림자에 23안의 그림 */
HV[24]=(mode,o)=>HV[22](mode,o).replace(' m22',' m22 m24');
/* 25. 24안에서 카드 간격만 22안과 같게 */
HV[25]=(mode,o)=>HV[24](mode,o).replace(' m24',' m24 m25');
/* 26. 22안에서 시간표 아래 메뉴만 옆 카드처럼 이름과 설명을 함께. 재학생만 다르다 */
HV[26]=(mode,o)=>{const s=HV[22](mode,o).replace(' m22',' m22 m26');if(mode!=='now')return s;const d=HV[5]('now',o).match(/<section class="m5-l">[\s\S]*?(<div class="m5-s">[\s\S]*?<\/div>)/);return d?s.replace(/<nav>[\s\S]*?<\/nav>/,()=>`<nav aria-label="이번 학기 메뉴">${d[1]}</nav>`):s};
}
