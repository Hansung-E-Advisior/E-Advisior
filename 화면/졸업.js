// 졸업요건: 빈자리에 과목 조각이 채워지는 그림
{const {S,U,V,A,esc,credits,listOf,course,nick,eg}=C,lab=C.labOf;
// 영역 하나를 3학점 칸으로 늘어놓고, 들은 과목과 계획한 과목을 넣는다
const G=()=>{const d=C.grad(false).rows,a=C.grad(true).rows,o=[],g=(k,n,l)=>l.length&&o.push({k,n,l});const rows=a.map((r,i)=>({...r,i,gotNow:Math.min(r.need,d[i]?.got||0),all:Math.min(r.need,r.got)}));
  g('a',S.pair[0]?lab(S.pair[0]):'',rows.filter(r=>r.slot===0));g('b',S.pair[1]?lab(S.pair[1]):'',rows.filter(r=>r.slot===1));g('f',C.fixed()?'전공':'두 트랙',rows.filter(r=>r.group==='전공'));g('l','교양',rows.filter(r=>r.group==='교양'));g('f','자유롭게 듣는 과목',rows.filter(r=>r.group==='자유'));return o};C.gradG=G;
C.fills=()=>`<div class="fl">${G().map(g=>{const need=g.l.reduce((x,r)=>x+r.need,0),now=g.l.reduce((x,r)=>x+r.gotNow,0),all=g.l.reduce((x,r)=>x+r.all,0),n=Math.ceil(need/3);return `<button class="${g.k}" data-a="go:progress"><b>${esc(g.n)}</b><span class="cells">${Array.from({length:n},(_,i)=>`<i class="${now>=(i+1)*3||i===n-1&&now>=need?'on':all>=(i+1)*3||i===n-1&&all>=need?'pl':now>i*3?'hf':''}"></i>`).join('')}</span><em>${need-now>0?`${need-now}학점 남음`:'다 채움'}</em></button>`}).join('')}</div>`;
}
{const {S,U,V,A,F,esc,credits,listOf,course,nick,eg,termName,change,DEMO}=C,lab=C.labOf,lnk=C.lnk,sec=C.sec,G=C.gradG;
const two=()=>S.pair[0]&&S.pair[1];
/* 졸업까지 남은 것: 영역마다 통 하나. 들은 과목은 채워지고 빈자리는 눌러서 고른다 */
const inRow=(r,free)=>(free||r.codes).map(k=>({code:k,...course(k),...S.courses[k]})).sort((a,b)=>a.t-b.t);
/* 숫자는 홈과 같다: 이번 학기 과목까지 다 들었다고 보고 센다 */
const have=r=>Math.min(r.need,r.done+r.now),rest=r=>r.need-have(r);
const areaL=r=>{if(!r.areas)return '';const got=new Set(listOf(c=>c.s!=='miss'&&c.s!=='plan').map(c=>C.BOOK[c.code]?.area).filter(Boolean)),no=(C.AREAS||[]).map(a=>Array.isArray(a)?a[0]:a).filter(a=>!got.has(a)),n=Math.max(0,r.areas-got.size);return n&&no.length?`<p class="nar">${no.length<=n?'':`아래에서 ${n}개 영역을 더 들어야 해요`}${no.map(a=>`<span>${esc(a)}</span>`).join('')}</p>`:''};
const bin=g=>{const all=C.grad(true),used=new Set(all.rows.flatMap(r=>r.codes)),lf=g.l.reduce((x,r)=>x+rest(r),0);return `<section class="bx bin"><header><h2>${esc(g.n)}</h2><b>${lf>0?`${lf}학점 남음`:'다 채웠어요'}</b></header>${[...g.l].sort((x,y)=>!rest(x)-!rest(y)).map(r=>{const l=C.byHue(inRow(r,r.group==='자유'?listOf(c=>c.s!=='miss').map(c=>c.code).filter(c=>!used.has(c)):null)),hole=Math.max(0,r.need-r.all),full=!rest(r),over=r.group==='자유'?Math.max(0,r.got-credits(l)):0,
  body=`<div class="stk">${l.map(c=>C.tile(c,{more:c.s==='now'?'<i class="se">듣는 중</i>':c.s==='plan'?'<i class="se">계획</i>':''})).join('')}${over>0?`<p class="ovf">다른 영역에서 넘친 ${over}학점</p>`:''}${areaL(r)}${hole?`<button class="t hole" data-a="fillRow:${r.i}"><span>${hole}학점 고르기</span></button>`:''}</div>`;
  return `<details class="br" data-k="br${r.i}" ${full?'':'open'}><summary><b>${esc(r.name)}</b><span class="${full?'ok':''}"><b>${have(r)}</b> / ${r.need}</span></summary>${body}</details>`}).join('')}</section>`};
const sig=y=>JSON.stringify([y.t,y.one||y.pick,y.d]);
const works=()=>{const o=S.pair[0]?outs(S.pair,S.entry):[];if(o.length<2)return o;const com=o[0].list.filter(y=>o[1].list.some(z=>sig(z)===sig(y))&&!/캡스톤|작품/.test(y.t));const r=o.map(x=>({...x,list:x.list.filter(y=>!com.some(z=>sig(z)===sig(y)))}));if(com.length)r.push({name:'기본',both:1,list:com,ask:[]});return r};C.works=works;
const wdone=(x,i)=>(S.outs||{})[x.name+i],left2=()=>works().reduce((n,x)=>n+x.list.filter((_,i)=>!wdone(x,i)).length,0);
const cmp3=g=>{const R=(x,k)=>Math.min(x.need,Math.round(x.need*(S.t+1)/8*C.rnd(x.n+k,.8+k*.2,1.05+k*.15))),l=g.map(x=>({n:x.n,need:x.l.reduce((a,r)=>a+r.need,0),got:x.l.reduce((a,r)=>a+have(r),0)}));
  return `<div class="ncmp"><p><span></span><b>나</b><b>비슷한 학생</b><b>성적 상위 30%</b></p>${l.map(v=>`<p><span>${esc(v.n)}<small>${v.need}학점 중</small></span><b class="me">${v.got}</b><b>${R(v,0)}</b><b>${R(v,1)}</b></p>`).join('')}<p><span>평균 평점<small>4.5점 만점</small></span><b class="me">${C.gpa(listOf(c=>c.s==='done'))}</b><b>3.4</b><b>4.2</b></p></div>`};
V.progress=()=>{const d=C.grad(false),left=d.leftAfter,g=G();
  return C.pg('prog',`${C.head(left?`졸업까지 ${left}학점 남았어요`:(n=>n?`총 학점은 찼지만 ${n}개 영역이 남았어요`:'이번 학기로 졸업 학점을 모두 채워요')(g.flatMap(x=>x.l).filter(r=>rest(r)>0).length),d.now?`들은 ${d.done}학점에 이번 학기 ${d.now}학점을 더해 계산했어요.`:d.done?`지금까지 ${d.done}학점을 들었어요.`:'')}
  <div class="bins ovr" style="--n:${g.length}">${g.map(bin).join('')}</div>
  <div class="gx"><section class="bx hf">${C.homeActs()}</section>
  <section class="bx hf"><div class="bh"><h2>졸업작품·인증</h2>${lnk('go:works','모두 보기')}</div><div class="wl">${works().flatMap((x,j)=>x.list.map((y,i)=>wrow(x,y,i,j,1))).slice(0,5).join('')||'<p class="none">트랙을 고르면 나와요.</p>'}</div></section></div>
  <div class="gx"><section class="bx hf"><div class="bh"><h2>다른 학생은 어디까지 채웠을까요?</h2></div>${cmp3(g)}</section>${(x=>x?`<div class="bx hf snx">${x}</div>`:'')(C.seniorAsk())}</div>
  <p class="end">학교 졸업사정과 다를 수 있으니 마지막 학기에는 학과에 꼭 확인하세요. ${lnk('go:tel','학과 연락처')}</p>`)};
const WH=(x,j)=>x.both?'두 트랙 모두':esc(lab(x.name));
const wrow=(x,y,i,j,tag)=>{const on=wdone(x,i);return `<label class="wk2 ${on?'on':''}"><input type="checkbox" data-c="outDone:${x.name+i}" ${on?'checked':''}><span><b>${esc(y.t.replace('아래에서 하나 해내기','이 중에서 하나 하기'))}</b>${tag?`<small>${WH(x,j)}</small>`:''}${y.one||y.pick?`<small>${(y.one||y.pick).map(esc).join(', ')}${y.pick?' 가운데 고르기':' 중 하나'}</small>`:''}${!tag&&y.d?`<small>${esc(y.d)}</small>`:''}</span></label>`};
A.outDone=(id,v)=>{(S.outs??={})[id]=v;C.keep();C.render(true)};

/* 두 트랙 학점 나누기: 양쪽에 있는 과목을 가운데 두고 어느 쪽으로 셀지 고른다 */
const taken=()=>listOf(c=>c.s!=="miss").filter(c=>NAME[c.code]),both=()=>two()?taken().filter(c=>S.pair.every(n=>INDEX[n].has(c.code))):[];
const sum=i=>{const r=C.grad(true).rows.filter(r=>r.slot===i);return {need:r.reduce((a,x)=>a+x.need,0),got:r.reduce((a,x)=>a+Math.min(x.need,x.got),0),r}};
A.toSlot=(c,i)=>change('',()=>{S.force={...(S.force||{}),[c]:+i};C.fresh()});A.slotAuto=()=>change('남은 학점이 가장 적게 나눴어요',()=>{S.force={};C.fresh()});
V.split=()=>{if(!two())return C.pg('split',C.head('두 트랙을 고르면 학점을 나눠 볼 수 있어요','두 트랙에 다 있는 과목은 한쪽 학점으로만 인정돼요.','<button class="go" data-a="go:explore">트랙 찾기</button>'));
  const l=both(),s=[sum(0),sum(1)],at=c=>C.grad(true).rows.find(r=>r.slot!==undefined&&r.codes.includes(c))?.slot??-1,gap=s.reduce((a,x)=>a+x.need-x.got,0),f0=S.force;S.force={};C.fresh();const best=[sum(0),sum(1)].reduce((a,x)=>a+x.need-x.got,0);S.force=f0;C.fresh();
  const side=i=>`<section class="bx hf sd2"><div class="bh"><h2>${esc(lab(S.pair[i]))}</h2><p class="sd-n"><b>${s[i].got}</b> / ${s[i].need}학점</p></div><p class="nums">${s[i].r.map(r=>`<span>${r.name.replace('전공','')} <b>${Math.min(r.got,r.need)}</b> / ${r.need}</span>`).join('')}</p></section>`;
  return C.pg('split',`${C.head('겹치는 과목, 어느 트랙으로 인정받을까요?','한 과목은 한 트랙의 학점으로만 인정돼요. 누르면 위 숫자가 바로 바뀌어요.',gap>best?`<button class="go" data-a="slotAuto">가장 적게 듣도록 나누기</button>`:'')}
  <div class="gx ovr">${side(0)}${side(1)}</div>
  <section class="bx"><div class="bh"><h2>${gap?`전공 ${gap}학점을 더 들어야 해요`:'두 트랙 전공을 다 채워요'}</h2><span class="${gap>best?'warn':'okk'}">${gap>best?`다르게 나누면 ${best}학점까지 줄어요`:'지금이 가장 적게 듣는 방법이에요'}</span></div>
  <div class="sp2">${l.map(c=>{const i=at(c.code);return `<div><button class="cr-n" data-a="info:${c.code}"><b>${esc(nick(c))}</b><span>${INDEX[S.pair[i<0?0:i]].get(c.code).kind} ${c.credit}학점${c.s==='plan'?', 계획':c.s==='now'?', 듣는 중':''}</span></button><p class="seg">${[0,1].map(j=>`<button data-a="toSlot:${c.code}:${j}" aria-pressed="${i===j}" class="${'ab'[j]}">${esc(lab(S.pair[j]))}</button>`).join('')}</p></div>`}).join('')||'<p class="none">아직 겹치는 과목이 없어요.</p>'}</div></section>
  <section class="bx how2"><div class="bh"><h2>실제로 바꾸려면 1월 11일부터 13일까지 신청해요</h2>${C.link('https://info.hansung.ac.kr/','종합정보시스템 열기').replace('<a','<a class="go sm"')}</div><p>성적조회(누적)에서 과목을 고르고 ‘이수구분 변경’을 누르면 돼요.</p></section>`)};

/* 졸업작품·인증 */
V.works=()=>{const o=works();if(!o.length)return C.pg('works',C.head('트랙을 고르면 졸업작품과 인증이 정해져요','비교과 800점은 모든 학생이 채워야 해요.','<button class="go" data-a="go:explore">트랙 찾기</button>'));
  const n=left2(),cap=o.map(x=>x.list.filter(y=>/캡스톤|작품|종합설계|프로젝트|전시|출품/.test(y.t+(y.d||'')+(y.one||y.pick||[]).join())).map(y=>y.t)),caps=o.filter(x=>!x.both).map((x,i)=>[...INDEX[x.name].values()].filter(c=>/캡스톤|종합설계|졸업/.test(c.name))),sh=caps[1]?caps[0].filter(c=>INDEX[o[1].name].has(c.code)):[];
  const own=o.filter(x=>!x.both),U2=S.pair.map(n=>T[n]?.unit),is=(...k)=>k.every(q=>S.pair.some(n=>n?.includes(q)));
  /* 두 트랙 작품이 겹칠 때: 학교 공지로 확인한 조합만 답을 적고, 나머지는 학과에 묻게 한다(근거: docs/분석/외부조사.md) */
  const ans=own.length<2?null:U2[0]===U2[1]&&/컴퓨터/.test(U2[0]||'')?['졸업심사 서류는 하나만 내면 돼요','캡스톤디자인 과목은 두 트랙에서 하나씩, 둘 다 들어야 해요.']:is('서양화','영상')?['졸업전시 도록 하나로 두 트랙에 모두 낼 수 있어요','공모전 지원 같은 다른 요건은 트랙마다 따로 채워요.']:!cap.slice(0,2).every(c=>c.length)?['작품은 한 트랙에서만 내면 돼요','']:['작품 하나로 두 트랙을 채울 수 있는지는 학과마다 달라요','신청하기 전에 두 학과에 물어보세요.'];
  return C.pg('works',`${C.head(n?`졸업하려면 ${n}가지를 더 마쳐야 해요`:'졸업작품과 인증을 모두 마쳤어요','마친 것을 눌러 표시하세요.')}
  <div class="gx ovr">${o.map((x,j)=>`<section class="bx ${o.length>2?'hf nth3':'hf'}"><div class="bh"><h2>${WH(x,j)}</h2>${T[x.name]?.tel?`<a class="tel" href="tel:${esc(T[x.name].tel)}">${esc(T[x.name].tel)}</a>`:''}</div><div class="wl">${x.list.map((y,i)=>wrow(x,y,i,j)).join('')||'<p class="none">학교 자료에 적힌 요건이 없어요.</p>'}</div>${x.ask.length?`<p class="cap">학과에 확인할 것: ${x.ask.map(a=>esc(a.plan)).join(', ')}</p>`:''}</section>`).join('')}</div>
  ${ans?`<section class="bx how2"><div class="bh"><h2>${ans[0]}</h2>${lnk('go:tel','학과 연락처')}</div>${ans[1]?`<p>${ans[1]}</p>`:''}</section>`:''}`)};

/* 성적·이수내역 */
V.grades=()=>{const dn=listOf(c=>c.s==='done'),ts=[...Array(S.t+1).keys()],g=C.gpa(dn),k=C.val('gk','term'),mj=C.gpa(dn.filter(c=>NAME[c.code]));
  const by=k==='term'?ts.map(t=>{const l=C.byHue(listOf(c=>Math.floor(c.t)===t&&c.s!=='miss')),x=C.gpa(l.filter(c=>c.s==='done'));return [`${Math.floor(t/2)+1}학년 ${t%2+1}학기`,t===S.t?'듣는 중':`평점 ${x}`,l,x]}):['A+','A0','B+','B0','C+'].map(v=>{const l=C.byHue(dn.filter(c=>c.g===v));return [v,l.length?`${l.length}과목`:'없어요',l]});
  return C.pg('grades',`${C.head(dn.length?`평점 ${g}`:'아직 나온 성적이 없어요',dn.length?`전공 평점 ${mj}, 들은 학점 ${credits(dn)}`:'이번 학기가 끝나면 여기에 쌓여요.',`<span class="r">${lnk('outline','이수내역 인쇄하기')}${C.link('https://info.hansung.ac.kr/','공식 성적 보기').replace('<a','<a class="lk"')}</span>`)}
  <section class="bx"><div class="bh">${C.chip('tab:gk',[['term','학기별'],['mark','성적별']],k)}${C.tri()}</div><div class="bd gr" style="--n:${by.length}">${by.map(([n,s,l])=>`<section class="${s==='듣는 중'?'now':''}"><header><b>${n}</b><span>${s==='듣는 중'?'이번 학기':s}</span></header><div>${l.map(c=>C.tile(c,{more:c.g?`<i class="se">${c.g}</i>`:''})).join('')}</div></section>`).join('')}</div></section>
  <section class="bx"><div class="bh"><h2>영역별로 인정된 학점</h2>${lnk('go:progress','졸업까지 남은 것')}</div><div class="rows2">${C.grad(false).rows.map((r,i)=>`<button class="rw" data-a="detail:${i}:0"><b>${esc(C.rname(r))}</b><span><b>${Math.min(r.got,r.need)}</b> / ${r.need}</span></button>`).join('')}</div></section>`)};
A.detail=(i,all)=>{const r=C.grad(all==='1').rows[i],l=inRow(r);C.open(`<h2>${esc(C.rname(r))}</h2><p class="sub">${r.need}학점 중 ${Math.min(r.got,r.need)}학점</p><div class="stk">${l.map(c=>C.tile(c,{more:`<i class="se">${c.g||{now:'듣는 중',plan:'계획',done:''}[c.s]} ${c.credit}학점</i>`})).join('')||'<p class="none">다른 영역에서 넘친 학점이 여기에 들어가요.</p>'}</div>`)};
}
