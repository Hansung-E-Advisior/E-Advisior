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
/* 부기 얼굴: face 얼굴만(로고·탭), me 동그라미 안 얼굴(프로필), chat 손 흔드는 모습(챗봇). GPT가 3D로 그림 */
BOOGI.face='그림/부기/me.webp';for(const k of ['ask','proud','quiet'])BOOGI[k]=`그림/부기/${k}.webp`;
C.boogi=(p,w=140)=>`<img class="bg-tt" src="${BOOGI[p]||BOOGI.ask}" width="${w}" height="${w}" alt="">`;
/* 직업마다 그 일을 하는 부기 */
const JP=[[/데이터|분석/,'data'],[/게임/,'game'],[/앱|모바일/,'app'],[/디자이너|디자인/,'design'],[/회계|재무|금융/,'account'],[/콘텐츠|기획자|방송|영상/,'story'],[/웹|개발자|프로그래머/,'web'],[/엔지니어|기계|반도체|설비/,'machine'],[/./,'office']];C.jobPic=(n,w=84)=>`<img class="jp" src="그림/부기/w-${JP.find(x=>x[0].test(n))[1]}.webp" width="${w}" height="${w}" alt="" loading="lazy">`;
const LOGO=C.LOGO=(s=36)=>`<span class="logo"><img src="그림/부기/face.webp" width="${s}" height="${s}" alt=""><b>그려부기</b></span>`;
const glide=n=>{if(!n)return;let g=n.querySelector(':scope>.gl');const c=n.querySelector('[aria-current]');if(!g){g=document.createElement('i');g.className='gl';n.prepend(g)}if(!c){g.style.opacity=0;return}g.style.cssText=`opacity:1;width:${c.offsetWidth}px;transform:translateX(${c.offsetLeft}px)`};
C.frame=view=>{const m=C.areaOf(view),ok=S.in&&view!=='share'&&view!=='login',un=ok?C.alerts().filter(a=>!S.read[a.id]).length:0,b=document.body;
  b.dataset.area=ok?m?.id||'home':'out';b.classList.toggle('in',!!ok);const v=C.upOf(view),home=ok&&!m;
  const top=ok?`<div class="tp"><button class="tp-l" data-a="go:home" aria-label="홈">${LOGO()}</button><nav class="tp-n" aria-label="메뉴">${M.map(x=>`<span class="mn"><button data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${tr(x.ko,x.en)}</button><span class="mn-p">${x.sub.map(s=>`<button data-a="go:${s[0]}">${tr(s[1],s[2])}</button>`).join('')}</span></span>`).join('')}</nav><div class="tp-r"><button data-a="xFocus" class="tp-s">${C.mag(20)}<span>${tr('수업, 트랙, 활동 찾기','Search')}</span></button><button data-a="bell" class="tp-b" aria-label="알림 ${un}개">${ic('bell',24)}${un?`<em>${un}</em>`:''}</button><button data-a="mymenu" class="tp-u" aria-label="내 계정">${S.photo?C.photo():C.face(36)}</button></div></div>
  ${m?`<nav class="tb" aria-label="${tr(m.ko,m.en)} 안의 화면">${m.sub.map(s=>`<button data-a="go:${s[0]}" ${s[0]===v?'aria-current="page"':''}>${tr(s[1],s[2])}</button>`).join('')}</nav>`:''}`:'';
  const old=[...document.querySelectorAll('#top .gl')].map(g=>g.style.cssText);C.morph($('#top'),top,false);const t=$('.tb');if(t&&old[0]){let g=document.createElement('i');g.className='gl';g.style.cssText=old[0];t.querySelector('.gl')?.remove();t.prepend(g);g.offsetWidth}
  requestAnimationFrame(()=>{glide(t);const c=t?.querySelector('[aria-current]');if(c&&t.scrollWidth>t.clientWidth)t.scrollTo({left:c.offsetLeft-t.clientWidth/2+c.offsetWidth/2,behavior:calm()?'auto':'smooth'})});
  C.morph($('#float'),ok?`<button class="ask" data-a="bot" aria-label="부기에게 묻기"><img src="그림/부기/chat.webp" width="58" height="58" alt=""></button>`:'',false);
  C.morph($('#dock'),ok?M.map(x=>`<button data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${pic(x.pic,30)}<span>${tr(x.ko,x.en)}</span></button>`).join(''):'',false)};
addEventListener('resize',()=>glide($('.tb')));document.fonts?.ready.then(()=>glide($('.tb')));
/* ---------- 화면 바꾸기: 메뉴 순서대로 옆으로 이어진다 ---------- */
const order=['home',...M.flatMap(m=>[...m.sub.map(s=>s[0]),...m.in]),...NOTE.sub.map(s=>s[0])];let from='home';
C.trans=fn=>{const to=location.hash.slice(1).split('/')[0]||'home',d=Math.sign(order.indexOf(C.upOf(to))-order.indexOf(C.upOf(from)))||1;from=to;if(calm()||!document.startViewTransition)return fn();document.documentElement.style.setProperty('--dir',d);C.vt=1;document.startViewTransition(()=>{fn();C.vt=0}).ready.catch(()=>{})};
/* ---------- 과목 조각 ---------- */
// a 첫 트랙, b 둘째 트랙, ab 두 트랙 모두, l 교양, f 자유
/* 홈의 4년 계획과 같은 규칙: 전공필수는 그 과목을 필수로 정한 트랙의 진한 색(a,b,ab), 전공기초·선택은 옅은 색(e), 교양과 자유는 글자만(l,f).
   고른 트랙에 전공필수가 하나도 없으면 과목이 있는 트랙 색을 그대로 쓴다 */
const req=(n,c)=>[c,...(SAME[c]||[])].some(k=>(T[n]?.courses||[]).some(x=>x.code===k&&x.kind==='전공필수')),anyReq=P=>P.some(n=>(T[n]?.courses||[]).some(x=>x.kind==='전공필수'));
const hueOf=C.hueOf=(code,pair)=>{const P=pair.filter(Boolean),on=anyReq(P),w=P.map(n=>req(n,code)),h=P.map(n=>[code,...(SAME[code]||[])].some(k=>INDEX[n]?.has(k)));
  if(on&&w.some(Boolean))return w[0]&&w[1]?'ab':w[0]?'a':'b';if(h.some(Boolean))return on?'e':h[0]&&h[1]?'ab':h[0]?'a':'b';return !NAME[code]&&(C.BOOK[code]?.must||C.BOOK[code]?.area)?'l':'f'};
const hue=C.hue=code=>hueOf(code,S.pair);
const must=C.must=code=>/^(a|b|ab)$/.test(hue(code))||/필수/.test(kindOf(code));
const HO='a,ab,b,e,l,f'.split(',');
C.byHue=l=>[...l].sort((x,y)=>HO.indexOf(hue(x.code))-HO.indexOf(hue(y.code))||y.credit-x.credit);
C.wbr=s=>esc(s).replace(/([가-힣A-Z]{2,})(프로그래밍|프로젝트|소프트웨어)/g,'$1<wbr>$2').replace(/·/g,'·<wbr>');
C.tile=(c,o={})=>`<button class="t ${hue(c.code)} s-${o.s||c.s||'plan'} ${o.cls||''}" data-code="${c.code}" data-a="${o.act||'info:'+c.code}" style="--cr:${c.credit}" ${o.at||''}><span>${C.wbr(nick(c))}</span>${o.more||''}</button>`;
/* 색 뜻은 색 이름표 셋으로 끝낸다. 제목 옆에 한 번만 둔다 */
C.tri=(pr=S.pair)=>{const P=pr.filter(Boolean),on=anyReq(P),x=on?' 필수':'';return P.length?`<p class="tri">${P.map((n,i)=>`<span class="${'ab'[i]}">${esc(C.labOf(n))}${x}</span>`).join('')}${on?'<span class="e">전공기초·선택</span>':''}</p>`:''};
C.legend=()=>'';
// 과목을 가리키면 앞뒤로 이어지는 과목이 함께 밝아진다
const near=code=>{const w=C.roadLinks?.(code)||[];return w};
/* ---------- 화면 제목 ---------- */
C.head=(t,p='',r='')=>`<header class="hd1"><div><h1>${t}</h1>${p?`<p>${p}</p>`:''}</div>${r?`<div class="hd1-r">${r}</div>`:''}</header>`;
C.pg=(k,h)=>`<div class="pg pg-${k}">${h}</div>`;
}
addEventListener('scroll',()=>document.body.classList.toggle('scr',scrollY>8),{passive:true});
