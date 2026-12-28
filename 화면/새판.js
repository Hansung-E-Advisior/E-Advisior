// 전체 화면 공통: 홈의 색 배경과 흰 카드를 모든 화면에 쓴다(2026-12-28)
{const {S,U,V,A}=C;
/* 배경색은 제목까지 깔리고, 바로 다음이 흰 카드면 카드 윗부분까지 내려온다 */
const band=()=>{const b=document.body;if(b.dataset.area==='home')return;const s=document.getElementById('sky'),h=document.querySelector('#page .hd1'),n=h?.nextElementSibling,t=document.querySelector('.tb')||document.querySelector('.tp'),y=h?h.getBoundingClientRect().bottom+scrollY:(t?t.getBoundingClientRect().bottom+scrollY:0);
 const g=n?.matches('.pairs')&&n.querySelector('.slt.no')?n.offsetHeight+26:0,v=h?y+(g||0)+(g?0:n?.matches('.bx,.ovr')||n?.querySelector(':scope>.bx:first-child')?86:20):y+6;s.style.height=v+'px';b.style.setProperty('--skyh',v+'px')};
addEventListener('resize',band);const f=C.after;C.after=(...a)=>{const r=f(...a);band();return r};document.fonts?.ready.then(band);C.band=band;
}

/* ---------- 알림: 종류 이름표 + 또렷한 한 줄. 줄마다 읽음을 따로 바꿀 수 있다 ---------- */
{const {S,U,V,A,esc,chip,lnk,keep,DEMO}=C,AP=C.alParts,KC={수업:'ha',일정:'de',친구:'ex',공지사항:'ha',커뮤니티:'ex',학업지도:'de',비교과:'ex',채용정보:'ha'},tx=t=>t.replace(/^\[([^\]]+)\]\s*수업 /,'$1 수업, ').replace(/^\[(.+)\]$/,'$1').replace(/^\[([^\]]+)\]\s*/,'$1, ');
A.rd1=id=>{S.read[id]=S.read[id]?0:1;keep();C.render(true)};
V.alerts=()=>{const l=C.alerts(),rd=a=>!!S.read[a.id],un=l.filter(a=>!rd(a)).length,f=U.acat||'',no=C.val('alr','n')==='n',y=l.filter(a=>(!f||a.k===f)&&(!no||!rd(a))),ks=AP.CK.filter(k=>l.some(a=>a.k===k)),row=a=>`<div class="al1 ${rd(a)?'rd':''}"><button class="nr" data-a="alert:${a.id}"><i class="${KC[C.CAT[a.k]]||'ha'}">${C.CAT[a.k].replace('사항','').replace('정보','')}</i><span><b>${esc(tx(a.text))}</b></span><time>${a.day===DEMO?a.when.split(' ')[1]||'':`${+a.day.slice(5,7)}월 ${+a.day.slice(8)}일`}</time></button><button class="rdx" data-a="rd1:${a.id}">${rd(a)?'안 읽음으로':'읽음'}</button></div>`;
 return C.pg('al',`${C.head(un?`읽지 않은 알림 ${un}개`:'알림을 모두 읽었어요','',`${lnk('go:alertset','받을 알림 정하기')}${un?'<button class="go" data-a="readAll">모두 읽음</button>':''}`)}<section class="bx"><div class="bh">${chip('set:acat',[['','전체'],...ks.map(k=>[k,C.CAT[k].replace('사항','').replace('정보','')])],f)}${chip('tab:alr',[['n','안 읽은 것'],['a','모두']],no?'n':'a')}</div>${[['오늘',y.filter(a=>a.day===DEMO)],['지난 알림',y.filter(a=>a.day!==DEMO)]].map(([t,x])=>x.length?`<h3>${t}</h3><div class="als">${x.map(row).join('')}</div>`:'').join('')||`<p class="none">${no?'새 알림이 없어요.':'알림이 없어요.'}</p>`}</section>`)};
}
/* 위 메뉴를 누르면 펼친 목록을 바로 닫는다. 마우스가 그 메뉴를 벗어나거나 키보드로 옮기면 다시 열린다 */
{const R=document.documentElement,at=e=>{const m=e.target.closest?.('.mn');return m?[...document.querySelectorAll('.mn')].indexOf(m):-1};let k=-1;
const open=()=>{k=-1;R.classList.remove('mnx')};
document.addEventListener('click',e=>{const i=at(e);if(i<0)return;k=i;R.classList.add('mnx');if(e.detail)document.activeElement?.blur()},true);
document.addEventListener('pointermove',e=>{if(k<0)return;const b=document.querySelectorAll('.mn')[k]?.getBoundingClientRect();if(!b||e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)open()});document.addEventListener('keydown',e=>{if(k>=0&&e.key==='Tab')open()})}
