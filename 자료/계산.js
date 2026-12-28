// 화면과 무관한 계산. 나중에 앱에서도 그대로 쓴다.
const T=window.HSU.tracks,SEC=window.HSU.sections,SAME=window.HSU.same;
const short=n=>n.replace(/트랙$/,'');
const GOAL={total:130,base:3,must:15,pick:21,track:39,liberal:31,points:800},ASK='전필·전선 확인 필요';
/* 졸업 기준: 학업이수가이드 2026-2의 인쇄 14~29쪽. 화면은 숫자를 직접 적지 않고 여기서만 가져간다.
   way: 'pair' 트랙 두 개(융합전공Ⅰ), 'deep' 한 전공 깊게(심화전공), 'minor' 전공과 부전공(융합전공Ⅱ) */
const RULE={
  total:e=>e<=2015?140:130, points:e=>e<=2015?0:800,
  way:(pair,way)=>pair.filter(Boolean).length<2?'deep':way==='minor'?'minor':'pair',
  major(entry,pair,way,i){
    const w=RULE.way(pair,way),one=pair.filter(Boolean)[0];
    // 16학번 이전은 이수구분과 상관없이 전공 학점만 채운다
    if(entry<=2016)return {base:0,must:0,pick:w==='deep'?78:w==='minor'?(i?21:57):39};
    if(w==='deep')return T[one]?.college==='창의융합대학'?{base:3,must:21,pick:54}:{base:3,must:15,pick:60};
    if(w==='minor')return i?{base:3,must:12,pick:6}:{base:3,must:15,pick:39};
    // 두 트랙의 전공기초가 같은 과목이면 한쪽만 전공기초로 인정되고, 다른 쪽은 전공선택으로 채운다
    return sharedPair(pair)&&i?{base:0,must:15,pick:24}:{base:3,must:15,pick:21}},
  // 교양: [이름, 학점, 고르게 들어야 하는 영역 수]
  liberal:e=>e>=2024?[['교양필수',13],['선택필수교양',15,4],['일반교양',3]]:e>=2019?[['교양필수',10],['선택필수교양',9,3],['일반교양',9]]
    :e>=2017?[['교양필수',16],['일반교양',6]]:e===2016?[['교양필수',12],['일반교양',12]]:e>=2010?[['교양필수',10],['일반교양',12]]:[['교양필수',12],['일반교양',12]],
  // 모두가 듣는 교양필수 과목
  must:(e,unit)=>e>=2024?['q1','q2','q3','q4',e>=2025&&unit==='상상력인재학부'?'q6':'q5']:['q1','q2','q3','q4']};
const sharedPair=p=>p[1]&&window.HSU.shared.some(s=>p.every(t=>s.includes(t)));
const INDEX={};
for(const n in T){const m=INDEX[n]=new Map();
  for(const c of T[n].courses){if(!c.credit||(!c.year&&!c.anyYear))continue;
    if(!m.has(c.code))m.set(c.code,{code:c.code,name:c.name,kind:c.kind,credit:c.credit,check:c.check,sems:{}});
    const e=m.get(c.code),r=c.anyYear?2+c.sem-1:(c.year-1)*2+c.sem-1;e.sems[c.sem]=Math.min(e.sems[c.sem]??99,r)}}
const NAME={};for(const n in INDEX)for(const c of INDEX[n].values())NAME[c.code]??=c;
const clash=(code,used)=>used.has(code)||(SAME[code]||[]).some(x=>used.has(x));
// 이 학기에 이 과목을 들을 수 있는가: 열리는 학기이고 권장 학년 이후
const openAt=(c,t)=>c.sems[t%2+1]!==undefined&&t>=c.sems[t%2+1];

/* 들은 과목(done)은 그대로 두고, 남은 전공을 now 학기부터 채운다.
   pins {코드:학기}는 학생이 직접 정한 것, skip은 뺀 것. 8학기로 모자라면 학기를 늘린다. */
function build({pair,now=0,done=[],pins={},skip=[],entry=2026,auto=true,way},variant=0){
  const P=pair.filter(Boolean),MAX=14,load=Array(MAX).fill(0),used=new Set(),items=[];
  const got=P.map(()=>({base:0,must:0,pick:0}));
  const goals=P.map((n,i)=>RULE.major(entry,pair,way,i)),goal=i=>goals[i],sumOf=i=>goals[i].base+goals[i].must+goals[i].pick;
  const bucketOf=(c,i)=>c.kind==='전공기초'&&got[i].base<goal(i).base?'base':c.kind==='전공필수'&&got[i].must<goal(i).must?'must':'pick';
  const add=(c,i,t,extra={})=>{const b=extra.b||bucketOf(c,i);used.add(c.code);load[t]+=c.credit;if(i>=0)got[i][b]+=c.credit;
    items.push({code:c.code,name:c.name,credit:c.credit,kind:c.kind,ask:!!c.check||c.kind===ASK||!!extra.ask,slot:i,t,...extra})};
  // 두 트랙에 다 있는 과목은 아직 더 필요한 쪽에 넣는다. 학점은 한쪽만 인정된다.
  const slotFor=code=>{const can=P.map((n,i)=>i).filter(i=>INDEX[n_(i)].has(code));
    return can.sort((a,b)=>{const need=i=>{const c=INDEX[n_(i)].get(code);return (c.kind==='전공필수'&&got[i].must<goal(i).must?100:0)+sumOf(i)-got[i].base-got[i].must-got[i].pick};return need(b)-need(a)})[0]};
  const n_=i=>P[i];
  for(const d of [...done].sort((a,b)=>a.t-b.t)){const i=slotFor(d.code);
    if(i===undefined){const c=NAME[d.code];if(c)add(c,-1,d.t,{done:true,b:'free'})}else add(INDEX[P[i]].get(d.code),i,d.t,{done:true})}
  for(const [code,t] of Object.entries(pins)){if(t<now||used.has(code))continue;const i=slotFor(code);if(i!==undefined)add(INDEX[P[i]].get(code),i,t,{pin:true});else if(NAME[code])add(NAME[code],-1,t,{pin:true,b:'free'})}
  if(!auto){
    // 학생이 고른 것만 센다. 두 트랙에 다 있는 과목은 모자란 학점이 가장 적어지는 쪽에 넣는다.
    const kind=(x,i)=>INDEX[P[i]].get(x.code).kind;
    const count=()=>{const g=P.map(()=>({base:0,must:0,pick:0}));
      for(const x of items){if(x.slot<0)continue;const i=x.slot,k=kind(x,i),b=k==='전공기초'&&g[i].base<goal(i).base?'base':k==='전공필수'&&g[i].must<goal(i).must?'must':'pick';g[i][b]+=x.credit}
      return {g,n:g.reduce((a,v,i)=>a+['base','must','pick'].reduce((s,b)=>s+Math.max(0,goal(i)[b]-v[b]),0),0)}};
    const FC=(typeof window!=='undefined'&&window.C?.S.force)||{};items.forEach(x=>{if(FC[x.code]!==undefined&&P.length>1&&P.every(n=>INDEX[n].has(x.code)))x.slot=FC[x.code]});
    const both=items.filter(x=>P.length>1&&FC[x.code]===undefined&&P.every(n=>INDEX[n].has(x.code)));let cur=count();
    for(let go=true;go;){go=false;
      const trials=[...both.map(x=>[x]),...both.flatMap((x,i)=>both.slice(i+1).filter(y=>y.slot!==x.slot).map(y=>[x,y]))];
      for(const l of trials){l.forEach(x=>x.slot=1-x.slot);const c=count();if(c.n<cur.n){cur=c;go=true;break}l.forEach(x=>x.slot=1-x.slot)}}
    items.forEach(x=>{if(x.slot>=0){const c=INDEX[P[x.slot]].get(x.code);x.kind=c.kind;x.ask=!!c.check||c.kind===ASK}});
    P.forEach((n,i)=>got[i]=cur.g[i]);
  }else{
  const spots=c=>{const o=[];for(let t=now;t<MAX;t++)if(openAt(c,t))o.push(t);return o};
  const put=(c,i,b,cap,last,ask)=>{
    const s=spots(c).filter(t=>t<=last&&load[t]+c.credit<=cap);if(!s.length)return false;
    // 필수는 권장 학기를 지키고, 선택은 가벼운 학기로 옮겨도 된다.
    const rec=t=>c.sems[t%2+1],w=c.kind==='전공필수'?6:2;s.sort((x,y)=>(load[x]+w*(x-rec(x)))-(load[y]+w*(y-rec(y)))||x-y);
    add(c,i,s[0],{b,...(ask?{ask}:{})});return true};
  const fill=(kinds,b,cap,last,ask=false)=>{let go=true;while(go){go=false;P.forEach((n,i)=>{
    if(got[i][b]>=goal(i)[b])return;
    const l=[...INDEX[n].values()].filter(c=>kinds.includes(c.kind)&&!clash(c.code,used)&&!skip.includes(c.code)&&(ask||!c.check));
    const best=c=>{const s=spots(c).filter(t=>t<=last);return s.length?Math.min(...s.map(t=>load[t]+2*(t-c.sems[t%2+1]))):999};
    const first=c=>Math.min(...Object.values(c.sems));
    if(variant&&b==='pick')l.reverse();
    // 인턴십·현장실습처럼 따로 신청하는 과목은 다른 과목이 없을 때만 넣는다.
    const odd=c=>/IPP|인턴십|현장실습|현장학습|기업연계|집중이수/.test(c.name)?1:0;
    l.sort((x,y)=>odd(x)-odd(y)||(b==='must'?first(x)-first(y):variant?0:best(x)-best(y)||first(x)-first(y)));
    for(const c of l)if(put(c,i,b,cap,last,ask)){go=true;break}})}};
  // 8학기 안에서 15학점, 18학점 순으로 넓히고 그래도 안 되면 학기를 늘린다.
  const steps=[[15,7],[18,7],[18,9],[18,MAX-1]];
  P.forEach((n,i)=>{if(got[i].base>=goal(i).base)return;const c=[...INDEX[n].values()].filter(c=>c.kind==='전공기초'&&!clash(c.code,used))[0];
    if(c)steps.some(([cap,last])=>put(c,i,'base',cap,last,false))});
  // 졸업 조건에 적힌 캡스톤 같은 과목은 다른 과목보다 먼저 넣는다.
  P.forEach((n,i)=>OUT[n]({entry,slot:pair.indexOf(n),both:pair}).filter(x=>x.c).forEach(x=>{
    if(items.some(c=>x.c.test(c.name)&&INDEX[n].has(c.code)))return;
    const l=[...INDEX[n].values()].filter(c=>x.c.test(c.name)&&!clash(c.code,used)&&!skip.includes(c.code)).sort((a,b)=>(a.kind==='전공필수'?0:1)-(b.kind==='전공필수'?0:1)||Math.min(...Object.values(a.sems))-Math.min(...Object.values(b.sems)));
    for(const [cap,last] of steps)for(const c of l)if(put(c,i,bucketOf(c,i),cap,last,!!c.check))return}));
  for(const [cap,last] of steps)fill(['전공필수'],'must',cap,last);
  for(const [cap,last] of steps.slice(0,2))fill(['전공필수'],'must',cap,last,true);
  for(const [cap,last] of steps.slice(0,2))fill(['전공선택'],'pick',cap,last);
  fill([ASK,'전공필수','전공선택'],'pick',18,7,true);
  for(const [cap,last] of steps.slice(2))fill(['전공선택',ASK,'전공필수'],'pick',cap,last,true);
  }
  const need=P.map((n,i)=>['base','must','pick'].reduce((s,b)=>s+Math.max(0,goal(i)[b]-got[i][b]),0));
  const end=Math.max(8,...items.map(x=>x.t+1)),terms=Array.from({length:end},(_,t)=>items.filter(x=>x.t===t));
  const other=Array(end).fill(0);let rest=Math.max(0,RULE.total(entry)-items.reduce((a,c)=>a+c.credit,0));
  while(rest>0){const t=other.map((v,i)=>[v+load[i],i]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0][1],k=Math.min(3,rest);other[t]+=k;rest-=k}
  const lack=P.map((n,i)=>({name:n,need:sumOf(i)-got[i].base-got[i].must-got[i].pick})).filter(x=>x.need>0);
  return {pair,need,goal:P.map((n,i)=>goal(i)),items,terms,other,load:load.slice(0,end),end,got,lack,left:items.filter(x=>!x.done),free:items.filter(x=>x.slot<0)};
}

// 2026학년도 시간표에서 겹치지 않는 분반 조합을 찾는다.
function timetable(list,t){
  const sem=t%2+1,rows=list.map(c=>({c,s:(SEC[c.code]?.[sem]||[]).slice().sort((a,b)=>late(a)-late(b))}));
  const have=rows.filter(r=>r.s.length).sort((a,b)=>a.s.length-b.s.length),none=rows.filter(r=>!r.s.length).map(r=>r.c);
  const hit=(a,b)=>a[2].some(x=>b[2].some(y=>x[0]===y[0]&&x[1]<y[2]&&y[1]<x[2]));
  let best=[],tries=0;
  (function walk(i,cur){if(tries++>1500)return;if(cur.length>best.length)best=[...cur];if(i===have.length||best.length===have.length)return;
    for(const s of have[i].s)if(!cur.some(x=>hit(x.s,s)))walk(i+1,[...cur,{c:have[i].c,s}]);
    walk(i+1,cur)})(0,[]);
  return {ok:best,clash:have.filter(r=>!best.some(b=>b.c===r.c)).map(r=>r.c),none};
}
const late=s=>s[2].reduce((n,x)=>n+(x[2]>18?10:0)+(x[0]>4?5:0),0);
const slotTime=k=>{const m=Math.round(540+k*30);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const sectionText=s=>s[2].map(x=>'월화수목금토일'[x[0]]+' '+slotTime(x[1])+'~'+slotTime(x[2])).join(', ')+(s[1]&&s[1]!=='강사'?' '+s[1]:'');
function outs(pair,entry){return pair.map((n,slot)=>n&&({name:n,slot,list:OUT[n]({entry,slot,both:pair}),
  ask:T[n].pending.filter(p=>(!p.from||entry>=p.from)&&(!p.to||entry<=p.to)),raw:T[n].require?(T[n].require.text+(T[n].require.note?'\n\n'+T[n].require.note:'')):T[n].standard.join('\n')})).filter(Boolean)}
if(typeof module!=='undefined')module.exports={build,RULE,timetable,outs,T,INDEX,openAt,sectionText,EASY,OUT};
