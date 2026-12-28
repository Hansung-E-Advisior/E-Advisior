// 앱 전체가 '나의 한 문장'이다. 홈(#home)은 문장 하나, 연결망(#web)은 빈칸을 채우는 곳, #pair는 단어 속이다.
{const {S,U,V,A,F,esc,grad}=C,$=C.$,lab=C.labOf,W=C.webParts,TR=W.TR,ALL=Object.keys(T),idx=n=>ALL.indexOf(n),jo=(w,a,b)=>C.jo(w,a,b);
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden,EZ='cubic-bezier(.3,.8,.3,1)';
const own=()=>C.mixOk()?C.groups().flatMap(g=>g[1]).filter(n=>TR.includes(n)):null;
const fixedOf=()=>C.groups().flatMap(g=>g[1]).find(n=>TR.includes(n));
// 두 자리. 입학한 곳의 트랙이 첫 자리에 온다. 하나만 골랐는데 다른 곳 트랙이면 둘째 자리에 앉고 첫 자리가 빈다
const seat=l=>{const o=own(),a=l.filter(n=>TR.includes(n)).slice(0,2);if(!o)return [a[0]||null,a[1]||null];if(a.length===2)return o.includes(a[0])?a:[a[1],a[0]];return !a[0]?[null,null]:o.includes(a[0])?[a[0],null]:[null,a[0]]};
const cur=()=>U.try?seat(U.try):C.mixOk()?seat(S.wish||[]):S.pair[0]?[...S.pair]:[fixedOf(),null];
const solo=()=>C.fixed()&&!U.try;
const has=p=>p.filter(Boolean),key=p=>has(p).map(idx).join('-');
const say=p=>{const l=C.endOf(has(p)),s=S.say?.[key(p)];return typeof s==='string'?s:l[(s||0)%Math.max(1,l.length)]||''};
C.sentence=(p=cur())=>{const a=has(p).map(lab);return !a.length?'':`나는 ${a.length>1?`${a[0]}${jo(a[0],'과','와')} ${a[1]}${jo(a[1],'을','를')}`:a[0]+jo(a[0],'을','를')} 배워서 ${say(p)} 사람`};
const fillOf=()=>{if(C.mixOk()||U.try)return [1,1,1];const g=grad(false),f=i=>{const r=g.rows.filter(x=>x.slot===i);return r.length?r.reduce((a,x)=>a+Math.min(x.need,x.got),0)/r.reduce((a,x)=>a+x.need,0):0};return S.pair[0]?[f(0),f(1),Math.min(1,g.total/130)]:[Math.min(1,(g.rows.find(x=>x.name==='전공')?.got||0)/78),0,Math.min(1,g.total/130)]};
const pct=x=>`--f:${Math.round(x*100)}%`;
const words=(p,o={})=>{const f=fillOf(),w=(n,i,b,c)=>`<button class="st-w ${'ab'[i]}${n?'':' no'}" data-a="stPick:${i}" ${n?`style="${pct(f[i])}"`:''} data-slot="${i}">${esc(n?lab(n):b)}</button>${c}`,x=has(p).length?say(p):'';
  const X=`<span class="st-l st-x"><span role="button" tabindex="0" class="st-xb ${x?'':'no'}" data-a="${x?'stNext':'stPick:0'}" style="${pct(f[2])}" ${x?'aria-label="'+esc(x)+' 사람. 누르면 다른 말로 바뀌어요"':''}>${esc(x||'어떤 일을 하는')}</span> 사람</span>`;
  if(solo())return `<span class="st-l">나는 ${w(p[0],0,'',jo(lab(p[0]),'을','를'))}</span> <span class="st-l">배워서</span> ${X}`;
  return `<span class="st-l">나는 ${w(p[0],0,'첫 번째 트랙',p[0]?jo(lab(p[0]),'과','와'):'과')}</span> <span class="st-l">${w(p[1],1,'두 번째 트랙',p[1]?jo(lab(p[1]),'을','를'):'을')} 배워서</span> ${X}`};
const box=(p,cls='')=>`<div class="st ${cls}"><svg class="st-r" aria-hidden="true"></svg><h1 aria-live="polite">${words(p)}</h1></div>`;
/* 두 단어를 잇는 띠. 겹치는 과목이 많을수록 굵다 */
const ribbon=(root=document,draw=false)=>root.querySelectorAll('.st').forEach(s=>{const a=s.querySelector('.st-w.a'),b=s.querySelector('.st-w.b'),v=s.querySelector('.st-r');if(!v)return;if(!a||!b||a.matches('.no')||b.matches('.no')){v.innerHTML='';v.dataset.k='';return}
  const o=s.getBoundingClientRect(),z=o.width/s.offsetWidth||1,R=e=>{const r=e.getBoundingClientRect();return {l:(r.left-o.left)/z,r:(r.right-o.left)/z,y:(r.bottom-o.top)/z}},A1=R(a),B1=R(b),p=[a,b].map(e=>TR.find(n=>lab(n)===e.textContent)),n=W.same(...p)||0,big=s.matches('.big'),sm=innerWidth<900,w=(big&&!sm?4:2.5)+Math.min(big?(sm?4:9):4,n*(big?.55:.25)),y1=A1.y-(big?2:0),y2=B1.y-(big?2:0),two=y2-y1>10;
  const d=two?`M${A1.r} ${y1}H${Math.min(2,B1.l)}C${-(big&&!sm?46:16)} ${y1} ${-(big&&!sm?46:16)} ${y2} ${Math.min(2,B1.l)} ${y2}H${B1.r}`:`M${A1.l} ${y1}H${B1.r}`,k=d+w;if(v.dataset.k===k)return;const was=v.dataset.k;v.dataset.k=k;const g='rg'+(big?1:2);
  v.innerHTML=`<defs><linearGradient id="${g}" gradientUnits="userSpaceOnUse" ${two?`x1="0" y1="${y1-1}" x2="0" y2="${y2+1}"`:`x1="${A1.l}" y1="0" x2="${B1.r}" y2="0"`}><stop offset="${two?.04:.2}" stop-color="var(--A)"/><stop offset=".5" stop-color="var(--M)"/><stop offset="${two?.96:.8}" stop-color="var(--B)"/></linearGradient></defs><path d="${d}" fill="none" stroke="url(#${g})" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>`;
  if((draw||!was)&&!calm()){const e=v.lastElementChild,L=e.getTotalLength();e.animate([{strokeDasharray:L,strokeDashoffset:L},{strokeDasharray:L,strokeDashoffset:0}],{duration:760,easing:EZ})}});
// 화면이 바뀌어도 단어는 이어서 움직인다
const jump=C.jump=h=>{if(decodeURIComponent(location.hash)===h)return C.render();if(!document.startViewTransition||calm()){location.hash=h;return}const t=document.startViewTransition(()=>new Promise(r=>{addEventListener('hashchange',()=>{document.querySelector('#page').getAnimations().forEach(a=>a.cancel());ribbon();setTimeout(r,16)},{once:true});location.hash=h}));t.finished.catch(()=>{});t.ready.catch(()=>{})};
A.stPick=i=>{if(solo())return C.go('web');const p=cur(),k=p[1-i];if($('.gw'))return $('.gw')&&drop(+i);U.try=C.mixOk()?null:k?[k]:[];if(C.mixOk())S.wish=k?[k]:[];if(C.mixOk())C.keep();jump('#web/'+(k?idx(k):'all'))};
const swap=(e,fn)=>{if(!e||calm())return fn();const a=e.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'0 -.25em'}],{duration:130,easing:'ease-in'});a.onfinish=()=>{fn();const n=$('.st-xb');n?.animate([{opacity:0,translate:'0 .3em'},{opacity:1,translate:'0 0'}],{duration:240,easing:EZ})}};
A.stNext=()=>{const p=cur(),l=C.endOf(has(p)),k=key(p),s=S.say?.[k];if(l.length<2&&typeof s!=='string')return A.stWrite();const n=typeof s==='string'?0:((s||0)+1)%l.length;swap($('.st-xb'),()=>{(S.say??={})[k]=n;C.keep();document.querySelectorAll('.st h1').forEach(h=>h.innerHTML=words(p));ribbon()})};
A.stWrite=()=>{const p=cur();C.open(`<h2>내 말로 쓰기</h2><p class="sub">나는 ${esc(has(p).map(lab).join(', '))}${jo(lab(has(p).at(-1)),'을','를')} 배워서</p><form data-f="stSay" class="st-f"><input name="t" value="${esc(say(p))}" maxlength="40" autofocus aria-label="어떤 사람인지"><b>사람</b><div class="btns"><button type="button" class="btn" data-a="stBack">예시 문장으로</button><button class="btn main">문장 바꾸기</button></div></form>`,'small')};
const again=()=>{const p=cur();document.querySelectorAll('.st h1').forEach(h=>h.innerHTML=words(p));ribbon()};
F.stSay=o=>{const t=(o.t||'').trim().replace(/\s*사람$/,'');if(!t)return;(S.say??={})[key(cur())]=t;C.keep();C.close();again()};
A.stBack=()=>{delete S.say?.[key(cur())];C.keep();C.close();again()};
A.stPair=(tab='')=>jump('#pair/'+key(cur())+(tab?'.'+tab:''));

/* ---------- 홈 ---------- */
const EXS=()=>{const o=own()||TR,pick=[['역사콘텐츠트랙','웹공학트랙'],['패션디자인트랙','디지털콘텐츠·가상현실트랙'],['경제금융투자트랙','빅데이터트랙'],['시각디자인트랙','모바일소프트웨어트랙'],['발레전공','기업경영트랙'],['영미문화콘텐츠트랙','UX/UI디자인트랙'],['부동산트랙','웹공학트랙'],['산업공학트랙','인테리어디자인트랙'],['패션마케팅트랙','영상·애니메이션디자인트랙'],['법&정책트랙','AI로봇융합트랙']].filter(p=>p.every(n=>TR.includes(n))&&p.some(n=>o.includes(n))).map(p=>o.includes(p[0])?p:[p[1],p[0]]);return pick.slice(0,3)};
const line=p=>`<button class="st-e" data-a="stTry:${idx(p[0])}:${idx(p[1])}"><span class="st"><svg class="st-r" aria-hidden="true"></svg><span class="st-l"><b class="st-w a">${esc(lab(p[0]))}</b>${jo(lab(p[0]),'과','와')}</span><span class="st-l"><b class="st-w b">${esc(lab(p[1]))}</b>${jo(lab(p[1]),'을','를')} 배워서</span><span class="st-l">${esc(C.endOf(p)[0])} 사람</span></span></button>`;
A.stTry=(a,b)=>{const p=[ALL[a],ALL[b]];if(C.mixOk()){S.wish=p;C.keep()}else U.try=p;jump('#web/'+a+'-'+b)};
const today=()=>{const g=grad(false),cls=C.classesOn(U.day||C.DEMO),td=S.todos.filter(x=>!x.done&&x.day>=C.DEMO),n=cls[0];
  return `<div class="st-n v"><button data-a="go:today"><span>오늘 수업</span><b>${cls.length?`${cls.length}개`:'없어요'}</b><em>${n?esc(C.nick(n)):'쉬는 날이에요'}</em></button><button data-a="go:today"><span>남은 할 일</span><b>${td.length}개</b><em>${esc(td.sort((a,b)=>a.day<b.day?-1:1)[0]?.text||'모두 끝냈어요')}</em></button><button data-a="go:progress"><span>졸업까지</span><b>${g.left}학점</b><em>130학점 중 ${g.total}학점 들었어요</em></button></div>`};
V.home=a=>{U.try=null;const p=cur(),n=has(p).length,mix=C.mixOk(),full=n===2||solo();
  const act=!full?`<button class="st-go" data-a="stPick:${p[0]?1:0}">${n?'나머지 하나 고르기':'트랙 고르기'}</button><button class="st-t" data-a="go:explore">하고 싶은 일에서 찾기</button>`
   :mix?`<button class="st-go" data-a="stPair">이 조합 자세히 보기</button><button class="st-t" data-a="stNext">다른 문장 보기</button><button class="st-t" data-a="stWrite">내 말로 쓰기</button>`
   :`${S.t>6?'<button class="st-go" data-a="go:progress">졸업요건 확인하기</button>':'<button class="st-go" data-a="go:plan">다음 학기 계획하기</button>'}<button class="st-t" data-a="stNext">다른 문장 보기</button><button class="st-t" data-a="stWrite">내 말로 쓰기</button>`;
  const hint=mix?(n===2?`${esc(lab(p[0]))} 글자를 누르면 다른 트랙으로 바꿀 수 있어요.`:`하나는 입학한 ${esc(S.unit)}에서, 하나는 어디서든 골라요.`):'글자는 들은 학점만큼 진해져요. 졸업할 때 문장이 다 채워져요.';
  const side=mix?(n===2?`<div class="st-n v"><button data-a="stPair:board"><b>4년 동안 듣는 수업</b><em>학년마다 무엇을 배우는지</em></button><button data-a="stPair:job"><b>이어지는 직업</b><em>${esc(p.flatMap(x=>(C.roadOf(x)||[]).slice(0,1).map(r=>r[1])).join(', '))||'트랙가이드에 적힌 직업'}</em></button><button data-a="stPair:grad"><b>졸업요건</b><em>130학점과 비교과 800점</em></button></div>`:`<div class="st-s"><h2>이렇게 완성돼요</h2>${EXS().map(line).join('')}</div>`):today();
  const hero=`<section class="st-h"><div>${box(p,'big')}<div class="st-b">${act}</div><p class="st-p">${hint}</p></div>${side}</section>`;
  return hero+C.homeMore()};

/* ---------- 연결망 ---------- */
let gw=null,cv,cx,N=[],cam={x:0,y:0,z:1},want=null,raf=0,last=0,hov=null,drag=null,LK=[],ZW=0,ZH=0,B=null,D0=1,mv=0,pts=new Map(),pin=0;
for(let i=0;i<TR.length;i++)for(let j=i+1;j<TR.length;j++){const n=W.same(TR[i],TR[j]);if(n)LK.push([TR[i],TR[j],n])}
const st=()=>has(cur()).length,sel=()=>has(cur()),slim=()=>ZW<700,by=n=>N.find(x=>x.n===n);
const okTo=n=>{const o=own(),s=sel();return !o||s.length!==1||o.includes(s[0])||o.includes(n)};
const G=Object.fromEntries(C.landOf());
const pack=(l,cx0,top,mw)=>{const rows=[];let r=null;for(const x of l){if(!r||r.w+x.w+10>mw)rows.push(r={w:-10,l:[]});r.l.push(x);r.w+=x.w+10}let y=top;for(const r of rows){let q=cx0-r.w/2;for(const x of r.l){x.hx=q+x.w/2;x.hy=y+x.h/2;q+=x.w+10}y+=r.l[0].h+5}return {b:y,w:Math.max(...rows.map(r=>r.w))}};
const REG=[];
const place=()=>{REG.length=0;const g=k=>(G[k]||[]).map(by).filter(Boolean),reg=(k,x,y)=>REG.push({t:k,x,y,l:g(k)});
  if(slim()){let y=0;const o=own(),ks=Object.keys(G).sort((a,b)=>(o&&g(b).some(x=>o.includes(x.n))?1:0)-(o&&g(a).some(x=>o.includes(x.n))?1:0));for(const k of ks){reg(k,0,y+9);y=pack(g(k),0,y+24,ZW-30).b+16}}
  else{const rows=[['인문','컴퓨터','디자인','예술'],['사회과학','산업','기계·전자','패션','학과']],mw={인문:330,컴퓨터:270,디자인:330,예술:210,사회과학:400,산업:150,'기계·전자':230,패션:190,학과:250};let y=0;for(const r of rows){const m=r.map(k=>pack(g(k),0,0,mw[k])),tot=m.reduce((a,x)=>a+x.w,0),wd=Math.max(1180,(tot+90*(r.length-1))),gap=(wd-tot)/(r.length-1);let x=-wd/2,bt=0;const hi=Math.max(...m.map(q=>q.b));r.forEach((k,i)=>{const dy=(hi-m[i].b)*(i%2?.75:.25);reg(k,x+m[i].w/2,y+dy+9);bt=Math.max(bt,pack(g(k),x+m[i].w/2,y+dy+28,mw[k]).b);x+=m[i].w+gap});y=bt+46}}
  const xs=N.map(x=>x.hx),ys=N.map(x=>x.hy);B=[Math.min(...N.map(x=>x.hx-x.w/2)),-4,Math.max(...N.map(x=>x.hx+x.w/2)),Math.max(...ys)+20]};
const fit=now=>{const z=slim()?1:Math.min(1.35,(ZW-70)/(B[2]-B[0]),(ZH-40)/(B[3]-B[1]));D0=z;const c={z,x:(B[0]+B[2])/2,y:slim()?B[1]+ZH/2-12:(B[1]+B[3])/2};want=c;if(now){Object.assign(cam,c);want=null}};
// 고른 트랙 수에 따라 이름의 자리와 진하기만 바뀐다. 자리는 늘 같아서 다시 찾지 않아도 된다
const pose=()=>{const s=sel(),k=s.length,o=own();for(const x of N){const i=cur().indexOf(x.n),n=k===1&&i<0?W.same(s[0],x.n)||0:0;x.i=i;x.sh=n;x.tx=x.hx;x.ty=x.hy;x.to=1;x.e.className='gw-n'+(i>=0?' on '+'ab'[i]:k===1?(okTo(x.n)?(n?' near':' far'):' off'):o&&!o.includes(x.n)?'':' own');x.e.querySelector('i').textContent=n?n:'';x.e.tabIndex=0;
    if(k===2){if(i>=0){x.tx=cam2()[0]+(slim()?0:(i?1:-1)*Math.min(400,ZW*.31))/D0;x.ty=cam2()[1]+(slim()?(i?-ZH*.5+118:-ZH*.5+34):-ZH*.5+(ZH>430?70:44))/D0}else{x.to=0;x.e.tabIndex=-1}}}
  if(k===2){want={z:D0,x:cam2()[0],y:cam2()[1]}}gw.dataset.k=k;const pn=$('.gw-p');if(!pn)return;pn.inert=k!==2;if(k===2)pn.innerHTML=panel(s);const q=$('.gw-q');if(q)q.hidden=k===2;$('.gw-o').innerHTML=k===1?`<button data-a="mapOpen:${esc(s[0])}">${esc(lab(s[0]))} 수업만 먼저 보기</button>`:'';tip();wake()};
const cam2=()=>[(B[0]+B[2])/2,slim()?B[1]+ZH/2-12:(B[1]+B[3])/2];
const tip=()=>{const o=own(),s=sel(),e=$('.gw-t');if(!e)return;e.textContent=s.length===2?(C.mixOk()?'홈에 저장했어요. 단어를 누르면 언제든 바꿔요.':U.try?'구경하는 중이에요. 내 전공은 그대로예요.':'지금 듣는 두 트랙이에요. 단어를 누르면 다른 트랙과 견줘 볼 수 있어요.'):s.length?(o&&!o.includes(s[0])?`나머지 하나는 ${S.unit}에서 골라요. 숫자는 겹치는 과목 수예요.`:'이름에 올리면 문장이 바뀌어요. 숫자는 겹치는 과목 수예요.'):o?`이름을 누르세요. 하나는 ${S.unit}에서 골라요.`:'이름을 누르세요.'};
const panel=p=>{const [a,b]=p,m=[],seen=new Set;for(const c of INDEX[a].values()){const t=C.comboTwin(c,b);if(t&&!seen.has(c.name)){seen.add(c.name);m.push(c.name)}}
  const jobs=[...new Set(p.flatMap(n=>(C.roadOf(n)||[]).slice(0,2).map(r=>r[1])))].slice(0,4),cnt=p.map(n=>[...INDEX[n].values()].filter(c=>c.kind==='전공필수').length),cs=p.some(n=>T[n].unit==='컴퓨터공학부');
  const row=(k,t,d)=>`<button data-a="stPair:${k}"><b>${t}</b><span>${d}</span></button>`;
  return `<p class="gw-c">${m.length?`<b>${m.length}과목이 겹쳐요</b> ${esc(m.slice(0,3).join(', '))}${m.length>3?' 등':''}`:'<b>겹치는 과목이 없어요</b> 서로 다른 두 분야를 배워요'}</p>
  ${row('board','4년 동안 듣는 수업',cnt.every(Boolean)?`전공필수 ${cnt[0]+cnt[1]}과목부터`:'학년마다 정리했어요')}${row('job','이어지는 직업',esc(jobs.slice(0,3).join(', '))||'트랙가이드에 적힌 직업')}${cs?row('care','챙겨 들을 과목','다른 대학은 필수예요'):''}${row('grad','졸업요건','130학점과 비교과 800점')}${W.seniorOf(p)?row('senior','선배들이 고른 트랙','비율과 인원'):''}`};
const mix=(x,y,t)=>x+(y-x)*t,sx=x=>(x-cam.x)*cam.z+ZW/2,sy=y=>(y-cam.y)*cam.z+ZH/2;
const wake=()=>{if(!raf&&gw)raf=requestAnimationFrame(tick)};
const tick=now=>{raf=0;if(!gw?.isConnected){gw=null;return}const dt=Math.min(40,now-last||16)/16.7;last=now;let busy=false;const q=calm();
  if(want){const k=q?1:1-Math.pow(.84,dt);for(const c of 'xyz')cam[c]+=(want[c]-cam[c])*k;if(Math.abs(want.z-cam.z)<.001&&Math.hypot(want.x-cam.x,want.y-cam.y)<.3){Object.assign(cam,want);want=null}else busy=true}
  const s=sel(),h=hov&&!drag?hov:null,pull=new Map;if(drag?.x&&mv>5)for(const [a,b,n] of LK){const o=a===drag.x.n?b:b===drag.x.n?a:0;if(o)pull.set(o,.12+Math.min(.3,n*.03))}
  for(const x of N){let X=x.tx,Y=x.ty;const f=pull.get(x.n);if(f){X+=(drag.x.x-drag.x.tx)*f;Y+=(drag.x.y-drag.x.ty)*f}
    if(x===drag?.x&&mv>5)busy=true;else if(q){x.x=X;x.y=Y}else{x.vx=(x.vx+(X-x.x)*.06*dt)*Math.pow(.78,dt);x.vy=(x.vy+(Y-x.y)*.06*dt)*Math.pow(.78,dt);x.x+=x.vx*dt;x.y+=x.vy*dt;if(Math.abs(X-x.x)+Math.abs(Y-x.y)+Math.abs(x.vx)+Math.abs(x.vy)>.08)busy=true}
    let o=x.to;if(h&&s.length<2&&x!==h&&x.i<0&&!(W.same(h.n,x.n)))o=.28;x.o=q?o:x.o+(o-x.o)*(1-Math.pow(.8,dt));if(Math.abs(o-x.o)>.01)busy=true;else x.o=o;
    const z=x.i>=0?Math.max(1,cam.z)*(s.length===2?(slim()?1.35:1.6):1.3):cam.z;x.z=q?z:x.z+(z-x.z)*(1-Math.pow(.8,dt));if(Math.abs(z-x.z)>.004)busy=true;
    x.e.style.transform=`translate(${sx(x.x).toFixed(1)}px,${sy(x.y).toFixed(1)}px) translate(-50%,-50%) scale(${x.z.toFixed(3)})`;x.e.style.opacity=x.o.toFixed(2);x.e.style.visibility=x.o<.02?'hidden':''}
  draw(s,h);if(busy)wake()};
const css=k=>getComputedStyle(document.body).getPropertyValue(k).trim();let CA='#35f',CB='#e42',CM='#93c';
const draw=(s,h)=>{const d=Math.min(2,devicePixelRatio||1);cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,ZW,ZH);cx.lineCap='round';const cv1=(a,b,w,st,al)=>{const ax=sx(a.x),ay=sy(a.y),bx=sx(b.x),by0=sy(b.y);cx.globalAlpha=al;cx.strokeStyle=st;cx.lineWidth=w;cx.beginPath();cx.moveTo(ax,ay);cx.quadraticCurveTo((ax+bx)/2+(by0-ay)*.1,(ay+by0)/2-(bx-ax)*.06,bx,by0);cx.stroke()};
  const M=new Map(N.map(x=>[x.n,x]));for(const [a,b,n] of LK){const A1=M.get(a),B1=M.get(b),al=Math.min(A1.o,B1.o);if(al<.02||s.length===2||slim()&&Math.abs(A1.y-B1.y)>90)continue;const hs=s.length===1&&(a===s[0]||b===s[0]),hh=h&&(a===h.n||b===h.n);if(s.length===1&&!hs&&!hh)continue;const w=Math.min(8,1+n*.45);if(hh)cv1(A1,B1,w,'#15171c',.55*al);else if(hs){const u=M.get(s[0]).i?CB:CA;cv1(A1,B1,w,u,(okTo(a===s[0]?b:a)?.42:.1)*al)}else cv1(A1,B1,Math.min(3,.8+n*.08),'#15171c',h?.04:.13)}
  if(s.length===2){const [A1,B1]=cur().map(n=>M.get(n)),n=W.same(...s)||0,ax=sx(A1.x),ay=sy(A1.y),bx=sx(B1.x),by0=sy(B1.y),g=cx.createLinearGradient(ax,ay,bx,by0),v=slim();g.addColorStop(.1,CA);g.addColorStop(.5,CM);g.addColorStop(.9,CB);cx.globalAlpha=1;cx.strokeStyle=g;cx.lineWidth=4+Math.min(16,n*.9);cx.beginPath();if(v){cx.moveTo(ax,ay+20);cx.lineTo(bx,by0-20)}else{const l=ax+A1.w*A1.z/2+16,r=bx-B1.w*B1.z/2-16;if(r>l){cx.moveTo(l,ay);cx.lineTo(r,by0)}}cx.stroke()}
  if(s.length<2){cx.textAlign='center';cx.textBaseline='middle';cx.font=`500 ${Math.max(12,13*cam.z)}px "Wanted Sans Variable",sans-serif`;const o=own();for(const r of REG){const my=o&&r.l.some(x=>o.includes(x.n));cx.globalAlpha=h?.35:1;cx.fillStyle=my?'#15171c':'#737985';cx.fillText(r.t+(my?' (입학한 곳)':''),sx(r.x),sy(r.y))}}cx.globalAlpha=1};
const setSel=l=>{l=has(seat(l));if(C.mixOk()){S.wish=l;C.keep();U.try=null}else U.try=l.length===2&&l.every(n=>S.pair.includes(n))?null:l};
const push=()=>history.pushState(null,'','#web/'+(sel().length?sel().map(idx).join('-'):'all'));
const fly=(from,n,done)=>{done();const t=[...gw.closest('.gw').querySelectorAll('.st-w')].find(e=>e.textContent===lab(n));if(!t||calm())return;const a=from,b=t.getBoundingClientRect(),g=document.createElement('span');g.className='st-w fly '+t.classList[1];g.textContent=lab(n);document.body.append(g);const f=parseFloat(getComputedStyle(t).fontSize);g.style.fontSize=f+'px';t.style.opacity=0;const w=g.offsetWidth;g.animate([{transform:`translate(${a.left}px,${a.top}px) scale(${a.width/w})`},{transform:`translate(${b.left}px,${b.top}px) scale(1)`}],{duration:460,easing:EZ}).onfinish=()=>{g.remove();t.style.opacity=''};setTimeout(()=>{g.remove();if(t.isConnected)t.style.opacity=''},700)};
const redo=()=>{$('.gw .st h1').classList.remove('trying');$('.gw .st h1').innerHTML=words(cur());ribbon(gw.closest('.gw'))};
const choose=x=>{const s=sel();if(s.includes(x.n)){return drop(cur().indexOf(x.n))}if(s.length===2)return;if(!okTo(x.n)){C.toast(`둘 중 하나는 입학한 ${S.unit}의 트랙이어야 해요`);return}const r=x.e.getBoundingClientRect();hov=null;fly(r,x.n,()=>{setSel([...s,x.n]);push();redo();pose()})};
const drop=i=>{const p=cur();if(!p[i]){hint();return}const k=p[1-i];setSel(k?[k]:[]);if(!C.mixOk())U.try=k?[k]:[];push();redo();fit();pose()};
const hint=()=>{if(calm())return;$('.gw-l').animate([{scale:1},{scale:1.02},{scale:1}],{duration:320})};
const view=x=>{if(!gw||sel().length===2)return;const s=sel(),h=$('.gw .st h1');if(x&&!s.includes(x.n)&&okTo(x.n)){const p=seat([...s,x.n]),sv=U.try;U.try=p;const a=C.mixOk()?S.wish:null;h.innerHTML=words(p);U.try=sv;h.classList.add('trying')}else{h.classList.remove('trying');h.innerHTML=words(cur())}ribbon(gw.closest('.gw'))};
V.web=a=>{const p=(a||'').split('-').filter(x=>/^\d+$/.test(x)).map(x=>ALL[x]).filter(n=>TR.includes(n));if(a==='all')C.mixOk()?S.wish=[]:U.try=[];else if(p.length)setSel(p);else if(!C.mixOk())U.try=C.fixed()?[]:null;
  return `<section class="gw"><div class="gw-s">${box(cur())}<p class="gw-t"></p></div><div class="gw-m" data-raw data-k="${sel().length}"><canvas></canvas><div class="gw-l"></div><label class="gw-q"><input id="gwq" data-i="gwQ" placeholder="이름으로 찾기" aria-label="트랙 이름으로 찾기" autocomplete="off"></label><div class="gw-o"></div><div class="gw-p" inert></div></div></section>`};
A.gwQ=v=>{const q=v.replace(/\s/g,'').toLowerCase();for(const x of N)x.to=sel().length===2?x.to:!q||lab(x.n).replace(/\s/g,'').toLowerCase().includes(q)||x.i>=0?1:.12;wake()};
const meas=()=>{const r=gw.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),z=parseFloat($('#page').style.zoom)||1;ZW=r.width/z;ZH=r.height/z;cv.width=ZW*d;cv.height=ZH*d;cx=cv.getContext('2d')};
const mount=()=>{const m=$('.gw-m');document.body.classList.toggle('st-web',!!m);if(!m||m===gw)return;gw=m;cv=m.querySelector('canvas');CA=css('--A');CB=css('--B');CM=css('--M');hov=drag=null;pts.clear();const l=m.querySelector('.gw-l');
  N=TR.map(n=>{const e=document.createElement('button');e.type='button';e.className='gw-n';e.innerHTML=`${esc(lab(n))}<i></i>`;l.append(e);const x={n,e,x:0,y:0,vx:0,vy:0,o:0,z:1,to:1};e.onclick=ev=>{if(ev.detail===0)choose(x)};e.onfocus=()=>{if(e.matches(':focus-visible')){hov=x;view(x);wake()}};e.onblur=()=>{if(hov===x){hov=null;view();wake()}};return x});
  const lay=()=>{meas();for(const x of N){x.w=x.e.offsetWidth;x.h=x.e.offsetHeight}place();fit(true);pose();for(const x of N)if(!x.set){x.set=1;x.x=sel().length===2?x.tx:mix(x.hx,(B[0]+B[2])/2,.12);x.y=x.ty}};lay();ribbon();last=0;
  document.fonts?.ready.then(()=>{if(gw===m){lay();ribbon()}});new ResizeObserver(()=>{if(gw!==m||!m.isConnected)return;const r=m.getBoundingClientRect();if(Math.abs(r.width-ZW)+Math.abs(r.height-ZH)>3){lay();ribbon()}}).observe(m);
  const at=e=>N.find(x=>x.e===document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.gw-n')),xy=e=>{const r=m.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]},wd=q=>[(q[0]-ZW/2)/cam.z+cam.x,(q[1]-ZH/2)/cam.z+cam.y];
  const lim=()=>{cam.x=Math.max(B[0],Math.min(B[2],cam.x));cam.y=slim()&&cam.z<=1.02?Math.max(B[1]+ZH/2-12,Math.min(Math.max(B[1]+ZH/2-12,B[3]-ZH/2+70),cam.y)):Math.max(B[1],Math.min(B[3],cam.y))};
  const zoom=(q,f)=>{if(sel().length===2)return;const w=wd(q);want=null;cam.z=Math.max(D0,Math.min(3,cam.z*f));if(cam.z===D0&&!slim()){fit();wake();return}cam.x=w[0]-(q[0]-ZW/2)/cam.z;cam.y=w[1]-(q[1]-ZH/2)/cam.z;lim();wake()};
  m.onpointerdown=e=>{if(e.target.closest('.gw-p,.gw-o,.gw-q'))return;const x=at(e),q=xy(e);pts.set(e.pointerId,q);m.setPointerCapture(e.pointerId);mv=0;pin=0;const w=wd(q);drag={x:x&&x.o>.3?x:null,off:x&&[x.x-w[0],x.y-w[1]]};want=null};
  m.onpointermove=e=>{const q=xy(e),p=pts.get(e.pointerId);if(!p){if(e.pointerType==='mouse'){const x=at(e),k=x&&x.o>.2?x:null;if(k!==hov){hov=k;view(k);wake()}}return}pts.set(e.pointerId,q);if(pts.size===2){const [a,c]=[...pts.values()],d=Math.hypot(a[0]-c[0],a[1]-c[1]);if(pin)zoom([(a[0]+c[0])/2,(a[1]+c[1])/2],d/pin);pin=d;drag=null;return}
    mv+=Math.hypot(q[0]-p[0],q[1]-p[1]);if(!drag||mv<=5||sel().length===2)return;if(drag.x&&e.pointerType==='mouse'){const w=wd(q);drag.x.x=w[0]+drag.off[0];drag.x.y=w[1]+drag.off[1]}else{cam.x-=(q[0]-p[0])/cam.z;cam.y-=(q[1]-p[1])/cam.z;lim()}wake()};
  m.onpointerup=m.onpointercancel=e=>{if(!pts.delete(e.pointerId))return;const d=drag;drag=null;if(e.type==='pointerup'&&d?.x&&mv<=5)choose(d.x);wake()};m.onpointerleave=()=>{if(hov){hov=null;view();wake()}};
  m.addEventListener('wheel',e=>{e.preventDefault();if(slim()&&!e.ctrlKey){want=null;cam.y+=e.deltaY;lim();wake()}else zoom(xy(e),Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.012:.004)))},{passive:false})};

/* ---------- 단어 속 ---------- */
const TB=p=>[['board','4년 수업'],['job','이어지는 직업'],...(p.some(n=>T[n].unit==='컴퓨터공학부')?[['care','챙겨 들을 과목']]:[]),['grad','졸업요건'],...(W.seniorOf(p)?[['senior','선배들의 선택']]:[])];
V.pair=a=>{const [id,t0]=(a||'').split('.'),p=C.comboParse(id);if(!p||!p.every(n=>TR.includes(n)))return V.web(a);const o=!C.mixOk()&&S.pair[0]&&p.every(n=>S.pair.includes(n))?[...S.pair]:seat(p),q=has(o),tb=TB(q),t=tb.some(x=>x[0]===t0)?t0:'board';U.try=C.mixOk()?null:q.every(n=>S.pair.includes(n))?null:q;if(C.mixOk())S.wish=q;W.use(q);
  const body={board:()=>W.board(q),job:()=>W.lead(q),care:()=>W.advice(q),grad:()=>W.grad(q),senior:()=>W.senior(q)}[t]();
  return `<section class="pv"><div class="pv-h"><button class="pv-b" data-a="pvBack" aria-label="연결망으로 돌아가기">${'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>'}</button>${box(o)}</div><nav class="pv-t" aria-label="이 조합의 정보">${tb.map(([k,n])=>`<button data-a="pvTab:${k}" ${k===t?'aria-current="page"':''}>${n}</button>`).join('')}</nav><div class="tj pv-c" data-k="${t}">${body}</div></section>`};
A.pvBack=()=>jump('#web/'+sel().map(idx).join('-'));
A.pvTab=k=>{history.replaceState(null,'','#pair/'+sel().map(idx).join('-')+'.'+k);dispatchEvent(new HashChangeEvent('hashchange'))};
A.wbPair=id=>{const p=C.comboParse(id);if(p)A.stTry(idx(p[0]),idx(p[1]))};A.wbDown=A.wbBan=()=>C.go('web');
{const f=C.areaOf;C.areaOf=v=>f(v==='pair'?'web':v)}
{const f=C.after;C.after=()=>{f();document.querySelectorAll('.pv .tj-x:not(.on)').forEach(e=>e.inert=true);mount();ribbon()}}
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.st-xb')){e.preventDefault();e.target.click()}});addEventListener('resize',()=>ribbon());document.fonts?.ready.then(()=>ribbon());
C.trackCls=n=>{const i=cur().indexOf(n);return i===0?'tc-A':i===1?'tc-B':'tc-N'};
C.st={cur,state:()=>({N,cam,sel:sel(),raf})};
}
