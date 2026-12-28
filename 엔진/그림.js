// 상상부기와 장면 그림. 손에 드는 물건만 화면마다 바꾼다.
{// 생김새는 학교 책자(2026-2 학업이수가이드 표지)의 공식 상상부기를 따른다. 그림은 부기3d/모형.html에서 뽑은 부기3d/*.webp
const im=(n,x,y,w)=>`<image href="${BOOGI[n]}" x="${x}" y="${y}" width="${w}" height="${w}"/>`;
const boogi=(p='map')=>`<g>${im(p,-113,-129,227)}</g>`;
C.boogi=(p,w=140)=>`<svg class="bg-tt" viewBox="-113 -130 226 226" width="${w}" aria-hidden="true">${boogi(p)}</svg>`;
C.face=(s=40)=>`<img class="bg-face" src="${BOOGI.face}" width="${s}" height="${s}" alt="">`;C.robot=(s=48)=>C.face(s);

/* ---------- 화면 머리 장면: 메뉴 색 위에 언덕과 부기 ---------- */
C.HOLD={plan:'plan',progress:'cap',map:'compass',guide:'book',study:'laptop',today:'cal',friends:'phone',notes:'note',books:'books',sim:'grid',catalog:'lens',qna:'bubble',stats:'chart',stat:'zoom',compare:'medal',profile:'proud',report:'paper',values:'heart',jobs:'work',alerts:'bell',notices:'mega',life:'house',hire:'bag',alertset:'quiet',explore:'find',combo:'puzzle',vs:'sign',facts:'talk',tel:'tel'};
C.bandArt=v=>`<div class="bg-art" aria-hidden="true"><i></i>${C.boogi(C.HOLD[v],250)}</div>`;
C.obj=(n,w=104)=>`<img class="bg-ob" src="${BOOGI['o_'+n]}" width="${w}" height="${w}" alt="">`;

/* ---------- 학기 기둥: 여덟 학기가 갈수록 높아지고, 부기는 지금 학기 위에 선다 ---------- */
C.stage=(t,o={})=>`<div class="bg-stage ${o.cls||''}">${Array.from({length:8},(_,i)=>{const k=i<t?'done':i===t?'now':'next',nm=`${Math.floor(i/2)+1}학년`,tag=o.show?'span':'button';
  return `<${tag} class="bg-col ${k}" style="--i:${i}" ${o.show?'aria-hidden="true"':`data-a="bgTerm:${i}" aria-label="${C.termName(i)}${i<t?', 지남':i===t?', 지금':''}"`}>${i===t?`<span class="bg-on">${C.boogi(o.who||(t===7?'cap':'way'),190)}</span>`:i===7&&!o.show?`<span class="bg-on hat">${C.obj('cap',120)}</span>`:''}<span class="bg-pl"><i style="border-image-source:url(${BOOGI['p_'+k]})"></i><b>${nm}<br>${i%2+1}학기</b></span></${tag}>`}).join('')}</div>`;
}
C.mag=s=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/></svg>`;
