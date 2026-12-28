// 26안의 홈 아래쪽(2026-12-28 사용자 확정): 마감과 달력, 졸업 고리, 4년 계획의 이번 학기, 두 트랙 묶음, 선배 이야기
{const {S,U,V,A,esc,DEMO,plus,dow,dayText,course,nick,eg}=C,H=C.H,HV=C.HV,P=C.homeParts,lab=C.labOf,lnk=C.lnk,CL='https://learn.hansung.ac.kr';
/* e-Class에서 가져왔다고 본 가상 마감. 실제로 연결되면 이 함수만 바꾼다. 제출한 것은 마감 때까지 초록으로 남고, 못 낸 것은 하루 동안 검정으로 남는다 */
const fromClass=()=>{const c=C.now().map(x=>x.code),n=c.length;return n?[[4,0,'23:59','과제','10주차 과제'],[2,1,'18:00','강의','11주차 강의 영상'],[5,2,'23:59','과제','토론에 의견 남기기'],[3,2,'23:59','퀴즈','11주차 퀴즈'],[0,5,'23:59','과제','11주차 과제'],[1,7,'12:00','과제','발표 자료 올리기'],[2,7,'23:59','퀴즈','12주차 퀴즈'],[4,7,'23:59','강의','12주차 강의 영상'],[3,12,'23:59','과제','12주차 과제']].map(([i,d,hm,kind,text],k)=>({id:'ec'+k,ec:1,code:c[i%n],day:plus(DEMO,d),hm,kind,text,done:false})):[]};
/* 처음 한 번, 같은 뜻의 옛 예시 셋만 바꿔 놓는다. 학생이 적은 것은 그대로 둔다 */
const OLD=['10주차 과제 내기','토론에 의견 남기기','발표 준비하기'];
/* 예시 학생이 교양까지 아직 덜 채운 상태여야 이 칸의 쓰임이 보인다. 재학생 예시에서 처음 한 번만 세 과목을 안 들은 것으로 둔다 */
/* 낸 것 하나와 끝난 것 하나도 넣어 네 가지 상태가 모두 보이게 한다. 어느 화면을 먼저 열어도 같은 값이 되도록 모든 화면 앞에서 한 번만 돈다 */
const boot=()=>{if(S.hv!==26||S.b26)return;S.b26=1;
 if(S.mode==='now'&&!S.lb){['q3','GEN0650','GEN0846'].forEach(k=>{if(S.courses[k]?.s==='done')delete S.courses[k]});S.lb=1;C.fresh?.()}
 if(!S.ec){S.todos=[...S.todos.filter(t=>!(t.code&&OLD.includes(t.text))),...fromClass()];S.ec=1}
 if(!S.ec2){const t=S.todos.find(t=>t.id==='ec2');if(t)t.done=true;const c=C.now()[1%Math.max(1,C.now().length)];if(c)S.todos.push({id:'ec9',ec:1,code:c.code,day:plus(DEMO,-1),hm:'23:59',kind:'퀴즈',text:'10주차 퀴즈',done:false});S.ec2=1}C.keep?.()};
for(const k in V){const f=V[k];V[k]=(...a)=>{boot();return f(...a)}}
/* 색은 종류마다 하나다. 목록의 칸과 달력의 점이 같은 색을 쓴다 */
const KD={평가:'시험',개인:'일정',토론:'과제'},HUE={과제:'#ec6a1f,#f9983a',퀴즈:'#e0508f,#f684b0',강의:'#529c1f,#88c23c',시험:'#9a3fc4,#c470e0'},dot=k=>HUE[k]?HUE[k].split(',')[0]:'#d3a878',tone=k=>({과제:'#b8480a',퀴즈:'#b92f6c',강의:'#3f7d14',시험:'#8430ab'})[k]||'#8a4b12';
const list=()=>[...S.todos.filter(t=>t.day>=DEMO&&(!t.done||t.ec)||t.ec&&!t.done&&t.day===plus(DEMO,-1)).map(t=>({done:t.done,day:t.day,hm:t.hm||t.from||'',text:t.text,sub:t.code?nick(course(t.code)):'내 일정',kind:KD[t.kind]||t.kind,ec:t.ec,id:t.id,code:t.code})),
 ...C.SCHOOL.filter(x=>x[0]>=DEMO&&(!x[1].includes('트랙')||!S.pair[1]&&!C.fixed())).map(x=>({day:x[0],hm:'',text:x[1],sub:'학사일정',kind:'학교',go:/트랙/.test(x[1])?'change':'works'}))].sort((a,b)=>a.day<b.day?-1:a.day>b.day?1:(a.hm||'99')<(b.hm||'99')?-1:1);
/* 상태 네 가지(사용자 기준): 24시간 안이면 빨강, 더 남았으면 노랑, 냈으면 초록, 끝났으면 검정. 지금 시각은 오후 3시로 둔다. 내가 적은 일정은 낼 것이 아니라서 상태를 붙이지 않는다 */
/* 마우스로 누른 뒤에는 초점 테두리를 숨긴다. 키보드로 옮길 때만 보인다 */
addEventListener('pointerdown',()=>document.documentElement.dataset.p=1,true);addEventListener('keydown',e=>{if(/^(Tab|Arrow|Home|End)/.test(e.key))delete document.documentElement.dataset.p},true);
const NOW=15*60,ST=(c,d)=>`<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="${c}"/><g fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>`,
 IC={u1:ST('#ea4335','<path d="M12 6.4v6.4M12 17.1v.1"/>'),u2:ST('#f9a825','<path d="M12 6.8V12l3.4 2.2"/>'),ok:ST('#1ea672','<path d="m7.4 12.4 3.1 3.1 6.1-6.6"/>'),end:ST('#1d2333','<path d="m8.6 8.6 6.8 6.8M15.4 8.6l-6.8 6.8"/>')},
 SAY={과제:{u1:'곧 제출해야 해요!',u2:'아직 제출 안 했어요',ok:'제출했어요',end:'제출 못 했어요'},퀴즈:{u1:'곧 풀어야 해요!',u2:'아직 안 풀었어요',ok:'풀었어요',end:'못 풀었어요'},강의:{u1:'곧 봐야 해요!',u2:'아직 안 봤어요',ok:'다 봤어요',end:'못 봤어요'}};
const left=x=>{const d=Math.round((new Date(x.day)-new Date(DEMO))/864e5),h=x.hm?+x.hm.slice(0,2)*60+ +x.hm.slice(3):1439,m=d*1440+h-NOW,due=!!HUE[x.kind],e=due?'남음':'뒤',w=SAY[x.kind];
 const k=!due?'':x.done?'ok':m<0?'end':m<1440?'u1':'u2',t=m<0?(due?'마감':'지난 일정'):!x.hm&&!d?'오늘':m<60?`${m}분 ${e}`:m<1440&&!(d&&!x.hm)?`${Math.floor(m/60)}시간 ${e}`:`${Math.max(1,Math.floor(m/1440))}일 ${e}`;
 return {t,k,s:k&&w?IC[k]+w[k]:''}};
const live=x=>!['ok','end'].includes(left(x).k);
const row=x=>{const u=left(x),w=x.day<DEMO?'어제':H.when(x),b=`<i class="dk0 ${HUE[x.kind]?'':'my'}" ${HUE[x.kind]?`style="--g:${HUE[x.kind]}"`:''}>${esc(x.kind||'일정')}</i><span><b>${esc(x.text)}</b>${esc(x.sub)}</span><time><b>${u.t}</b><small>${u.t===w?'':w+' '}${x.hm}${x.hm&&HUE[x.kind]&&u.k!=='end'?'까지':''}</small></time><em>${u.s}</em>`;
 return `<div class="dq ${u.k}" data-dd="${x.day}">${x.ec?`<a href="${CL}" target="_blank" rel="noopener" aria-label="${esc(x.text)}, ${esc(x.sub)}, e-Class에서 열기">${b}</a>`:`<button data-a="${x.go?'go:'+x.go:'todoEdit:'+x.id}">${b}</button>`}</div>`};
const cal=l=>{const m=(U.month||DEMO).slice(0,7),f=m+'-01',s=plus(f,-((dow(f)+1)%7)),len=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),rows=Math.ceil(((dow(f)+1)%7+len)/7);
 return `<div class="dcal"><header><h2>${+m.slice(5)}월</h2><span><button data-a="month:-1" aria-label="이전 달">‹</button><button data-a="month:1" aria-label="다음 달">›</button></span></header><div class="dc-g">${[...'일월화수목금토'].map(x=>`<span>${x}</span>`).join('')}${Array.from({length:rows*7},(_,i)=>{const x=plus(s,i),o=l.filter(t=>t.day===x),n=o.length,k=x===DEMO?'now':x<DEMO?'old':'';return x.slice(0,7)!==m?'<i></i>':n?`<button class="${k}" data-dc="${x}" aria-expanded="false" aria-label="${dayText(x)}, ${n}개"><b>${+x.slice(8)}</b><i>${o.slice(0,3).map(t=>`<u style="background:${dot(t.kind)}"></u>`).join('')}</i></button>`:`<p class="${k}"><b>${+x.slice(8)}</b></p>`}).join('')}</div></div>`};
/* 종류를 고르면 목록과 달력이 함께 바뀐다. 있는 종류만 보인다 */
/* 강의는 모든 과목에 매주 있어 달력에는 표시하지 않는다(사용자 결정) */
const mark=x=>x.kind!=='강의'&&live(x);
const pick=()=>{const a=list(),k=C.val('hDue','all');return k==='all'?a:a.filter(x=>x.kind===k)};
const due=()=>{const a=list(),l=pick(),k=C.val('hDue','all'),ks=['강의','과제','퀴즈','시험','일정'].filter(x=>x===k||a.some(y=>y.kind===x));return `<div class="du"><section><header><h2>해야 할 일${eg}</h2><span>${lnk('todoNew','일정 추가')}${lnk('go:today','모두 보기')}</span></header>${C.chip('tab:hDue',[['all','전체'],...ks.map(x=>[x,`${x} ${a.filter(y=>y.kind===x&&live(y)).length}`])],k,'dk1')}${l.slice(0,5).map(row).join('')||`<p class="none">${k==='all'?'해야 할 일이':'남은 '+k+(/험|정/.test(k)?'이':'가')} 없어요.</p>`}</section>${cal(l.filter(mark))}</div>`};
/* 달력의 날을 가리키거나 누르면 그날 것이 뜨고, 왼쪽의 같은 날이 함께 밝아진다. 반대도 같다 */
let pin='';
const show=(d,from)=>{document.querySelectorAll('.du .hit').forEach(e=>e.classList.remove('hit'));document.querySelector('.dc-pop')?.remove();document.querySelectorAll('[data-dc][aria-expanded=true]').forEach(e=>e.setAttribute('aria-expanded','false'));if(!d)return;
 document.querySelectorAll(`.du [data-dd="${d}"],.du [data-dc="${d}"]`).forEach(e=>e.classList.add('hit'));const b=document.querySelector(`[data-dc="${d}"]`);if(!b||from==='list')return;
 const g=b.closest('.dcal'),l=pick().filter(x=>x.day===d&&mark(x)),p=document.createElement('div');p.className='dc-pop';p.setAttribute('role','status');p.innerHTML=`<strong>${dayText(d)}</strong>${l.map(x=>`<p><em style="color:${tone(x.kind)}">${esc(x.kind||'일정')}</em><b>${esc(x.text)}</b><span>${[x.sub,x.hm].filter(Boolean).map(esc).join(', ')}</span></p>`).join('')}`;g.append(p);b.setAttribute('aria-expanded','true');
 const r=b.getBoundingClientRect(),G=g.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight,up=r.bottom+h+10>innerHeight&&r.top-h>70;p.style.left=Math.max(0,Math.min(G.width-w,r.left-G.left+r.width/2-w/2))+'px';p.style.top=(up?r.top-G.top-h-6:r.bottom-G.top+6)+'px'};
const at=e=>{const c=e.target.closest?.('[data-dc]'),r=!c&&e.target.closest?.('.du [data-dd]');return c?[c.dataset.dc,'cal']:r?[r.dataset.dd,'list']:null};
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const x=at(e);if(x)show(...x);else if(document.querySelector('.du .hit'))show(pin,'cal')});
document.addEventListener('focusin',e=>{if(!e.target.matches?.(':focus-visible'))return;const x=at(e);if(x)show(...x)});
document.addEventListener('click',e=>{const c=e.target.closest?.('[data-dc]');if(c){pin=pin===c.dataset.dc?'':c.dataset.dc;show(pin,'cal')}else if(pin&&!e.target.closest?.('.dc-pop')){pin='';show('')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.dc-pop')){pin='';show('')}});

/* 졸업 고리: 마친 학점은 진하게, 듣는 중은 그 색이 옅어져 이어진다. 둥근 끝만큼 길이를 덜어 학점과 맞춘다 */
const ring=g=>{const R=80,W=15,L=2*Math.PI*R,c=W/2,x=n=>Math.min(1,n/g.need)*L,a=x(g.done),b=x(g.done+g.now),arc=(n,s)=>n<=0?'':`<circle cx="95" cy="95" r="${R}" stroke="${s}" ${n>=L-.5?'':`stroke-linecap="round" stroke-dasharray="${Math.max(.1,n-W)} ${L}" stroke-dashoffset="${-c}"`}/>`;
 return `<svg viewBox="0 0 190 190" role="img" aria-label="${g.need}학점 중 ${g.done}학점을 마쳤고 ${g.now}학점을 듣는 중"><defs><linearGradient id="rg26" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#35bfb0"/><stop offset="1" stop-color="#3f74f0"/></linearGradient></defs><g fill="none" stroke-width="${W}" transform="rotate(-90 95 95)"><circle cx="95" cy="95" r="${R}" stroke="#edf1f9"/>${arc(b,'#a3e2d8')}${arc(a,'url(#rg26)')}</g></svg>`};
/* 무엇을 더 들어야 하는지: 학업이수가이드 17·27쪽의 이수구분대로 나누고 남은 것만 적는다. 자유선택 21학점은 과목 종류가 아니라 교양이든 전공이든 채울 수 있는 자리다 */
const need=g=>{const by=new Map;g.rows.forEach(r=>by.set(r.group,[...by.get(r.group)||[],r]));const at=['전공필수','전공선택','전공기초'],NM={전공필수:'필수',전공선택:'선택',전공기초:'기초',교양필수:'필수교양',선택필수교양:'선필교'},all=[...by],cut=k=>k==='교양'||k==='자유';
 const maj=all.filter(([k])=>!cut(k)).map(([k,l])=>`<div><dt>${esc(k)}</dt><dd>${[...l].sort((a,b)=>at.indexOf(a.name)-at.indexOf(b.name)).filter(r=>r.open).map(r=>`<span>${l.length>1?esc(NM[r.name]||r.name)+' ':''}<b>${r.open}학점</b></span>`).join('')||'<span class="z">다 채웠어요</span>'}</dd></div>`).join('');
 /* 일반교양은 골라 듣는 교양이라 자유선택과 한 줄로 합친다. 자세한 조건은 졸업요건 화면에 맡기고, 학점은 찼는데 영역만 모자랄 때만 영역 수를 적는다 */
 const rs=all.filter(([k])=>cut(k)).flatMap(x=>x[1]),gen=rs.find(r=>r.name==='일반교양'),ge=gen?.open||0;
 const lib=rs.filter(r=>r!==gen).map(r=>{const free=r.group==='자유',o=r.open+(free?ge:0),a=r.areas?Math.max(0,r.areas-(r.areaAll||0)):0,t=a&&!o?`새 영역 ${a}개`:'';return `<div><dt>${esc(NM[r.name]||r.name)}</dt><dd>${o?`<b>${o}학점</b>`:a?'':'<span class="z">다 채웠어요</span>'}${t?`<small>${t}</small>`:''}</dd></div>`}).join('');
 return `<dl class="nd">${maj}${lib}</dl>`};
const grad=()=>{const g=C.grad(false);return H.grad().replace(/<svg[\s\S]*?<\/svg>/,()=>ring(g)).replace(/<h2>[\s\S]*?<\/h2><p>[\s\S]*?<\/p>/,()=>`<h2>${g.leftAfter?`졸업까지 ${g.leftAfter}학점 남았어요`:'이번 학기로 졸업 학점을 모두 채워요'}</h2><p>${g.now?`들은 ${g.done}학점에 이번 학기 ${g.now}학점을 더해 계산했어요.`:`지금까지 ${g.done}학점을 들었어요.`}</p>`).replace(/<dl>[\s\S]*?<\/dl>/,()=>need(g)).replace(/<p><b>\d+<\/b>학점 남음<\/p>/,()=>`<p><span><b>${g.need-g.leftAfter}</b> / ${g.need}</span>학점</p>`).replace('남은 요건 보기','졸업요건 보기')};

/* 4년 계획: 전공필수는 그 과목을 필수로 정한 트랙의 진한 색, 전공기초와 전공선택은 옅은 색 하나, 교양은 글자만이다. 계획에 전공필수가 하나도 없는 전공은 원래처럼 트랙 색을 쓴다 */
const need1=(n,c)=>[c,...(SAME[c]||[])].some(k=>(T[n]?.courses||[]).some(x=>x.code===k&&x.kind==='전공필수'));
const plan=()=>{const d=document.createElement('template'),[p,q]=S.pair;d.innerHTML=H.plan();const h=d.content.querySelector('header'),ts=[...d.content.querySelectorAll('.bd .t[data-code]')],w=ts.map(e=>S.pair.filter(n=>n&&need1(n,e.dataset.code))),on=w.some(x=>x.length);
 if(on){ts.forEach((e,i)=>{const j=e.matches('.a,.b,.ab');e.classList.remove('a','b','ab','f');e.classList.add(w[i].length>1?'ab':w[i][0]===p?'a':w[i][0]?'b':j?'e':'f')});
  new Set(ts.map(e=>e.parentElement)).forEach(b=>{const l=[...b.children].filter(e=>e.matches('.t[data-code]')),r=l.filter(e=>e.matches('.a,.b,.ab')),z=l.filter(e=>!r.includes(e)).sort((x,y)=>y.matches('.e')-x.matches('.e')),end=l[l.length-1]?.nextSibling;[...r,...z].forEach(e=>b.insertBefore(e,end))})}
 const nw=d.content.querySelector('.bd .now'),cr=nw?[...nw.querySelectorAll('.t[data-code]')].reduce((m,e)=>m+(+e.style.getPropertyValue('--cr')||0),0):0,sp=nw?.querySelector('header span');if(sp&&cr)sp.textContent=`이번 학기 ${cr}학점`;
 /* 7과목부터는 그 학기만 옆으로 넓혀 두 줄로 놓는다. 빈 학기는 그만큼 좁힌다. 넓힐 자리가 모자라면 이름이 잘리므로 모두 한 줄로 둔다 */
 const bd=d.content.querySelector('.bd'),se=[...bd.children],n7=e=>e.querySelectorAll('.t[data-code]').length;wd=e=>n7(e)>6?1.86:n7(e)?1:.72;if(se.some(e=>n7(e)>6)&&se.reduce((m,e)=>m+wd(e),0)<9.2){se.forEach(e=>e.classList.toggle('w2',n7(e)>6));bd.style.setProperty('--cols',se.map(e=>`minmax(0,${wd(e)}fr)`).join(' '))}
 const x=on?' 필수':'';h.innerHTML=`<h2>4년 계획</h2>${p?`<p class="tri"><span class="a">${esc(lab(p))}${x}</span>${q?`<span class="b">${esc(lab(q))}${x}</span>`:''}${on?'<span class="e">전공기초·선택</span>':''}</p>`:''}<button class="go2" data-a="go:plan">계획 짜기</button>`;return d.innerHTML};

/* 취업 준비 홈의 활동·이력서·공고 칸. 순서와 항목은 그대로 두고 카드에 담는다 */
const did=()=>{const l=[...S.acts].sort((a,b)=>a.day<b.day?1:-1).slice(0,5);return `<section class="h-a"><header class="nh"><h2>내가 해 온 활동</h2>${lnk('go:profile','모두 보기')}</header>${l.length?`<div class="nrs">${l.map(a=>`<button class="nr mi" data-a="actEdit:${a.id}">${C.actPic(a.name)}<span><b>${esc(a.name)}</b></span><time>${a.day.slice(0,4)}년 ${+a.day.slice(5,7)}월</time><em>${esc(a.kind)}</em></button>`).join('')}</div>`:`<p class="none">아직 적은 활동이 없어요. ${lnk('actNew','활동 적기')}</p>`}</section>`};
const cv=()=>{const r=S.reports.at(-1);return `<section class="cvh"><header class="nh"><h2>최근 이력서</h2>${lnk('go:report','모두 보기')}</header>${r?`<div><button class="rp-p" data-a="reportEdit:${r.id}" aria-label="${esc(r.title)} 고치기"><span class="ppr" inert>${C.paper(r)}</span></button><p><b>${esc(r.title)}</b>${r.day.replace(/-/g,'.')}<button class="go" data-a="reportEdit:${r.id}">이어서 쓰기</button><button class="go sm" data-a="reportNew">새로 만들기</button></p></div>`:`<p class="none">아직 만든 이력서가 없어요. ${lnk('reportNew','이력서 만들기')}</p>`}</section>`};
const jobs3=()=>`<section><header class="bh"><h2>지금 지원할 수 있는 공고</h2>${lnk('go:hire','모두 보기')}</header><div class="jb3">${[...C.HIRE].sort((a,b)=>a.day<b.day?-1:1).slice(0,6).map(x=>{const n=Math.round((new Date(x.day)-new Date(DEMO))/864e5);return `<button data-a="hireOpen:${x.id}">${C.jobPic(x.title+' '+x.word,72)}<span><small>${x.co}</small><b>${x.title}</b>${x.area}, ${x.type}<time class="${n<8?'on':''}">${n}일 남음</time></span></button>`}).join('')}</div></section>`;

/* 나와 같은 두 트랙 선배 먼저, 다음은 한 트랙이 같은 선배 */
A.askSenior=()=>{U.ppk='talk';C.go('people');setTimeout(A.talkNew,420)};
const mine=()=>S.pair[1]?S.pair:(S.wish||[]).length===2?S.wish:null;
const tales=()=>{const p=mine(),same=s=>p?s.p.filter(n=>p.includes(n)).length:0,kin=s=>p?s.p.some(n=>p.some(m=>T[m]?.unit===T[n]?.unit)):s.p.some(n=>T[n]?.college===S.unit),l=[...C.STO||[]].sort((a,b)=>same(b)-same(a)||kin(b)-kin(a)),near=l.filter(same),r=(near.length?near:l).slice(0,3);
 return `<section class="tl"><header><h2>${p&&near.length?'나와 같은 트랙 선배 이야기':'선배들이 고른 두 트랙'}${eg}</h2>${lnk('go:people','모두 보기')}</header>${r.map(s=>`<button class="tl-r" data-a="story:${s.id}"><span class="tl-p">${C.jobPic(s.job)}</span><span><b>${esc(s.job)}</b>${esc(s.one)}<em>${same(s)===2?'두 트랙이 모두 같아요':s.p.map(n=>esc(lab(n))).join(' + ')}</em></span></button>`).join('')}<button class="go2" data-a="askSenior">선배에게 질문하기</button></section>`};
/* 소식과 활동은 같은 줄 모양을 쓴다: 왼쪽 이름표, 또렷한 제목, 오른쪽 날짜. 제목 앞의 [대플]·[중요] 같은 말머리는 이름표가 대신한다 */
const TAGS=[[/박람회/,'박람회','ex'],[/설명회/,'설명회','ex'],[/장학/,'장학','ex'],[/IPP|일학습|현장실습|인턴/,'실습','ha'],[/공모전|대회|해커톤/,'대회','de'],[/채용|공채|신입/,'채용','ha'],[/졸업(?!까지)/,'졸업','de'],[/스쿨|특강|과정 신청|프로그램|강좌|튜터링|교육 /,'교육','ex'],[/트랙(선택|변경| 선택)|선택 트랙/,'트랙','ha'],[/전공/,'전공','ha'],[/수강|서면신청/,'수강','ha'],[/./,'안내','de']];
const clean=t=>t.replace(/[★☆]/g,'').replace(/^\[(대플|중요|필독|공지|모집|추천채용|교수님 추천채용|트랙공지|졸업공지|중요\/필독|\d\d\.\d\d\.\d\d\.?)\]\s*/,'').replace(/^\[([^\]]*)\]\s*/,'$1 ');
/* 학교에는 공지 게시판이 셋으로 나뉘어 있다: 학교 홈페이지, 내 학부, 대학일자리플러스센터. 아래는 2026-12-28까지 확인한 실제 글이다 */
const CR='https://career.hansung.ac.kr/ko/',BBS=(window.HSU_BBS||[]).map(([c,b,n,day,title])=>({id:'b'+n,c,b,title,day,url:`https://www.hansung.ac.kr/bbs/${c}/${b}/${n}/artclView.do`,where:c==='hansung'?'학교':'학과'})),HIRE=/채용|공채|신입|인턴/;
const JOBS=[['recruitment/presentation/view/24629','2026-12-23','[2027.01]공공기관 채용정보박람회 안내(1.19~2.21)'],['recruitment/general/view/24632','2026-12-23','★[26.12.23.]강소 및 교내 추천 채용 리스트★'],['recruitment/recommend/recommend/view/24622','2026-12-18','[★교수님 추천채용] (주)맥스킬 반도체 배관 도면 설계 신입 (~12/30)'],['recruitment/recommend/recommend/view/24542','2026-12-02','[★교수님 추천채용] (주)포시에스 영업지원 신입 채용 (~1/15)'],['commu/notice/view/24394','2026-11-10','입학부터 졸업까지 「HS커리어로드맵」 안내'],['commu/notice/view/24203','2026-09-28','2026학년도 일자리첫걸음보장센터 온라인 프로그램 활용하기 (26.10~27.01)']].map(([u,day,title])=>({title,day,url:CR+u}));
const no=u=>u.match(/\/(\d+)\/artclView/)?.[1]||u;
/* 늘린 공지는 이 칸과 공지 화면에서만 쓴다. 알림에는 다른 학부 글이 섞이지 않게 넣지 않는다 */
const few=C.notices;let many;const allN=()=>many??=[...BBS,...few().filter(n=>!BBS.some(b=>no(b.url)===no(n.url)))].sort((a,b)=>a.day<b.day?1:-1);
V.notices=()=>{const AP=C.alParts,k=U.nw&&U.nw!=='*'?U.nw:'',q=(U.nq||'').trim(),src=S.hv===26?allN():few(),tg=n=>TAGS.find(x=>x[0].test(n.title)),kd=U.ntg||'',all=src.filter(n=>AP.fit('notices',n.title)),base=all.filter(n=>(!k||n.where===k)&&(!q||n.title.includes(q))),ks=[...new Set(TAGS.map(x=>x[1]))].map(t=>[t,base.filter(n=>tg(n)[1]===t).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,8),l=base.filter(n=>!kd||tg(n)[1]===kd),per=14,pn=Math.ceil(l.length/per),pg=Math.min(+U.npg||1,Math.max(1,pn));
 return C.pg('nt',`${C.head('학교 공지',q?`‘${esc(q)}’ 공지 ${l.length}개`:'',`<label class="sw"><input type="checkbox" role="switch" data-c="onlyMine:notices" ${S.onlyMine.notices?'checked':''}>내 관심 낱말만</label>${lnk('wordBox','관심 낱말 정하기')}`)}<section class="bx">${C.zQ('nq',q,'공지 제목으로 찾기')}<div class="bh">${C.chip('zNw',[['','전체'],['학교','학교'],['학과','학과'],['비교과','비교과'],['앱','앱 소식']],k)}${k==='앱'?'':C.chip('ntg',[['','모든 종류'],...ks.map(([t])=>[t,t])],kd)}</div>
 ${k==='앱'?AP.OWN.map((x,i)=>`<details class="z-fq" data-k="own${i}"><summary><b>${x[0]}</b></summary><p>${x[1]}</p></details>`).join(''):`<div class="nrs2">${l.slice((pg-1)*per,pg*per).map(n=>{const g=tg(n);return `<a class="nr ${S.read[n.id]?'rd':''}" href="${esc(n.url)}" target="_blank" rel="noopener" data-n="${n.id}"><i class="${g[2]}">${g[1]}</i><span><b>${esc(clean(n.title))}</b></span><time>${+n.day.slice(5,7)}월 ${+n.day.slice(8)}일</time></a>`}).join('')||'<p class="none">찾는 공지가 없어요.</p>'}</div>${pn>1?C.pages(pn,pg,'set:npg'):''}`}</section>`)};
A.ntg=t=>{U.ntg=t||'';U.npg=1;C.render(true)};
/* 학부 공지는 내 두 트랙의 학부 게시판만, 그중 내 트랙 게시판을 먼저 고른다. 두 학부면 반씩 담는다. 트랙이 없으면 단과대 게시판을 본다 */
const UB={컴퓨터공학부:[1974],기계전자공학부:[1551,1556,1557,1559,1560],산업시스템공학부:[1552],사회과학부:[1759,1762,1763,1764,1765,1767,1768],크리에이티브인문학부:[1980,1981,1982,1986,1987,1988,1989,1996],글로벌패션산업학부:[1734,1735,1744]},
 TBD=[[/영미/,1980,1982,1996],[/한국어교육/,1981],[/역사/,1986,1987],[/지식정보|디지털인문/,1988,1989],[/부동산/,1763],[/스마트도시/,1762],[/경제/,1767],[/공공행정|법&정책/,1768],[/국제무역/,1765],[/글로벌비즈니스/,1759],[/전자트랙/,1551],[/반도체/,1556,1557],[/기계시스템|AI로봇/,1559,1560],[/뷰티/,1743],[/문학문화콘텐츠/,1948],[/AI응용/,1943],[/융합보안/,1951],[/모빌리티/,1954]],
 CP={IT공과대학:['CSE','Engineering'],미래융합사회과학대학:['SclScn'],크리에이티브인문예술대학:['HmnArt'],디자인대학:['Design'],창의융합대학:['CreCon']};
const dept=()=>{const p=S.pair.filter(n=>T[n]),nw=l=>l.sort((a,b)=>a.day<b.day?1:-1);if(!p.length)return nw(BBS.filter(x=>CP[S.unit]?.includes(x.c))).slice(0,6);
 const mine=p.map(n=>{const o=(TBD.find(x=>x[0].test(n))||[]).slice(1),u=UB[T[n].unit]||[];return [nw(BBS.filter(x=>o.includes(x.b))),nw(BBS.filter(x=>u.includes(x.b)&&!o.includes(x.b)))].flat()}),r=[];for(let i=0;r.length<6&&i<60;i++)mine.forEach(l=>{const x=l[i];if(x&&r.length<6&&!r.includes(x))r.push(x)});return nw(r)};
const line=(url,k,tag,t,sub,d)=>`<a class="nr" href="${esc(url)}" target="_blank" rel="noopener"><i class="${k}">${tag}</i><span><b>${esc(clean(t))}</b>${sub?esc(sub):''}</span><time>${d}</time></a>`;
const news=()=>{const v=C.val('hNote2',S.mode==='job'?'취업':'학교'),l=v==='취업'?JOBS:v==='학부'?dept():allN().filter(n=>n.where==='학교'&&!HIRE.test(n.title)).slice(0,6);
 return `<section><header class="nh"><h2>학교 소식</h2>${C.chip('tab:hNote2',[['학교','학교'],['학부','학부'],['취업','취업']],v)}${v==='취업'?C.link(CR+'commu/notice','모두 보기').replace('<a','<a class="lk"'):lnk('noteAll:'+v,'모두 보기')}</header><div class="nrs">${l.map(n=>{const g=TAGS.find(x=>x[0].test(n.title));return line(n.url,g[2],g[1],n.title,'',`${+n.day.slice(5,7)}월 ${+n.day.slice(8)}일`)}).join('')||'<p class="none">아직 모아 둔 학부 공지가 없어요.</p>'}</div></section>`};
A.noteAll=v=>{U.nw=v==='학부'?'학과':'학교';U.nq='';U.npg=1;C.go('notices')};
/* 위 칸은 내 비교과, 새로 올라온 활동은 학교 소식에 둔다. 신청한 활동은 가상 학생이 신청했다고 본 예시이고, 날짜와 포인트는 실제 활동의 것이다 */
const SIGN=[[/AI와 법제도 특강/,'AI와 법제도 특강 4차'],[/HS-TED/,'2026학년도 HS-TED']];
const signed=()=>S.t<1?[]:SIGN.map(([r,n])=>{const p=C.openNow().find(p=>r.test(p.title));return p&&{n,url:p.url,day:p.run.slice(0,10),pt:p.points}}).filter(x=>x&&x.day>=DEMO).sort((a,b)=>a.day<b.day?-1:1);
const md=d=>`${d.slice(0,4)===DEMO.slice(0,4)?'':d.slice(0,4)+'년 '}${+d.slice(5,7)}월 ${+d.slice(8)}일`;
/* 신청·받음은 '시작'과 '+'만으로 알 수 있어 이름표를 두지 않는다. 앞에는 무슨 활동인지 보이는 그림을 둔다 */
const PIC=[[/법|행정/,'Classicalbuilding'],[/해커톤|코딩|개발/,'Laptop'],[/언론|방송/,'Camera'],[/칼럼|글쓰기|신문/,'Memo'],[/일러스트|디자인|포스터/,'Artistpalette'],[/기업|취업|채용|인턴|실습/,'Briefcase'],[/TED|창업|아이디어/,'Lightbulb'],[/진로/,'Compass'],[/학생회|동아리/,'School'],[/상담|멘토/,'Speechballoon'],[/AI|로봇/,'Robot'],[/어학|글로벌|유학생|토익/,'Globewithmeridians'],[/공모전|대회|수상/,'Star'],[/튜터링|독서|고시/,'Books'],[/자격/,'Scroll'],[/공연|무용|음악/,'Musicalnotes'],[/./,'Sparkles']];
const act=(tag,at,t,d,pt,g='')=>`<${tag} class="nr mi" ${at}>${C.pic(PIC.find(x=>x[0].test(t))[1],32)}<span><b>${esc(clean(t))}</b></span><time>${d}</time><em class="${g}">${pt}포인트</em></${tag}>`,out=u=>`href="${esc(u)}" target="_blank" rel="noopener"`;
const acts=(m=5)=>{const g=C.grad(false),d=g.points,N=g.pointsNeed,o=Math.max(0,N-d),k=7-S.t,up=signed(),got=S.acts.filter(a=>+a.points>0).sort((a,b)=>a.day<b.day?1:-1),end=C.SCHOOL.find(x=>x[1].includes('졸업인정 비교과')&&x[0]>=DEMO);
 /* 남은 양은 제목의 숫자로 충분하다(사용자 결정). 마지막 학기에만 놓치면 안 되는 마감을 적는다 */
 const say=o&&k<=0&&end?`<p>졸업인정 마감은 ${+end[0].slice(5,7)}월 ${+end[0].slice(8)}일이에요.</p>`:'';
 const r=[...up.map(x=>act('a',out(x.url),x.n,md(x.day)+' 시작',x.pt)),...got.map(a=>act('button',`data-a="actEdit:${a.id}"`,a.name,md(a.day),'+'+a.points,'g'))].slice(0,m),v=C.val('hAct',r.length?'my':'open'),own=S.pair[0]?S.pair.map(n=>T[n]?.unit):[S.unit],nw=v==='open'?C.openNow().filter(p=>p.open&&p.points).sort((a,b)=>own.some(u=>u&&b.by.includes(u))-own.some(u=>u&&a.by.includes(u))||(a.to<b.to?-1:1)).slice(0,m).map(p=>act('a',out(p.url),p.title,`${+p.to.slice(5,7)}월 ${+p.to.slice(8)}일까지`,p.points)):r;
 return `<section class="h-a"><header class="nh"><h2 class="pt">비교과 <b>${d}</b><span> / ${N}포인트</span></h2>${C.chip('tab:hAct',[['my','내 활동'],['open','모집 중']],v)}${lnk('go:act','활동 찾기')}</header>${say}${nw.length?`<div class="nrs">${nw.join('')}</div>`:'<p class="none">아직 신청한 활동이 없어요. 모집 중인 활동에서 골라 보세요.</p>'}</section>`};
C.homeActs=acts;C.actPic=t=>C.pic(PIC.find(x=>x[0].test(t))[1],34);C.cleanT=clean;C.homeRing=ring;C.homeDue={row,list};
const week=()=>{const s=H.first().replace(/h1>/g,'h2>');return s.slice(s.indexOf('<section>'),s.indexOf('<aside>'))};
/* 요일이 없는 과목은 시간표에 자리가 없으므로 있을 때만 한 줄로 알린다 */
const free=()=>{const l=C.now().filter(c=>!C.times(c.code).length);return l.length?`<p class="ol">정해진 시간 없이 듣는 과목 ${l.map(c=>`<button data-a="zStudy:${c.code}">${esc(nick(c))}</button>`).join('')}</p>`:''};
const card=(s,k='')=>`<div class="bx ${k}">${s}</div>`,bare=s=>card(s,'bare'),half=s=>card(s,'hf');
const end=()=>card(news(),'hf w')+card(tales(),'hf');
const below=m=>`<div class="hx">${{now:()=>card(due())+half(grad())+half(acts())+bare(plan())+end(),
 new:()=>C.space()+bare(plan())+card(week()+free())+card(due())+card(acts(6))+end(),
 job:()=>half(grad())+half(acts())+half(did())+half(cv())+card(jobs3())+card(week()+free())+card(due())+end()}[m]()}</div>`;
{const f=HV[26];HV[26]=(m,o)=>{const d=document.createElement('div');d.innerHTML=f(m,o);if(m==='now')d.querySelector('.m5-l .wt')?.insertAdjacentHTML('afterend',free());return d.querySelector('.m26').outerHTML+below(m)}}
/* 휴대폰에서는 4년 표가 옆으로 길어서 이번 학기부터 보이게 한다 */
{const f=C.after;C.after=(...a)=>{const r=f(...a),b=document.querySelector('.hx .bd'),n=b?.querySelector('.now');if(n&&b.scrollWidth>b.clientWidth+4)b.scrollLeft=n.offsetLeft-b.offsetLeft-28;return r}}
}
