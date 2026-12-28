// 어디서나 쓰는 화면: 첫 화면, 견주기, 계획 순서, 통합 검색
{const {S,U,V,A,esc,ic,course,termName,grad,listOf,tr,eg}=C,M=C.MENU,pic=C.pic,lab=C.labOf,PF=C.pfParts,lnk=C.lnk;
/* ---------- 첫 화면: 들어오기 전에 실제 계획을 먼저 본다 ---------- */
const memo={},who=()=>C.WHO.find(w=>w.id===U.lw)||C.WHO.find(w=>w.id==='eng');
const sample=w=>memo[w.id]??=(()=>{const s=C.seed(w.p),p=w.p.pair||[],has=(c,n)=>n&&INDEX[n]?.has(c),h=c=>{const x=has(c,p[0]),y=has(c,p[1]);return x&&y?'ab':x?'a':y?'b':C.BOOK[c]?'l':'f'},t=Array.from({length:8},()=>[]);
  for(const [code,x] of Object.entries(s.courses)){const k=INDEX[p[0]]?.get(code)||INDEX[p[1]]?.get(code),c=NAME[code]||C.BOOK[code];if(c&&x.s!=='miss'&&t[Math.floor(x.t)])t[Math.floor(x.t)].push({n:c.name,cr:c.credit,s:x.s,h:C.hueOf(code,p),m:/필수|기초/.test(k?.kind||'')||!!C.BOOK[code]?.must})}
  t.forEach(l=>l.sort((x,y)=>['a','ab','b','e','l','f'].indexOf(x.h)-['a','ab','b','e','l','f'].indexOf(y.h)||y.m-x.m));return t})();
const WHAT={track:'48개 트랙과 두 트랙 조합을 비교해요',plan:'졸업까지 들을 과목과 시간표를 짜요',term:'수업, 과제, 친구 시간표를 한곳에서 봐요',grad:'남은 학점과 졸업작품을 확인해요',job:'희망 직무에 맞는 과목과 공고를 찾아요'};
V.login=()=>{const w=who(),p=w.p.pair,t=sample(w);return `<div class="lg2"><header><span class="hsu">${C.LOGO(40)}</span><span><button class="gw" data-a="intro">앱 소개</button><button class="gw" data-a="school">학교 계정으로 로그인</button></span></header>
 <section class="lg-1"><div><h1>트랙 고르기부터 졸업까지<br>한 화면에서 계획해요</h1><p><button class="go" data-a="pickUnit">1학년으로 시작하기</button><button class="gw" data-a="setup">학년과 트랙 직접 정하기</button></p></div><img src="그림/부기/proud.webp" width="210" height="210" alt=""></section>
 <section class="bx pl1"><div class="bh"><div class="ch" role="group" aria-label="학생 고르기">${C.WHO.map(x=>`<button data-a="lgWho:${x.id}" aria-pressed="${x===w}">${x.p.pair?x.p.pair.map(n=>esc(lab(n))).join(' + '):'트랙 고르기 전'} ${Math.floor(x.p.t/2)+1}학년</button>`).join('')}</div></div>
  <div data-k="lg${w.id}"><div class="bh">${p?C.tri(p):'<p>1학년은 공통 과목을 듣고, 2학기에 트랙 두 개를 골라요.</p>'}<button class="go sm" data-a="who:${w.id}">이 학생으로 둘러보기</button></div>
  <div class="bd" style="--n:8">${t.map((l,i)=>`<section class="${i<w.p.t?'past':i===w.p.t?'now':'next'}"><header><b>${Math.floor(i/2)+1}학년 ${i%2+1}학기</b><span>${i===w.p.t?'이번 학기 ':''}${l.length?l.reduce((m,c)=>m+c.cr,0)+'학점':''}</span></header><div>${l.map(c=>`<i class="t ${c.h}" style="--cr:${c.cr}"><span>${esc(c.n)}</span></i>`).join('')||`<i class="t hole" style="--cr:9"><span>${p?'과목 담기':'트랙을 고르면 채워져요'}</span></i>`}</div></section>`).join('')}</div></div></section>
 <section class="lg-3">${M.map(m=>`<div>${pic(m.pic,64)}<b>${m.ko}</b><p>${WHAT[m.id]}</p></div>`).join('')}</section></div>`};
A.lgWho=id=>{U.lw=id;C.render(true)};

/* ---------- 비슷한 선배와 견주기: 한 줄에 점 셋, 이름과 숫자는 점 옆에 ---------- */
const row=(n,v,max,o={})=>{const u=o.u||'',P=x=>4+Math.max(0,Math.min(1,x/max))*92,x=v.map(P),lo=Math.min(...x),hi=Math.max(...x),d=v[0]-v[1],near=Math.abs(x[1]-x[2])<9,mid=Math.abs(x[1]-x[2])<27;
  return `<div class="cpr"><h3>${n}</h3><div class="cp-l"><i class="cp-r" style="left:${lo}%;width:${hi-lo}%"></i><span class="cp-s" style="left:${x[1]}%"><em class="${near?'l':mid?'l2':''}">선배 ${v[1]}${u}</em></span><span class="cp-s top" style="left:${x[2]}%"><em class="${near?'r':mid||x[2]>76?'r2'+(x[2]>76?' r3':''):''}"><s>성적 좋은 선배</s><s class="sm">상위 선배</s> ${v[2]}${u}</em></span><span class="cp-me" style="left:${x[0]}%"><b>나 ${v[0]}${u}</b></span></div><p class="${d<0?'lo':''}">${d<0?`선배보다 ${+(-d).toFixed(2)}${u} 적어요`:d?`선배보다 ${+d.toFixed(2)}${u} 많아요`:'선배와 같아요'}</p></div>`};
V.compare=()=>{const m=PF.mine(),df=PF.AX.map((a,i)=>[a,m[i]-PF.SIM[i],i]).sort((a,b)=>a[1]-b[1]),lo=df[0],ac=S.acts.filter(a=>!['프로그램','어학','자격'].includes(a.kind)),la=S.acts.filter(a=>a.kind==='어학'),ex=C.val('lgx','TOEIC'),G={TOEIC:[PF.LB3,[12,20,21,18,19,8,2],[41,59,0,0,0,0,0]],OPIC:[['AL','IH','IM','IL 이하'],[14,38,36,12],[46,42,12,0]],'TOEIC SPEAKING':[['AL 이상','IH','IM','IL 이하'],[16,34,38,12],[44,40,16,0]]}[ex],mine=la.map(a=>a.name).find(n=>ex==='TOEIC'?/토익(?! ?스피킹)|TOEIC(?! ?S)/i.test(n):ex==='OPIC'?/오픽|OPIC/i.test(n):/스피킹|SPEAKING/i.test(n)),sc=+(mine?.match(/\d{3}/)||[])[0],at=sc?G[0].findIndex(b=>{const x=(b.match(/\d{3}/g)||[]).map(Number);return /이상/.test(b)?sc>=x[0]:sc<x[0]}):-1,
  men=a=>{let k=0,o=[];a.forEach((n,i)=>{for(let j=0;j<Math.round(n/5);j++)o.push(i)});return o.slice(0,20)},near=C.openNow().filter(p=>p.open).slice(0,3);
  const nP=S.acts.filter(a=>a.kind==='프로그램').length,pt=C.grad(false).points,av=k=>{const a=G[k+1];return a},cm=C.val('cm','n'),T4=(h,l)=>`<div class="ncmp c4"><p><span></span><b>나</b><b>비슷한 선배</b><b>성적 좋은 선배</b></p>${l.map(([n,a,b,c,u=''])=>`<p><span>${n}</span><b class="me ${+a<+b?'lo':''}">${a||a===0?a+u:'<small>기록 없음</small>'}</b><b>${b}${u}</b><b>${c}${u}</b></p>`).join('')}</div>`,short=5-PF.n(['프로그램']);
  return C.pg('cp',`${C.head('선배와 비교하기',short>0?`비교과 활동이 비슷한 선배보다 ${short}개 적어요.`:'비슷한 선배만큼 하고 있어요.',`<button class="go" data-a="diag">무엇부터 할지 보기</button>`)}
  <section class="bx"><div class="bh"><h2>나와 같은 트랙 조합으로 졸업한 선배</h2>${C.chip('tab:cm',[['n','실제 기록'],['p','영역별 점수']],cm)}</div>${cm==='p'?T4('',df.map(([a,,i])=>[a,m[i],PF.SIM[i],PF.TOP[i],'점']))+`<p class="cap">5점 만점이에요. ${lnk('howP','점수 기준')}</p>`:T4('',[['평점',+C.gpa(PF.done())||0,3.3,4.2],['비교과 활동',PF.n(['프로그램']),5,11,'개'],['토익',sc||'',805,905,'점'],['동아리·봉사·수상',ac.length,2,4,'개']])}</section>
  <div class="gx"><section class="bx hf"><div class="bh"><h2>선배들의 어학 점수</h2>${C.chip('set:lgx',['TOEIC','OPIC','TOEIC SPEAKING'].map((x,i)=>[x,['토익','오픽','토익 스피킹'][i]]),ex)}</div>
   <div class="ncmp k3"><p><span></span><b>비슷한 선배 20명</b><b>성적 좋은 선배 20명</b></p>${G[0].map((n,i)=>{const d=[1,2].map(k=>men(G[k]).filter(x=>x===i).length);return d[0]||d[1]||i===at?`<p class="${i===at?'my':''}"><span>${esc(n.replace(/점 이상~(\d+)점 미만/,'~$1점'))}${i===at?'<i>내 점수</i>':''}</span>${d.map(x=>`<b>${x?x+'명':''}</b>`).join('')}</p>`:''}).join('')}</div>${mine?'':`<p class="none">적어 둔 점수가 없어요. ${lnk('actNew:어학','내 점수 넣기')}</p>`}</section>
  <section class="bx hf"><div class="bh"><h2>지금 신청할 수 있는 비교과</h2>${lnk('go:act','모두 보기')}</div>${C.openNow().filter(p=>p.open).slice(0,5).map(p=>`<a class="nr mi" href="${esc(p.url)}" target="_blank" rel="noopener">${C.actPic(p.title)}<span><b>${esc(C.cleanT(p.title))}</b>${esc(p.by||'')}</span><time>${+p.to.slice(5,7)}월 ${+p.to.slice(8)}일까지</time><em>${p.points?p.points+'포인트':''}</em></a>`).join('')}</section></div>`)};

/* ---------- 계획 순서: 끝난 것은 접고 지금 할 것 하나를 크게 ---------- */
V.guide=()=>{const d=grad(false),a=grad(true),n=Math.floor(S.t)+1,cn=t=>listOf(c=>c.t===t).length,ch=C.fixed()||!C.mixOk()||!!S.pair[0],w=(S.wish||[]).length,step=[
  ['Compass',ch,'트랙 두 개 정하기',C.fixed()?'입학할 때 전공이 정해졌어요.':S.pair[0]?`${lab(S.pair[0])}, ${lab(S.pair[1])}`:w?`찜한 트랙이 ${w}개 있어요.`:'하나는 입학한 곳에서, 하나는 어디서든 골라요.',ch?'go:change':'go:explore',ch?'트랙 바꿔 보기':'트랙 고르기'],
  ...(n<8?[['Books',cn(n)>=4,`${termName(n)} 과목 담기`,cn(n)?`${cn(n)}과목 담았어요.`:'졸업에 모자란 과목부터 추천해요.','go:plan/'+n,cn(n)?'더 담기':'과목 담기'],['Pushpin',!!(S.sims?.length||S.sim),'다음 학기 시간표 짜기','겹치는 수업이 없는지 미리 봐요.','go:sim','시간표 짜기']]:[]),
  ['Graduationcap',a.total>=a.need,'졸업까지 빈 학점 채우기',a.total>=a.need?'계획까지 더하면 130학점이에요.':`${a.need-a.total}학점을 더 담아야 해요.`,'go:progress','남은 것 보기'],
  ['Star',d.points>=800,'비교과 800포인트 모으기',`지금 ${d.points}포인트예요.`,'go:act','활동 찾기']],i0=step.findIndex(x=>!x[1]),ok=step.filter(x=>x[1]).length;
  return C.pg('gd',`${C.head('계획 짜는 방법',i0<0?'다섯 가지를 모두 마쳤어요.':`${step.length}가지 중 ${ok}가지를 마쳤어요.`)}<ol class="bx gdl">${step.map(([p,o,h,s,act,b],i)=>`<li class="${o?'ok':i===i0?'on':''}">${pic(p,52)}<div><h2>${h}</h2><p>${esc(s)}</p></div>${o?`<em>${ic('check',18)}마쳤어요</em>`:''}<button class="${i===i0?'go':'lk'}" data-a="${act}">${b}</button></li>`).join('')}</ol>`)};

/* ---------- 통합 검색: 쓰기 전에도 갈 곳이 보이고, 쓰면 종류별로 묶인다 ---------- */
const OFTEN=[['go:progress','졸업까지 남은 학점','Graduationcap'],['go:sim','다음 학기 시간표 짜기','Pushpin'],['go:change','트랙 바꿔 보기','Compass'],['go:act','비교과 활동 신청','Star'],['go:tel','학과 연락처','Speechballoon'],['go:goal','희망 직무에 맞는 과목','Briefcase']];
const hit=q=>{const z=s=>String(s||'').toLowerCase().replace(/\s/g,''),k=z(q),ok=(...s)=>s.some(x=>z(x).includes(k)),first=(l,f)=>l.sort((a,b)=>z(f(b)).startsWith(k)-z(f(a)).startsWith(k)),
  sc=[...M,C.areaOf('alerts')].flatMap(m=>m.sub.map(s=>({t:s[1],s:m.ko,a:'go:'+s[0]}))).filter(x=>ok(x.t,x.s)),
  tk=first(Object.keys(INDEX).filter(n=>ok(n,lab(n))),lab).map(n=>({t:lab(n),s:window.HSU.tracks[n]?.unit||'',a:'go:track/'+n})),
  cs=first([...Object.keys(NAME),...Object.keys(C.BOOK)].filter((c,i,l)=>l.indexOf(c)===i&&ok(course(c)?.name)),c=>course(c).name).map(c=>({t:course(c).name,s:`${course(c).credit}학점`,a:'info:'+c,h:C.hue(c)})),
  jb=(window.JOBS||C.JOBS||[]).filter(j=>ok(j.name,j.field)).map(j=>({t:j.name,s:j.field,a:'xfJob:'+j.i})),
  ex=C.openNow().filter(p=>p.open&&ok(p.title)).map(p=>({t:p.title,s:`${+p.to.slice(5,7)}월 ${+p.to.slice(8)}일까지`,u:p.url}));
  return [['화면',sc,4],['트랙',tk,5],['과목',cs,8],['직무',jb,4],['비교과 활동',ex,4]].filter(x=>x[1].length)};
const out=q=>{if(!q.trim())return `<h3>자주 찾는 것</h3><div class="fq-o">${OFTEN.map(([a,t,p])=>`<button data-a="xfGo:${a}">${pic(p,40)}<span>${t}</span></button>`).join('')}</div>`;const g=hit(q);if(!g.length)return `<p class="none">‘${esc(q)}’에 맞는 것이 없어요. 낱말을 짧게 줄이거나 부기에게 물어보세요.</p><button class="btn" data-a="xfBot">부기에게 묻기</button>`;
  return g.map(([n,l,m])=>`<section><h3>${n}<small>${l.length}</small></h3>${l.slice(0,m).map(x=>x.u?`<a href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></a>`:`<button data-a="xfGo:${x.a}">${x.h?`<i class="dot ${x.h}"></i>`:''}<b>${esc(x.t)}</b><span>${esc(x.s)}</span></button>`).join('')}</section>`).join('')};
A.xFocus=()=>{C.open(`<h2 class="sr">찾기</h2><label class="fq">${C.mag(22)}<input id="fq" type="search" autocomplete="off" placeholder="과목, 트랙, 직무, 활동 이름" aria-label="찾을 말"></label><div id="fqo" aria-live="polite">${out('')}</div>`,'find');setTimeout(()=>C.$('#fq')?.focus(),60)};
document.addEventListener('input',e=>{if(e.target.id==='fq')C.$('#fqo').innerHTML=out(e.target.value)});
A.xfGo=(...a)=>{const s=a.join(':'),i=s.indexOf(':'),k=s.slice(0,i),v=s.slice(i+1);C.close();if(k==='go')C.go(v);else A[k]?.(v)};
A.xfJob=i=>{C.close();(A.tjob||(()=>C.go('goal')))(i)};A.xfBot=()=>{C.close();A.bot?.()};
/* 졸업 후 5년 */
V.values=()=>{const VL=C.vlParts,ks=['mine','goal','plan','career'],l=S.five||[],n=ks.filter(k=>S.values[k]).length,more=['course','extra','act','report','essay'].map(VL.st);
  return C.pg('vl',`${C.head('목표와 가치관',n===4?'네 가지를 모두 적었어요.':`네 가지 중 ${n}가지를 적었어요.`,`<button class="lk" data-a="valueHelp">어떻게 쓰나요?</button>`)}<section class="bx vl4">${ks.map(k=>{const v=S.values[k];return `<button data-a="value:${k}"><span>${VL.Q[k][0].replace('나의 ','')}</span><b class="${v?'':'no'}">${v?esc(v.text):esc(VL.Q[k][1])}</b><time>${v?PF.dot(v.day):'<i class="go sm">적기</i>'}</time></button>`}).join('')}</section>
  <section class="bx"><h2>졸업 후 5년</h2><div class="y52">${[0,1,2,3,4].map(i=>`<button data-a="five:${i}"><h3>졸업 ${i+1}년 뒤</h3><p class="${l[i]?'':'no'}">${l[i]?esc(l[i]):'적기'}</p></button>`).join('')}</div></section>
  <section class="bx"><h2>지금까지 쌓인 기록</h2><div class="n5">${more.map(([t,c,d,a])=>`<button data-a="${a}"><span>${t.replace('나의 ','')}</span><b>${c||0}<small>개</small></b></button>`).join('')}</div></section>`)};
A.five=i=>C.open(`<h2>졸업 ${+i+1}년 뒤에는 무엇을 하고 있을까요?</h2><form data-f="five" class="f1"><input type="hidden" name="i" value="${i}"><input class="big1" name="t" maxlength="60" autofocus placeholder="예: 앱 회사에서 신입 개발자로 일하기" aria-label="계획" value="${esc(S.five?.[i]||'')}"><div class="ft1"><button class="btn main">저장하기</button></div></form>`,'small');
C.F.five=o=>{C.close();C.change('저장했어요',()=>{(S.five||=[])[+o.i]=o.t.trim()})};
/* 휴대폰에서 옆으로 넘기는 4년 표는 지금 학기부터 보인다 */
{const seen=new WeakSet(),f=C.after;C.after=()=>{f();if(innerWidth>900)return;document.querySelectorAll('.bd,.wy2').forEach(e=>{const n=e.querySelector('.now');if(!n||seen.has(e)||e.scrollWidth<=e.clientWidth)return;seen.add(e);e.scrollLeft=n.offsetLeft-e.offsetLeft-(e.clientWidth-n.offsetWidth)/2})}}
}
