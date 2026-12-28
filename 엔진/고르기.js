// 나에게 맞는 트랙 찾기: 하고 싶은 일로(찾기.js), 들어 본 수업으로.
{const {S,U,V,A,esc,termName}=C,TK=Object.keys(T).filter(n=>n!=='창업트랙'),lab=C.labOf,cls=C.trackCls;
const mine=()=>{const g=C.groups();return g.filter(x=>g.length<2||x[0]!=='예술학부').flatMap(x=>x[1]).filter(n=>TK.includes(n))};
const wide=()=>mine().length>12,pic=n=>`<span class="pk-i ${cls(n)}"><img src="${C.tpic(n)}" alt=""></span>`,save=()=>{C.keep();C.render(true)};

/* ---------- 들어 본 수업으로: 전공기초에서 이어지는 전공과목을 따라간다 ---------- */
const bases=l=>{const m=new Map();l.forEach(n=>[...INDEX[n].values()].filter(c=>c.kind==='전공기초').forEach(c=>m.set(c.code,c)));return [...m.values()]};
const chain=(n,code)=>{const I=INDEX[n],o=[],seen=new Set([code]);let c=code;while(o.length<3){const k=(C.whyOf(c)?.n||[]).filter(x=>I.has(x)&&!seen.has(x)).sort((a,b)=>(I.get(b).kind==='전공필수')-(I.get(a).kind==='전공필수'))[0];if(!k)break;seen.add(k);o.push(I.get(k));c=k}return o};
const byClass=()=>{const own=mine(),all=bases(TK),me=bases(own),took=me.filter(c=>S.courses[c.code]&&S.courses[c.code].s!=='miss'),near=wide()?took:[...took,...me.filter(c=>!took.includes(c))],far=all.filter(c=>!near.some(x=>x.code===c.code)),sel=(S.pkc||[]).filter(k=>all.some(c=>c.code===k));
  const b=c=>`<button data-a="pkC:${c.code}" aria-pressed="${sel.includes(c.code)}">${esc(c.name)}${took.includes(c)?'<i>내 계획에 있어요</i>':''}</button>`;
  const rows=TK.flatMap(n=>{const k=sel.filter(x=>INDEX[n].get(x)?.kind==='전공기초');return k.length?[{n,k,l:chain(n,k.find(x=>chain(n,x).length)||k[0])}]:[]}).sort((x,y)=>y.k.length-x.k.length||y.l.filter(c=>c.kind==='전공필수').length-x.l.filter(c=>c.kind==='전공필수').length||own.includes(y.n)-own.includes(x.n));
  return C.xHead('1학년 때 듣는 전공기초')+`<div class="pk"><div class="pk-k">${near.map(b).join('')}</div>${far.length?`<details class="pk-d" data-k="pkfar" ${sel.some(k=>far.some(c=>c.code===k))||!near.length?'open':''}><summary>다른 학부 수업도 보기</summary><div class="pk-k">${far.map(b).join('')}</div></details>`:''}
   ${rows.length?`<div class="pk-t">${rows.map(({n,k,l})=>`<article class="${cls(n)}"><button class="pk-b" data-a="trk:${n}">${pic(n)}<span><b>${esc(lab(n))}</b><small>${esc(C.canOf(n))}</small></span></button><ol><li><b>${k.map(x=>esc(NAME[x].name)).join(', ')}</b><small>재미있었던 수업</small></li>${l.map(c=>`<li><button data-a="info:${c.code}">${esc(c.name)}</button><small>${termName(Math.min(...Object.values(c.sems)))}</small></li>`).join('')}</ol><button class="jx-w" data-a="xWish:${n}" aria-pressed="${(S.wish||[]).includes(n)}">${(S.wish||[]).includes(n)?'담았어요':'담기'}</button></article>`).join('')}</div>`:''}
   <p class="sub bg-nt">트랙마다 정해진 전공기초로 찾았어요. 이어지는 과목은 이해를 도우려고 정리한 순서예요. 교양은 트랙과 연결된 학교 자료가 없어 뺐어요.</p></div>`};
A.pkC=k=>{const l=S.pkc||[];S.pkc=l.includes(k)?l.filter(x=>x!==k):[...l,k];save()};

C.xClass=byClass;C.gcParts={mine,bases,chain,wide,TK};
const xf=A.xFocus;A.xFocus=()=>{U.xm='job';C.go('explore');setTimeout(()=>C.$('#xq')?.focus(),60)};
}
