// 부기로드맵의 틀: 위쪽 두 줄 메뉴(큰 메뉴 8개, 그 안의 화면), 화면 머리 장면, 첫 화면(가상 학생), 홈의 길
{const {S,U,V,A,F,esc,ic,grad,listOf,course,termName,keep,DEMO,dayText,ring}=C;
// 로고 글자. 직접 그린 획이고, '로'와 '드'의 바닥이 한 길로 이어진다
const LOGO='<svg class="bg-wm" viewBox="0 0 498 101" role="img" aria-label="투트랙"><g fill="none" stroke="currentColor" stroke-linejoin="round"><g transform="translate(0 0)"><path d="M17 4V46H73V4" stroke-width="17"/><path d="M17 26H73" stroke-width="14"/><path d="M0 67H90" stroke-width="17"/><path d="M45 67V100" stroke-width="17"/></g><g transform="translate(100 0)"><path d="M4 14H45V24C45 54 32 74 6 88" stroke-width="17"/><path d="M73 0V100" stroke-width="17"/></g><g transform="translate(192 0)"><path d="M10 11H72V29H18V48H82" stroke-width="15"/><path d="M45 55V90" stroke-width="17"/></g><path d="M192 91h190" stroke-width="17"/><g transform="translate(292 0)"><path d="M82 12H18V54H82" stroke-width="17"/></g><g transform="translate(392 0)"><path d="M9 9H46V43H9Z" stroke-width="15.5"/><path d="M67 0V53" stroke-width="15.5"/><path d="M98 0V56" stroke-width="15.5"/><path d="M67 26H98" stroke-width="15"/><path d="M22 60V93H98V60" stroke-width="15.5"/><path d="M22 74H98" stroke-width="12"/></g></g></svg>';
const ICON={home:'<path d="M4 11.500 12 5l8 6.500V20h-5.500v-5h-5v5H4Z"/>',find:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm4 5-2.300 5.700L8 16l2.300-5.700Z" fill-rule="evenodd"/>',plan:'<path d="m3 6 6-2.500 6 2.500 6-2.500V18l-6 2.500L9 18l-6 2.500Z"/>',learn:'<path d="M12 6.500C9.500 4.700 6 4.300 3 5v13.500c3-.7 6.500-.2 9 1.500 2.500-1.700 6-2.200 9-1.500V5c-3-.7-6.500-.3-9 1.500Z"/>',stat:'<path d="M4 13h4v7H4Zm6-9h4v16h-4Zm6 5h4v11h-4Z"/>',port:'<path d="M9 4h6l1 3h4.500v13h-17V7H8Zm.700 3h4.600l-.500-1.500h-3.600Z" fill-rule="evenodd"/>',note:'<path d="M12 3c-4 0-6 3-6 7 0 4-2 5-2 7h16c0-2-2-3-2-7 0-4-2-7-6-7Zm-2.500 15.500a2.500 2.500 0 0 0 5 0Z"/>',more:'<path d="M4 6h16v2.500H4Zm0 5h16v2.500H4Zm0 5h16v2.500H4Z"/>'};
const gi=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[k]}</svg>`;C.gi=gi;
const plus1=n=>S.lang==='en'?'':n;
C.menuOf=m=>m;
C.frame=view=>{const M=C.MENU,m=C.areaOf(view),v={vs:'combo',track:'explore'}[view]||view,ok=S.in&&view!=='share',un=ok?C.alerts().filter(a=>!S.read[a.id]).length:0;
  document.body.dataset.area=ok?m?.id||'home':'home';document.body.classList.toggle('in',!!ok);
  const subs=m?C.menuOf(m).sub:[];
  C.$('#top').innerHTML=ok?`<div class="bg-top"><button class="bg-logo" data-a="go:home" aria-label="투트랙 홈">${LOGO}</button>
   <nav class="bg-nav" aria-label="메뉴"><button data-a="go:home" ${m?'':'aria-current="page"'}>${C.tr('홈','Home')}</button>${M.map(C.menuOf).map(x=>`<button data-a="go:${x.sub[0][0]}" ${x.id===m?.id?'aria-current="true"':''}>${C.tr(x.ko,x.en)}</button>`).join('')}</nav>
   <button class="bg-find" data-a="xFocus" aria-label="직업, 트랙, 과목 찾기">${C.mag(18)}<span>${C.tr('직업, 트랙, 과목','Search')}</span></button><span class="bg-me2"><button data-a="lang" class="bg-lang" aria-label="메뉴 언어 바꾸기">${S.lang==='en'?'EN':'한국어'}</button><button data-a="bell" aria-label="알림 ${un}개" class="bg-bell">${ic('bell',23)}${un?`<em>${un}</em>`:''}</button><button data-a="mymenu" class="bg-user" aria-label="내 메뉴">${S.photo?C.photo():C.face(34)}<span>${esc(S.name)}</span></button></span></div>${subs.length>1?`<nav class="bg-tabs" aria-label="${C.tr(m.ko,m.en)} 안의 화면">${subs.map(s=>`<button data-a="go:${s[0]}" ${s[0]===v?'aria-current="page"':''}>${C.tr(s[1],s[2])}</button>`).join('')}</nav>`:''}`:'';
  C.$('#float').innerHTML=ok?`<button class="bg-ask" data-a="bot" aria-label="챗봇 부기 열기">${C.face(44)}<span>부기에게 묻기</span></button><button class="bg-quick" data-a="quick" aria-label="빠른 실행">${ic('bolt',20)}</button>`:'';
  C.$('#dock').innerHTML=ok?[['home','go:home','홈'],['plan','go:plan','계획'],['find','go:explore','트랙'],['learn','go:study','수업'],['more','menuAll','전체']].map(([k,a,n])=>`<button class="a-${k}" data-a="${a}" ${(m?.id||'home')===k?'aria-current="page"':''}>${gi(k)}<span>${n}</span></button>`).join(''):''};
A.menuAll=()=>C.open(`<h2>전체 메뉴</h2><div class="bg-all">${C.MENU.map(C.menuOf).map(m=>`<section class="a-${m.id}"><h3><i>${gi(m.id)}</i>${C.tr(m.ko,m.en)}</h3>${m.sub.map(s=>`<button data-a="go:${s[0]}">${C.tr(s[1],s[2])}</button>`).join('')}</section>`).join('')}</div><div class="btns"><button class="btn" data-a="mymenu">내 메뉴</button><button class="btn" data-a="quick">빠른 실행</button><button class="btn" data-a="zoom:1">글자 크게</button><button class="btn" data-a="zoom:-1">글자 작게</button><button class="btn" data-a="lang">${S.lang==='en'?'한국어':'English'}</button></div>`,'wide');
A.xFocus=()=>{C.go('explore');setTimeout(()=>C.$('#xq')?.focus(),60)};

/* ---------- 화면 머리 ---------- */
C.band=(v,h,p,more='')=>`<header class="bg-band ${more?'tall':''}"><div class="bg-bt"><h1>${h}</h1><p>${p}</p>${more}</div>${C.bandArt(v)}</header>`;
{const f=V.plan;V.plan=a=>f(a).replace(/<div class="plh"><h1>(.*?)<\/h1><p class="lead">(.*?)<\/p>([\s\S]*?<\/p>)<\/div>/,(_,h,p,x)=>C.band('plan',h,p,x))}
for(const k of ['combo','vs']){const f=V[k];V[k]=a=>f(a).replace(/^(<(?:section|div) class="combo[^"]*">)<h1>([\s\S]*?)<\/h1><p class="lead">([\s\S]*?)<\/p>/,(_,o,h,p)=>C.band(k,h,p)+o).replace(/^(<div class="combo cmpv">)<h1>([\s\S]*?)<\/h1>/,(_,o,h)=>C.band(k,h,'그림을 눌러 고르세요. 같은 것은 빼고 다른 것만 보여 줘요.')+o)}

/* ---------- 첫 화면: 가상 학생 다섯 명 ---------- */
const WHO=[{id:'first',name:'이새봄',hold:'find',say:'어떤 트랙을 고를지 고민 중',p:{t:1,entry:2026,unit:'IT공과대학'}},{id:'design',name:'한유진',hold:'draw',say:'포트폴리오 준비 중',p:{t:3,entry:2025,pair:['미디어디자인트랙','시각디자인트랙']}},{id:'eng',name:'김지우',hold:'code',say:'졸업작품과 남은 학점 확인',p:{t:5,entry:2024,pair:['웹공학트랙','모바일소프트웨어트랙']}},{id:'biz',name:'박도윤',hold:'money',say:'졸업 전 마지막 점검',p:{t:7,entry:2023,pair:['기업경영트랙','회계·재무경영트랙']}},{id:'human',name:'최가을',hold:'stack',say:'문화 콘텐츠 활동 찾는 중',p:{t:3,entry:2025,pair:['영미문화콘텐츠트랙','역사콘텐츠트랙']}}];C.WHO=WHO;
const sub=w=>`${Math.floor(w.p.t/2)+1}학년 · ${w.p.pair?w.p.pair.map(short).join(' + '):'트랙 고르기 전'}`;
V.login=()=>`<div class="bg-in"><div class="bg-sky"><div class="bg-hi"><p class="bg-logo big">${LOGO}</p><h1>첫 수업부터 졸업까지<br>내 길을 그려요</h1><p>전공을 고르고, 학기마다 계획을 세우고,<br>졸업까지 남은 것을 확인해요.</p></div>${C.stage(5,{show:1,who:"wave",cls:"intro"})}</div>
  <section class="bg-who"><h2>어떤 학생으로 시작할까요?</h2><div>${WHO.map((w,i)=>`<button class="bg-k${i}" data-a="${w.id==='first'?'pickUnit':'who:'+w.id}"><span class="pic">${C.boogi(w.hold,128)}</span><b>${w.name}</b><em>${esc(sub(w))}</em><small>${w.say}</small></button>`).join('')}</div>
  <p class="bg-note">적은 내용은 이 브라우저에만 저장돼요.</p><p class="bg-lk"><button data-a="setup">학년과 트랙을 직접 정하기</button><button data-a="school">학교 계정으로 로그인</button><button data-a="intro">부기로드맵 소개</button></p></section></div>`;
A.school=()=>C.open(`<h2>학교 계정으로 로그인</h2><p class="sub">학교 통합로그인이 연결되면 여기에서 바로 들어와요. 지금은 아이디와 비밀번호를 받지 않아요.</p><label class="fd"><span>아이디</span><input disabled placeholder="연결 전이에요"></label><label class="fd"><span>비밀번호</span><input disabled placeholder="연결 전이에요"></label><div class="btns">${C.link('https://info.hansung.ac.kr/','아이디 찾기')} ${C.link('https://info.hansung.ac.kr/','비밀번호 찾기')}</div>`,'small');
// 1학년은 입학한 곳에 따라 고를 수 있는 트랙이 다르다. 여섯 곳은 들어와서 고르고, 나머지 학과는 입학할 때 정해진다.
const FRESH=['크리에이티브인문학부','미래융합사회과학대학','글로벌패션산업학부','ICT디자인학부','IT공과대학','상상력인재학부'],own=u=>C.UNITS[u].flatMap(g=>g[1]).filter(n=>n!=='창업트랙'&&(u!=='상상력인재학부'||T[n].unit!=='예술학부'));
const cnt=u=>u==='상상력인재학부'?'여러 학부의 트랙을 보고 골라요':`${C.UNITS[u].length>1?C.UNITS[u].map(g=>g[0].replace('학부','')).join('·')+' · ':''}트랙 ${own(u).length}개`;
C.unitBar=()=>C.mixOk()?`<div class="bg-un"><b>어디로 입학했나요?</b><div role="group" aria-label="입학한 곳">${FRESH.map(u=>`<button data-a="myUnit:${u}" aria-pressed="${u===S.unit}">${u}</button>`).join('')}</div></div>`:'';
A.pickUnit=()=>C.open(`<h2>어디로 입학했나요?</h2><p class="sub">입학한 곳에 따라 고를 수 있는 트랙이 달라요. 들어간 뒤에도 바꿀 수 있어요.</p><div class="bg-ug">${FRESH.map(u=>`<button data-a="startUnit:${u}"><b>${u}</b><small>${cnt(u)}</small></button>`).join('')}</div><p class="bg-lk"><button data-a="setup">입학할 때 전공이 정해진 학과예요</button></p>`);
const setUnit=u=>{if(u===S.unit||!C.UNITS[u])return false;S.unit=u;const n=C.seed({t:S.t,entry:S.entry,unit:u}),keep=Object.fromEntries(Object.entries(S.courses).filter(([,c])=>c.t>S.t));
  S.courses={...keep,...n.courses};S.sec=n.sec;for(const k of ['todos','notes']){const l=S[k].filter(x=>!x.code||S.courses[x.code]);S[k]=l.some(x=>x.code)?l:[...l,...n[k].filter(x=>x.code)]}
  const my=own(u);if((S.wish||[]).length&&!S.wish.some(x=>my.includes(x)))S.wish=[];['cu','cf','mf','mu','mapTrack','mapShow','mapCol','mapUnit','m_mm','m_home','m_ex','exMode','exTrack','ex','exT'].forEach(k=>delete U[k]);C.keep();return true};
A.myUnit=u=>{setUnit(u);C.render(true)};A.startUnit=u=>{A.who('first');if(setUnit(u))C.render()};
// 학생마다 적은 내용을 따로 남긴다
const box=id=>'hsu-eadvisor-new1:'+id;
A.who=id=>{const w=WHO.find(x=>x.id===id),l=S.lang;Object.keys(U).forEach(k=>delete U[k]);let s=null;try{s=JSON.parse((localStorage.getItem(box(id))||'null').replace(/김예시/g,'김한성').replace(/이예시/g,'이하늘').replace(/박예시/g,'박지우').replace(/최예시/g,'최서준').replace(/정예시/g,'정다은').replace(/강예시/g,'강민재'))}catch{}
  C.close();C.put({...(s&&s.v===1?s:{...C.seed(w.p),name:w.name,who:id}),lang:l||'ko',in:true});C.go('home')};
C.keepWho=()=>{if(S.who)try{localStorage.setItem(box(S.who),JSON.stringify(S))}catch{}};
A.resetYes=()=>{const w=WHO.find(x=>x.id===S.who);C.close();Object.keys(U).forEach(k=>delete U[k]);C.put({...C.seed(w?.p),...(w?{name:w.name,who:w.id}:{}),in:true});C.toast('처음 상태로 되돌렸어요');C.go('home');C.render()};

/* ---------- 홈 ---------- */
const first=()=>S.name.length>2?S.name.slice(1):S.name;
C.homeWay=()=>{const a=grad(false),left=Math.max(0,a.need-a.total),no=!S.pair[0]&&!C.fixed(),end=S.t>=7;
  const [h,b,n]=no?[`${esc(first())}님, 이번 학기에<br>트랙을 골라요`,'go:web','트랙 두 개 골라 보기']:[left?`졸업까지<br>${left}학점 남았어요`:'졸업 학점을<br>다 채웠어요',end?'go:progress':'go:plan',end?'졸업요건 확인하기':'다음 학기 계획하기'];
  return `<section class="bg-home"><div class="bg-hin"><div class="bg-ht"><h1>${h}</h1><p>기둥을 누르면 그 학기 과목이 나와요.</p><button class="bg-go" data-a="${b}">${n}</button></div>${C.stage(Math.min(7,Math.floor(S.t)))}</div></section>`};
const tile=(c,act,h,big,pic)=>`<button class="bg-tile t-${c}" data-a="${act}"><span><b>${h}</b><em>${big}</em></span>${pic}</button>`;
const rg=(v,max)=>`<svg class="bg-rg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40"/><circle class="v" cx="50" cy="50" r="40" pathLength="100" stroke-dasharray="${Math.min(100,v/max*100)} 100" transform="rotate(-90 50 50)"/><text x="50" y="58" text-anchor="middle">${Math.round(v/max*100)}%</text></svg>`;
C.homeTiles=()=>{const a=grad(false),p=C.planRate(),pic=(k,x)=>C.obj(k,x||112),no=!S.pair[0]&&!C.fixed();
  const deg=tile('blue','go:progress','들은 학점',`${a.total}<small> / 130학점</small>`,rg(a.total,130));
  return `<div class="w bg-tiles">${no?tile('yel','go:explore','아직 못 정했어도 괜찮아요','나에게 맞는 트랙 찾기',pic('compass'))+tile('grn','go:map','트랙마다 무엇을 듣나요?','전공 지도 보기',pic('map'))+deg+tile('vio','go:facts','대학이 처음이라면','학교생활 길잡이',pic('sign'))
   :deg+tile('org','go:plan','계획한 과목',`${p.done}<small> / ${p.all}과목 들음</small>`,rg(p.done,Math.max(1,p.all)))+tile('grn',S.pair[0]?'mapOpen:'+S.pair[0]:'go:map','학기마다 듣는 과목','전공 지도 보기',pic('map'))+tile('vio','go:compare','선배들은 무엇을 했을까요?','비슷한 선배 보기',pic('medal'))}</div>`};
A.bgTerm=t=>{t=+t;const l=listOf(c=>Math.floor(c.t)===t&&c.s!=='miss'),past=t<S.t,no=t>S.t&&!S.pair[0]&&!C.fixed();
  const say=no?'2학년부터는 내가 고른 트랙의 과목을 들어요.':t<S.t?'이 학기에 들은 과목이에요.':t===S.t?'지금 듣고 있어요.':l.length?'계획해 둔 과목이에요.':'아직 계획이 비어 있어요.';
  C.open(`<div class="bg-th">${C.boogi(past?'scroll':t===S.t?'laptop':'map',112)}<div><h2>${termName(t)}</h2><p>${say}</p>${l.length?`<b>${l.length}과목 ${C.credits(l)}학점</b>`:''}</div></div>${l.length?`<div class="bg-tl">${C.popRows(l,t)}</div>`:''}<div class="btns">${no?'<button class="btn main" data-a="go:combo">트랙 조합 보기</button>':t>S.t?`<button class="btn main" data-a="explore:${t}">과목 추천받기</button>`:''}${no?`<button class="btn" data-a="explore:${t}">트랙별 과목 미리 보기</button>`:`<button class="btn" data-a="bgPlan:${t}">계획 화면에서 보기</button>`}</div>`,'bg-term')};
A.bgPlan=t=>{U.py=Math.floor(t/2);C.close();C.go('plan')};
}
