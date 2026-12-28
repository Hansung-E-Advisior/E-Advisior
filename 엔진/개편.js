// 전면 개편: 어떤 버튼도 화면을 통째로 갈지 않는다. 바뀐 부분만 고치고, 늘고 주는 높이와 자리는 이어서 움직인다.
{const {S,U,V,A,esc,ic,grad,termName}=C,$=C.$,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden,EASE='cubic-bezier(.3,.8,.3,1)';

/* ---------- 바뀐 부분만 고치기 ---------- */
const sig=n=>n.nodeType===1?n.nodeName+'|'+(n.id||n.getAttribute('data-k')||'')+'|'+(n.getAttribute('class')||'').split(' ')[0]:'#'+n.nodeType;
const FORM=/^(INPUT|TEXTAREA|SELECT)$/;
const attrs=(a,b)=>{for(const {name} of [...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);for(const {name,value} of [...b.attributes])if(a.getAttribute(name)!==value)a.setAttribute(name,value);
  if(FORM.test(a.nodeName)){if(a.type==='checkbox'||a.type==='radio')a.checked=b.hasAttribute('checked');else if(a.type!=='file'&&a!==document.activeElement&&a.nodeName!=='SELECT')a.value=b.nodeName==='TEXTAREA'?b.textContent:b.getAttribute('value')||''}};
const same=(a,b)=>a.isEqualNode(b)&&!(a.nodeType===1&&(FORM.test(a.nodeName)||a.querySelector('input,textarea,select')));
const fix=(a,b,ch)=>{if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue){a.nodeValue=b.nodeValue;ch.touched.add(a.parentNode)}return}
  if(same(a,b))return;if(a.hasAttribute('data-raw')){a.replaceWith(b);ch.fresh.add(b);return}attrs(a,b);if(a.nodeName==='TEXTAREA')return;kids(a,b,ch);if(a.nodeName==='SELECT'){const o=[...a.options].findIndex(x=>x.hasAttribute('selected'));if(o>=0)a.selectedIndex=o}};
const kids=(p,q,ch)=>{const O=[...p.childNodes],N=[...q.childNodes],n=O.length,m=N.length;if(!n&&!m)return;const pair=new Array(m).fill(-1);
  // 그대로인 것을 먼저 짝짓고(가장 긴 공통 순서), 남은 자리는 같은 종류끼리 차례로 짝짓는다
  let s=0;while(s<n&&s<m&&same(O[s],N[s])){pair[s]=s;s++}let e=0;while(e<n-s&&e<m-s&&same(O[n-1-e],N[m-1-e])){pair[m-1-e]=n-1-e;e++}
  const r=n-s-e,c=m-s-e;if(r&&c&&r*c<9000){const eq=[];for(let i=0;i<r;i++){eq.push([]);for(let j=0;j<c;j++)eq[i].push(O[s+i].nodeType===1&&same(O[s+i],N[s+j]))}const L=Array.from({length:r+1},()=>new Int16Array(c+1));for(let i=r-1;i>=0;i--)for(let j=c-1;j>=0;j--)L[i][j]=eq[i][j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);let i=0,j=0;while(i<r&&j<c){if(eq[i][j]){pair[s+j]=s+i;i++;j++}else if(L[i+1][j]>=L[i][j+1])i++;else j++}}
  let from=0;for(let j=0;j<m;j++){if(pair[j]>=0){from=pair[j]+1;continue}let end=n;for(let k=j+1;k<m;k++)if(pair[k]>=0){end=pair[k];break}for(let i=from;i<end;i++)if(sig(O[i])===sig(N[j])){pair[j]=i;from=i+1;break}}
  const keep=new Set(pair);let hit=false;O.forEach((x,i)=>{if(!keep.has(i)){x.remove();hit=true}});
  let at=p.firstChild;N.forEach((x,j)=>{if(pair[j]>=0){const o=O[pair[j]];if(at===o)at=o.nextSibling;fix(o,x,ch)}else{p.insertBefore(x,at);hit=true;if(x.nodeType===1)ch.fresh.add(x)}});if(hit)ch.touched.add(p)};
const morph=C.morph=(root,html,move=true)=>{const t=document.createElement(root.nodeName);t.innerHTML=html;const ch={touched:new Set,fresh:new Set},go=move&&!calm(),before=new Map();
  if(go){const l=root.querySelectorAll('*');if(l.length<6000)for(const e of l){if(e.ownerSVGElement)continue;const r=e.getBoundingClientRect();if(r.width)before.set(e,[r.left,r.top,r.width,r.height])}before.set(root,(r=>[r.left,r.top,r.width,r.height])(root.getBoundingClientRect()))}
  kids(root,t,ch);return ()=>{if(!go)return;
    const now=e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]},plan=[];let n=0;
    for(const p of ch.touched){const b=before.get(p);if(!p.isConnected||!b||p.ownerSVGElement)continue;const a=now(p),d=getComputedStyle(p).display;
      if(Math.abs(a[3]-b[3])>3&&p!==root&&!/inline|table|contents/.test(d)&&n++<14)plan.push(()=>p.animate([{height:b[3]+'px',overflow:'clip',overflowClipMargin:'24px',boxSizing:'border-box',minHeight:0},{height:a[3]+'px',overflow:'clip',overflowClipMargin:'24px',boxSizing:'border-box',minHeight:0}],{duration:360,easing:EASE}));
      for(const c of p.children){const o=before.get(c);if(!o||ch.fresh.has(c)||n>90)continue;const k=now(c),x=(o[0]-b[0])-(k[0]-a[0]),y=(o[1]-b[1])-(k[1]-a[1]);if(Math.abs(x)+Math.abs(y)>2&&Math.abs(y)<1600&&!/^(TR|TD|TBODY)$/.test(c.nodeName)){n++;plan.push(()=>c.animate([{translate:`${x}px ${y}px`},{translate:'0 0'}],{duration:360,easing:EASE}))}}}
    // 페이지 자체에서 아래 덩어리가 밀리는 것도 이어 준다
    for(const x of ch.fresh)if(x.isConnected&&!x.ownerSVGElement&&![...ch.fresh].some(y=>y!==x&&y.contains(x)))plan.push(()=>x.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'}));
    if(plan.length)until=performance.now()+380;plan.forEach(f=>f())}};
// 높이가 늘어나는 동안에는 도착할 자리가 아직 없다. 다 늘어난 뒤에 스크롤한다
let until=0;{const f=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(o){const w=until-performance.now();w>0?setTimeout(()=>this.isConnected&&f.call(this,o),w):f.call(this,o)}}
let lastKey='';
C.paint=(html,view,arg,stay)=>{const p=$('#page'),k=view+'|'+(stay?'':arg);if(p.dataset.v===view&&(stay||lastKey===view+'|'+arg)&&p.firstElementChild){lastKey=view+'|'+arg;return morph(p,html)}
  p.dataset.v=view;lastKey=view+'|'+arg;p.innerHTML=html;if(!calm()&&!C.vt)p.animate([{opacity:0},{opacity:1}],{duration:260,easing:'ease-out'})};

/* ---------- 창: 누른 자리에서 커지고, 닫을 때 그 자리로 작아진다 ---------- */
let from=null;const wide=()=>innerWidth>900;
const small=c=>/\b(small|drop)\b/.test(c),SI=c=>!wide()?[{translate:'0 100%'},{translate:'0 0'}]:small(c)?[{opacity:0,scale:.92},{opacity:1,scale:1}]:[{translate:'100% 0'},{translate:'0 0'}];
C.modalOpen=(m,html,cls)=>{cls=cls.replace(/\bside\b/,'mdl');const was=!m.hidden&&m.className===cls;if(was){const f=morph(m,html);m.className=cls;return f}
  const again=!m.hidden;m.className=cls;m.innerHTML=html;return ()=>{if(calm())return;if(again){m.animate([{opacity:.3},{opacity:1}],{duration:220});return}m.animate(SI(cls),{duration:340,easing:EASE});$('#shade').animate([{opacity:0},{opacity:1}],{duration:260})}};
C.modalClose=m=>{if(m.hidden||calm())return;const c0=m.className,g=m.cloneNode(true),s=$('#shade').cloneNode(),y=m.scrollTop;g.className+=' ghost';g.removeAttribute('id');g.querySelectorAll('[id],[data-a],[data-f],[data-c],[data-i]').forEach(e=>['id','data-a','data-f','data-c','data-i','name'].forEach(k=>e.removeAttribute(k)));s.removeAttribute('id');s.className='shade ghost';g.inert=true;g.setAttribute('aria-hidden','true');
  document.body.append(s,g);g.scrollTop=y;s.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'});const a=g.animate(SI(c0).reverse(),{duration:260,easing:'cubic-bezier(.5,0,.8,.4)',fill:'forwards'});const z=()=>{g.remove();s.remove()};a.onfinish=z;setTimeout(z,500)};

/* ---------- 메뉴: 여섯 묶음 ---------- */
{const M=C.MENU,g=k=>M.find(x=>x.id===k),f=g('find'),p=g('port'),n=g('note'),st=g('stat'),mv=['facts','tel'];
 n.sub.splice(2,0,...f.sub.filter(x=>mv.includes(x[0])));f.sub=f.sub.filter(x=>!mv.includes(x[0]));n.ko='학교 소식';n.en='Campus';
 const by=k=>p.sub.find(x=>x[0]===k);p.ko='내 기록';p.en='My Record';p.sub=[by('profile'),by('report'),...st.sub.map(x=>[x[0],{stats:'공부 습관',stat:'과목별 분석'}[x[0]]||x[1],x[2]]),by('compare'),by('values'),by('jobs')].filter(Boolean);M.splice(M.indexOf(st),1)}
const LOGO=C.LOGO=(s=26)=>`<span class="lg"><svg width="${s}" height="${s}" viewBox="0 0 30 30" fill="none" stroke-width="4" stroke-linecap="round" aria-hidden="true"><defs><linearGradient id="lgg" x1="0" y1="7" x2="0" y2="23" gradientUnits="userSpaceOnUse"><stop offset=".1" stop-color="var(--A)"/><stop offset=".5" stop-color="var(--M)"/><stop offset=".9" stop-color="var(--B)"/></linearGradient></defs><path stroke="url(#lgg)" d="M26 7H11a8 8 0 0 0 0 16h9"/></svg><b>투트랙</b></span>`;
const glide=n=>{if(!n)return;let g=n.querySelector(':scope>.gl');const c=n.querySelector('[aria-current]');if(!g){g=document.createElement('i');g.className='gl';n.prepend(g)}if(!c){g.style.opacity=0;return}g.style.cssText=`opacity:1;width:${c.offsetWidth}px;transform:translateX(${c.offsetLeft}px)`};
C.frame=view=>{const M=C.MENU,m=C.areaOf(view),v={vs:'combo',track:'explore'}[view]||view,ok=S.in&&view!=='share',un=ok?C.alerts().filter(a=>!S.read[a.id]).length:0,tr=C.tr;
  document.body.dataset.area=ok?m?.id||'home':'home';document.body.classList.toggle('in',!!ok);const subs=m?.sub||[];
  const top=ok?`<div class="tp"><button class="tp-l" data-a="go:home" aria-label="투트랙 홈">${LOGO()}</button><nav class="tp-n" aria-label="메뉴"><i class="gl"></i><button data-a="go:home" ${m?'':'aria-current="page"'}>${tr('홈','Home')}</button>${M.map(x=>`<button data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${tr(x.ko,x.en)}</button>`).join('')}</nav><span class="tp-r"><button data-a="xFocus" class="tp-s" aria-label="직업, 트랙, 과목 찾기">${C.mag(20)}<span>${tr('찾기','Search')}</span></button><button data-a="bell" aria-label="알림 ${un}개" class="bg-bell">${ic('bell',22)}${un?`<em>${un}</em>`:''}</button><button data-a="mymenu" class="tp-u" aria-label="내 메뉴">${S.photo?C.photo():C.face(32)}<span>${esc(S.name)}</span></button></span></div>${subs.length>1?`<nav class="tp-t" aria-label="${tr(m.ko,m.en)} 안의 화면"><i class="gl"></i>${subs.map(s=>`<button data-a="go:${s[0]}" ${s[0]===v?'aria-current="page"':''}>${tr(s[1],s[2])}</button>`).join('')}</nav>`:''}`:'';
  const old=[...document.querySelectorAll('#top .gl')].map(g=>g.style.cssText);morph($('#top'),top,false);[...document.querySelectorAll('#top .gl')].forEach((g,i)=>{if(old[i])g.style.cssText=old[i]});requestAnimationFrame(()=>{glide($('.tp-n'));const t=$('.tp-t');glide(t);const c=t?.querySelector('[aria-current]');if(c&&t.scrollWidth>t.clientWidth)t.scrollTo({left:c.offsetLeft-t.clientWidth/2+c.offsetWidth/2,behavior:calm()?'auto':'smooth'})});
  morph($('#float'),ok?`<button class="bg-ask" data-a="bot" aria-label="챗봇 부기 열기">${C.face(46)}</button>`:'',false);
  morph($('#dock'),ok?[['home','go:home','홈'],['find','go:web','트랙'],['plan','go:plan','계획'],['learn','go:study','수업'],['more','menuAll','전체']].map(([k,a,n])=>`<button class="a-${k}" data-a="${a}" ${(m?.id||'home')===k?'aria-current="page"':''}>${C.gi(k)}<span>${n}</span></button>`).join(''):'',false)};
addEventListener('resize',()=>{glide($('.tp-n'));glide($('.tp-t'))});document.fonts?.ready.then(()=>{glide($('.tp-n'));glide($('.tp-t'))});
// 떠 있던 '빠른 실행'과 언어 단추는 내 메뉴 안으로 옮긴다
{const f=A.mymenu;A.mymenu=tab=>{f(tab);const b=$('#modal .mytabs');if(b)b.insertAdjacentHTML('afterend',`<div class="myq"><button data-a="quick">빠른 실행</button><button data-a="lang">${S.lang==='en'?'한국어로 보기':'English menu'}</button><button data-a="zoom:1">글자 크게</button><button data-a="zoom:-1">글자 작게</button></div>`)}}
C.band=(v,h,p,more='')=>`<header class="bg-band ${more?'tall':''}"><div class="bg-bt"><h1>${h}</h1><p>${p}</p>${more}</div></header>`;

{const f=V.login;V.login=()=>f().replace(/<svg class="bg-wm"[\s\S]*?<\/svg>/,LOGO(42))}
/* ---------- 홈 ---------- */
const name=()=>S.name.length>2?S.name.slice(1):S.name,ALL=Object.keys(T);
A.wbIn=i=>{C.close();C.go('web',i)};
A.shGo=u=>{const b=$('.sh-r'),e=b.querySelector(`[data-u="${u}"]`);b.scrollTo({left:e.offsetLeft-b.offsetLeft-4,behavior:calm()?'auto':'smooth'})};
A.shMove=d=>{const b=$('.sh-r');b.scrollBy({left:+d*b.clientWidth*.8,behavior:calm()?'auto':'smooth'})};
const shelf=()=>{const mine=C.groups().flatMap(g=>g[1]),gs=C.landOf().map(([u,l,c])=>[u,l,c,l.some(n=>mine.includes(n))]).sort((a,b)=>b[3]-a[3]);
  return `<section class="sh w"><div class="sh-h"><div><h1>${esc(name())}님,<br>어떤 트랙이 궁금해요?</h1><p>하나는 입학한 ${esc(S.unit)}에서, 다른 하나는 어디서든 골라요.</p></div>${C.boogi('find',178)}</div>
  <div class="sh-c"><div>${gs.map(([u,,c,m])=>`<button data-a="shGo:${u}" style="--b:${c[1]};--x:${c[2]}">${u}${m?' <small>입학한 곳</small>':''}</button>`).join('')}</div><span><button data-a="shMove:-1" aria-label="앞 트랙 보기">‹</button><button data-a="shMove:1" aria-label="다음 트랙 보기">›</button></span></div>
  <div class="sh-r" tabindex="0" aria-label="트랙 그림, 옆으로 넘겨 보기">${gs.map(([u,l,c])=>l.map((n,i)=>`<button data-a="wbIn:${ALL.indexOf(n)}" ${i?'':`data-u="${u}"`} style="--b:${c[1]};--x:${c[2]}"><img src="${C.tpic(n)}" width="150" height="150" loading="lazy" alt=""><b>${esc(C.labOf(n))}</b><span>${esc(C.canOf(n)||'')}</span></button>`).join('')).join('')}</div>
  <div class="sh-b"><button class="bg-go" data-a="go:web">전체를 연결망으로 보기</button><button class="bt2" data-a="go:explore">나에게 맞는 트랙 찾기</button></div></section>`};
{const f=C.homeWay;C.homeWay=()=>!S.pair[0]&&!C.fixed()?shelf():f()}
{const f=C.homeTiles;C.homeTiles=()=>f().replace(/data-a="go:explore"><span><b>[^<]*<\/b><em>[^<]*<\/em><\/span><img[^>]*>/,`data-a="go:combo"><span><b>두 트랙을 합치면?</b><em>트랙 조합 예시</em></span>${C.obj('puzzle',112)}`)}
{const f=V.home;V.home=a=>f(a).replace(/(<div class="w hm">[\s\S]*?)<h2 class="bg-h">[\s\S]*?(<div class="w m2 bg-m4">)/,(_,x,y)=>x+'</div>'+y)}
// 창에 내용을 넣은 뒤 줄이 옮겨 가는 것을 이어서 보여 준다
{const f=C.after;C.after=()=>{f();document.querySelectorAll('.bg-pk[open]>div').forEach(d=>{if(!d.dataset.in){d.dataset.in=1;if(!calm())d.animate([{opacity:0,translate:'0 -8px'},{opacity:1,translate:'0 0'}],{duration:220,easing:EASE})}})}}
}
