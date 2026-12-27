// 트랙 조합 비교: 트랙을 고르기 전인 1학년이 두 조합을 골랐을 때 달라지는 점을 교육과정표와 졸업 조건으로 계산해 보여 준다.
// 적성이나 취업 결과를 맞히지 않는다. S.pair는 건드리지 않고 관심 트랙(S.wish)과 계획만 바꾼다.
// 근거: 2026-2 학업이수가이드 PDF 39~40쪽(트랙 선택·변경, 컴퓨터공학부 자격 요건, 창의융합대학 인원 제한)
{const {S,A,U,esc,open,close,change,listOf,termName,table,AN}=C;
const {V,keep,render}=C,CS={'모바일소프트웨어트랙':'컴퓨터프로그래밍','빅데이터트랙':'컴퓨터프로그래밍','디지털콘텐츠·가상현실트랙':'웹프로그래밍기초','웹공학트랙':'웹프로그래밍기초'};
C.CSREQ=CS;
C.mixOk=()=>!S.pair[0]&&!C.fixed();
const unit=n=>T[n].unit==='(학과)'?T[n].college:T[n].unit;
const nm=p=>p.map(short).join(' + ');
const plan=p=>{const done=listOf(c=>c.s!=='miss'&&c.t<=S.t&&NAME[c.code]).map(c=>({code:c.code,t:Math.floor(c.t)})),pins=Object.fromEntries(listOf(c=>c.s==='plan'&&!c.mix&&NAME[c.code]).map(c=>[c.code,Math.floor(c.t)]));return build({pair:p,entry:S.entry,now:S.t+1,done,pins,auto:true})};
const at=(p,t)=>new Set(p.flatMap(n=>C.trackRows(n,t).map(r=>r.code)));
const firstDiff=(a,b)=>{for(let t=0;t<8;t++){const x=at(a,t),y=at(b,t);if(x.size!==y.size||[...x].some(c=>!y.has(c)))return t}return 8};
// p로 t학기까지 들은 뒤 q로 바꾸면: q의 교육과정표에도 있는 과목과 없는 과목
C.mixSwap=(p,q,t)=>{const got=plan(p).items.filter(x=>x.t<=t),keep=got.filter(x=>q.some(n=>INDEX[n].has(x.code))),lose=got.filter(x=>!keep.includes(x)),b=build({pair:q,entry:S.entry,now:t+1,done:got.map(x=>({code:x.code,t:x.t})),auto:true}),sum=l=>l.reduce((a,x)=>a+x.credit,0);
  return {got:sum(got),keep:sum(keep),lose,lost:sum(lose),b,move:unit(p[0])!==unit(p[1])&&!q.some(n=>unit(n)===unit(p[0]))}};
C.mixPlanOf=plan;C.mixDiff=firstDiff;
const fit=b=>b.lack.length?`<span class="red">${b.lack.map(x=>`${esc(short(x.name))} ${x.need}학점`).join(', ')}은 채울 과목을 자료에서 찾지 못해 계산할 수 없어요.</span>`:b.end>8?`<span class="red">전공을 다 채우려면 ${b.end}학기가 필요해요.</span>`:'8학기 안에 전공 78학점을 채울 수 있어요.';
const conds=ps=>{const n=[...new Set(ps.flat())],o=[],cs=n.filter(x=>CS[x]);
  if(cs.length&&S.entry>=2023)o.push(...[...new Set(cs.map(x=>CS[x]))].map(c=>`<b>${c}</b> 성적이 <b>B0 이상</b>이어야 ${cs.filter(x=>CS[x]===c).map(x=>esc(short(x))).join(', ')} 트랙을 고를 수 있어요.`));
  const lim=n.filter(x=>T[x].college==='창의융합대학'&&x!=='창업트랙');if(lim.length)o.push(`${lim.map(esc).join(', ')}는 다른 모집단위 학생을 뽑는 인원이 정해져 있어요(모집 인원의 30% 이내).`);
  if(n.includes('창업트랙'))o.push('창업트랙은 두 번째 트랙으로만 고를 수 있어요.');
  o.push('두 트랙 가운데 하나는 입학한 모집단위 안에서 골라야 해요. 주간과 야간은 고를 수 있는 트랙이 달라요.');return o};
C.mixConds=conds;
C.fillPlan=p=>{const b=plan(p);close();change(`${nm(p)} 조합으로 계획을 채웠어요`,()=>{Object.keys(S.courses).forEach(c=>{if(S.courses[c].mix)delete S.courses[c]});S.wish=[...p];b.items.filter(x=>!x.done&&!x.pin&&x.t<8).forEach(x=>{if(!S.courses[x.code]||S.courses[x.code].s==='miss')S.courses[x.code]={t:x.t,s:'plan',mix:1}})});C.go('plan')};
/* ---------- 비교 화면 #vs/34-37_34-35 ----------
   그림으로 고르고, 질문마다 큰 답을 좌우 같은 줄에 놓는다. 같은 것은 한 줄로 합치고 자세한 것은 눌렀을 때 보인다. */
const tk=n=>`<span class="${C.trackCls(n)}">${esc(short(n))}</span>`,fix=x=>x.replace(/^Ios/,'iOS ');
const covered=(q,c)=>q.some(n=>INDEX[n].has(c)||(SAME[c]||[]).some(x=>INDEX[n].has(x)));
// p에는 있고 q에는 없는 전공 과목. 전공필수 먼저, 두 트랙이 번갈아 나오게 한다.
const extra=(p,q)=>{const seen=new Set(),ls=p.map(n=>[...INDEX[n].values()].filter(c=>!covered(q,c.code)&&!/캡스톤|IPP/.test(c.name)&&!seen.has(c.code)&&seen.add(c.code)).map(c=>({...c,n,t:Math.min(...Object.values(c.sems))})).sort((x,y)=>(y.kind==='전공필수')-(x.kind==='전공필수')||x.t-y.t)),o=[];for(let i=0;i<Math.max(...ls.map(l=>l.length));i++)ls.forEach(l=>l[i]&&o.push(l[i]));return o};
// p에서는 전공필수인데 q에서는 아닌 과목. 두 조합에 다 있어도 필수 여부가 다르면 여기에 나온다.
const must=(p,q)=>{const R=l=>[...new Map(l.flatMap(n=>[...INDEX[n].values()].filter(c=>c.kind==='전공필수')).map(c=>[c.code,c])).values()],o=R(q).map(c=>c.code);return R(p).filter(c=>!o.includes(c.code)&&!(SAME[c.code]||[]).some(x=>o.includes(x))).sort((x,y)=>Math.min(...Object.values(x.sems))-Math.min(...Object.values(y.sems)))};
const course1=c=>`<li><button data-a="info:${c.code}"><b>${esc(fix(c.name))}</b>${C.whyOf(c.code)?`<span>${esc(C.whyOf(c.code).h)}</span>`:''}</button></li>`;
const courses=l=>l.length?`<ul class="vc">${l.slice(0,3).map(course1).join('')}</ul>${l.length>3?`<details data-k="vc${l[0].code}"><summary>${l.length-3}개 더 보기</summary><ul class="vc">${l.slice(3).map(course1).join('')}</ul></details>`:''}`:'<p class="vbig">따로 없어요</p>';
const base=n=>{const l=[...INDEX[n].values()].filter(c=>c.kind==='전공기초'),q=S.entry>=2023&&CS[n],w=q?l.filter(c=>c.name===q):l,on=w.find(c=>S.courses[c.code]&&S.courses[c.code].s!=='miss');return {key:w.map(c=>c.name).join()+(q||''),html:!w.length?`<p class="vbig">학과에 확인하세요</p><p>${tk(n)} 전공기초를 학교 자료에서 찾지 못했어요.</p>`:`<p class="vbig">${w.slice(0,3).map(c=>esc(fix(c.name))).join(' 또는 ')}${w.length>3?` 등 ${w.length}과목 중 하나`:''}</p><p>${q?'B0 이상이어야 해요. ':'전공기초 3학점이에요. '}${on?`<em class="vok">✓ ${S.courses[on.code].s==='done'?'들었어요':S.courses[on.code].s==='now'?'지금 듣는 중':'계획에 있어요'}</em>`:'<em class="vno">아직 안 들었어요</em>'}</p>`}};
const bases=p=>[...new Map(p.map(base).map(x=>[x.key,x])).values()];
const needs=p=>{const m=new Map(),add=(k,x,n)=>m.has(k)?m.get(k).ns.push(n):m.set(k,{...x,ns:[n]});outs(p,S.entry).forEach(o=>{o.list.forEach(x=>add(JSON.stringify([x.t,x.one||x.pick,x.d]),{t:x.t,d:[(x.one||x.pick||[]).join(' / '),x.d].filter(Boolean)},o.name));o.ask.forEach(a=>add('?'+a.plan,{t:'학과에 확인할 것',d:[a.plan+(a.tel?` (${a.tel})`:'')]},o.name))});return m};
const need1=all=>x=>`<li><b>${esc(x.t)}</b>${x.d.map(d=>`<span>${esc(d)}</span>`).join('')}${x.ns.length<all?`<small>${x.ns.map(tk).join(' ')}</small>`:''}</li>`,needL=(l,all=99)=>l.length?`<ul class="vn">${l.map(need1(all)).join('')}</ul>`:'<p class="vbig">더 해야 할 것이 없어요</p>';
C.comboNeeds=p=>needL([...needs(p).values()],2);
const row=(q,a,b)=>`<section class="vr"><h2>${q}</h2><div class="vr2${b===undefined?' solo':''}"><div>${a}</div>${b===undefined?'':`<div>${b}</div>`}</div></section>`;
const swap=(p,q)=>{const r=C.mixSwap(p,q,U.vt||3);return `<p>${esc(nm(q))}${C.jo(short(q[1]),'으로','로')} 바꾸면</p><p class="vbig">${r.got}학점 중 <b>${r.keep}학점</b> 그대로</p><span class="vbar" aria-hidden="true"><i style="width:${r.got?r.keep/r.got*100:0}%"></i></span>${r.lost?`<details data-k="vl${p.join()}"><summary>${r.lost}학점은 전공에서 빠져요</summary><p>${r.lose.map(c=>esc(fix(c.name))).join(', ')}</p><p>빠진 과목은 전공이 아닌 일반선택 학점이 돼요.</p></details>`:'<p>잃는 전공 학점이 없어요.</p>'}${r.b.lack.length?`<p>${fit(r.b)}</p>`:r.b.end>8?`<p class="vno">바꾼 뒤 졸업까지 모두 ${r.b.end}학기가 필요해요.</p>`:''}${r.move?'<p class="vno">소속이 바뀌는 조합이라 전부(과) 선발을 따로 거쳐야 할 수 있어요.</p>':''}`};
const slot=(p,i,ids)=>p?`<div class="vs1">${C.comboArt(p)}${C.comboHas(p)?`<h2>${esc(C.comboTitle(p))}</h2>`:''}${C.comboNames(p)}<button class="vch" data-a="vsOut:${i}">다른 조합으로 바꾸기</button></div>`:`<div class="vs1 vs0${ids[1-i]||!i?' on':''}"><span>${i+1}</span><p>${ids[1-i]||!i?'아래에서 골라 주세요':'그다음에 하나 더 골라요'}</p></div>`;
const two=a=>{const x=String(a||'').split('_').map(C.comboParse);return [x[0]||null,x[1]||null]},idf=l=>l.map(p=>p?C.comboId(p):'').join('_');
V.vs=a=>{if(!C.mixOk())return '<div class="combo"><h1>이미 전공이 정해졌어요</h1><p class="lead">조합 비교는 트랙을 고르기 전에 쓰는 화면이에요.</p><p style="margin-top:20px"><button class="btn main" data-a="go:combo">트랙 조합 보기</button></p></div>';
  const [p,q]=U.vs=two(a),ids=[p,q],full=p&&q;
  let h=`<div class="combo cmpv"><h1>${full?'두 조합, 이게 달라요':p||q?'무엇과 비교할까요?':'비교할 조합을 두 개 골라요'}</h1>`;
  if(full){const d=firstDiff(p,q);h+=`<p class="lead">${d===8?'권장 과목이 끝까지 같아요.':d<2?'1학년 때 듣는 과목부터 달라요.':`${termName(d-1)}까지는 같은 과목을 들어요. ${termName(d)}부터 갈라져요.`}</p>`}
  h+=`<div class="vs2">${ids.map((x,i)=>slot(x,i,ids)).join('')}</div>`;
  if(!full)return h+`<div class="vpk">${C.comboGrid('vsPick',p||q)}</div></div>`;
  const com=p.filter(n=>q.includes(n)),A1=bases(p),B1=bases(q),sameBase=A1.map(x=>x.key).sort().join('|')===B1.map(x=>x.key).sort().join('|'),j=l=>l.map(x=>x.html).join(''),na=needs(p),nb=needs(q),oa=[...na].filter(x=>!nb.has(x[0])).map(x=>x[1]),ob=[...nb].filter(x=>!na.has(x[0])).map(x=>x[1]),both=[...na].filter(x=>nb.has(x[0])).map(([k,x])=>({...x,ns:[...new Set([...x.ns,...nb.get(k).ns])]}));
  h+=`<div class="vst" aria-hidden="true"><div>${ids.map(x=>`<div>${C.comboNames(x)}</div>`).join('')}</div></div>`;
  h+=row('여기서만 전공필수',courses(must(p,q)),courses(must(q,p)))+row('여기에만 있는 다른 전공과목',courses(extra(p,q).filter(c=>c.kind!=='전공필수')),courses(extra(q,p).filter(c=>c.kind!=='전공필수')))+(com.length?`<p class="vsame">${com.map(tk).join(', ')} 수업은 두 조합에서 똑같이 들어요.</p>`:'');
  h+=sameBase?row('1학년 때 들어 둘 과목',`<p class="vtag">둘 다 같아요</p>${j(A1)}`):row('1학년 때 들어 둘 과목',j(A1),j(B1));
  h+=oa.length||ob.length?row('졸업하려면 더 해야 하는 것',needL(oa),needL(ob)):row('졸업하려면 더 해야 하는 것',`<p class="vtag">둘 다 같아요</p>${needL(both,new Set([...p,...q]).size)}`);
  h+=(oa.length||ob.length)&&both.length?`<details class="vmore" data-k="vb"><summary>둘 다 해야 하는 것 ${both.length}가지</summary>${needL(both)}</details>`:'';
  h+=`<p class="vsame">130학점과 비교과 800점은 어떤 조합이든 같아요.</p>`;
  h+=`<section class="vr"><h2>도중에 마음이 바뀌면</h2><div class="cbf vt" role="group" aria-label="바꾸는 때">${[2,3,4,5,6].map(t=>`<button class="tc-파" aria-pressed="${(U.vt||3)===t}" data-a="vsAt:${t}">${termName(t)} 마치고</button>`).join('')}</div><div class="vr2"><div>${swap(p,q)}</div><div>${swap(q,p)}</div></div></section>`;
  const c=conds(ids).filter(x=>!/성적이/.test(x));
  h+=`<div class="vgo">${ids.map(x=>`<button class="btn main" data-a="cbPlan:${C.comboId(x)}">이 조합으로 계획 채워 보기</button>`).join('')}</div><details class="vmore" data-k="vq"><summary>신청하기 전에 확인할 것</summary><ul class="cbr">${c.map(x=>`<li>${x}</li>`).join('')}<li>트랙은 3~7학기 재학생이 바꿀 수 있어요. 들은 과목이 인정되는지는 학과에 확인하세요.</li><li>2026학년도 2학기 학업이수가이드 37~38쪽 기준이에요. 신청할 때 학사공지를 다시 보세요.</li><li>계획을 채워도 트랙이 신청되는 것은 아니에요.</li></ul></details>`;
  return h+'</div>'};
A.vsPick=id=>{const l=U.vs||[null,null],n=C.comboParse(id);if(l.some(x=>x&&[...x].sort().join()===[...n].sort().join()))return C.toast('이미 고른 조합이에요');l[l[0]?1:0]=n;U.cf='';C.go('vs',idf(l))};
A.vsOut=i=>{const l=[...U.vs];l[+i]=null;C.go('vs',idf(l))};
// 그림이 화면 밖으로 나가면 위 막대 아래에 조합 이름을 붙여 둔다
addEventListener('scroll',()=>{const e=document.querySelector('.vst');if(e)e.classList.toggle('on',document.querySelector('.vs2').getBoundingClientRect().bottom<130)},{passive:true});
A.vsAt=t=>{U.vt=+t;render(true)};
// 관심 조합이 있으면 첫 칸에 넣고 시작한다
A.mixOpen=()=>{close();const w=S.wish||[];C.go('vs',w.length===2&&C.comboParse(C.comboId(w))?C.comboId(w)+'_':'')};
}
