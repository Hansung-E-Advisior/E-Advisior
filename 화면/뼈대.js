// 앱의 뼈대: 다섯 메뉴, 머리, 화면 전환, 어디서나 쓰는 과목 조각
{const {S,U,V,A,esc,ic,course,kindOf,listOf,credits,nick,termName,tr}=C,$=C.$,calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.hidden;
/* ---------- 다섯 메뉴 ---------- */
const M=C.MENU=[
 {id:'track',ko:'트랙',en:'Tracks',pic:'Compass',sub:[['explore','트랙 찾기','Find a track'],['combo','두 트랙 비교','Compare pairs'],['change','트랙 바꿔 보기','Try switching'],['people','선배와 커뮤니티','Community'],['micro','Micro Degree','Micro Degree']],in:['track','vs','pair','map','web']},
 {id:'plan',ko:'학업계획',en:'Planning',pic:'Worldmap',sub:[['plan','졸업까지 계획','My plan'],['catalog','과목·비교과 찾기','Find courses'],['sim','시간표 짜기','Timetable'],['others','다른 계획 보기','Other plans']],in:['guide']},
 {id:'term',ko:'이번 학기',en:'This term',pic:'Openbook',sub:[['study','수업','Courses'],['today','일정','Schedule'],['friends','시간표·친구','Friends'],['act','비교과·활동','Activities']],in:['stat','stats','notes','books','qna']},
 {id:'grad',ko:'졸업요건',en:'Graduation',pic:'Graduationcap',sub:[['progress','졸업까지 남은 것','What is left'],['split','두 트랙 학점 나누기','Split credits'],['works','졸업작품·인증','Projects'],['grades','성적·이수내역','Grades']],in:[]},
 {id:'job',ko:'진로·취업',en:'Career',pic:'Briefcase',sub:[['profile','내 기록','My record'],['goal','희망 직무','Target job'],['hire','채용·취업 현황','Jobs'],['report','이력서·포트폴리오','Résumé']],in:['jobs','compare','values']}];
const NOTE={id:'note',ko:'알림과 도움',en:'Notices',pic:'Speechballoon',sub:[['alerts','전체 알림함','Inbox'],['alertset','어떤 알림만 받을지 정하기','Settings'],['notices','학교 공지','Notices'],['facts','학교생활 물어보기','FAQ'],['tel','학과 연락처','Contacts']],in:[]};
const UP={track:'explore',vs:'combo',pair:'combo',map:'explore',web:'combo',guide:'plan',stat:'study',stats:'study',notes:'study',books:'study',qna:'study',jobs:'hire',compare:'profile',values:'goal'};
C.areaOf=v=>[...M,NOTE].find(m=>m.sub.some(s=>s[0]===v)||m.in.includes(v));C.upOf=v=>UP[v]||v;
const pic=C.pic=(n,s=40,c='')=>`<img class="pic ${c}" src="그림/물건/${n}.webp" width="${s}" height="${s}" alt="">`;
const LOGO=C.LOGO=(s=36)=>`<span class="logo"><img src="그림/부기/face.webp" width="${s}" height="${s}" alt=""><b>그려부기</b></span>`;
const glide=n=>{if(!n)return;let g=n.querySelector(':scope>.gl');const c=n.querySelector('[aria-current]');if(!g){g=document.createElement('i');g.className='gl';n.prepend(g)}if(!c){g.style.opacity=0;return}g.style.cssText=`opacity:1;width:${c.offsetWidth}px;transform:translateX(${c.offsetLeft}px)`};
C.frame=view=>{const m=C.areaOf(view),ok=S.in&&view!=='share'&&view!=='login',un=ok?C.alerts().filter(a=>!S.read[a.id]).length:0,b=document.body;
  b.dataset.area=ok?m?.id||'home':'out';b.classList.toggle('in',!!ok);const v=C.upOf(view),home=ok&&!m;
  const top=ok?`<div class="tp"><button class="tp-l" data-a="go:home" aria-label="홈">${LOGO()}</button><nav class="tp-n" aria-label="메뉴">${home?'':M.map(x=>`<button class="m-${x.id}" data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${pic(x.pic,38)}<span>${tr(x.ko,x.en)}</span></button>`).join('')}</nav><div class="tp-r"><button data-a="xFocus" class="tp-s">${C.mag(20)}<span>${tr('수업, 트랙, 활동 찾기','Search')}</span></button><button data-a="bell" class="tp-b" aria-label="알림 ${un}개">${ic('bell',24)}${un?`<em>${un}</em>`:''}</button><button data-a="mymenu" class="tp-u" aria-label="내 계정">${S.photo?C.photo():C.face(36)}</button></div></div>
  ${m?`<nav class="tb" aria-label="${tr(m.ko,m.en)} 안의 화면">${m.sub.map(s=>`<button data-a="go:${s[0]}" ${s[0]===v?'aria-current="page"':''}>${tr(s[1],s[2])}</button>`).join('')}</nav>`:''}`:'';
  const old=[...document.querySelectorAll('#top .gl')].map(g=>g.style.cssText);C.morph($('#top'),top,false);const t=$('.tb');if(t&&old[0]){let g=document.createElement('i');g.className='gl';g.style.cssText=old[0];t.querySelector('.gl')?.remove();t.prepend(g);g.offsetWidth}
  requestAnimationFrame(()=>{glide(t);const c=t?.querySelector('[aria-current]');if(c&&t.scrollWidth>t.clientWidth)t.scrollTo({left:c.offsetLeft-t.clientWidth/2+c.offsetWidth/2,behavior:calm()?'auto':'smooth'})});
  C.morph($('#float'),ok?`<button class="ask" data-a="bot" aria-label="부기에게 묻기">${C.face(52)}</button>`:'',false);
  C.morph($('#dock'),ok?M.map(x=>`<button data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${pic(x.pic,30)}<span>${tr(x.ko,x.en)}</span></button>`).join(''):'',false)};
addEventListener('resize',()=>glide($('.tb')));document.fonts?.ready.then(()=>glide($('.tb')));
/* ---------- 화면 바꾸기: 메뉴 순서대로 옆으로 이어진다 ---------- */
const order=['home',...M.flatMap(m=>[...m.sub.map(s=>s[0]),...m.in]),...NOTE.sub.map(s=>s[0])];let from='home';
C.trans=fn=>{const to=location.hash.slice(1).split('/')[0]||'home',d=Math.sign(order.indexOf(C.upOf(to))-order.indexOf(C.upOf(from)))||1;from=to;if(calm()||!document.startViewTransition)return fn();document.documentElement.style.setProperty('--dir',d);C.vt=1;document.startViewTransition(()=>{fn();C.vt=0}).ready.catch(()=>{})};
/* ---------- 과목 조각 ---------- */
// a 첫 트랙, b 둘째 트랙, ab 두 트랙 모두, l 교양, f 자유
const hue=C.hue=code=>{const z=C.zC(code);return z==='both'?'ab':z==='tc-A'?'a':z==='tc-B'?'b':!NAME[code]&&(C.BOOK[code]?.must||C.BOOK[code]?.area)?'l':'f'};
const must=C.must=code=>/필수|기초/.test(kindOf(code));
C.byHue=l=>[...l].sort((x,y)=>'a,ab,b,l,f'.split(',').indexOf(hue(x.code))-'a,ab,b,l,f'.split(',').indexOf(hue(y.code))||must(y.code)-must(x.code)||y.credit-x.credit);
C.tile=(c,o={})=>`<button class="t ${hue(c.code)} ${must(c.code)?'m':''} s-${o.s||c.s||'plan'} ${o.cls||''}" data-code="${c.code}" data-a="${o.act||'info:'+c.code}" style="--cr:${c.credit}" ${o.at||''}><span>${esc(nick(c))}</span>${o.more||''}</button>`;
C.legend=(more='')=>`<p class="key">${S.pair[0]?`<span><i class="t a m s-done"></i>${esc(C.labOf(S.pair[0]))}</span>${S.pair[1]?`<span><i class="t ab m s-done"></i>두 트랙 모두</span><span><i class="t b m s-done"></i>${esc(C.labOf(S.pair[1]))}</span>`:''}`:'<span><i class="t f s-done"></i>전공</span>'}<span><i class="t l m s-done"></i>교양</span><span><i class="t f s-done"></i>자유</span><span class="sep"><i class="t a m s-done"></i>필수</span><span><i class="t a s-done"></i>선택</span><span><i class="t a m s-plan"></i>계획</span>${more}</p>`;
// 과목을 가리키면 앞뒤로 이어지는 과목이 함께 밝아진다
const near=code=>{const w=C.roadLinks?.(code)||[];return w};
/* ---------- 화면 제목 ---------- */
C.head=(t,p='',r='')=>`<header class="hd1"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r?`<div class="hd1-r">${r}</div>`:''}</header>`;
C.pg=(k,h)=>`<div class="pg pg-${k}">${h}</div>`;
}
addEventListener('scroll',()=>document.body.classList.toggle('scr',scrollY>8),{passive:true});
