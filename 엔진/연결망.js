// 전공 연결망(#web). 옵시디언처럼 끌고, 확대하고, 누를수록 안으로 들어간다.
// 전체(#web) → 트랙(#web/37) → 과목(#web/cV020014), 트랙 두 개는 #web/37-34. 점 대신 이름이 움직인다.
{const {S,U,V,A,esc,termName}=C,lab=C.labOf,twin=C.comboTwin,still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const UN={크리에이티브인문학부:['인문','#f3d9a4','#8a5a00'],예술학부:['예술','#f6c9d8','#9c2f5b'],사회과학부:['사회과학','#bfe5d6','#11664a'],글로벌패션산업학부:['패션','#dfcdf3','#6a3aa3'],ICT디자인학부:['디자인','#f8cfbd','#a0411a'],컴퓨터공학부:['컴퓨터','#c5d6fb','#1f48b8'],기계전자공학부:['기계·전자','#d3e6b5','#476a10'],산업시스템공학부:['산업','#eee3a0','#6d5f00'],'(학과)':['학과','#c4e4ef','#14637c']};
const TR=Object.keys(T).filter(n=>n!=='창업트랙'&&INDEX[n]?.size),col=n=>UN[T[n].unit],fx=n=>n.replace(/^Ios/,'iOS ').replace(/-캡스톤디자인$/,' 캡스톤디자인'),at=c=>Math.min(...Object.values(c.sems)),must=c=>c?.kind==='전공필수',
// 1학년에 챙길 전공기초. 컴퓨터공학부는 트랙을 고르는 조건으로 정해진 과목만 본다.
base=(c,n)=>c?.kind==='전공기초'&&(!C.CSREQ[n]||c.name===C.CSREQ[n]),key=(c,n)=>must(c)||base(c,n);
const LINK=new Map();TR.forEach((a,i)=>TR.slice(i+1).forEach(b=>{const k=[...INDEX[a].values()].filter(c=>twin(c,b)).length;if(k)LINK.set(a+'|'+b,k)}));
const same=(a,b)=>LINK.get(a+'|'+b)||LINK.get(b+'|'+a)||0;
let sel=[],grp='';
// 1학년은 두 트랙 가운데 하나를 입학한 곳에서 골라야 한다. 트랙이 이미 있는 학생은 둘러보기만 하므로 막지 않는다.
const own=()=>C.mixOk()?C.groups().flatMap(g=>g[1]).filter(n=>TR.includes(n)):null;
const ok=n=>{const o=own();return !o||sel.length!==1||o.includes(sel[0])||o.includes(n)};
const and=(a,x,y)=>a+C.jo(a,x,y);

/* ---------- 우리 학부 선배들의 선택 ---------- */
// 전부 시연용 예시 숫자다. 순서만 다른 조합은 하나로 센다. 5명이 안 되는 조합은 '그 밖의'에 넣는다.
const FIX={컴퓨터공학부:[200,[['웹공학트랙','모바일소프트웨어트랙',124],['모바일소프트웨어트랙','빅데이터트랙',28],['웹공학트랙','빅데이터트랙',18]],12]};
const senior=u=>{const l=TR.filter(n=>T[n].unit===u);if(u==='(학과)'||u==='예술학부'||l.length<2)return null;if(FIX[u])return {n:FIX[u][0],top:FIX[u][1],etc:FIX[u][2]};
  const ps=[];l.forEach((a,i)=>l.slice(i+1).forEach(b=>ps.push([a,b,same(a,b)])));ps.sort((x,y)=>y[2]-x[2]);const n=l.length*20,top=ps.slice(0,3).map((x,i)=>[x[0],x[1],Math.round(n*[.35,.2,.15][i])]);return {n,top,etc:ps.length>3?Math.round(n*.2):0}};
const isP=(x,p)=>p&&x.includes(p[0])&&x.includes(p[1]);
const seniorUnits=()=>{const g=C.mixOk()?C.groups().map(g=>g[0]):[T[S.pair[0]]?.unit];return g.filter(senior)};
const pctOf=(k,n)=>Math.round(k/n*100);
const bars=(u,p)=>{const s=senior(u),out=s.n-s.etc-s.top.reduce((a,x)=>a+x[2],0),rows=[...s.top.map(x=>[`${esc(lab(x[0]))} + ${esc(lab(x[1]))}`,x[2],C.comboId([x[0],x[1]]),isP(x,p)]),...(s.etc?[['그 밖의 우리 학부 트랙끼리',s.etc]]:[]),['다른 학부 트랙과 함께',out]],mx=Math.max(...rows.map(r=>r[1]));
  return `<div class="tj-bars">${rows.map(([t,n,id,on])=>`<${id?`button data-a="wbPair:${id}"`:'div'} class="${on?'on':''}${id?'':' et'}"><span>${t}</span><i><u style="width:${n/mx*100}%"></u></i><b>${pctOf(n,s.n)}%</b><em>${n}명</em></${id?'button':'div'}>`).join('')}</div>`};
const seniorHtml=p=>{const us=seniorUnits();if(!us.length)return '';const mine=p&&us.find(u=>p.some(n=>T[n].unit===u)),u=mine||(us.includes(grp)?grp:us[0]);
  return `<section class="tj-sn" id="tjsn"><div><h2>${esc(u)} 선배들은 어떤 조합을 골랐을까요?</h2><p>트랙을 정한 ${senior(u).n}명 기준이에요. <i class="eg">예시</i> 학교에서 실제 인원을 받으면 바뀌어요.</p>${!p&&us.length>1?`<div class="tj-seg" role="group" aria-label="학부 고르기">${us.map(x=>`<button data-a="wbSn:${x}" aria-pressed="${x===u}">${esc(x)}</button>`).join('')}</div>`:''}</div>${bars(u,p)}</section>`};
A.wbSn=u=>{grp=u;const o=C.$('#tjsn'),h=o.offsetHeight;o.outerHTML=seniorHtml();const n=C.$('#tjsn');if(!still())n.animate([{height:h+'px',opacity:.4},{height:n.offsetHeight+'px',opacity:1}],{duration:320,easing:'ease'})};
// 1학년 첫 화면에 두는 한 줄 배너
C.seniorTop=u=>senior(u);C.seniorBanner=()=>{const u=seniorUnits()[0];if(!u||!C.mixOk())return '';const s=senior(u),x=s.top[0],k=pctOf(x[2],s.n),out=s.n-s.etc-s.top.reduce((a,y)=>a+y[2],0),seg=[...s.top.map(y=>[`${lab(y[0])} + ${lab(y[1])}`,y[2]]),['그 밖의 조합',s.etc+out]];
  return `<button class="tj-ban" data-a="wbBan">${C.boogi('ask',104)}<span><b>${esc(u)} 선배 ${s.n}명 중 ${x[2]}명(${k}%)이 ${esc(lab(x[0]))} + ${esc(lab(x[1]))}${C.jo(lab(x[1]),'을','를')} 골랐어요</b> <i class="eg">예시</i><span class="sg">${seg.map(([t,n])=>`<span style="flex:${n}"><i></i><strong>${pctOf(n,s.n)}%</strong><small>${esc(t)}</small></span>`).join('')}</span></span></button>`};
A.wbBan=()=>{U.toSn=1;C.go('web')};

/* ---------- 다른 대학이 꼭 듣게 하는 과목 ---------- */
// 2026-12-24에 학과 홈페이지와 학교 문서의 교육과정표에서 '전공필수'로 적힌 것만 셌다. 출처와 기준 학년도는 docs/분석/외부조사.md에 있다.
// 경상국립대와 경기대는 이 과목들이 모두 선택이라 어느 줄에도 없지만 11곳에 넣어 센다.
const UV=11,BASIC=[['V020002','서울대, 경희대, UNIST, 전북대, 충북대, 동서대, 광운대 소프트웨어학부, 금오공대'],['V020003','서울대, 경희대, UNIST, 전북대, 충북대, 광운대 컴퓨터정보공학부, 금오공대'],['V020014','경희대, UNIST, 전북대, 충북대, 동서대, 광운대 컴퓨터정보공학부, 금오공대'],['V020010','서울대, 경희대, UNIST, 전북대, 충북대, 광운대 소프트웨어학부'],['V020012','경희대, 전북대, 동서대'],['V020016','서울대, UNIST, 광운대 컴퓨터정보공학부']].map(([c,u])=>({c,u,n:u.split(', ').length}));
const st=c=>[c,...(SAME[c]||[])].map(k=>S.courses[k]).find(x=>x&&x.s!=='miss');
const termFor=c=>{for(let t=Math.floor(S.t)+1;t<8;t++)if(openAt(c,t))return t;return -1};
const find=(c,p)=>p.map(n=>INDEX[n].get(c)).find(Boolean);
const mayPut=p=>C.mixOk()||p.every(n=>S.pair.includes(n));
const putBtn=(c,p)=>{const x=st(c.code);if(x&&x.s!=='plan')return `<span class="tj-got">${x.s==='done'?'들었어요':'듣는 중'}</span>`;if(!mayPut(p))return '';if(x)return `<button class="tj-put on" data-a="wbPut:${c.code}" aria-pressed="true">✓ 담음</button>`;return termFor(c)<0?'<span class="tj-got">남은 학기에 없어요</span>':`<button class="tj-put" data-a="wbPut:${c.code}" aria-pressed="false">담기</button>`};
const advice=p=>{const cs=p.filter(n=>T[n].unit==='컴퓨터공학부');if(!cs.length)return '';const l=BASIC.map(b=>({...b,k:find(b.c,cs)})).filter(b=>b.k),cr=l.reduce((a,b)=>a+b.k.credit,0),left=l.filter(b=>!st(b.c)&&termFor(b.k)>=0);
  return `<section class="tj-ad"><div class="hd"><div><h2>이 ${l.length}과목은 직접 골라야 들어요</h2><p>다른 대학 컴퓨터 관련 학과 ${UV}곳을 보니 여러 곳이 꼭 듣게 하는 과목이에요. 우리 학교에서는 전공선택이라 안 듣고도 졸업할 수 있어요. ${cs.length===2?`${l.length}과목은 ${cr}학점이고, 두 트랙 전공선택 42학점 안에 들어가요.`:`${l.length}과목은 ${cr}학점이라 ${esc(lab(cs[0]))} 전공선택 21학점을 거의 다 써요. 먼저 들을 것을 정해 두세요.`}</p></div>${mayPut(p)&&left.length?`<button class="tj-all" data-a="wbPutAll">${left.length===l.length?`${l.length}과목 모두 담기`:`남은 ${left.length}과목 담기`}</button>`:''}</div>
  <div class="tj-bl">${l.map(b=>`<div class="tj-b" data-c="${b.c}"><div class="lr"><button data-a="wbOpen:b${b.c}" aria-expanded="false"><b>${esc(fx(b.k.name))}</b><i><u style="width:${b.n/UV*100}%"></u></i><span>${UV}곳 중 <strong>${b.n}곳</strong>이 필수</span></button><div class="pb">${putBtn(b.k,p)}</div></div><div class="tj-x" id="xb${b.c}"><div><p>${esc(C.whyOf(b.c)?.h||'')}</p><p>${esc(C.whyOf(b.c)?.y||'')}</p><p>필수로 정한 곳: ${esc(b.u)}</p></div></div></div>`).join('')}</div>
  <p class="src">각 학과 교육과정표에 전공필수로 적힌 과목을 2026년 12월에 세었어요. 학교마다 기준 학년도가 조금 달라요. 필수가 아니어도 많이 듣는 학교가 있어요.</p></section>`};

/* ---------- 1학년부터 4학년까지 배우는 과목 ---------- */
const allOf=p=>{const [a,b]=p,l=[];for(const c of INDEX[a].values()){const y=twin(c,b);l.push({c,w:y?2:0,m:key(c,a)||key(y,b),k:must(c)||must(y)})}for(const c of INDEX[b].values())if(!twin(c,a))l.push({c,w:1,m:key(c,b),k:must(c)});return l.sort((x,y)=>at(x.c)-at(y.c)||x.w-y.w)};
const chain=(c,l)=>{const h=k=>l.find(x=>x.c.code===k),n=(C.whyOf(c.code)?.n||[]).map(h).filter(Boolean),b=l.filter(x=>(C.whyOf(x.c.code)?.n||[]).includes(c.code));if(!n.length&&!b.length)return '';const g=(t,x)=>x.length?`<div><small>${t}</small>${x.slice(0,3).map(y=>`<button data-a="wbTo:${y.c.code}">${esc(fx(y.c.name))}</button>`).join('')}</div>`:'';return `<div class="tj-ch">${g('먼저 들으면 좋아요',b)}${g('다음에 이어져요',n)}</div>`};
const item=(x,p,l)=>{const w=C.whyOf(x.c.code),cl=x.w===2?'both':C.trackCls(p[x.w]);return `<div class="tj-c ${cl}" data-c="${x.c.code}"><button data-a="wbOpen:c${x.c.code}" aria-expanded="false">${esc(fx(x.c.name))}</button><div class="tj-x" id="xc${x.c.code}"><div>${w?`<p><b>${esc(w.h)}</b></p><p>${esc(w.d||w.y||'')}</p>`:'<p>학교 과목해설을 아직 옮기지 못했어요.</p>'}<p class="m">${x.w===2?'두 트랙 모두':esc(lab(p[x.w]))} ${x.k?'전공필수':/확인/.test(x.c.kind)?'구분은 학과에 확인':esc(x.c.kind)} ${x.c.credit}학점</p>${x.c.code==='V020026'?'<p class="m">IPP(기업 현장실습)에 가지 않아도 꼭 들어야 하는지는 학부에 확인하세요.</p>':''}${chain(x.c,l)}<div class="pb">${putBtn(x.c,p)}</div></div></div></div>`};
const board=p=>{const l=allOf(p),com=l.filter(x=>x.w===2).length,pick=l.filter(x=>!x.m),none=p.filter(n=>![...INDEX[n].values()].some(must));
  return `<section class="tj-bd${l.some(x=>x.m)?'':' all'}"><div class="hd"><div><h2>4년 동안 배우는 전공과목</h2><p class="tj-key"><span class="${C.trackCls(p[0])}">${esc(lab(p[0]))}</span><span class="${C.trackCls(p[1])}">${esc(lab(p[1]))}</span>${com?`<span class="both">두 트랙 모두 ${com}과목</span>`:'<em>겹치는 과목이 없어 양쪽을 따로 배워요</em>'}</p></div><div class="tj-seg" role="group" aria-label="보여 줄 과목"><button data-a="wbAll:0" aria-pressed="${l.some(x=>x.m)}">기초와 필수</button><button data-a="wbAll:1" aria-pressed="${!l.some(x=>x.m)}">전공선택까지</button></div></div>
  <div class="tj-ys">${[1,2,3,4].map(y=>`<div><h3>${y}학년</h3>${[0,1].map(s=>{const q=l.filter(x=>at(x.c)===(y-1)*2+s),m=q.filter(x=>x.m),o=q.filter(x=>!x.m);return q.length?`<div class="tm${m.length?'':' om'}"><h4>${s+1}학기</h4>${m.map(x=>item(x,p,l)).join('')}${o.length?`<div class="tj-o"><div>${m.length?'<small>전공선택</small>':''}${o.map(x=>item(x,p,l)).join('')}</div></div>`:''}</div>`:''}).join('')}</div>`).join('')}</div>
  <p class="tj-nt">과목을 누르면 설명이 펼쳐져요. 전공필수는 다 듣지 않아도 되고, 트랙마다 15학점을 채워요. 먼저 듣고 이어지는 순서는 이해를 돕는 안내이고 학교가 정한 순서는 아니에요.${none.length?` ${none.map(n=>esc(lab(n))).join(', ')}${C.jo(lab(none.at(-1)),'은','는')} 교육과정표에 전공필수로 적힌 과목이 없으니 학과에 확인하세요.`:''}</p></section>`};

/* ---------- 결과 ---------- */
const lead=p=>{const x=C.comboScene(p),t=C.pairText(p),h=x?.skill||t?.[0],d=x?.bridge||(t?.[1]?`예를 들면 ${t[1]}.`:'');
  return `<section class="tj-hi">${C.comboHas(p)?`<div class="pic">${C.comboArt(p)}</div>`:''}<div>${h?`<h2>${esc(h)}</h2>${d?`<p>${esc(d)}</p>`:''}`:'<h2>두 트랙에서 이어지는 직업</h2>'}<div class="tj-j">${p.map(n=>{const r=(C.roadOf(n)||[]).slice(0,3);return `<div class="${C.trackCls(n)}"><h3>${esc(lab(n))}</h3>${r.length?`<ul>${r.map(x=>`<li><b>${esc(x[1])}</b><span>${esc(x[2])}</span></li>`).join('')}</ul>`:`<p>${esc(C.canOf(n))}</p>`}</div>`}).join('')}</div></div></section>`};
const grad=p=>{const cap=p.map(n=>[...INDEX[n].values()].filter(c=>must(c)&&/캡스톤|종합설계/.test(c.name))),hit=cap[0].flatMap(a=>cap[1].filter(b=>at(a)===at(b)&&a.code!==b.code).map(b=>[a,b]))[0],can=C.mixOk();
  return `<section class="tj-gr"><h2>졸업하려면 이만큼 채워요</h2><div class="tj-130" role="img" aria-label="${esc(lab(p[0]))} 39학점, ${esc(lab(p[1]))} 39학점, 교양 31학점, 자유롭게 듣는 21학점, 모두 130학점"><span class="${C.trackCls(p[0])}" style="flex:39"><b>39</b>${esc(lab(p[0]))}</span><span class="${C.trackCls(p[1])}" style="flex:39"><b>39</b>${esc(lab(p[1]))}</span><span style="flex:31"><b>31</b>교양</span><span style="flex:21"><b>21</b>자유롭게</span></div><p>모두 130학점이에요. 트랙마다 전공기초 3, 전공필수 15, 전공선택 21학점이고, 비교과 800점도 채워요.</p>
  <div class="tj-2"><div><h3>졸업 전에 따로 해야 해요</h3>${C.comboNeeds(p)}</div><div><h3>고르기 전에 알아 두세요</h3><ul class="vn">${hit?`<li><b>${termName(at(hit[0]))}에 큰 과제가 겹쳐요</b><span>${esc(and(fx(hit[0].name),'과','와'))} ${esc(and(fx(hit[1].name),'이','가'))} 같은 학기에 열려요.</span></li>`:''}${can?C.mixConds([p]).map(x=>`<li><span>${x.replace(/<(\/?)b>/g,'<$1strong>')}</span></li>`).join(''):''}${!hit&&!can?'<li><span>같은 학기에 겹치는 졸업작품 과목은 없어요.</span></li>':''}</ul></div></div>
  ${can?`<div class="tj-go"><button class="btn main" data-a="cbPlan:${C.comboId(p)}">이 조합으로 4년 계획 채우기</button><button class="btn" data-a="wbWish" aria-pressed="${p.every(n=>(S.wish||[]).includes(n))}">${p.every(n=>(S.wish||[]).includes(n))?'★ 관심 조합':'☆ 관심 조합으로 저장'}</button></div>`:''}</section>`};
const result=p=>`${lead(p)}${advice(p)}${board(p)}${grad(p)}${seniorHtml(p)}`;

/* ---------- 연결망 ---------- */
const ALL=Object.keys(T),idx=n=>ALL.indexOf(n),CODE=new Map();for(const n of TR)for(const c of INDEX[n].values())if(!CODE.has(c.code))CODE.set(c.code,{c,ts:TR.filter(t=>INDEX[t].has(c.code))});
let M={k:'all'},box,lay1,cv,cx,W=0,H=0,N=new Map(),cam={x:0,y:0,z:1},want=null,raf=0,last=0,drag=null,hov=null,E=[],REG=[],pts=new Map(),pin=0,moved=0,pickOn=null,bg=1;
const slim=()=>W<700;
const node=(id,k,n)=>{let x=N.get(id);if(x)return x;const e=document.createElement('button');e.className='nw-n '+k;e.type='button';e.dataset.id=id;e.innerHTML=`<b>${esc(k==='t'?lab(n):fx(CODE.get(n).c.name))}</b><span></span>`;lay1.append(e);x={id,k,n,e,x:0,y:0,vx:0,vy:0,tx:0,ty:0,o:0,to:0,s:1,on:false,u:k==='t'?col(n):null};N.set(id,x);
  e.onfocus=()=>{if(e.matches(':focus-visible')){hov=x;wake()}};e.onblur=()=>{if(hov===x){hov=null;wake()}};e.onclick=ev=>{if(ev.detail===0)go(x)};return x};
// 이름표끼리 겹치지 않는 자리를 먼저 계산해 두고, 움직일 때는 그 자리로 끌려간다
const solve=(l,fix=[],q=[9,8],it=260)=>{const a=[...fix,...l];for(let t=0;t<it;t++){const pull=t<it*.72?.05*(1-t/it):0;for(const x of l){x.tx+=(x.gx-x.tx)*pull;x.ty+=(x.gy-x.ty)*pull*1.5}
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const A=a[i],B=a[j],X=B.tx-A.tx,Y=B.ty-A.ty,ox=(A.w+B.w)/2+q[0]-Math.abs(X),oy=(A.h+B.h)/2+q[1]-Math.abs(Y);if(ox<=0||oy<=0)continue;const fa=fix.includes(A),fb=fix.includes(B),m=fa||fb?1:.5;if(ox<oy*2.4){const d=ox*m*(X<0||X===0&&i%2?-1:1);if(!fa)A.tx-=d;if(!fb)B.tx+=d}else{const d=oy*m*(Y<0||Y===0&&i%2?-1:1);if(!fa)A.ty-=d;if(!fb)B.ty+=d}}}};
const put1=(x,gx,gy,i=0)=>{x.gx=gx;x.gy=gy;const g=i*2.4,r=12+i*9;x.tx=gx+Math.cos(g)*r*1.7;x.ty=gy+Math.sin(g)*r};
const size=x=>{x.w=x.e.offsetWidth;x.h=x.e.offsetHeight};
const show=(x,cls='',o=1)=>{x.live=true;x.to=o;x.e.className='nw-n '+x.k+(cls?' '+cls:'');if(x.u){x.e.style.setProperty('--b',x.u[1]);x.e.style.setProperty('--x',x.u[2])}size(x)};
const bnd=(l,m=0)=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const x of l){a=Math.min(a,x.tx-x.w/2);b=Math.max(b,x.tx+x.w/2);c=Math.min(c,x.ty-x.h/2);d=Math.max(d,x.ty+x.h/2)}return [a-m,c-m,b+m,d+m]};
const pad=()=>slim()?{l:10,r:10,t:(C.$('.nw-h')?.offsetHeight||48)+78,b:78}:{l:30,r:30,t:96,b:74};
const fit=(b,min=0,max=1.25)=>{const p=pad(),wz=(W-p.l-p.r)/(b[2]-b[0]);if(!slim())min=Math.min(min,wz);const z=Math.max(min,Math.min(max,(W-p.l-p.r)/(b[2]-b[0]),(H-p.t-p.b)/(b[3]-b[1])));let y=(b[1]+b[3])/2-((p.t+H-p.b)/2-H/2)/z;if((b[3]-b[1])*z>H-p.t-p.b+2)y=b[1]+(H/2-p.t)/z;want={z,x:(b[0]+b[2])/2-((p.l+W-p.r)/2-W/2)/z,y};HOME={...want};LIM=b};
let HOME=null,LIM=null;
// 이름을 줄지어 담는다. 가운데 맞춤이라 줄 길이가 달라 각지지 않는다
const pack=(l,cx,top,maxw,g=9,rh=0)=>{const rows=[];let r=null;for(const x of l){if(!r||r.w+g+x.w>maxw)rows.push(r={w:-g,l:[]});r.l.push(x);r.w+=g+x.w}
  let y=top;for(const r of rows){const h=rh||Math.max(...r.l.map(x=>x.h));let X=cx-r.w/2;for(const x of r.l){x.tx=X+x.w/2;x.ty=y+h/2;X+=x.w+g}y+=h+g}return y-g};
const packH=(l,maxw,g=9)=>{let n=0,w=1e9;for(const x of l){if(w+g+x.w>maxw){n++;w=x.w}else w+=g+x.w}return n*((l[0]?.h||30)+g)-(n?g:0)};
const ROWS={wide:[[['인문',340],['컴퓨터',250],['디자인',350],['예술',290]],[['패션',290],['사회과학',415],['산업',170],['기계·전자',250],['학과',300]]],slim:[[['컴퓨터',330]],[['산업',140],['기계·전자',190]],[['사회과학',340]],[['디자인',340]],[['인문',340]],[['예술',330]],[['패션',330]],[['학과',340]]]};
const lands=(l,ex=0)=>{const nar=slim(),m=nar?9:17,t=nar?24:28,gap=nar?12:20;let y=0,rs=ROWS[nar?'slim':'wide'];const o=own();if(nar&&o)rs=[...rs].sort((a,b)=>b.some(([u])=>l.some(x=>x.u[0]===u&&o.includes(x.n)))-a.some(([u])=>l.some(x=>x.u[0]===u&&o.includes(x.n))));
  for(const row of rs){const gs=row.map(([u,w])=>{const g=l.filter(x=>x.u[0]===u);pack(g,0,0,w);const b=bnd(g);return {g,w:b[2]-b[0]+m*2,h:b[3]-b[1]+m*2+t}}).filter(x=>x.g.length),H=Math.max(...gs.map(x=>x.h));let X=-(gs.reduce((a,x)=>a+x.w+gap,-gap))/2;
    gs.forEach((r,i)=>{const cx=X+r.w/2,dy=y+m+t+(H-r.h)*(nar?0:.5);r.g.forEach(x=>{x.tx+=cx;x.ty+=dy});X+=r.w+gap});y+=H+gap+ex}
  for(const u of Object.values(UN)){const g=l.filter(x=>x.u===u);if(g.length)REG.push({u,l:g})}};
const card=x=>{const s=x.e.querySelector('span');if(x.k==='t'){const r=(C.roadOf(x.n)||[]).slice(0,3).map(r=>r[1]);s.innerHTML=`${C.canOf(x.n)?`<em>${esc(C.canOf(x.n))}</em>`:''}${r.length?`<small>${esc(r.join(', '))}</small>`:''}`}
  else{const c=CODE.get(x.n).c,w=C.whyOf(x.n);s.innerHTML=`<em>${esc(w?.h||'학교 과목해설을 아직 옮기지 못했어요')}</em>${w?`<small>${esc(w.d||w.y)}</small>`:''}<small class="m">${termName(at(c))} · ${c.credit}학점</small><i class="pb" data-c="${x.n}">${putBtn(c,sel.length?sel:[CODE.get(x.n).ts[0]])}</i>`}};
const others=skip=>TR.filter(n=>!skip.includes(n)).map(n=>node('t:'+n,'t',n));
// 고른 트랙의 둘레에 나머지 트랙을 놓는다. 넓은 화면은 좌우, 좁은 화면은 아래
const side=(l,b)=>{const L=['인문','사회과학','예술','패션'],R=['컴퓨터','디자인','기계·전자','산업','학과'],by=us=>us.flatMap(u=>l.filter(x=>x.u[0]===u));
  if(slim())pack(by([...R,...L]),0,b[3]+34,358,8);else{const w=308,c=(b[1]+b[3])/2;[[by(L),b[0]-w/2-24],[by(R),b[2]+w/2+24]].forEach(([g,x])=>pack(g,x,c-packH(g,w,9)/2,w,9))}};
// 글자가 가장 크게 보이는 줄 길이를 고른다
const best=(ws,f)=>{const p=pad(),z=ws.map(w=>{const b=f(w);return Math.min((W-p.l-p.r)/(b[2]-b[0]),(H-p.t-p.b)/(b[3]-b[1]))});f(ws[z.indexOf(Math.max(...z))])};
const plain=x=>{x.e.querySelector('span').innerHTML='';return x};
const layout=()=>{for(const x of N.values()){x.live=false;x.to=0;x.hub=false}E=[];REG=[];const nar=slim(),o=own(),dim=n=>o&&sel.length===1&&!o.includes(sel[0])&&!o.includes(n);
  if(M.k==='all'){const l=others([]);l.forEach(x=>show(plain(x)));lands(l);if(!nar){const b=bnd(l,17),q=pad(),z=Math.min(1.3,(W-q.l-q.r)/(b[2]-b[0]+20)),free=(H-q.t-q.b)/z-(b[3]-b[1]+28);if(free>12){REG=[];lands(l,Math.min(64,free*.6))}}
    for(const [k,n] of LINK){const [a,b]=k.split('|');E.push({a:N.get('t:'+a),b:N.get('t:'+b),n,soft:1})}
    const b=bnd(l,nar?9:17);b[1]-=nar?24:28;fit(b,nar?.98:0,nar?1.04:1.3)}
  else if(M.k==='one'||M.k==='pair'){const p=sel,hubs=p.map(n=>node('t:'+n,'t',n)),pair=p.length===2,cs=new Map();p.forEach((n,i)=>{for(const c of INDEX[n].values()){const y=pair&&twin(c,p[1-i]);if(i&&y)continue;const m=key(c,n)||(y&&key(y,p[1-i]));if(!m&&!bg)continue;cs.set(c.code,{c,w:y?2:i,m})}});
    const l=[...cs.values()].map(q=>{const x=plain(node('c:'+q.c.code,'c',q.c.code));x.u=q.w===2?['', '#ffffff','#17213f']:col(p[q.w]);x.q=q;show(x,(q.m?'must':'pick')+(q.w===2?' two':''));return x}).sort((a,b)=>b.q.m-a.q.m||at(a.q.c)-at(b.q.c));
    if(!pair){const h=hubs[0];card(h);show(h,'hub');h.hub=true;h.tx=h.ty=0;const yr=x=>Math.min(3,Math.floor(at(x.q.c)/2)),ys=[0,1,2,3].map(y=>l.filter(x=>yr(x)===y)),R0=REG,put=(w,dx)=>{REG=[...R0];ys.forEach((g,y)=>{if(!g.length)return;const H=packH(g,w),up=y<2,cx=(y%2?1:-1)*dx,top=up?-h.h/2-(nar?26:30)-H:h.h/2+(nar?26:30);pack(g,cx,top,w);const b=bnd(g);REG.push({t:`${y+1}학년`,x:(b[0]+b[2])/2,y:up?b[1]-18:b[3]+18})})};nar?put(176,92):bg?best([400,470,540,600],w=>{put(w,w/2+26);return bnd([h,...l])}):put(255,148);
      l.forEach(x=>E.push({a:h,b:x,m:x.q.m}));let b=bnd([h,...l]);b=[b[0],b[1]-32,b[2],b[3]+32];
      if(bg&&!nar)fit(b,.84,1.2);else{const r=others(p);r.forEach(x=>show(plain(x),'far'+(same(p[0],x.n)?' near':'')+(dim(x.n)?' no':''),dim(x.n)?.3:1));side(r,b);r.forEach(x=>{const n=same(p[0],x.n);if(n)E.push({a:h,b:x,n,soft:1})});const f=bnd([h,...l,...r],6);fit([f[0],Math.min(f[1],b[1]),f[2],Math.max(f[3],b[3])],nar?.95:.3,nar?1:1.2)}}
    else{hubs.forEach(h=>{plain(h);show(h,'hub small');h.hub=true});const A=[0,1,2].map(w=>l.filter(x=>x.q.w===w)),cw=358;
      if(nar){let y=0;hubs[0].tx=0;hubs[0].ty=0;y=hubs[0].h/2+14;if(A[0].length)y=pack(A[0],0,y,cw,8)+(A[2].length?52:30);if(A[2].length){REG.push({t:`둘 다에 있는 과목 ${A[2].length}개`,x:0,y:y-20});y=pack(A[2],0,y,cw,8)+30}hubs[1].tx=0;hubs[1].ty=y+hubs[1].h/2;y+=hubs[1].h+14;pack(A[1],0,y,cw,8)}
      else{const R0=REG,run=cw=>{REG=[...R0];const gx=cw+44,hs=[0,1,2].map(w=>A[w].length?packH(A[w],cw):0),mid=A[2].length,X=mid?gx:(cw+90)/2;const H=Math.max(hs[0],hs[1])+hubs[0].h+22;hubs.forEach((h,i)=>{h.tx=(i?1:-1)*X;const y=-H/2+(H-hs[i]-h.h-22)/2;h.ty=y+h.h/2;pack(A[i],h.tx,y+h.h+22,cw)});if(mid){const y=-hs[2]/2+12;pack(A[2],0,y,cw);REG.push({t:`둘 다에 있는 과목 ${mid}개`,x:0,y:y-20})}return bnd([...hubs,...l])};bg?best([300,360,420,500,580],run):run(300)}
      if(!A[2].length)E.push({a:hubs[0],b:hubs[1],n:0,dash:1});
      l.forEach(x=>{if(x.q.w===2)hubs.forEach(h=>E.push({a:h,b:x,m:x.q.m}));else E.push({a:hubs[x.q.w],b:x,m:x.q.m})});const b=bnd([...hubs,...l],8);b[1]-=nar?0:18;fit(b,nar?.95:bg?.84:.3,nar?1.05:1.3)}}
  else{const q=CODE.get(M.c),x=node('c:'+M.c,'c',M.c);x.u=['','#ffffff','#17213f'];x.q={c:q.c,w:2,m:0};card(x);show(x,'hub two');x.hub=true;x.tx=x.ty=0;const pool=[...new Set((sel.length?sel:q.ts).flatMap(n=>[...INDEX[n].keys()]))],nx=(C.whyOf(M.c)?.n||[]).filter(k=>CODE.has(k)&&k!==M.c),pv=pool.filter(k=>k!==M.c&&!nx.includes(k)&&(C.whyOf(k)?.n||[]).includes(M.c)),l=[],mk=(k,sx,sy,i)=>{const y=node('c:'+k,'c',k);y.u=['','#ffffff','#17213f'];y.q={c:CODE.get(k).c,w:2};y.e.querySelector('span').innerHTML='';show(y,'must two');put1(y,sx,sy,i);l.push(y);E.push({a:x,b:y,m:1})};
    const dx=x.w/2+(nar?0:150),dy=x.h/2;pv.forEach((k,i)=>nar?mk(k,-95,-dy-60,i):mk(k,-dx,0,i));nx.forEach((k,i)=>nar?mk(k,95,-dy-60,i):mk(k,dx,0,i));
    q.ts.forEach((n,i)=>{const y=node('t:'+n,'t',n);y.e.querySelector('span').innerHTML='';show(y,sel.includes(n)?'mine':'');put1(y,((i%4)-1.5)*(nar?60:120),dy+(nar?60:75),i);l.push(y);E.push({a:x,b:y,m:INDEX[n].get(M.c).kind==='전공필수'})});solve(l,[x]);
    const cap=(ks,t)=>{if(ks.length){const b=bnd(ks.map(k=>N.get('c:'+k)));REG.push({t,x:(b[0]+b[2])/2,y:b[1]-22})}};cap(pv,'먼저 들으면 좋아요');cap(nx,'다음에 이어져요');const b=bnd(q.ts.map(n=>N.get('t:'+n)));REG.push({t:`이 과목이 있는 트랙 ${q.ts.length}곳`,x:0,y:b[3]+24});fit(bnd([x,...l],40),.5,1.15)}
  // 새로 나타나는 이름은 가운데에서 피어난다
  const c=[...N.values()].find(x=>x.hub);for(const x of N.values()){x.e.tabIndex=x.live?0:-1;x.e.setAttribute('aria-hidden',!x.live);if(x.live&&x.o<.02){x.x=c?c.x:x.tx*.6;x.y=c?c.y:x.ty*.6;x.vx=x.vy=0}}
  E=E.filter(e=>e.a&&e.b)};
const near=x=>{const s=new Set([x]);for(const e of E){if(e.a===x)s.add(e.b);if(e.b===x)s.add(e.a)}
  if(x.k==='c'&&M.k==='one')CODE.get(x.n).ts.forEach(n=>s.add(N.get('t:'+n)));if(x.k==='t'&&M.k==='one'&&!x.hub)for(const y of N.values())if(y.live&&y.k==='c'&&twin(y.q.c,x.n))s.add(y);return s};
const wake=()=>{if(!raf&&box)raf=requestAnimationFrame(tick)};
const tick=now=>{raf=0;if(!box?.isConnected){box=null;return}const dt=Math.min(40,now-last||16)/16.7;last=now;let busy=false;const calm=still(),hot=hov&&hov.live&&!drag?near(hov):null,dn=drag?.n;
  if(want){const k=calm?1:1-Math.pow(.86,dt);for(const q of 'xyz')cam[q]+=(want[q]-cam[q])*k;if(Math.abs(want.z-cam.z)/cam.z<.0015&&Math.hypot(want.x-cam.x,want.y-cam.y)*cam.z<.3){Object.assign(cam,want);want=null}else busy=true}
  // 끌면 이어진 이름이 고무줄처럼 따라오고, 부딪힌 이름은 비켜난다
  let dx=0,dy=0,pull=null;if(dn&&moved>5){dx=dn.x-dn.tx;dy=dn.y-dn.ty;pull=new Map();for(const e of E){const o=e.a===dn?e.b:e.b===dn?e.a:null;if(o)pull.set(o,Math.max(pull.get(o)||0,e.soft?.16+Math.min(.34,(e.n||0)*.02):.42))}for(const e of E)for(const [a,b] of [[e.a,e.b],[e.b,e.a]])if(pull.has(a)&&!pull.has(b)&&b!==dn)pull.set(b,.1)}
  // 끄는 동안 서로 덮지 않게 조금씩 밀어낸다
  if(dn&&moved>5&&!calm){const a=[...N.values()].filter(x=>x.live&&x!==dn);for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const A=a[i],B=a[j],oy=(A.h+B.h)/2+3-Math.abs(A.y-B.y);if(oy<=0)continue;const ox=(A.w+B.w)/2+4-Math.abs(A.x-B.x);if(ox<=0)continue;if(ox<oy*2){const d=ox*.16*(A.x<B.x?-1:1);A.vx+=d;B.vx-=d}else{const d=oy*.16*(A.y<B.y?-1:1);A.vy+=d;B.vy-=d}}}
  for(const x of N.values()){if(!x.live&&x.o<.01){if(x.o){x.o=0;x.e.style.visibility='hidden'}continue}
    if(x!==dn||moved<=5){const f=pull?.get(x)||0;let X=x.tx+dx*f,Y=x.ty+dy*f;if(dn&&moved>5&&x!==dn&&!x.over){const ox=(x.w+dn.w)/2+8-Math.abs(X-dn.x),oy=(x.h+dn.h)/2+8-Math.abs(Y-dn.y);if(ox>0&&oy>0&&!(dn.k==='t'&&x.k==='t'))Y+=oy*(Y<dn.y?-1:1)}
      if(calm){x.x=X;x.y=Y;x.vx=x.vy=0}else{x.vx+=(X-x.x)*.055*dt;x.vy+=(Y-x.y)*.055*dt;const d=Math.pow(.8,dt);x.vx*=d;x.vy*=d;x.x+=x.vx*dt;x.y+=x.vy*dt}if(Math.abs(X-x.x)+Math.abs(Y-x.y)+Math.abs(x.vx)+Math.abs(x.vy)>.06)busy=true}
    let o=x.live?x.to:0,s=x===hov||x===drag?.over||x===dn&&moved>5?1.09:1;if(hot&&x.live&&!x.hub)o=hot.has(x)?1:Math.min(o,.34);if(drag?.over===x)o=1;const k=calm?1:1-Math.pow(.82,dt);if(Math.abs(o-x.o)>.008||Math.abs(s-x.s)>.003){x.o+=(o-x.o)*k;x.s+=(s-x.s)*k;busy=true}else{x.o=o;x.s=s}
    x.e.style.visibility='';x.e.style.pointerEvents=x.live?'':'none';x.e.style.opacity=x.o.toFixed(3);x.e.style.transform=`translate(${x.x.toFixed(2)}px,${x.y.toFixed(2)}px) translate(-50%,-50%) scale(${x.s.toFixed(3)})`;x.e.style.zIndex=x===dn||x===hov?5:x.hub?4:x.k==='t'?2:1}
  lay1.style.transform=`translate(${W/2-cam.x*cam.z}px,${H/2-cam.y*cam.z}px) scale(${cam.z})`;draw(hot);if(busy||dn)wake()};
const mix=(h,a)=>{const n=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),b=[244,246,251];return `rgb(${n.map((v,i)=>Math.round(v*a+b[i]*(1-a)))})`};
const X=x=>(x-cam.x)*cam.z+W/2,Y=y=>(y-cam.y)*cam.z+H/2;
const draw=hot=>{const d=Math.min(2,devicePixelRatio||1);cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
  // 학부마다 옅은 땅을 깔아 어디가 어느 학부인지 멀리서도 보이게 한다
  for(const r of REG)if(r.u){const o=r.l.reduce((a,x)=>a+x.o,0)/r.l.length,m=(slim()?9:17)*cam.z,t=slim()?24:28,top=r.l.reduce((a,x)=>x.ty<a.ty-1?x:a),row=r.l.filter(x=>Math.abs(x.ty-top.ty)<2),cxx=row.reduce((a,x)=>a+x.x,0)/row.length,ty=Math.min(...row.map(x=>x.y-x.h/2))-t/2-1,mine=own()&&r.l.some(x=>own().includes(x.n)),tt=r.u[0]+(mine?' (입학한 곳)':'');
    cx.globalAlpha=1;cx.fillStyle=mix(r.u[1],mine?.85:.5*Math.min(1,o*1.6));cx.font=`800 ${Math.max(12,15*cam.z)}px "Wanted Sans Variable",sans-serif`;const tw=cx.measureText(tt).width;cx.beginPath();for(const x of r.l){const w=x.w*cam.z+m*2,h=x.h*cam.z+m*2;cx.roundRect(X(x.x)-w/2,Y(x.y)-h/2,w,h,Math.min(26*cam.z,h/2));}{const h=t*cam.z+m*2,w=tw+m*2.4;cx.roundRect(X(cxx)-w/2,Y(ty)-h/2+m*.35,w,h,Math.min(24*cam.z,h/2))}cx.fill();
    cx.globalAlpha=Math.min(1,.35+o);cx.fillStyle=r.u[2];cx.textAlign='center';cx.textBaseline='middle';cx.fillText(tt,X(cxx),Y(ty))}
  cx.lineCap='round';for(const e of E){const v=Math.min(e.a.o,e.b.o),on=hot?hot.has(e.a)&&hot.has(e.b)&&(e.a===hov||e.b===hov):drag?.n&&(e.a===drag.n||e.b===drag.n);let o=e.soft?(on?.75:M.k==='all'?.2:.14):on?.85:e.m?.5:.2;if(hot&&!on)o*=.25;cx.globalAlpha=o*v;cx.strokeStyle=on?((e.a===hov||e.a===drag?.n?e.a:e.b).u?.[2]||'#17213f'):e.soft?'#7d8db5':e.b.q?.w===2?'#5b688c':(e.b.u?.[2]||'#5b688c');cx.lineWidth=(e.soft?1+Math.min(5,(e.n||0)*.22):e.m?2:1.2)*Math.max(.7,Math.min(1.5,cam.z));cx.setLineDash(e.dash?[2,10]:[]);const ax=X(e.a.x),ay=Y(e.a.y),bx=X(e.b.x),by=Y(e.b.y);cx.beginPath();cx.moveTo(ax,ay);cx.quadraticCurveTo((ax+bx)/2+(by-ay)*.09,(ay+by)/2-(bx-ax)*.09,bx,by);cx.stroke()}cx.setLineDash([]);
  if(hot&&M.k==='one'&&hov!==[...N.values()].find(x=>x.hub)){cx.globalAlpha=.6;cx.strokeStyle='#17213f';cx.lineWidth=1.6;for(const x of hot)if(x!==hov&&!x.hub&&x.live){cx.beginPath();cx.moveTo(X(hov.x),Y(hov.y));cx.lineTo(X(x.x),Y(x.y));cx.stroke()}}
  if(drag?.over){cx.globalAlpha=.9;cx.strokeStyle=drag.n.u[2];cx.lineWidth=6;cx.beginPath();cx.moveTo(X(drag.n.x),Y(drag.n.y));cx.lineTo(X(drag.over.x),Y(drag.over.y));cx.stroke()}
  for(const r of REG)if(r.t){cx.globalAlpha=hot?.35:.8;cx.fillStyle='#4c587a';cx.font=`750 ${Math.max(11.5,15*cam.z)}px "Wanted Sans Variable",sans-serif`;cx.textAlign='center';cx.textBaseline='middle';cx.fillText(r.t,X(r.x),Y(r.y))}cx.globalAlpha=1};

/* ---------- 위에 떠 있는 안내와 단추 ---------- */
const allOf2=p=>{let n=0;p.forEach((t,i)=>{for(const c of INDEX[t].values()){const y=p[1]&&twin(c,p[1-i]);if(i&&y)continue;if(!key(c,t)&&!(y&&key(y,p[1-i])))n++}});return n};
const say=()=>{const o=own(),b=C.$('.nw-b'),h=C.$('.nw-h h1'),d=C.$('.nw-h p'),f=C.$('.nw-f');b.hidden=M.k==='all';
  h.textContent=M.k==='all'?'전공은 이렇게 이어져 있어요':M.k==='one'?`${and(lab(sel[0]),'과','와')} 합칠 트랙을 누르세요`:M.k==='pair'?(C.comboHas(sel)?C.comboTitle(sel):`${lab(sel[0])} + ${lab(sel[1])}`):fx(CODE.get(M.c).c.name);
  d.innerHTML=M.k==='all'?`트랙을 누르면 안으로 들어가요. 끌어서 다른 트랙에 겹치면 바로 합쳐져요.${o?` <button data-a="wbUnit">${esc(S.unit)} 입학</button>`:C.fixed()?' 전공이 정해진 학과라 둘러보기만 해요.':''}`:M.k==='one'?(o&&!o.includes(sel[0])?`나머지 하나는 입학한 ${esc(S.unit)}에서 골라요.`:bg&&!slim()?'다른 트랙과 합치려면 아래에서 전공필수만 보기를 누르세요.':'과목을 누르면 더 안으로 들어가요.'):M.k==='pair'?'과목을 누르면 설명이 나와요. 이름을 다시 누르면 그 트랙만 빠져요.':'이름을 눌러 다른 과목이나 트랙으로 옮겨 가세요.';
  f.innerHTML=M.k==='pair'?'<button class="go" data-a="wbDown">직업, 조언, 졸업요건 보기 ↓</button>':M.k==='all'&&seniorUnits().length?'<button data-a="wbDown">선배들은 무엇을 골랐나 ↓</button>':'';
  const p=C.$('.nw-p');p.hidden=M.k!=='one'&&M.k!=='pair';p.setAttribute('aria-pressed',!!bg);if(!p.hidden)p.textContent=bg?(slim()?'전공필수만':'전공필수만 보기'):`전공선택 ${allOf2(sel)}개${slim()?'':' 펼치기'}`};
const url=push=>{const a=M.k==='all'?'':M.k==='one'?idx(sel[0]):M.k==='pair'?C.comboId(sel):'c'+M.c,h='#web'+(a===''?'':'/'+a);if(decodeURIComponent(location.hash)!==h)history[push?'pushState':'replaceState'](null,'',h)};
const slot=()=>{const r=C.$('#tjr'),q=C.$('#tjq'),d=M.k==='pair';if(d)r.firstElementChild.innerHTML=result(sel),r.querySelectorAll('.tj-x').forEach(e=>e.inert=true);r.classList.toggle('on',d);r.inert=!d;q.classList.toggle('on',M.k==='all');q.inert=M.k!=='all'};
let rest=null,mp=[0,0];const enter=(m,push=true)=>{rest=[...mp];M=m;hov=null;say();layout();slot();if(push)url(true);wake()};
const go=x=>{if(x.k==='c'){if(M.k==='course'&&M.c===x.n)return;return enter({k:'course',c:x.n})}
  if(M.k==='pair'){sel=sel.filter(n=>n!==x.n);return enter({k:'one'})}if(M.k==='one'){if(sel[0]===x.n)return;if(!ok(x.n)){sel=[x.n];return enter({k:'one'})}sel=[...sel,x.n];const o=own();if(o&&!o.includes(sel[0]))sel.reverse();return enter({k:'pair'})}
  sel=[x.n];enter({k:'one'})};
const home=()=>{sel=[];enter({k:'all'})};
A.wbUp=()=>{if(M.k==='course'&&sel.length)enter({k:sel.length===2?'pair':'one'});else if(M.k==='pair'){sel=[sel[0]];enter({k:'one'})}else home()};A.wbBack=home;
A.wbDown=()=>{const t=C.$(M.k==='pair'?'#tjr':'#tjq').getBoundingClientRect().top+scrollY-C.$('#top').offsetHeight;scrollTo({top:t,behavior:still()?'auto':'smooth'})};
A.wbTopic=()=>{bg=bg?0:1;say();layout();wake()};
A.wbZoom=d=>{const c=want||cam;want={x:c.x,y:c.y,z:Math.max(.35,Math.min(3,c.z*(+d>0?1.35:.74)))};wake()};A.wbFit=()=>{want={...HOME};wake()};
A.wbPair=id=>{const p=C.comboParse(id);if(!p)return;sel=[...p];enter({k:'pair'});scrollTo({top:0,behavior:still()?'auto':'smooth'})};
A.wbN=(...n)=>go(node('t:'+n.join(':'),'t',n.join(':')));
A.wbUnit=()=>C.open(`<h2>어디로 입학했나요?</h2><div class="menu">${Object.keys(C.UNITS).filter(u=>C.UNITS[u].flatMap(g=>g[1]).length>1).map(u=>`<button data-a="wbU:${u}" ${u===S.unit?'aria-current="true"':''}>${esc(u)}</button>`).join('')}</div>`,'small');
A.wbU=u=>{C.close();sel=[];M={k:'all'};A.myUnit(u)};
const hits=v=>{const q=v.replace(/\s/g,'').toLowerCase();if(!q)return [];const m=s=>s.replace(/\s/g,'').toLowerCase().includes(q);return [...TR.filter(n=>m(lab(n))).map(n=>['t:'+n,lab(n),T[n].unit==='(학과)'?'학과':'트랙']),...[...CODE.values()].filter(q=>m(q.c.name)).sort((a,b)=>a.c.name.length-b.c.name.length).map(q=>['c:'+q.c.code,fx(q.c.name),lab(q.ts[0])+(q.ts.length>1?` 외 ${q.ts.length-1}곳`:'')])].slice(0,7)};
A.wbQ=v=>{const r=C.$('.nw-r'),l=hits(v);r.innerHTML=l.map(([id,t,s])=>`<button type="button" data-a="wbGo:${id}"><b>${esc(t)}</b><small>${esc(s)}</small></button>`).join('')||(v.trim()?'<p>맞는 이름이 없어요</p>':'');r.classList.toggle('on',!!v.trim())};
A.wbGo=(k,...n)=>{const q=C.$('#wbq');q.value='';A.wbQ('');q.blur();n=n.join(':');if(k==='t'){sel=[];M={k:'all'};go(node('t:'+n,'t',n))}else{if(sel.length&&!sel.some(t=>INDEX[t].has(n)))sel=[];go(node('c:'+n,'c',n))}};
C.F.wbF=()=>{const l=hits(C.$('#wbq').value);if(l[0])A.wbGo(...l[0][0].split(':'))};

/* 결과에서 그 자리 펼치기 */
const shut=e=>{e.classList.remove('on');e.inert=true;e.parentElement.querySelector('[aria-expanded]').setAttribute('aria-expanded','false')};
A.wbOpen=id=>{const e=C.$('#x'+id),on=!e.classList.contains('on');(e.closest('section')||C.$('#page')).querySelectorAll('.tj-x.on').forEach(shut);if(on){e.inert=false;e.classList.add('on');e.parentElement.querySelector('[aria-expanded]').setAttribute('aria-expanded','true')}};
A.wbAll=v=>{const b=C.$('.tj-bd');if(!b)return;b.classList.toggle('all',v==='1');b.querySelectorAll('.tj-seg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.a==='wbAll:'+v));b.querySelectorAll('.tj-o').forEach(x=>x.inert=v!=='1')};
A.wbTo=c=>{const e=C.$(`.tj-c[data-c="${c}"]`);if(e.closest('.tj-o'))A.wbAll('1');if(!C.$('#xc'+c).classList.contains('on'))A.wbOpen('c'+c);e.firstElementChild.focus({preventScroll:true});setTimeout(()=>e.scrollIntoView({block:'center',behavior:still()?'auto':'smooth'}),still()?0:300)};
const get=c=>find(c,sel.length?sel:[CODE.get(c)?.ts[0]].filter(Boolean))||CODE.get(c)?.c;
const fresh=()=>{document.querySelectorAll('.tj [data-c]').forEach(e=>{const c=get(e.dataset.c),b=e.classList.contains('pb')?e:e.querySelector('.pb');if(c&&b)b.innerHTML=putBtn(c,sel.length?sel:[CODE.get(c.code).ts[0]])});const b=C.$('.tj-all');if(b&&sel.length===2){const l=BASIC.filter(x=>find(x.c,sel)&&!st(x.c)&&termFor(find(x.c,sel))>=0);b.textContent=l.length?`남은 ${l.length}과목 담기`:'모두 담았어요';b.disabled=!l.length}};
const put=c=>{const t=termFor(c);S.courses[c.code]={t,s:'plan',...(sel.length===2?{pair:[...sel]}:{})};return t};
A.wbPut=code=>{const c=get(code),x=[code,...(SAME[code]||[])].find(k=>S.courses[k]&&S.courses[k].s==='plan');if(x){delete S.courses[x];C.keep();C.toast('계획에서 뺐어요')}else{const t=put(c);C.keep();C.toast(`${termName(t)} 계획에 담았어요`)}fresh()};
A.wbPutAll=()=>{const l=BASIC.map(x=>find(x.c,sel)).filter(c=>c&&!st(c.code)&&termFor(c)>=0);l.forEach(put);C.keep();C.toast(`${l.length}과목을 계획에 담았어요`);fresh()};
A.wbWish=()=>{const w=S.wish||[],on=sel.every(n=>w.includes(n)),b=C.$('[data-a=wbWish]');S.wish=on?[]:[...sel];C.keep();b.textContent=on?'☆ 관심 조합으로 저장':'★ 관심 조합';b.setAttribute('aria-pressed',!on)};

const read=()=>{const a=decodeURIComponent(location.hash).split('/')[1]||'',p=C.comboParse(a);if(p&&p.every(n=>TR.includes(n))){sel=[...p];M={k:'pair'}}else if(a[0]==='c'&&CODE.has(a.slice(1))){sel=sel.filter(n=>INDEX[n].has(a.slice(1)));M={k:'course',c:a.slice(1)}}else if(/^\d+$/.test(a)&&TR.includes(ALL[a])){sel=[ALL[a]];M={k:'one'}}else{sel=[];M={k:'all'}}};
V.web=()=>`<div class="tj"><section class="nwb" data-raw><canvas></canvas><div class="nw-l"></div><div class="nw-h" aria-live="polite"><button class="nw-b" data-a="wbUp" aria-label="한 단계 밖으로">‹</button><div><h1></h1><p></p></div></div><form class="nw-s" data-f="wbF"><input id="wbq" data-i="wbQ" placeholder="트랙이나 과목 찾기" aria-label="트랙이나 과목 찾기" autocomplete="off"><div class="nw-r"></div></form><div class="nw-z"><button data-a="wbZoom:1" aria-label="크게">＋</button><button data-a="wbZoom:-1" aria-label="작게">－</button><button data-a="wbFit">한눈에</button><button class="nw-p" data-a="wbTopic">전공선택</button></div><div class="nw-f"></div></section><div class="tj-w" id="tjr" inert><div></div></div><div class="tj-w" id="tjq" inert><div>${seniorHtml()}</div></div></div>`;
const meas=()=>{const r=box.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx=cv.getContext('2d')};
const xy=e=>{const r=box.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},world=([a,b])=>[(a-W/2)/cam.z+cam.x,(b-H/2)/cam.z+cam.y];
const zoomAt=(q,m)=>{const w=world(q);want=null;cam.z=Math.max(HOME.z*(M.k==='all'?.8:.55),Math.min(3,cam.z*m));cam.x=Math.max(LIM[0],Math.min(LIM[2],w[0]-(q[0]-W/2)/cam.z));cam.y=Math.max(LIM[1],Math.min(LIM[3],w[1]-(q[1]-H/2)/cam.z));wake()};
let hold=0;const dive=e=>{if(!HOME)return;const n=e.deltaY<0&&cam.z>HOME.z*1.9&&M.k!=='pair'?hov:null;if(n&&!n.hub){hold=performance.now()+650;go(n);return 1}else if(e.deltaY>0&&cam.z<HOME.z*.62&&M.k!=='all'){hold=performance.now()+650;A.wbUp();return 1}};
const mount=()=>{const b=C.$(".nwb");if(!b||b===box)return;read();box=b;lay1=b.querySelector('.nw-l');cv=b.querySelector('canvas');N=new Map();cancelAnimationFrame(raf);raf=0;pts.clear();drag=hov=null;C.$('.tj').style.setProperty('--th',C.$('#top').offsetHeight+'px');meas();bg=0;
  C.$('.tj').classList.add('still');say();layout();slot();Object.assign(cam,want,{z:want.z*.9});last=0;wake();requestAnimationFrame(()=>C.$('.tj')?.classList.remove('still'));
  new ResizeObserver(()=>{if(!b.isConnected||b!==box)return;const r=b.getBoundingClientRect();if(Math.abs(r.width-W)+Math.abs(r.height-H)>2){meas();layout();wake()}}).observe(b);document.fonts?.ready.then(()=>{if(b===box&&b.isConnected){layout();wake()}});
  const nodeAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.nw-n');return t&&N.get(t.dataset.id)};
  b.onpointerdown=e=>{if(e.target.closest('.nw-h button,.nw-s,.nw-z,.nw-f,.tj-put,[data-a]'))return;const q=xy(e);b.setPointerCapture(e.pointerId);pts.set(e.pointerId,q);moved=0;if(pts.size===2){const [p,r]=[...pts.values()];pin=Math.hypot(p[0]-r[0],p[1]-r[1]);drag={};moved=9;return}const n=nodeAt(e);drag={n:n?.live?n:null,q,off:n?[n.x-world(q)[0],n.y-world(q)[1]]:0};want=null};
  b.onpointermove=e=>{const q=xy(e);if(!pts.has(e.pointerId)){if(e.pointerType!=='mouse')return;mp=q;if(rest){if(Math.hypot(q[0]-rest[0],q[1]-rest[1])<14)return;rest=null}const n=nodeAt(e),h=n?.live&&!n.hub?n:null;if(h!==hov){hov=h;b.style.cursor=n?'pointer':'grab';wake()}return}const p=pts.get(e.pointerId);pts.set(e.pointerId,q);
    if(pts.size===2){const [a,c]=[...pts.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1]);if(pin)zoomAt([(a[0]+c[0])/2,(a[1]+c[1])/2],d/pin);pin=d;return}
    moved+=Math.hypot(q[0]-p[0],q[1]-p[1]);if(moved<=5||!drag)return;b.style.cursor='grabbing';hov=null;if(drag.n){const w=world(q);drag.n.x=w[0]+drag.off[0];drag.n.y=w[1]+drag.off[1];drag.n.vx=drag.n.vy=0;drag.over=drag.n.k==='t'&&M.k!=='pair'?[...N.values()].find(x=>x.live&&x.k==='t'&&x!==drag.n&&Math.abs(x.x-drag.n.x)<(x.w+drag.n.w)/2-14&&Math.abs(x.y-drag.n.y)<(x.h+drag.n.h)/2-6)||null:null}else{cam.x=Math.max(LIM[0],Math.min(LIM[2],cam.x-(q[0]-p[0])/cam.z));cam.y=Math.max(LIM[1],Math.min(LIM[3],cam.y-(q[1]-p[1])/cam.z))}wake()};
  b.onpointerup=b.onpointercancel=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);const d=drag;if(!pts.size){drag=null;pin=0;b.style.cursor='grab';if(d&&e.type==='pointerup'){if(d.over&&moved>5){const o=own(),p=[d.n.n,d.over.n];if(o&&!p.some(n=>o.includes(n)))C.toast(`둘 중 하나는 입학한 ${S.unit}의 트랙이어야 해요`);else{sel=o&&!o.includes(p[0])?p.reverse():p;enter({k:'pair'})}}else if(moved<=5&&d.n)go(d.n)}}wake()};
  b.onpointerleave=()=>{if(hov){hov=null;wake()}};b.addEventListener('wheel',e=>{if(e.target.closest('.nw-r'))return;e.preventDefault();{const n=performance.now();if(n<hold){hold=Math.max(hold,n+170);return}}if(dive(e))return;zoomAt(xy(e),Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.012:.004)))},{passive:false});
  b.onkeydown=e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape')M.k!=='all'&&A.wbUp();else if(e.key==='+'||e.key==='=')A.wbZoom(1);else if(e.key==='-')A.wbZoom(-1)};
  if(U.toSn){delete U.toSn;setTimeout(()=>A.wbDown(),500)}};
{const f=C.after;C.after=()=>{f();mount()}}
C.landOf=()=>Object.values(UN).map(u=>[u[0],TR.filter(n=>col(n)===u),u]);
C.webParts={item,must,at,TR,same,lead,advice,board,grad,senior:seniorHtml,seniorOf:p=>seniorUnits().some(u=>1),use:p=>{sel=[...p];M={k:'pair'}}};
C.webState=()=>({M,sel,N,cam,want,raf,E,W,H,moving:!!raf});
}
