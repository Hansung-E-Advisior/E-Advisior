// 추천을 이유별로 나눈다. need: 졸업에 필요한 과목, good: 먼저 들으면 좋은 전공선택, own/low: 더 고를 수 있는 전공선택, must: 필수 학점을 다른 과목으로 채울 때, lib: 모자란 교양
// 성적이나 만족도 예측은 하지 않는다. 선배 수강 기록이 없다.
{const {S,esc,grad,listOf}=C;
const ok=c=>S.courses[c]&&S.courses[c].s!=='miss',taken=c=>ok(c)||(SAME[c]||[]).some(ok);
// '객체지향언어1'이면 '객체지향언어2'를 찾는다. 내 두 트랙 안에서만 본다.
const ROM={'Ⅰ':'1','Ⅱ':'2'},norm=s=>s.replace(/[ⅠⅡ]/g,x=>ROM[x]).replace(/\s/g,'');
const next=code=>{const n=norm(NAME[code].name);if(!/[^\d-]1$/.test(n))return null;const w=n.slice(0,-1)+'2';for(const p of S.pair)for(const c of INDEX[p].values())if(norm(c.name)===w&&!taken(c.code))return c;return null};
const chances=(c,t)=>{let n=0;for(let i=t;i<8;i++)if(openAt(c,i))n++;return n};
C.split=(t,mode)=>{const l=C.recs(t,mode),b=C.lastBuild,more=C.more(t,l.map(x=>x.code)),g=grad(true),Y=Math.floor(t/2)+1,sem=t%2+1,item=c=>b.items.find(x=>x.code===c),need=[],good=[];
  // 지금까지 담은 것으로 모자란 필수 학점
  const left=(n,k)=>{const r=g.rows.find(r=>r.group===short(n)&&r.kind===k);return r?Math.max(0,r.need-r.got):0};
  const out=S.pair.filter(Boolean).flatMap((n,i)=>OUT[n]({entry:S.entry,slot:i,both:S.pair}).filter(x=>x.c&&!listOf(c=>c.s!=='miss').some(c=>x.c.test(c.name)&&INDEX[n].has(c.code))).map(x=>({n,x})));
  for(const r of l){const x=item(r.code),n=x&&x.slot>=0?S.pair[x.slot]:null,w=[],o=out.find(o=>INDEX[o.n].has(r.code)&&o.x.c.test(NAME[r.code].name)&&b.items.find(y=>!y.done&&INDEX[o.n].has(y.code)&&o.x.c.test(y.name))?.code===r.code);let must=false;
    if(n&&x.b==='base'){must=true;w.push(`${short(n)} 전공기초`)}
    const last=chances(NAME[r.code],t)===1?'졸업 전 마지막 기회':'',nx=next(r.code);
    if(o){must=true;w.push('졸업요건')}
    if(n&&x.b==='must'){must=true;const f=left(n,'must'),rest=[...INDEX[n].values()].filter(c=>c.kind==='전공필수'&&!taken(c.code)&&chances(c,t)).reduce((a,c)=>a+c.credit,0);w.push(last);if(!o&&rest>f)w.push('다른 전공필수로 바꿀 수 있어요');else if(!o)w.push(`${short(n)} 전공필수`)}
    else if(must)w.push(last);
    if(nx)w.push(`${nx.name}${C.jo(norm(nx.name),'으로','로')} 이어져요`);
    if(must)need.push({...r,why:w.filter(Boolean).join(' · ')});else good.push({code:r.code,why:n?short(n):r.why})}
  if(S.entry>=2024){C.reqOf().filter(q=>!ok(q[0])).forEach(q=>need.push({code:q[0],why:'모두가 듣는 교양필수'}))}
  // 이어지는 과목은 먼저 들을 이유가 되므로 위로 올린다
  const tag=x=>{const c=next(x.code),two=S.pair[1]&&S.pair.every(n=>INDEX[n].has(x.code)),w=[c?`${c.name}${C.jo(norm(c.name),'으로','로')} 이어져요`:'',two?'두 트랙 공통':x.why||''].filter(Boolean);return {...x,seq:!!c,why:w.join(' · ')}};
  const all=more.major.map(tag),up=all.filter(x=>x.seq);
  good.splice(0,good.length,...good.map(tag),...up);good.sort((x,y)=>y.seq-x.seq);
  const rest=all.filter(x=>!x.seq),yr=x=>C.levelOf(x.code,sem);
  const must=[...new Set(S.pair.filter(Boolean).filter(n=>left(n,'must')>0).flatMap(n=>[...INDEX[n].values()].filter(c=>c.kind==='전공필수'&&!taken(c.code)&&openAt(c,t)&&!l.some(x=>x.code===c.code)).map(c=>c.code)))].map(code=>({code,why:'위 전공필수 대신 들을 수 있어요'}));
  const sum=S.pair.filter(Boolean).map(n=>[short(n),left(n,'must'),left(n,'pick')]);
  const say=k=>{const l=sum.filter(x=>x[k]>0);return l.length?`${k===1?'남은 전공필수':'남은 전공선택'}: ${l.map(x=>`${x[0]} ${x[k]}학점`).join(', ')}`:''};
  return {sub:{need:say(1),good:say(2)},need,good,must,own:rest.filter(x=>yr(x)===Y),low:rest.filter(x=>yr(x)<Y),lib:more.lib,left:more.left,build:b,Y}};
C.SEC2=[['need','꼭 들어야 해요','졸업에 필요한 과목'],['good','먼저 들으면 좋아요','남은 전공선택을 채우기 좋은 과목']];
const head=(n,s)=>`<h4 class="rh"><b>${n}</b> <small>${s}</small></h4>`;C.recHead=head;
const fold=(k,n,l,t,add)=>l.length?`<details data-k="${k}"><summary>${n} ${l.length}과목</summary>${C.popRows(l,t,add)}</details>`:'';
C.splitBody=(t,mode,add)=>{const r=C.split(t,mode);return {r,html:C.SEC2.map(([k,n,s])=>r[k].length?head(n,r.sub[k]||s)+C.popRows(r[k],t,add):k==='need'?'<p class="nodata">이 학기에 꼭 들어야 하는 과목은 없어요.</p>':'').join('')+((r.must.length+r.own.length+r.low.length+r.lib.length)?head('더 고를 수 있어요','관심에 따라 골라요'):'')+fold('must','다른 전공필수',r.must,t,add)+fold('own',r.Y+'학년 전공선택',r.own,t,add)+fold('low','아래 학년 전공선택(아직 안 들음)',r.low,t,add)+fold('lib','모자란 교양',r.lib,t,add)}};
// 트랙을 고르기 전인 1학년(또는 한 학과 학생)의 학기별 과목
C.groupBody=(g,t,add='addTo:'+t)=>{const l=C.groupRows(g,t),ts=(C.groups().find(x=>x[0]===g)||C.groups()[0])[1],one=C.fixed(),lib=l.filter(x=>x.kind==='교양필수'),base=l.filter(x=>x.kind==='전공기초'),must=l.filter(x=>x.kind==='전공필수'),sel=l.filter(x=>!['교양필수','전공기초','전공필수'].includes(x.kind));
  const why=c=>{if(one||ts.length<2)return '전공기초';const q=S.entry>=2023?ts.filter(n=>C.CSREQ?.[n]===C.course(c).name):[];if(q.length)return `B0 이상이어야 ${q.map(short).join(', ')} 트랙을 고를 수 있어요`;const h=ts.filter(n=>INDEX[n].get(c)?.kind==='전공기초');return h.length===ts.length?'이 학부 모든 트랙의 전공기초':`${h.slice(0,3).map(short).join(', ')}${h.length>3?` 등 ${h.length}개`:''} 트랙의 전공기초`};
  const a=[...lib,...(one?[...base,...must]:[])],row=x=>({...x,why:x.kind==='전공기초'?why(x.code):x.kind==='교양필수'?'모두가 듣는 교양':''});
  return (a.length?head('꼭 들어야 해요','졸업에 필요한 과목')+C.popRows(a.map(row),t,add):'')+(!one&&base.length?head('트랙을 고르기 전에 들어요','가고 싶은 트랙의 전공기초')+C.popRows(base.map(row),t,add):'')+(sel.length?head('더 고를 수 있어요','전공선택')+C.popRows(sel,t,add):'')||C.popRows([],t)};
}
