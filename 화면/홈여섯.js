// 홈 시안 6~10. 색 띠에 흰 판을 얹지 않고, 다른 방법으로 가운데를 앞으로 내보낸다
{const {S,U,A,esc,course,credits,listOf,nick,DEMO,plus,dow,WD,eg}=C,lab=C.labOf,lnk=C.lnk,H=C.H,HV=C.HV,W=['new','now','job'];
const pend=()=>S.todos.filter(t=>!t.done&&t.day>=DEMO).sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:0),md=d=>`${+d.slice(5,7)}월 ${+d.slice(8)}일`;
const chk=t=>`<button class="ck" role="checkbox" aria-checked="${!!t.done}" data-a="todoDone:${t.id}" aria-label="${esc(t.text)} 완료"></button>`;
const act=c=>c.code?`zStudy:${c.code}`:`todoEdit:${c.id}`,sem=t=>`${Math.floor(t/2)+1}학년 ${t%2+1}학기`;
const dos=(n=3)=>`<div class="xt">${pend().slice(0,n).map(t=>`<div>${chk(t)}<button data-a="todoEdit:${t.id}"><b>${esc(t.text)}</b><time class="${t.day===DEMO?'on':''}">${H.when(t)}</time></button></div>`).join('')||'<p>남은 할 일이 없어요</p>'}</div>`;
const rows=(d,n=4)=>`<div class="xr">${H.span(d).slice(0,n).map(c=>`<button data-a="${act(c)}" class="${c.code?'':'me'}" style="${c.code?H.paint(c.code):''}"><time>${H.hh(c.a)}</time><b>${H.wb(c.n)}</b><span>${c.p||'내 일정'}</span></button>`).join('')||'<p>수업과 일정이 없어요</p>'}</div>`;
const pic3=(n=3)=>`<div class="xp">${C.groups().flatMap(x=>x[1]).slice(0,n).map(n=>`<button data-a="trk:${n}"><img src="${C.tpic(n)}" alt=""><b>${esc(lab(n))}</b></button>`).join('')}</div>`;
const ask=()=>C.fixed()?'우리 전공에서 배우는 것':'어떤 두 트랙이 끌려요?';
const find=()=>`<button class="xb" data-a="go:explore">나에게 맞는 트랙 찾기</button>`;
const jobs=(n=3)=>`<div class="xj">${C.HIRE.slice(0,n).map(x=>`<button data-a="hireOpen:${x.id}"><b>${esc(x.title)}</b><time>${H.left(x.day)}일 남음</time></button>`).join('')}</div>`;
const paper=()=>{const r=S.reports.at(-1);return r?`<button class="xpp" data-a="reportEdit:${r.id}" aria-label="${esc(r.title)} 이어서 쓰기"><span class="ppr" inert>${C.paper(r)}</span></button>`:''};
const cvb=()=>{const r=S.reports.at(-1);return `<button class="xb" data-a="${r?'reportEdit:'+r.id:'reportNew'}">${r?'이력서 이어서 쓰기':'이력서 만들기'}</button>`};
const parts=g=>{const r=g.rows,P=S.pair.filter(Boolean),af=l=>l.reduce((s,x)=>s+Math.max(0,x.need-x.done-x.now),0);return P.length===2&&r.length===10?[[lab(P[0]),af(r.slice(0,3))],[lab(P[1]),af(r.slice(3,6))],['교양',af(r.slice(6,9))],['자유선택',af(r.slice(9))]]:[]};
const say=(d=DEMO)=>{const n=C.classesOn(d).length,w=d===DEMO?'오늘':WD[dow(d)]+'요일';return n?`${w} 수업이 ${n}개 있어요`:`${w}은 수업이 없어요`};
const h2=s=>s.replace(/<h1>[\s\S]*?<\/h1>/,'<h2>이번 주 시간표</h2>'),wk=()=>h2(H.first()),pair=()=>`<div class="x-2">${H.todo()}${H.cal()}</div>`;
/* 아래쪽: 모드마다 원래 홈의 순서 */
const low=(mode,P,has={})=>({now:()=>(has.wk===6?`<div class="x-2">${H.acts()}${H.cal()}</div>`:has.wk?'':wk().replace(/<section class="tdo">[\s\S]*?<\/section>/,''))+H.now()+H.band()+(has.wk===6?`<div class="x8-g">${H.grad()}</div>`:`<div class="h-2 g">${H.grad()}${H.acts()}</div>`)+H.plan(),
 new:()=>H.band()+H.plan()+wk()+H.now(),
 job:()=>P.folio()+H.hires()+H.band()+`<div class="h-2 g">${H.grad()}${H.acts()}</div>`+wk()+H.now()}[mode]());

/* 6. 색이 시간표의 바닥이다. 오늘만 흰 블록, 다른 날은 비쳐 보인다 */
HV[6]=(mode,{me,g,P})=>`<div class="x6 x6-${mode}">${{
 now:()=>`<section class="x6-l"><h1>${say(U.day).replace('수업','<br>수업')}</h1>${dos(4)}<button class="xb" data-a="todoNew">일정 추가</button></section>${H.week(U.day||DEMO)}`,
 new:()=>`<header><h1>${ask()}</h1>${H.soon()}${find()}</header>${pic3(5)}`,
 job:()=>`<section class="x6-l"><h1>이번 학기 뒤 <br>${g.leftAfter}학점 남아요</h1>${dos(3)}<button class="xb" data-a="go:progress">남은 요건 보기</button></section>${paper()}<section class="x6-r"><h2>마감이 가까운 공고${eg}</h2>${jobs(4)}${cvb()}</section>`}[mode]()}</div>${low(mode,P,{wk:6})}`;

/* 7. 두 트랙이 4년을 흐르고 이번 학기가 가운데에서 열린다. 굵기는 그 학기 전공 학점, 붙은 곳은 두 트랙에 다 인정되는 과목 */
const flow=()=>{const T0=Math.min(7,S.t),cr=t=>{const l=listOf(c=>Math.floor(c.t)===t&&c.s!=='miss'),f=k=>credits(l.filter(c=>C.hue(c.code)===k));return {a:f('a'),b:f('b'),ab:f('ab'),n:credits(l)}};
 const D=Array.from({length:8},(_,t)=>cr(t)),x=t=>t<T0?2.5+(t+.5)*31.5/T0:t===T0?50:66+(t-T0-.5)*28.5/(7-T0),K=19,mid=200;
 const sh=t=>{const d=D[t],v=d.a+d.b+d.ab;if(!v&&t<=T0)return {u:62,w:62,g:0};if(!v)return {u:74+18*Math.sin(t*.8),w:74-18*Math.sin(t*.8),g:26};return {u:Math.max(26,(d.a+d.ab/2)*K*.82),w:Math.max(26,(d.b+d.ab/2)*K*.82),g:(1-d.ab/v)*22}};
 const pts=[];for(let t=0;t<8;t++){const s=sh(t);if(t===T0)pts.push({x:36,...s,t},{x:64,...s,t});else pts.push({x:x(t),...s,t})}pts.unshift({...pts[0],x:0});pts.push({...pts.at(-1),x:100});
 const edge=(l,f)=>l.map((p,i)=>{if(!i)return `${p.x*10} ${f(p)}`;const q=l[i-1],m=(p.x+q.x)*5;return `C${m} ${f(q)} ${m} ${f(p)} ${p.x*10} ${f(p)}`}).join(' '),shape=(l,o,i)=>`M${edge(l,o)} L${edge([...l].reverse(),i)}Z`;
 const near=D.map((_,t)=>t).filter(t=>x(t)<19);const cut=pts.findLastIndex(p=>p.t<=T0)+1,on=pts.slice(0,cut),off=pts.slice(cut-1),draw=(l,c)=>l.length>1?`<path class="${c}" d="${shape(l,p=>mid-p.g-p.u,p=>mid-p.g)}"/><path class="${c}" d="${shape(l,p=>mid+p.g,p=>mid+p.g+p.w)}"/>`:'';
 return `<div class="fl"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="flg" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="310"><stop stop-color="#5b66f3"/><stop offset=".45" stop-color="#3f8df0"/><stop offset=".62" stop-color="#38a6d8"/><stop offset="1" stop-color="#2fbfa4"/></linearGradient></defs>${draw(off,'off')}${draw(on,'on')}</svg>
 ${Array.from({length:8},(_,t)=>t===T0?'':`<button class="fl-s ${t>T0?'fut':''}" style="left:${x(t)}%" data-a="go:plan/${t}"><b>${(t<T0?T0:7-T0)>5?`${Math.floor(t/2)+1}-${t%2+1}`:sem(t)}</b><span>${D[t].n?((t<T0?T0:7-T0)>5?`전공 ${D[t].a+D[t].b+D[t].ab}`:`전공 ${D[t].a+D[t].b+D[t].ab}학점`):(7-T0)>5?'담기':'과목 담기'}</span></button>`).join('')}${T0===7?`<button class="fl-s" style="left:82%" data-a="go:progress"><b>졸업</b><span>${C.grad(false).leftAfter}학점 남음</span></button>`:''}${S.pair[1]?`<p class="fl-n"><b style="top:${Math.min(...near.map(t=>mid-sh(t).g-sh(t).u))/4}%">${esc(lab(S.pair[0]))}</b><b style="top:${Math.max(...near.map(t=>mid+sh(t).g+sh(t).w))/4}%">${esc(lab(S.pair[1]))}</b></p>`:''}</div>`};
HV[7]=(mode,{g,P})=>`<div class="x7 x7-${mode}">${flow()}<section class="x7-c"><header><span>${sem(Math.min(7,S.t))}, 이번 학기</span><h1>${{now:say(),new:ask(),job:`이번 학기 뒤 ${g.leftAfter}학점 남아요`}[mode]}</h1></header>${{now:()=>rows(DEMO)+`<h2>할 일</h2>`+dos(3),new:()=>pic3(2)+find()+dos(2),job:()=>`<h2>마감이 가까운 공고${eg}</h2>${jobs(3)}<h2>할 일</h2>${dos(2)}${cvb()}`}[mode]()}</section></div>${low(mode,P)}`;

/* 8. 오늘은 크고 색이 있고, 앞뒤 날은 옆으로 물러난다. 누른 날이 가운데로 온다 */
const step=(d,n)=>{let x=d;for(let i=Math.abs(n);i;){x=plus(x,Math.sign(n));if(dow(x)<5||H.span(x).length)i--}return x};
const side=(d,far)=>`<button class="x8-s ${far?'far':''}" data-a="day:${d}"><h2>${d===DEMO?'오늘':WD[dow(d)]+'요일'}<span>${md(d)}</span></h2>${H.span(d).map(c=>`<span class="x8-c ${c.code?'':'me'}" style="${c.code?H.paint(c.code):''}"><b>${H.wb(c.n)}</b>${H.hh(c.a)}</span>`).join('')}${S.todos.filter(t=>!t.done&&!t.from&&t.day===d).map(t=>`<span class="x8-t">${esc(t.text)}</span>`).join('')||(H.span(d).length?'':'<span class="x8-t">비어 있어요</span>')}</button>`;
const dayBig=d=>`<header><h1>${d===DEMO?'오늘':WD[dow(d)]+'요일'}<span>${md(d)}</span></h1>${d===DEMO?'':lnk('day:'+DEMO,'오늘로')}</header>${rows(d)}<div class="x8-d">${S.todos.filter(t=>!t.from&&t.day===d).map(t=>`<div class="${t.done?'dn':''}">${chk(t)}<button data-a="todoEdit:${t.id}"><b>${esc(t.text)}</b><span>${t.code?esc(nick(course(t.code))):'내 일정'}</span></button></div>`).join('')}</div><button class="xb" data-a="todoNew">일정 추가</button>`;
const box=(h,s,b,far)=>`<section class="x8-s ${far?'far':''}"><h2>${h}<span>${s}</span></h2>${b}</section>`;
HV[8]=(mode,{g,P})=>{const d=U.day||DEMO,own=S.pair[0]?S.pair.map(n=>T[n]?.unit):[S.unit],ap=C.openNow().filter(p=>p.open&&p.points).sort((a,b)=>own.some(u=>u&&b.by.includes(u))-own.some(u=>u&&a.by.includes(u))||(a.to<b.to?-1:1)).slice(0,3),sc=C.SCHOOL.filter(x=>x[0]>=DEMO&&(!x[1].includes('트랙')||!S.pair[1]&&!C.fixed())).slice(0,3),
 li=(a,h,s)=>`<button class="x8-l" data-a="${a}"><b>${h}</b><span>${s}</span></button>`;
 return `<div class="x8 x8-${mode}" data-d="${d}">${mode==='now'?side(step(d,-2),1)+side(step(d,-1))+`<section class="x8-m">${dayBig(d)}</section>`+side(step(d,1))+side(step(d,2),1)
 :(()=>{const dy=(d,far)=>box(d===DEMO?'오늘':'내일',md(d),H.span(d).map(c=>`<button class="x8-c ${c.code?'':'me'}" data-a="${act(c)}" style="${c.code?H.paint(c.code):''}"><b>${H.wb(c.n)}</b>${H.hh(c.a)}</button>`).join('')||'<span class="x8-t">비어 있어요</span>',far),t1=plus(DEMO,1);return mode==='new'
 ?box('이번 학기','',C.now().slice(0,5).map(c=>li('zStudy:'+c.code,esc(nick(c)),c.credit+'학점')).join(''),1)+dy(DEMO)+`<section class="x8-m"><header><h1>${ask()}</h1></header>${pic3(2)}${find()}</section>`+dy(t1)+box('다가오는 날','',sc.map(x=>li(/트랙/.test(x[1])?'go:change':'go:works',esc(x[1]),md(x[0]))).join(''),1)
 :box('비교과','',ap.map(p=>`<a class="x8-l" href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span>${md(p.to)}까지</span></a>`).join(''),1)+dy(DEMO)+`<section class="x8-m"><header><h1>이력서</h1></header>${paper()}${cvb()}</section>`+box('공고 마감'+eg,'',C.HIRE.slice(0,4).map(x=>li('hireOpen:'+x.id,esc(x.title),H.left(x.day)+'일 남음')).join(''))+dy(t1,1)})()}</div>${mode==='now'?'':`<div class="x8-g">${H.grad()}</div>`}${low(mode,P)}`};

/* 9. 졸업까지의 여덟 학기가 아치가 되고, 그 안에 오늘이 들어온다 */
const arch=()=>{const R=492,cx=620,cy=545,w=50,pt=(a,r=R)=>[cx-Math.cos(a)*r,cy-Math.sin(a)*r].map(v=>v.toFixed(1)).join(' '),q=Math.PI/8,gap=.006,arc=(t,r=R)=>{const a=t*q+gap,b=(t+1)*q-gap;return `M${pt(a,r)}A${r} ${r} 0 0 1 ${pt(b,r)}`};
 return `<svg class="ar" viewBox="78 14 1084 536" role="group" aria-label="졸업까지 여덟 학기"><defs><linearGradient id="arg" gradientUnits="userSpaceOnUse" x1="110" x2="1130" y1="0" y2="0"><stop stop-color="#6a62f3"/><stop offset=".45" stop-color="#3f8df0"/><stop offset="1" stop-color="#2fbca6"/></linearGradient></defs>${Array.from({length:8},(_,t)=>{const n=credits(listOf(c=>Math.floor(c.t)===t&&c.s!=='miss')),st=t<S.t?'pa':t===S.t?'no':'fu';return `<g class="${st}" data-a="go:plan/${t}" tabindex="0" role="button" aria-label="${sem(t)} ${n}학점"><path d="${arc(t)}" fill="none" stroke="${st==='fu'?(n?'#c9dafc':'#e6eefd'):'url(#arg)'}" stroke-width="${st==='no'?w+16:w}"/><path id="ap${t}" d="${arc(t,R-6)}" fill="none"/><text><textPath href="#ap${t}" startOffset="50%">${sem(t)}</textPath></text></g>`}).join('')}</svg>`};
HV[9]=(mode,{g,P})=>{const p=parts(g);return `<div class="x9 x9-${mode}">${arch()}${p.length?`<button class="x9-a" data-a="go:progress"><b>${esc(p[0][0])}</b>${p[0][1]?`<strong>${p[0][1]}</strong>학점 남음`:'<strong class="s">다 채워요</strong>'}</button><button class="x9-a rt" data-a="go:progress"><b>${esc(p[1][0])}</b>${p[1][1]?`<strong>${p[1][1]}</strong>학점 남음`:'<strong class="s">다 채워요</strong>'}</button>`:''}<section class="x9-c"><h1>${{now:say(),new:ask(),job:`이번 학기 뒤 <br>${g.leftAfter}학점 남아요`}[mode]}</h1>${{now:()=>`<div class="x9-2"><div>${rows(DEMO)}</div><div>${dos(4)}</div></div><button class="x9-g" data-a="go:progress">이번 학기를 마치면 <b>${g.leftAfter}학점</b> 남아요</button>`,new:()=>pic3(3)+find(),job:()=>`<div class="x9-2"><div><h2>마감이 가까운 공고${eg}</h2>${jobs(3)}${cvb()}</div><div><h2>할 일</h2>${dos(3)}</div></div>`}[mode]()}</section></div>${low(mode,P)}`};

/* 10. 판 세 장이 겹쳐 있고, 옆 판을 누르면 앞으로 나온다 */
const card=(i,k,t,peek,full)=>`<section class="dk" data-i="${i}" data-k="${k}"><button class="dk-p" data-a="deck:${i}"><h2>${t}</h2>${peek}</button><div class="dk-f">${full}</div></section>`;
const small=()=>`<div class="dk-y"><header><h1>졸업까지 4년</h1><span>${C.duo()}${lnk('go:plan','계획 짜기')}</span></header>${C.board().replace('<span>지금</span>','<span>이번 학기</span>').replace(/(<span>[가-힣A-Z]{2,})(프로그래밍|프로젝트)/g,'$1<wbr>$2').replace(/(프로그래밍)(기초|언어론)/g,'$1<wbr>$2').replace(/시스템응용/g,'시스템<wbr>응용')}</div>`;
const deck=(mode,g)=>{const c=H.span(DEMO),t=pend(),week=['w','이번 주',c.slice(0,2).map(x=>`<span><b>${H.hh(x.a)}</b>${esc(x.n)}</span>`).join(''),`<header><h1>${say(U.day)}</h1><span>${lnk('noteNew','강의노트 쓰기')}${lnk('go:friends','친구 시간표')}</span></header>${H.week(U.day||DEMO)}`],
 year=['y','내 4년',`<strong>${g.leftAfter}</strong><span>이번 학기 뒤 <br>남은 학점</span>`,small()],
 due=['t','할 일',`<strong>${t.length}</strong><span>${t[0]?`${H.when(t[0])}까지<br>${esc(t[0].text)}`:'남은 할 일이 없어요'}</span>`,pair()+H.acts()],
 trk=['k','트랙 고르기','<span>관심 있는<br>두 트랙 찾기</span>',`<header><h1>${ask()}</h1>${H.soon()}</header>${pic3(4)}${find()}`],
 job=['j','지원 준비',C.HIRE.slice(0,1).map(x=>`<strong>${H.left(x.day)}일</strong><span>${esc(x.title)}<br>마감까지</span>`).join(''),`<header><h1>이력서와 공고</h1></header><div class="dk-j">${paper()}<div><h2>마감이 가까운 공고${eg}</h2>${jobs(4)}${cvb()}</div></div>`];
 return {now:[year,week,due],new:[year,trk,week],job:[year,job,due]}[mode]};
const seat=()=>{const m=U.deck??1;document.querySelectorAll('.dk').forEach(e=>{const r=((+e.dataset.i-m+4)%3)-1;e.dataset.p=r;e.querySelector('.dk-f').inert=!!r;e.querySelector('.dk-p').inert=!r})};
A.deck=i=>{U.deck=+i;seat()};
HV[10]=(mode,{g,P})=>`<div class="x10">${deck(mode,g).map((x,i)=>card(i,...x)).join('')}</div>${low(mode,P,{wk:1})}`;

/* 11. 5안의 왼쪽 큰 칸에 이번 주 시간표를 줄여 넣는다. 재학생만 다르고 신입생·취준생은 5안과 같다 */
HV[11]=(mode,o)=>{const s=HV[5](mode,o);if(mode!=='now')return s;const term=C.MENU.find(m=>m.id==='term');
 return s.slice(0,s.indexOf('<div class="v4-w">')).replace('class="m5"','class="m5 m11"').replace(/<section class="m5-l">[\s\S]*?<\/section>/,`<section class="m5-l"><header><h1>${say(U.day)}</h1>${lnk('noteNew','강의노트 쓰기')}</header>${H.week(U.day||DEMO).replace(/캡스톤디자인/g,'캡스톤<wbr>디자인')}<nav>${term.sub.map(x=>`<button data-a="go:${x[0]}">${C.tr(x[1],x[2])}</button>`).join('')}</nav></section>`)+pair()+H.now()+`<div class="h-2 g">${H.grad()}${H.acts()}</div>`+H.plan()};

/* 12. 11안의 자리에 원래 시간표를 색 그대로 옮긴다 */
HV[12]=(mode,o)=>mode!=='now'?HV[5](mode,o):HV[11](mode,o).replace('m5 m11','m5 m12').replace(/<header><h1>[^<]*<\/h1>[\s\S]*?<\/header>/,`<header><h1>이번 주 시간표</h1><span>${lnk('noteNew','강의노트 쓰기')}${C.link('https://learn.hansung.ac.kr','e-Class').replace('<a','<a class="lk"')}${lnk('go:friends','친구 시간표')}</span></header>`);

/* 13. 12안의 시간표만 흰 카드로 띄운다 */
HV[13]=(mode,o)=>HV[12](mode,o).replace('m5 m12','m5 m12 m13');

/* 14. 시간표와 옆 메뉴를 모두 흰 카드로 띄운다 */
HV[14]=(mode,o)=>HV[13](mode,o).replace('m12 m13','m12 m13 m14');

/* 15. 14안의 카드 뒤에 파랑에서 청록으로 가는 색을 깐다 */
HV[15]=(mode,o)=>HV[14](mode,o).replace('m13 m14','m13 m14 m15');

/* 6안의 색 바닥 높이, 8안에서 날을 옮길 때의 방향, 10안의 자리 */
let was='';const fit=()=>{const s=document.getElementById('sky'),e=document.querySelector('.x6,.m15,.sk');s.style.height=e?`${e.getBoundingClientRect().bottom+scrollY+(e.matches('.m21,.m22,.m23')?64:e.matches('.m15,.sk')?32:0)}px`:'';document.body.style.setProperty('--skyh',s.offsetHeight+'px')};
addEventListener('resize',fit);const af=C.after;C.after=(...a)=>{const r=af(...a);fit();seat();const e=document.querySelector('.x8-now');if(e){const d=e.dataset.d;if(was&&was!==d&&!matchMedia('(prefers-reduced-motion:reduce)').matches)[...e.children].forEach(c=>c.animate([{transform:`translateX(${d>was?90:-90}px)`,opacity:.25},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'}));was=d}else was='';return r};
}
