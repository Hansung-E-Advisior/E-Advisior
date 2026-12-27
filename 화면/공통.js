// 어디서나 쓰는 화면: 첫 화면, 견주기, 계획 순서, 통합 검색
{const {S,U,V,A,esc,ic,course,termName,grad,listOf,tr,eg}=C,M=C.MENU,pic=C.pic,lab=C.labOf,PF=C.pfParts,lnk=C.lnk;
/* ---------- 첫 화면: 들어오기 전에 실제 계획을 먼저 본다 ---------- */
const memo={},who=()=>C.WHO.find(w=>w.id===U.lw)||C.WHO.find(w=>w.id==='eng');
const sample=w=>memo[w.id]??=(()=>{const s=C.seed(w.p),p=w.p.pair||[],has=(c,n)=>n&&INDEX[n]?.has(c),h=c=>{const x=has(c,p[0]),y=has(c,p[1]);return x&&y?'ab':x?'a':y?'b':C.BOOK[c]?'l':'f'},t=Array.from({length:8},()=>[]);
  for(const [code,x] of Object.entries(s.courses)){const k=INDEX[p[0]]?.get(code)||INDEX[p[1]]?.get(code),c=NAME[code]||C.BOOK[code];if(c&&t[Math.floor(x.t)])t[Math.floor(x.t)].push({n:c.name,cr:c.credit,s:x.s,h:h(code),m:/필수|기초/.test(k?.kind||'')||!!C.BOOK[code]?.must})}
  t.forEach(l=>l.sort((x,y)=>['a','ab','b','l','f'].indexOf(x.h)-['a','ab','b','l','f'].indexOf(y.h)||y.m-x.m));return t})();
const WHAT={track:'48개 트랙과 두 트랙 조합을 비교해요',plan:'졸업까지 들을 과목과 시간표를 짜요',term:'수업, 과제, 친구 시간표를 한곳에서 봐요',grad:'남은 학점과 졸업작품을 확인해요',job:'희망 직무에 맞는 과목과 공고를 찾아요'};
V.login=()=>{const w=who(),p=w.p.pair,t=sample(w);return `<div class="lg"><header>${C.LOGO(40)}<span>${lnk('intro','앱 소개')}<button class="btn" data-a="school">학교 계정으로 로그인</button></span></header>
 <section class="lg-t"><h1>트랙 고르기부터 졸업까지,<br>내 4년을 한 화면에 그려요</h1><p><button class="btn main" data-a="pickUnit">1학년으로 시작하기</button><button class="btn" data-a="setup">학년과 트랙 직접 정하기</button></p></section>
 <section class="lg-b"><div class="lg-w" role="group" aria-label="예시 학생">${C.WHO.map(x=>`<button data-a="lgWho:${x.id}" aria-pressed="${x===w}"><b>${x.p.pair?x.p.pair.map(n=>esc(lab(n))).join(', '):'트랙 고르기 전'}</b><span>${Math.floor(x.p.t/2)+1}학년</span></button>`).join('')}</div>
  <div class="lg-p" data-k="lg${w.id}"><div class="lg-h">${p?`<p class="duo"><b class="a">${esc(lab(p[0]))}</b><i></i><b class="b">${esc(lab(p[1]))}</b></p>`:'<p class="duo"><b>1학년은 공통 과목을 듣고, 2학기에 트랙 두 개를 골라요</b></p>'}<button class="btn main" data-a="who:${w.id}">이 학생 화면 둘러보기</button></div>
  <div class="bd" style="--n:8">${t.map((l,i)=>`<section class="${i<w.p.t?'past':i===w.p.t?'now':'next'}"><header><b>${Math.floor(i/2)+1}학년 ${i%2+1}학기</b><span>${i===w.p.t?'지금':''}</span></header><div>${l.map(c=>`<i class="t ${c.h} ${c.m?'m':''} s-${c.s}" style="--cr:${c.cr}"><span>${esc(c.n)}</span></i>`).join('')||`<i class="t hole" style="--cr:9"><span>${p?'담을 자리':'트랙을 고르면 채워져요'}</span></i>`}</div></section>`).join('')}</div>
  <p class="key">${p?`<span><i class="t a m s-done"></i>첫 번째 트랙</span><span><i class="t b m s-done"></i>두 번째 트랙</span><span><i class="t ab m s-done"></i>두 트랙 모두</span>`:''}<span><i class="t l m s-done"></i>교양</span><span class="sep"><i class="t ${p?'a':'l'} m s-done"></i>필수</span><span><i class="t ${p?'a':'l'} s-done"></i>선택</span></p></div></section>
 <section class="lg-m">${M.map(m=>`<div>${pic(m.pic,84)}<b>${m.ko}</b><p>${WHAT[m.id]}</p></div>`).join('')}</section>
 <p class="cap">모두 가상 학생이에요. 적은 내용은 이 브라우저에만 저장돼요.</p></div>`};
A.lgWho=id=>{U.lw=id;C.render(true)};

/* ---------- 비슷한 선배와 견주기: 한 줄에 점 셋, 이름과 숫자는 점 옆에 ---------- */
const row=(n,v,max,o={})=>{const u=o.u||'',P=x=>4+Math.max(0,Math.min(1,x/max))*92,x=v.map(P),lo=Math.min(...x),hi=Math.max(...x),d=v[0]-v[1],near=Math.abs(x[1]-x[2])<9,mid=Math.abs(x[1]-x[2])<27;
  return `<div class="cpr"><h3>${n}</h3><div class="cp-l"><i class="cp-r" style="left:${lo}%;width:${hi-lo}%"></i><span class="cp-s" style="left:${x[1]}%"><em class="${near?'l':mid?'l2':''}">선배 ${v[1]}${u}</em></span><span class="cp-s top" style="left:${x[2]}%"><em class="${near?'r':mid||x[2]>76?'r2'+(x[2]>76?' r3':''):''}"><s>성적 좋은 선배</s><s class="sm">상위 선배</s> ${v[2]}${u}</em></span><span class="cp-me" style="left:${x[0]}%"><b>나 ${v[0]}${u}</b></span></div><p class="${d<0?'lo':''}">${d<0?`선배보다 ${+(-d).toFixed(2)}${u} 적어요`:d?`선배보다 ${+d.toFixed(2)}${u} 많아요`:'선배와 같아요'}</p></div>`};
V.compare=()=>{const m=PF.mine(),df=PF.AX.map((a,i)=>[a,m[i]-PF.SIM[i],i]).sort((a,b)=>a[1]-b[1]),lo=df[0],ac=S.acts.filter(a=>!['프로그램','어학','자격'].includes(a.kind)),la=S.acts.filter(a=>a.kind==='어학'),ex=C.val('lgx','TOEIC'),G={TOEIC:[PF.LB3,[12,20,21,18,19,8,2],[41,59,0,0,0,0,0]],OPIC:[['AL','IH','IM','IL 이하'],[14,38,36,12],[46,42,12,0]],'TOEIC SPEAKING':[['AL 이상','IH','IM','IL 이하'],[16,34,38,12],[44,40,16,0]]}[ex],mine=la.map(a=>a.name).find(n=>ex==='TOEIC'?/토익(?! ?스피킹)|TOEIC(?! ?S)/i.test(n):ex==='OPIC'?/오픽|OPIC/i.test(n):/스피킹|SPEAKING/i.test(n)),sc=+(mine?.match(/\d{3}/)||[])[0],at=sc?G[0].findIndex(b=>{const x=(b.match(/\d{3}/g)||[]).map(Number);return /이상/.test(b)?sc>=x[0]:sc<x[0]}):-1,
  men=a=>{let k=0,o=[];a.forEach((n,i)=>{for(let j=0;j<Math.round(n/5);j++)o.push(i)});return o.slice(0,20)},near=C.openNow().filter(p=>p.open).slice(0,3);
  return C.pg('cp',`${C.head(lo[1]>=0&&PF.n(['프로그램'])<5?`비교과 활동이 비슷한 선배보다 ${5-PF.n(['프로그램'])}개 적어요`:lo[1]<0?`비슷한 선배보다 ${lo[0]}${C.jo(lo[0],'이','가')} 적어요`:'비슷한 선배만큼 하고 있어요',(lo[1]<0?PF.TIP[lo[0]]+' ':'')+'선배 숫자는 예시예요.',`${lnk('howP','점수 기준')}<button class="btn main" data-a="diag">무엇부터 할지 보기</button>`)}
  <section class="sec cp"><div class="cpg">${df.map(([a,,i])=>row(a,[m[i],PF.SIM[i],PF.TOP[i]],5)).join('')}${row('평점',[+C.gpa(PF.done())||0,3.3,4.2],4.5)}${row('비교과 활동',[PF.n(['프로그램']),5,11],12,{u:'개'})}${row('동아리·봉사·수상',[ac.length,2,4],6,{u:'개'})}</div></section>
  <div class="two"><section class="sec"><div class="sec-h"><h2>선배들의 어학 점수${eg}</h2><div class="z-sg">${['TOEIC','OPIC','TOEIC SPEAKING'].map(x=>`<button data-a="set:lgx:${x}" aria-selected="${x===ex}">${x}</button>`).join('')}</div></div>
   <div class="lgx"><p class="lgx-h"><span></span><b>비슷한 선배 20명</b><b>성적 좋은 선배 20명</b></p>${G[0].map((n,i)=>{const d=[1,2].map(k=>men(G[k]).filter(x=>x===i).length);return `<div class="${i===at?'me':''}"><span>${esc(n.replace(/점 이상~(\d+)점 미만/,'~$1점'))}${i===at?'<b>나</b>':''}</span>${d.map((x,k)=>`<p class="${k?'top':''}" aria-label="${x}명">${'<i></i>'.repeat(x)}${x?`<em>${x}명</em>`:''}</p>`).join('')}</div>`}).join('')}</div>${mine?'':`<p class="none">적어 둔 점수가 없어요. ${lnk('actNew:어학','내 점수 넣기')}</p>`}</section>
  <section class="sec"><div class="sec-h"><h2>지금 신청할 수 있는 활동</h2>${lnk('go:act','모두 보기')}</div>${near.map(p=>`<a class="z-nw" href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><time>${+p.to.slice(5,7)}월 ${+p.to.slice(8)}일까지</time></a>`).join('')}</section></div>`)};

/* ---------- 계획 순서: 끝난 것은 접고 지금 할 것 하나를 크게 ---------- */
V.guide=()=>{const d=grad(false),a=grad(true),n=Math.floor(S.t)+1,cn=t=>listOf(c=>c.t===t).length,ch=C.fixed()||!C.mixOk()||!!S.pair[0],w=(S.wish||[]).length,step=[
  ['Compass',ch,'트랙 두 개 정하기',C.fixed()?'입학할 때 전공이 정해졌어요.':S.pair[0]?`${lab(S.pair[0])}, ${lab(S.pair[1])}`:w?`찜한 트랙이 ${w}개 있어요.`:'하나는 입학한 곳에서, 하나는 어디서든 골라요.',ch?'go:change':'go:explore',ch?'트랙 바꿔 보기':'트랙 고르기'],
  ...(n<8?[['Books',cn(n)>=4,`${termName(n)} 과목 담기`,cn(n)?`${cn(n)}과목 담았어요.`:'졸업에 모자란 과목부터 추천해요.','go:plan/'+n,cn(n)?'더 담기':'과목 담기'],['Pushpin',!!(S.sims?.length||S.sim),'다음 학기 시간표 짜기','겹치는 수업이 없는지 미리 봐요.','go:sim','시간표 짜기']]:[]),
  ['Graduationcap',a.total>=a.need,'졸업까지 빈 학점 채우기',a.total>=a.need?'계획까지 더하면 130학점이에요.':`계획까지 더해도 ${a.need-a.total}학점이 비어요.`,'go:progress','남은 것 보기'],
  ['Star',d.points>=800,'비교과 800점 모으기',`지금 ${d.points}점이에요.`,'go:act','활동 찾기']],i0=step.findIndex(x=>!x[1]),ok=step.filter(x=>x[1]).length;
  return C.pg('gd',`${C.head(i0<0?'계획을 다 세웠어요':`이제 ‘${step[i0][2]}’ 차례예요`,`${step.length}가지 중 ${ok}가지를 마쳤어요.`)}<ol class="gd">${step.map(([p,o,h,s,act,b],i)=>`<li class="${o?'ok':i===i0?'on':''}">${pic(p,i===i0?104:64)}<div><h2>${h}</h2><p>${esc(s)}</p></div>${o?`<em>${ic('check',18)}마침</em>`:''}<button class="${i===i0?'btn main':'lk'}" data-a="${act}">${b}</button></li>`).join('')}</ol>`)};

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
{const f=V.values;V.values=()=>{const l=S.five||[],y=C.yearOf?+String(C.yearOf(8)).slice(0,4)||0:0;return f()+C.sec('졸업 후 5년',`<div class="y5">${[0,1,2,3,4].map(i=>`<button data-a="five:${i}" class="${l[i]?'on':''}"><i></i><h3>졸업 ${i+1}년 뒤</h3><p>${l[i]?esc(l[i]):'적어 두기'}</p></button>`).join('')}</div>`)}}
A.five=i=>C.open(`<h2>졸업 ${+i+1}년 뒤에는 무엇을 하고 있을까요?</h2><form data-f="five" class="f1"><input type="hidden" name="i" value="${i}"><input class="big1" name="t" maxlength="60" autofocus placeholder="예: 앱 회사에서 신입 개발자로 일하기" aria-label="계획" value="${esc(S.five?.[i]||'')}"><div class="ft1"><button class="btn main">저장하기</button></div></form>`,'small');
C.F.five=o=>{C.close();C.change('저장했어요',()=>{(S.five||=[])[+o.i]=o.t.trim()})};
/* 휴대폰에서 옆으로 넘기는 4년 표는 지금 학기부터 보인다 */
{const seen=new WeakSet(),f=C.after;C.after=()=>{f();if(innerWidth>900)return;document.querySelectorAll('.bd,.way1').forEach(e=>{const n=e.querySelector('.now');if(!n||seen.has(e)||e.scrollWidth<=e.clientWidth)return;seen.add(e);e.scrollLeft=n.offsetLeft-e.offsetLeft-(e.clientWidth-n.offsetWidth)/2})}}
}
