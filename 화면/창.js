// 옆이나 아래에서 열리는 창: 이름 먼저, 꼭 필요한 것만 보이고 나머지는 접어 둔다
{const {S,U,V,A,esc,ic,course,nick,DEMO,termName,eg}=C,pic=C.pic,PF=C.pfParts,open=C.open,lnk=C.lnk;
const fold=(t,h,on)=>`<details class="fo" ${on?'open':''}><summary>${t}</summary><div>${h}</div></details>`,foot=(main,del)=>`<p class="err" id="err"></p><div class="ft1"><button class="btn main">${main}</button>${del||''}</div>`;
const radios=(name,l,cur)=>`<div class="rd1" role="radiogroup">${l.map(x=>{const [v,n,p]=Array.isArray(x)?x:[x,x];return `<label><input type="radio" name="${name}" value="${esc(v)}" ${v===cur?'checked':''}><span>${p?pic(p,30):''}${esc(n)}</span></label>`}).join('')}</div>`;
/* 일정 추가: 내 일정과 수업 할 일을 한 양식으로 */
const plan=(t,day)=>open(`<h2>${t.id?'일정 고치기':'일정 추가'}</h2><form data-f="todo" class="f1 ${t.code?'cs1':''}"><input type="hidden" name="id" value="${t.id||''}">
 <input class="big1" name="text" required maxlength="200" autofocus placeholder="무엇을 하나요?" aria-label="제목" value="${esc(t.text||'')}">
 ${C.field('날짜',`<input type="date" name="day" required value="${t.day||day}">`)}
 ${C.field('어디에 넣을까요?',C.sel('code',[['','내 일정'],...C.now().map(c=>[c.code,nick(c)])],t.code||'','data-c="tdCode"'))}
 <div class="kd">${radios('kind',[['과제','과제'],['평가','시험·발표'],['퀴즈','퀴즈'],['토론','토론']],['과제','평가','퀴즈','토론'].includes(t.kind)?t.kind:'과제')}</div>
 ${fold('시간 정하기',`<div class="tmr"><input type="time" name="from" aria-label="시작" value="${t.from||''}">부터<input type="time" name="to" aria-label="끝" value="${t.to||''}">까지</div>`,!!t.from)}
 ${foot('저장하기',t.id?`<button type="button" class="btn" data-a="todoDone:${t.id}">${t.done?'다시 남겨 두기':'다 했어요'}</button><button type="button" class="lk" data-a="todoDel:${t.id}">지우기</button>`:'')}</form>`);
A.todoNew=(code,k)=>plan({code,kind:k},U.day||DEMO);A.todoEdit=id=>plan(S.todos.find(t=>t.id===id));A.tdCode=v=>C.$('#modal form').classList.toggle('cs1',!!v);
/* 강의노트 */
const note=n=>open(`<h2>${n.id?'강의노트 고치기':'강의노트 쓰기'}</h2><form data-f="note" class="f1 nf"><input type="hidden" name="id" value="${n.id||''}"><input type="hidden" name="day" value="${n.day||DEMO}">
 <div class="nf-c">${C.sel('code',C.listOf(c=>c.s==='now'||c.s==='done').reverse().map(c=>[c.code,nick(c)+(c.s==='now'?'':` (${termName(c.t)})`)]),n.code,'aria-label="과목"')}${lnk('noteTodo','이 수업 할 일 넣기')}</div>
 <input class="big1" name="title" required maxlength="50" autofocus placeholder="제목" aria-label="제목" value="${esc(n.title||'')}">${C.editor('text',n.text)}
 <label class="fd"><span>파일 (이름만 저장돼요)</span><input type="file" name="file"></label>${n.file?`<p class="sub">지금 파일: ${esc(n.file)}</p>`:''}<p class="sub" id="saved"></p><div class="ft1"><button class="btn main">저장하기</button><button type="button" class="btn" data-a="noteTemp">쓰던 것 저장</button></div></form>`,'wide');
A.noteNew=code=>{const c=code||C.now()[0]?.code;c?note({code:c}):C.toast('이번 학기에 듣는 과목이 없어요')};A.noteEdit=id=>note(S.notes.find(n=>n.id===id));A.noteTodo=()=>{A.noteTemp();const c=C.$('#modal form').elements.code.value;C.render(true);A.todoNew(c)};
/* 활동 적기 */
const KP={프로그램:'Sparkles',학생활동:'Speechballoon',봉사:'Globewithmeridians',자격:'Scroll',어학:'Bluebook',수상:'Star',프로젝트:'Laptop','인턴·경력':'Briefcase',외부교육:'Books','해외연수·경험':'Worldmap'},KD=Object.keys(KP);
const act=a=>{const p=S.extra.filter(x=>!x.done),h=a.id?PF.hours({name:'',...a}):0,k=KD.includes(a.kind)?KD:[a.kind,...KD];open(`<h2>${a.id?'활동 고치기':'어떤 활동을 했나요?'}</h2><form data-f="act" class="f1"><input type="hidden" name="id" value="${a.id||''}">${radios('kind',k.map(x=>[x,x,KP[x]||'Pushpin']),a.kind)}
 <input class="big1" name="name" required maxlength="50" autofocus placeholder="활동 이름" aria-label="활동 이름" value="${esc(a.name||'')}">
 <div class="f2">${C.field('시작한 날',`<input type="date" name="day" required value="${a.day||DEMO}">`)}${C.field('끝난 날 (없으면 비워 두기)',`<input type="date" name="end" value="${a.end||''}">`)}</div>
 ${!a.id&&p.length?C.field('계획해 둔 활동이면 골라 주세요',C.sel('plan',[['','고르지 않기'],...p.map(x=>[x.id,x.name])],'','data-c="planPick"')):''}
 ${fold('기관, 장소, 점수 더 적기',`<div class="f2">${C.field('활동한 기관',`<input name="org" maxlength="30" value="${esc(a.org||'')}">`)}${C.field('장소',`<input name="place" maxlength="30" value="${esc(a.place||'')}">`)}${C.field('비교과 점수',`<input type="number" name="points" min="0" max="400" value="${a.points||0}">`)}${C.field('봉사 시간',`<input type="number" name="hours" min="0" max="999" value="${h}">`)}</div>`,!!a.id)}${foot('저장하기')}</form>`)};
A.actNew=k=>act({kind:k||'프로그램'});A.actEdit=id=>act(S.acts.find(a=>a.id===id));
A.planPick=v=>{const x=S.extra.find(e=>e.id===v),f=C.$('#modal form');if(x){f.elements.name.value=x.name;if(KD.includes(x.kind))f.elements.kind.value=x.kind}};
/* 무엇부터 할까 */
const GO={성적:['go:study','할 일 보기','Openbook'],비교과:['go:act','신청할 활동 보기','Star'],어학:['extraNew:어학','어학 계획 넣기','Bluebook'],핵심역량:['go:act','다른 활동 찾기','Sparkles'],학습활동:['actNew:학생활동','활동 적기','Speechballoon']};
A.diag=()=>{const m=PF.mine(),l=PF.AX.map((a,i)=>[a,Math.round((m[i]-PF.SIM[i])*10)/10]).sort((a,b)=>a[1]-b[1]);open(`<h2>이 순서로 해 보세요</h2><p class="sub">비슷한 선배와 차이가 큰 것부터예요.${eg}</p><div class="dg">${l.map(([a,d],i)=>`<div class="${i?'':'on'}">${pic(GO[a][2],i?46:72)}<div><h3>${a}</h3><p>${PF.TIP[a]}</p></div><button class="${i?'lk':'btn main'}" data-a="${GO[a][0]}">${GO[a][1]}</button></div>`).join('')}</div>`)};
A.howP=()=>open(`<h2>점수는 이렇게 매겨요</h2><p class="sub">한 항목은 5점까지예요.</p><dl class="hp">${[['성적','평점 2.5는 1점, 4.5는 5점'],['비교과','200점마다 1점'],['어학','시험 하나에 2점'],['핵심역량','활동 종류가 다양할수록 올라요'],['학습활동','동아리, 봉사, 수상, 프로젝트 하나에 1점']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`,'small');
A.quick=()=>open(`<h2>바로 하기</h2><div class="fq-o q2">${[['todoNew','일정 추가','Pushpin'],['noteNew','강의노트 쓰기','Memo'],['go:sim','시간표 짜기','Triangularruler'],['go:progress','남은 학점 보기','Graduationcap'],['go:act','비교과 찾기','Star'],['reportNew','이력서 만들기','Briefcase'],['qNew','질문하기','Speechballoon'],['go:alertset','받을 알림 고르기','Gear']].map(([a,t,p])=>`<button data-a="${a}">${pic(p,40)}<span>${t}</span></button>`).join('')}</div>`,'drop');
/* 입학한 곳 */
{const UP={크리에이티브인문학부:'Books',미래융합사회과학대학:'Classicalbuilding',글로벌패션산업학부:'Artistpalette',ICT디자인학부:'Paintbrush',IT공과대학:'Laptop',상상력인재학부:'Rocket'};
A.pickUnit=()=>open(`<h2>어디로 입학했나요?</h2><p class="sub">첫 번째 트랙은 입학한 곳에서 골라요. 나중에 바꿀 수 있어요.</p><div class="pu">${Object.entries(UP).filter(([u])=>C.UNITS[u]).map(([u,p])=>`<button data-a="startUnit:${u}">${pic(p,56)}<b>${u}</b><span>${u==='상상력인재학부'?'여러 학부 트랙에서 골라요':`트랙 ${C.UNITS[u].flatMap(g=>g[1]).filter(n=>n!=='창업트랙').length}개`}</span></button>`).join('')}</div><p class="sub">${lnk('setup','입학할 때 전공이 정해진 학과예요')}</p>`)}
/* 활동 계획 */
const PK=['프로그램','학생활동','어학','자격','외부교육','해외연수/경험','프로젝트'],PT=['특강·교육','상담','학과·학생 활동','취업','공모전·대회'];
A.extraNew=(k='프로그램',id='')=>{const x=S.extra.find(e=>e.id===id)||{},ty=U.ety||PT[0],P=k==='프로그램',l=P?C.openNow().filter(p=>p.open&&C.ptype(p)===ty):[];open(`<h2>${id?'활동 계획 고치기':'활동 계획 넣기'}</h2><div class="xt">${PK.map(n=>`<button aria-selected="${n===k}" data-a="extraNew:${n}:${id}">${n.replace('/경험','').replace('프로그램','학교 비교과')}</button>`).join('')}</div>
 <form data-f="extra" class="f1"><input type="hidden" name="kind" value="${k}"><input type="hidden" name="id" value="${id}"><input class="big1" name="name" ${P?'':'required'} maxlength="40" autofocus placeholder="${P?'활동 이름 (정하지 않았으면 비워 두기)':k==='어학'?'준비할 시험':k==='자격'?'자격증 이름':'활동 이름'}" aria-label="이름" value="${esc(x.name||'')}">
 ${C.field('언제 할까요?',C.sel('t',Array.from({length:Math.max(1,8-S.t)},(_,i)=>[S.t+i,termName(S.t+i)]),x.t))}${C.field('이 말이 들어간 신청이 열리면 알려 주기',`<input name="words" maxlength="60" ${P?'required':''} placeholder="특강, 인턴" value="${esc(x.words||'')}">`)}${foot('계획에 넣기')}</form>
 ${P?`<h3>지금 신청할 수 있어요</h3><div class="z-ch ch">${PT.map(n=>`<button aria-pressed="${n===ty}" data-a="ety:${n}:${id}">${n}</button>`).join('')}</div>${l.slice(0,6).map(p=>`<a class="z-nw" href="${esc(p.url)}" target="_blank" rel="noopener"><b>${esc(p.title)}</b><time>${+p.to.slice(5,7)}월 ${+p.to.slice(8)}일까지</time></a>`).join('')||'<p class="none">지금 열린 것이 없어요.</p>'}`:''}`)};
A.ety=(n,id)=>{U.ety=n;A.extraNew('프로그램',id)};
const oE=C.F.extra;C.F.extra=o=>{if(!o.name?.trim())delete o.name;oE(o)};
{const r=C.recs;C.recs=(t,m)=>{const l=r(t,m);return l.length||S.pair[0]?l:C.more(t,[]).lib.filter(x=>!S.courses[x.code])}}
}
