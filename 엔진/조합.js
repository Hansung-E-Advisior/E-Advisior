// 홈과 조합 비교에는 함께 익힐 기술을, 상세 수업에는 활용 예시를 보여 준다.
{const L=(()=>{const M='#2f6bf2',D='#0c9a74',V='#7b52e8',W='#e8710a',I='#191d26',G='#d5dae3';
const R=(x,y,w,h,r,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`,C=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`,X=(x,y,s,f,t,a='start')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}">${t}</text>`,P=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`,g=(c,s)=>`<g class="${c}">${s}</g>`;
const phone=(x,y,c,s,w=96,h=184)=>R(x,y,w,h,18,c)+R(x+6,y+6,w-12,h-12,13,'#fff')+s,web=(x,y,w,h,c,s)=>R(x,y,w,h,12,c)+R(x+5,y+22,w-10,h-27,8,'#fff')+C(x+14,y+11,3,'#ffffffb0')+C(x+24,y+11,3,'#ffffffb0')+R(x+36,y+6,w-50,10,5,'#ffffff55')+s;
const chair=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M12 0h36a8 8 0 0 1 8 8v32H4V8a8 8 0 0 1 8-8z',c)}${P('M0 34h60v16H0z',c)}${P('M0 34h60v16H0z','#0002')}${P('M5 50h6v18H5zM49 50h6v18h-6z',c)}</g>`;
const vase=(x,y,k,c)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M18 0h24v8l-5 8c14 8 19 20 19 32 0 16-10 28-26 28S4 64 4 48c0-12 5-24 19-32l-5-8z',c)}${P('M5 42h50v8H5z','#fff6')}</g>`;
const bowl=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${C(30,22,18,'#f6c667')}${C(20,20,7,'#e5533d')}${C(38,16,6,'#5aa84f')}${P('M0 24h60c0 20-12 30-30 30S0 44 0 24z','#8d99ae')}</g>`;
// k는 그림, id는 별도 그림이 없는 조합의 수업 조회 키. 화면 문구와 무관하다.
const L=[
  {k:'mw',skill:'모바일 앱부터 서버까지 직접 개발하기',
    bridge:'휴대폰 앱에서 저장한 내용을 PC 웹에서도 바로 볼 수 있게 앱과 서버를 연결해요.',jobs:'모바일 앱 개발자 · 백엔드 개발자 · 풀스택 개발자',
    a:['스마트폰 앱 개발하기','안드로이드와 아이폰 앱의 화면과 터치 동작을 만들어요.'],
    b:['웹 화면과 서버 개발하기','웹 화면을 만들고 서버에서 데이터를 저장하고 불러와요.'],
    example:'휴대폰에 담는 축제 입장권',story:'웹에서 공연을 예매하면 서버가 예매 정보를 저장하고, 앱에서 내 입장권을 보여 줘요.'},
  {n:['문학문화콘텐츠학과','웹공학트랙'],id:'novel',skill:'독자의 선택에 따라 바뀌는 웹 콘텐츠 만들기',
    bridge:'독자가 어떤 선택을 하느냐에 따라 이야기의 다음 장면이 바뀌도록 설계해요.',jobs:'디지털 콘텐츠 기획자 · 프론트엔드 개발자',
    a:['이야기 기획하기','인물과 줄거리를 짜고 여러 갈래의 결말을 써요.'],
    b:['독자의 선택에 반응하는 웹 만들기','화면에서 선택한 내용을 서버에 보내고 응답에 맞춰 화면을 바꿔요.'],
    example:'독자가 결말을 고르는 웹소설',story:'주인공이 편지를 열지, 돌려줄지 고르면 서로 다른 결말이 펼쳐져요.'},
  {n:['패션디자인트랙','한국무용전공'],id:'stage',skill:'춤 동작에 맞춰 무대 의상 디자인하기',
    bridge:'무용수가 돌고 팔을 뻗을 때 옷이 어떻게 펼쳐질지 예상해 옷감과 형태를 정해요.',jobs:'무대 의상 디자이너 · 안무가',
    a:['의상 디자인하기','소재를 고르고 옷본을 그려 옷을 만들어요.'],
    b:['한국춤 공연 구성하기','한국춤의 동작을 익히고 무대에서 표현해요.'],
    example:'춤을 따라 펼쳐지는 무대 의상',story:'회전할 때 치마가 부채처럼 펼쳐지는 의상을 만들어 무대에서 시험해요.'},
  {k:'md',skill:'사진 속 사물을 알아보는 AI 앱 개발하기',
    bridge:'카메라로 찍은 사진을 AI가 분류하면 앱이 그 결과를 바로 보여 줘요.',jobs:'모바일 앱 개발자 · 컴퓨터 비전 개발자',
    a:['카메라를 쓰는 앱 개발하기','앱에서 사진을 찍고 기록을 저장해요.'],
    b:['이미지 분류 모델 만들기','사진 속 사물의 특징을 학습해 종류를 구분하는 모델을 만들어요.'],
    example:'사진을 찍으면 음식을 알아보는 앱',story:'식사 사진을 찍으면 음식 이름을 추정해 식단 일지에 기록해요.'},
  {k:'mv',skill:'현실에 3D를 더하는 증강현실 앱 개발하기',
    bridge:'눈앞에 없는 물건을 실제 공간에 놓아 보고 손끝으로 방향을 바꾸게 해요.',jobs:'증강현실 개발자 · 모바일 앱 개발자',
    a:['터치로 조작하는 앱 개발하기','휴대폰 화면에서 물건을 고르고 손가락으로 움직이게 해요.'],
    b:['3D 물체를 실제 공간에 배치하기','입체 모형을 만들고 카메라에 보이는 공간에 맞춰 띄워요.'],
    example:'내 방에 가구를 놓아 보는 앱',story:'소파를 사기 전에 방을 비춰 크기와 위치가 어울리는지 살펴봐요.'},
  {k:'wd',skill:'글을 분석하는 AI를 웹 서비스로 만들기',
    bridge:'웹에서 글을 입력하면 서버가 AI에 분석을 요청하고 결과를 읽기 쉽게 보여 줘요.',jobs:'백엔드 개발자 · 자연어 처리 개발자',
    a:['웹 서비스 개발하기','글을 입력하는 화면과 요청을 처리하는 서버를 만들어요.'],
    b:['글의 핵심을 찾는 AI 만들기','글에서 중요한 내용을 찾고 요약하는 모델을 다뤄요.'],
    example:'긴 리뷰를 AI가 줄여 주는 사이트',story:'구매 후기를 한 줄로 요약해 여러 상품의 장단점을 비교해요.'},
  {k:'vd',skill:'AI가 알아본 사물 위에 3D 정보 띄우기',
    bridge:'카메라에 잡힌 물건에 따라 화면에 겹쳐 보이는 안내가 달라져요.',jobs:'증강현실 개발자 · 컴퓨터 비전 개발자',
    a:['증강현실 콘텐츠 만들기','3D 모형을 만들고 카메라 화면에 겹쳐 보여 줘요.'],
    b:['사물을 구별하는 AI 만들기','사진에서 서로 다른 물건의 특징을 찾아 분류해요.'],
    example:'비추면 알아보고 3D로 알려 주는 안내',story:'박물관에서 유물을 비추면 쓰임새를 보여 주는 입체 모형이 떠요.'},
  {k:'vw',skill:'웹 서비스와 3D 가상공간 연결하기',
    bridge:'웹에서 로그인한 사용자가 어떤 공간에 들어갈 수 있는지 서버에서 확인하고 가상공간을 열어 줘요.',jobs:'가상현실 개발자 · 웹 개발자',
    a:['가상공간 만들기','3D 공간 안에서 이동하고 물건을 살펴보게 해요.'],
    b:['웹에서 이용 권한 관리하기','웹 화면에서 받은 신청을 서버에 저장하고 다시 조회해요.'],
    example:'3D 전시관과 표를 예약하는 사이트',story:'웹에서 관람을 예약한 사람이 입장 시간에 맞춰 가상 전시관을 둘러봐요.'},
];
return L})();
// 만들 때 쓰는 전공과목: [과목 코드, 이 수업으로 만드는 부분]. 부분 이름은 학교 과목해설(과목설명*.js의 d)에 있는 내용으로만 짓는다.
const MAKE={
mw:[['V024003','공연을 고르는 웹 화면'],['V024004','예매를 받아 처리하는 서버'],['V020012','누가 어떤 표를 샀는지 저장'],['V021004','안드로이드폰에 담긴 입장권'],['V021005','아이폰에 담긴 입장권']],
novel:[['Y020005','주제, 인물, 줄거리 짜기'],['Y020017','웹이라는 매체에 맞춰 기획'],['V024003','결말을 고르는 버튼'],['V024004','고른 결말을 보내 주는 서버'],['V024009','누구나 읽게 인터넷에 올리기']],
stage:[['P023004','의상이 따라갈 한국춤 동작'],['T012003','옷본을 그려 옷 만들기'],['T012012','주제를 정해 의상 디자인'],['T012006','의상의 색과 무늬, 질감'],['P023001','의상을 입고 오르는 무대']],
md:[['V022006','먹은 기록을 그래프로 정리'],['V021004','사진과 기록을 보는 앱'],['V022003','AI가 사진을 배우는 원리'],['V022005','무슨 음식인지 나누는 AI'],['V021009','AI를 휴대폰 앱 안에 넣기']],
mv:[['V023003','3D 가구 만들기'],['V021004','가구를 고르는 안드로이드 앱'],['V023009','손짓에 반응하는 3D 가구'],['V021005','가구를 고르는 아이폰 앱'],['V023011','카메라 화면에 가구 겹치기']],
wd:[['V024003','리뷰를 쓰고 읽는 화면'],['V024004','리뷰를 받아 처리하는 서버'],['V022003','AI가 글을 배우는 원리'],['V022005','긴 리뷰를 줄이는 AI'],['V024009','누구나 쓰게 인터넷에 올리기']],
vd:[['V023003','화면에 띄울 3D 설명'],['V023004','카메라에 찍힌 사진 분석'],['V022003','AI가 사진을 배우는 원리'],['V022005','무슨 물건인지 나누는 AI'],['V023011','물건 위에 3D 설명 겹치기']],
vw:[['V023003','전시할 3D 작품'],['V024003','관람을 예약하는 웹 화면'],['V024004','예약을 받아 처리하는 서버'],['V023005','움직이면 반응하는 전시관'],['V024009','누구나 들어오게 인터넷에 올리기']]};
const {S,V,A,U,esc,close,render,termName,keep}=C;
const TK=Object.keys(T),COL=[...'보파초주분청남남주분청보파보남초청주분파보초남분파보파분주초청보남분파초보주파보주초주청분초남파주'],KEY={m:'모바일소프트웨어트랙',d:'빅데이터트랙',v:'디지털콘텐츠·가상현실트랙',w:'웹공학트랙'};
const tpic=C.tpic=n=>`그림/조합/t${String(no(n)+1).padStart(2,'0')}.webp`;
const no=n=>TK.indexOf(n),cls=n=>'tc-'+COL[no(n)],nm=n=>C.pairData.nm(n),lab=n=>short(n);
const sn=x=>x.n?[...x.n]:[...x.k].map(k=>KEY[k]);
const sceneOf=p=>L.find(x=>sn(x).sort().join()===[...p].sort().join());
const ordered=p=>{const x=sceneOf(p);return x?sn(x):p};
const canOf=n=>C.pairData.CAN[nm(n)]||EASY[n]?.[0]||'';
const title=p=>sceneOf(p)?.skill||C.pairText(p)?.[0]||`${lab(p[0])}${C.jo(lab(p[0]),'과','와')} ${lab(p[1])}${C.jo(lab(p[1]),'을','를')} 함께 배워요`;
const tile=(n,i)=>`<img class="${i?'B':'A'}" src="${tpic(n)}" alt="" loading="lazy">`;
const art=(p,big)=>{const x=sceneOf(p);return x?.k?`<span class="cba ph">${(big?['both','a','b']:['both']).map(v=>`<img class="v-${v}" src="그림/조합/${x.k}-${v}.webp" alt="">`).join('')}</span>`:`<span class="cba cbt2">${p.map(tile).join('')}</span>`};
const names=p=>`<span class="cbn">${p.map((n,i)=>`<span class="${cls(n)}">${i?'<i>+</i>':''}${esc(lab(n))}</span>`).join(' ')}</span>`;
const idOf=p=>p.map(no).join('-');
const card=(p,act='go:combo')=>{p=ordered(p);return `<button class="cbd" data-a="${act}:${idOf(p)}">${art(p)}<span><b>${esc(title(p))}</b>${names(p)}</span></button>`};
// 고를 수 있는 학부: 1학년은 내 모집단위, 트랙이 있으면 그 학부
const units=()=>{const g=S.pair[0]?[[T[S.pair[0]].unit==='(학과)'?T[S.pair[0]].college:T[S.pair[0]].unit,TK.filter(n=>T[n].unit===T[S.pair[0]].unit&&T[n].college===T[S.pair[0]].college)]]:C.groups();const l=g.filter(x=>x[1].filter(n=>n!=='창업트랙').length>1),m=l.filter(x=>x[0]!=='예술학부');return m.length?m:l};
C.comboUnits=units;
// 다른 학부 트랙과 합치기: 내 트랙 하나를 고르고, 합칠 트랙을 고른다. 첫 트랙은 내 모집단위에서만 고른다.
const MIX='다른 학부와 합치기',home=n=>T[n].unit==='(학과)'?T[n].college:T[n].unit;
const mixGrid=act=>{const g=C.groups().map(([u,l])=>[u,l.filter(n=>n!=='창업트랙')]).filter(x=>x[0]!=='예술학부'&&x[1].length),my=g.flatMap(x=>x[1]),a=my.includes(U.mf)?U.mf:'',us=[...new Set(TK.map(home))].filter(u=>!a||u!==home(a)),u=us.includes(U.mu)?U.mu:us[0];
  const ex=L.filter(x=>x.n&&x.n.some(n=>my.includes(n))).map(sn);return `${ex.length&&!a?`<h2 class="cbq1">이렇게 합칠 수 있어요</h2><div class="cbg ex">${ex.map(p=>card(p,act)).join('')}</div>`:''}<h2 class="cbq1">내 트랙 하나를 고르세요</h2>${g.map(([x,l])=>`${g.length>1?`<p class="cbq2">${esc(x)}</p>`:''}<div class="cbf">${l.map(n=>`<button class="${cls(n)}" data-a="cbMine:${n}" aria-pressed="${n===a}">${esc(lab(n))}</button>`).join('')}</div>`).join('')}${a?`<h2 class="cbq1" id="cbw2">${esc(lab(a))}${C.jo(lab(a),'과','와')} 무엇을 합칠까요?</h2><div class="cbu" role="group" aria-label="합칠 학부">${us.map(x=>`<button data-a="cbOther:${x}" aria-pressed="${x===u}">${esc(x)}</button>`).join('')}</div><div class="cbl">${TK.filter(n=>home(n)===u&&n!==a).map(n=>`<button class="${cls(n)}" data-a="${act}:${idOf([a,n])}"><img src="${tpic(n)}" alt="" loading="lazy"><span><b>${esc(lab(n))}</b><small>${esc(canOf(n))}</small></span></button>`).join('')}</div>`:''}`};
C.comboGrid=(act='go:combo',skip)=>{const g=units(),mix=C.mixOk();if(!g.length)return mix&&C.groups().length?mixGrid(act):'';const on=mix&&U.cu===MIX,[un,l0]=g.find(x=>x[0]===U.cu)||g[0],l=l0.filter(n=>n!=='창업트랙'),f=l.includes(U.cf)?U.cf:'',ps=[];l.forEach((a,i)=>l.slice(i+1).forEach(b=>ps.push([a,b])));
  if(sceneOf([l[0],l[1]]))ps.sort((a,b)=>L.indexOf(sceneOf(a))-L.indexOf(sceneOf(b)));
  const k=p=>[...p].sort().join(),many=ps.length>10,show=ps.filter(p=>(!f||p.includes(f))&&(!skip||k(p)!==k(skip))).map(p=>f&&p[1]===f?[p[1],p[0]]:p),tabs=[...g.map(x=>x[0]),...(mix?[MIX]:[])];
  return `${skip?'':C.unitBar()}${tabs.length>1?`<div class="cbu" role="group" aria-label="학부 고르기">${tabs.map(x=>`<button data-a="cbUnit:${x}" aria-pressed="${on?x===MIX:x===un}">${esc(x)}</button>`).join('')}</div>`:''}
  ${on?mixGrid(act):many&&!f?`<div class="cbl">${l.map(n=>`<button class="${cls(n)}" data-a="cbF:${n}"><img src="${tpic(n)}" alt="" loading="lazy"><span><b>${esc(lab(n))}</b><small>${esc(canOf(n))}</small></span></button>`).join('')}</div>`:`<div class="cbf" role="group" aria-label="트랙으로 좁혀 보기">${l.map(n=>`<button class="${cls(n)}" data-a="cbF:${n}" aria-pressed="${n===f}">${esc(lab(n))}</button>`).join('')}</div><div class="cbg">${show.map(p=>card(p,act)).join('')}</div>`}`};
C.cbParts={units,ordered,idOf,L,sn,sceneOf,art,title,MIX};
C.comboList=()=>{const g=units();if(!g.length)return '';const [un,l0]=g.find(x=>x[0]===U.cu)||g[0],l=l0.filter(n=>n!=='창업트랙');
  return `<section class="combo"><h1>트랙 두 개를 합치면 <br>이런 걸 할 수 있어요</h1><p class="lead">${U.cu===MIX?'한 트랙은 내 학부에서, 다른 하나는 다른 학부에서 고를 수 있어요.':`${esc(un)}${C.jo(un,'은','는')} 트랙 ${l.length}개 중 2개를 골라요.`}</p>${C.comboGrid()}</section>`};
A.cbMine=n=>{U.mf=n;render(true);document.querySelector('#cbw2')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})};A.cbOther=u=>{U.mu=u;render(true)};
A.cbUnit=u=>{U.cu=u;U.cf='';render(true)};A.cbF=n=>{U.cf=U.cf===n?'':n;render(true)};
// 이 트랙에만 있는 과목(이름이 달라도 같은 과목으로 인정되면 뺀다). 전공필수, 학년 순.
const only=(a,b)=>[...INDEX[a].values()].filter(c=>!INDEX[b].has(c.code)&&!(SAME[c.code]||[]).some(x=>INDEX[b].has(x))&&!/캡스톤|IPP/.test(c.name)).map(c=>({...c,t:Math.min(...Object.values(c.sems))})).sort((x,y)=>(y.kind==='전공필수')-(x.kind==='전공필수')||x.t-y.t);
const alone=(p,i)=>{const x=sceneOf(p);if(x)return i?x.b:x.a;const o=only(p[1-i],p[i])[0];return [canOf(p[i])+'을 배워요',o?`${o.name.replace(/^Ios/,'iOS ')} 수업은 ${lab(p[1-i])}에만 있어요.`:`${lab(p[1-i])}의 과목 자료는 학과에 확인하세요.`]};
const say=(p,on)=>{
  if(!on[0]||!on[1]){
    const i=on[0]?0:1,[head,desc]=alone(p,i);
    return `<small>${esc(lab(p[i]))}만 살펴보기</small><h1>${esc(head)}</h1><p>${esc(desc)}</p>`;
  }
  const x=sceneOf(p),text=C.pairText(p);
  const skills=x?[x.a[1],x.b[1]]:p.map(canOf);
  const jobs=x?.jobs||[...new Set(p.flatMap(n=>(C.roadOf?.(n)||[]).map(r=>r[1])).filter(Boolean))].join(' · ');
  return `<h1>${esc(title(p))}</h1>
    ${x?`<p>${esc(x.bridge)}</p>`:''}
    ${skills.map((d,i)=>d?`<p><strong class="${cls(p[i])}">${esc(lab(p[i]))}</strong> ${esc(d)}</p>`:'').join('')}
    ${jobs?`<p><strong>관련 직무</strong> ${esc(jobs)}</p>`:''}
    ${!x&&text?.[1]?`<p><strong>활용 예시</strong> ${esc(text[1])}.</p>`:''}`;
};
// b 트랙에 있는 같은 과목(이름이 달라도 같은 과목으로 인정되는 것 포함)
const twin=(c,b)=>INDEX[b].get(c.code)||(SAME[c.code]||[]).map(x=>INDEX[b].get(x)).find(Boolean),fx=n=>n.replace(/^Ios/,'iOS '),at=c=>Math.min(...Object.values(c.sems));
// 같이 듣는 학생이 궁금한 것: 각 트랙의 전공필수, 한쪽에만 있는 과목, 겹치는 과목. 겹쳐도 전공필수 여부가 다르면 필수 쪽에 적는다.
const both=p=>{const L=n=>[...INDEX[n].values()].sort((x,y)=>at(x)-at(y)),A0=p.map(L),com=A0[0].filter(c=>twin(c,p[1])),ok=p.every(n=>INDEX[n].size);
  // 학기 한 줄에 두 트랙의 전공필수를 나란히 놓는다. 둘 다 전공필수면 한 번만 적는다.
  const req=A0.map(l=>l.filter(c=>c.kind==='전공필수')),same=c=>twin(c,p[1])?.kind==='전공필수'&&at(twin(c,p[1]))===at(c),all=req[0].filter(same),codes=new Set(all.flatMap(c=>[c.code,twin(c,p[1]).code])),one=req.map(l=>l.filter(c=>!codes.has(c.code))),ts=[...new Set(req.flat().map(at))].sort((x,y)=>x-y);
  const pill=(c,i)=>{const t=twin(c,p[1-i]),x=[];if(t&&!codes.has(c.code))x.push(`${esc(lab(p[1-i]))}에서${t.kind==='전공필수'?'도':'는'} ${t.kind}`);if(/IPP/.test(c.name))x.push('IPP 과목, 학과에 확인하세요');return `<button data-a="info:${c.code}"><b>${esc(fx(c.name))}</b>${x.length?`<small>${x.join(', ')}</small>`:''}</button>`};
  const row=t=>{const z=all.filter(c=>at(c)===t),q=one.map(l=>l.filter(c=>at(c)===t));return `<div class="rw"><h3>${termName(t)}</h3>${z.length?`<div class="qz2 ab"><em>두 트랙 모두</em>${z.map(c=>pill(c,0)).join('')}</div>`:''}${q[0].length||q[1].length?q.map((l,i)=>`<div class="qz${i} ${cls(p[i])}">${l.map(c=>pill(c,i)).join('')}</div>`).join(''):''}</div>`};
  const none=p.filter((n,i)=>A0[i].length&&!req[i].length),miss=p.filter((n,i)=>!A0[i].length),sum=l=>l.reduce((a,c)=>a+c.credit,0);
  // 전공필수가 아닌 전공과목. 어느 한쪽에서라도 전공필수면 위 표에 이미 있다.
  const must=c=>c.kind==='전공필수',ch=[...A0[0].filter(c=>!must(c)&&!(twin(c,p[1])&&must(twin(c,p[1])))).map(c=>({c,w:twin(c,p[1])?2:0})),...A0[1].filter(c=>!must(c)&&!twin(c,p[0])).map(c=>({c,w:1}))].sort((x,y)=>at(x.c)-at(y.c)),yr=c=>Math.floor(at(c)/2)+1,ys=[1,2,3,4].filter(y=>ch.some(x=>yr(x.c)===y)),y0=ys.includes(2)?2:ys[0];
  const next=c=>(C.whyOf(c.code)?.n||[]).map(k=>p.map(n=>INDEX[n].get(k)).find(Boolean)).filter(Boolean);
  const one1=({c,w})=>{const h=C.whyOf(c.code)?.h,n=next(c),q=n.filter(must);return `<button data-a="info:${c.code}"><b>${esc(fx(c.name))}</b>${h?`<span>${esc(h)}</span>`:''}<small><i class="${w===2?'':cls(p[w])}">${w===2?'두 트랙 모두':esc(lab(p[w]))}</i>${termName(at(c))}${c.kind==='전공기초'?' <i>전공기초</i>':/확인/.test(c.kind)?' <i>구분은 학과에 확인</i>':''}</small>${q.length?`<em>전공필수 ${q.map(x=>esc(fx(x.name))).join(', ')}${C.jo(q[q.length-1].name,'으로','로')} 이어져요</em>`:n.length?`<em>다음 과목: ${n.map(x=>esc(fx(x.name))).join(', ')}</em>`:''}</button>`};
  const bare=ch.some(x=>!C.whyOf(x.c.code));
  return `${creditHtml(p)}
  <section class="cbz"><h2>전공필수는 트랙마다 15학점만 채우면 돼요</h2><p class="sub">${p.map((n,i)=>req[i].length?`${esc(lab(n))} ${req[i].length}과목 ${sum(req[i])}학점`:'').filter(Boolean).join(', ')} 가운데 고르면 돼요. 다 들을 필요는 없어요.</p>
  ${ts.length?`<div class="cbh cbt"><div class="tp"><h3>전공필수</h3>${p.map((n,i)=>`<strong class="qz${i} ${cls(n)}">${esc(lab(n))}</strong>`).join('')}</div>${ts.map(row).join('')}</div>`:''}
  ${none.map(n=>`<p class="sub">${esc(lab(n))}: 교육과정표에 전공필수로 적힌 과목이 없어요. 학과에 확인하세요.</p>`).join('')}${miss.map(n=>`<p class="sub">${esc(lab(n))}: 학교 자료에서 전공과목을 찾지 못했어요.</p>`).join('')}${p.map((n,i)=>req[i].length&&sum(req[i])<15?`<p class="sub">${esc(lab(n))}: 자료에 있는 전공필수를 다 더해도 15학점이 안 돼요. 학과에 확인하세요.</p>`:'').join('')}${[...needs1(p)].some(t=>/캡스톤|종합설계/.test(t))?'<p class="sub cbtip">졸업 조건에 캡스톤이나 종합설계가 있어요. 전공필수를 고를 때 빼지 않았는지 아래 졸업 조건을 함께 보세요.</p>':''}</section>
  ${ch.length?`<section class="cbz"><h2>전공선택은 무엇을 들을까요?</h2><p class="sub">${com.length?`두 트랙에 다 있는 전공과목이 ${com.length}개예요. `:'두 트랙에 겹치는 전공과목은 없어요. '}과목을 누르면 자세히 볼 수 있어요.</p><div class="bg-seg cby" role="group" aria-label="학년 고르기">${ys.map(y=>`<button data-a="cbYr:${y}" aria-pressed="${y===y0}">${y}학년 <small>${ch.filter(x=>yr(x.c)===y).length}</small></button>`).join('')}</div>${ys.map(y=>`<div class="cbe" data-y="${y}" ${y===y0?'':'hidden'}>${ch.filter(x=>yr(x.c)===y).map(one1).join('')}</div>`).join('')}${bare?'<p class="sub">설명이 없는 과목은 아직 학교 과목해설을 옮기지 못했어요.</p>':''}</section>`:''}`};
// 만들 때 쓰는 전공과목 묶음. 장면이 없는 조합은 두 트랙에서 먼저 열리는 전공필수를 두 개씩 놓는다.
const kit=p=>{const x=sceneOf(p),own=c=>p.map((n,i)=>INDEX[n].has(c)||(SAME[c]||[]).some(k=>INDEX[n].has(k))?i:-1).filter(i=>i>=0),got=c=>p.map(n=>INDEX[n].get(c)).find(Boolean);let l;
  if(x)l=MAKE[x.k||x.id].map(([c,t])=>({c:got(c),t}));
  else{const seen=new Set();l=p.flatMap(n=>{const a=[...INDEX[n].values()].filter(c=>!/캡스톤|IPP|인턴십/.test(c.name)&&c.kind!=='전공기초').sort((a,b)=>(b.kind==='전공필수')-(a.kind==='전공필수')||at(a)-at(b)),o=[];for(const c of a){if(o.length===2)break;if(seen.has(c.code)||(SAME[c.code]||[]).some(k=>seen.has(k)))continue;seen.add(c.code);o.push({c,t:C.whyOf(c.code)?.h||''})}return o})}
  return {scene:!!x,l:l.filter(r=>r.c).map(r=>({...r,by:own(r.c.code)})).sort((a,b)=>at(a.c)-at(b.c))}};
const inPlan=c=>[c.code,...(SAME[c.code]||[])].some(k=>S.courses[k]&&S.courses[k].s!=='miss');
// 권장 학기에 넣는다. 이미 지났으면 다음에 열리는 학기에 넣는다.
const termFor=c=>{for(let t=S.t+1;t<8;t++)if(openAt(c,t))return t;return -1};
const kitHtml=p=>{const {l}=kit(p),scene=sceneOf(p);if(!l.length)return '';const kd=r=>{const k=r.by.map(i=>[p[i],INDEX[p[i]].get(r.c.code)||twin(r.c,p[i])]);return k.length>1&&k[0][1].kind===k[1][1].kind?`두 트랙 모두 ${esc(k[0][1].kind)}`:k.map(([n,c])=>`${esc(lab(n))} ${esc(c.kind)}`).join('<br>')};const own=C.mixOk()||p.every(n=>S.pair.includes(n)),todo=l.filter(r=>!inPlan(r.c)&&termFor(r.c)>=0),late=l.filter(r=>!inPlan(r.c)&&termFor(r.c)<0);
  return `<section class="cbm"><div class="hd"><div>${scene?'<small>프로젝트 예시</small>':''}<h2>${scene?esc(scene.example):`두 트랙에서 먼저 듣는 ${l.every(r=>r.c.kind==='전공필수')?'전공필수':'전공과목'}`}</h2>${scene?`<p class="sub">${esc(scene.story)}</p>`:''}<p class="sub">${l.length}과목 ${l.reduce((a,r)=>a+r.c.credit,0)}학점이에요. 전공 78학점에 들어가요.</p></div>${own?todo.length?`<button class="btn main" data-a="cbKit:${idOf(p)}">${todo.length===l.length?`${l.length}과목 한 번에 담기`:`남은 ${todo.length}과목 담기`}</button>`:late.length===l.length?'':`<button class="btn" data-a="go:plan">계획에서 보기</button>`:''}</div>
  <ol style="--n:${l.length}">${l.map(r=>`<li class="${r.by.length>1?'':'o'+r.by[0]+' '+cls(p[r.by[0]])}"><button data-a="info:${r.c.code}"><small>${termName(at(r.c))}${inPlan(r.c)?'<em>✓ 담음</em>':''}</small>${r.t?`<span>${esc(r.t)}</span>`:''}<b>${esc(fx(r.c.name))}</b><i>${kd(r)}</i></button></li>`).join('')}</ol>${own&&late.length?`<p class="sub">${late.map(r=>esc(fx(r.c.name))).join(', ')}${C.jo(late.at(-1).c.name,'은','는')} 남은 학기에 열리지 않아 담지 못해요.</p>`:''}</section>`};
A.cbKit=id=>{const p=parse(id),l=kit(p).l.filter(r=>!inPlan(r.c)&&termFor(r.c)>=0),y=scrollY;if(!l.length)return;C.change(`${l.length}과목을 계획에 담았어요`,()=>l.forEach(r=>S.courses[r.c.code]={t:termFor(r.c),s:'plan',pair:[...p]}));scrollTo(0,y)};
// 전공 78학점을 한 줄로 놓고, 계획에 담은 전공과목만큼 칠한다(애플 저장 공간 방식). 칸 하나가 3학점, 폭은 학점에 비례한다.
const GN={base:'기초',must:'필수',pick:'선택'};
const creditRow=(name,goal,fill,c,rest=0)=>`<div class="cq ${c}"><strong>${esc(name)}<small>${goal.base+goal.must+goal.pick}학점</small></strong>${['base','must','pick'].filter(k=>goal[k]).map(k=>{let left=goal[k],h='';for(const x of fill?.[k]||[]){if(left<=0)break;const n=Math.min(left,x.credit);h+=`<button style="flex:${n}" data-a="info:${x.code}" title="${esc(fx(x.name))}"><span>${esc(fx(x.name))}</span></button>`;left-=n}for(;left>0;left-=3)h+=`<i style="flex:${Math.min(3,left)}"></i>`;return `<div class="g-${k}" style="flex:${goal[k]}"><em><span>전공</span>${GN[k]}<b>${goal[k]}</b></em><p>${h}</p></div>`}).join('')}${rest?`<div style="flex:${rest}"></div>`:''}</div>`;
const creditBody=(p,m)=>{const g=(base,must,pick)=>({base,must,pick});
  if(m==='one')return creditRow('한 전공만',g(3,15,60),null,'nr')+creditRow('창의융합대학 학과',g(3,21,54),null,'nr');
  if(m==='minor')return creditRow('주전공',g(3,15,39),null,'nr')+creditRow('부전공',g(3,12,6),null,'nr',36);
  const b=build({pair:p,entry:S.entry,now:0,done:C.listOf(c=>c.s!=='miss').filter(c=>NAME[c.code]).map(c=>({code:c.code,t:Math.floor(c.t)})),auto:false});
  return p.map((n,i)=>{const f={base:[],must:[],pick:[]},got={base:0,must:0};for(const x of b.items.filter(x=>x.slot===i)){const k=x.kind==='전공기초'&&got.base<b.goal[i].base?'base':x.kind==='전공필수'&&got.must<b.goal[i].must?'must':'pick';f[k].push(x);if(k!=='pick')got[k]+=x.credit}return creditRow(lab(n),b.goal[i],f,'o'+i+' '+cls(n))}).join('')};
const creditNote=(p,m)=>m==='one'?'트랙을 하나 더 고르지 않고 한 전공을 깊게 들어요. 창의융합대학 학과는 전공필수가 21학점이에요.':m==='minor'?'주전공 57학점에 부전공 21학점을 더해요.':`칸 하나가 3학점이고, 계획에 담은 전공과목은 색이 칠해져요.${sharedPair(p)?` 두 트랙은 전공기초가 같아서 ${esc(lab(p[1]))}에서는 전공선택을 24학점 들어요.`:''}`;
const creditHtml=p=>`<section class="cbz cqz" data-p="${idOf(p)}"><div class="hd"><h2>전공 78학점은 이렇게 채워요</h2><div class="bg-seg" role="group" aria-label="전공을 듣는 방법">${[['two','트랙 두 개'],['one','한 전공만'],['minor','한 전공 + 부전공']].map(([k,t])=>`<button data-a="cbHow:${k}" aria-pressed="${k==='two'}">${t}</button>`).join('')}</div></div><p class="sub cqn" aria-live="polite">${creditNote(p,'two')}</p><div class="cqs">${creditBody(p,'two')}</div><p class="sub">학업이수가이드 2026-2학기 27쪽, 2017년 이후 입학생 기준이에요. 학부에서 따로 정한 필수과목은 학과에 확인하세요.</p></section>`;
A.cbHow=m=>{const r=document.querySelector('#page .cqz'),p=parse(r.dataset.p);r.querySelectorAll('.bg-seg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='cbHow:'+m));r.querySelector('.cqn').innerHTML=creditNote(p,m);r.querySelector('.cqs').innerHTML=creditBody(p,m)};
const needs1=p=>{const d=document.createElement('div');d.innerHTML=C.comboNeeds(p);return [...d.querySelectorAll('b')].map(b=>b.textContent)};
A.cbYr=y=>{document.querySelectorAll('#page .cby button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a==='cbYr:'+y));document.querySelectorAll('#page .cbe').forEach(d=>d.hidden=d.dataset.y!==String(y))};
const detail=p=>{p=ordered(p);U.con=[1,1];const w=S.wish||[],on=p.every(n=>w.includes(n)),can=C.mixOk();
  return `<div class="combo"><button class="cbk" data-a="cbBack">‹ 다른 조합 보기</button><div class="cb2">${art(p,1)}<div><p class="cbo1">${p.map(n=>`<span class="${cls(n)}">${esc(lab(n))}</span>`).join(' + ')}</p><div class="cbs" aria-live="polite">${say(p,[1,1])}</div><div class="cbw" role="group" aria-label="트랙을 꺼서 차이 보기">${p.map((n,i)=>`<button class="${cls(n)}" role="switch" aria-checked="true" data-a="cbSw:${i}:${idOf(p)}">${esc(lab(n))}<i></i></button>`).join('')}</div>${can?`<div class="cbx"><button class="btn main" data-a="cbPlan:${idOf(p)}">이 조합으로 계획 채워 보기</button><button class="btn" data-a="cbWish:${idOf(p)}" aria-pressed="${on}">${on?'★ 관심 조합':'☆ 관심 조합으로 저장'}</button></div>`:''}</div></div>
  ${kitHtml(p)}
  ${C.seniorPanel(p)}
  ${can?`<section class="cbp"><h2>고르기 전에 확인하세요</h2><ul>${C.mixConds([p]).map(x=>`<li>${x}</li>`).join('')}</ul></section>`:''}
  ${both(p)}
  <section class="cbz"><h2>졸업하려면 무엇이 더 필요한가요?</h2><p class="sub">어떤 조합이든 130학점과 비교과 800점을 채워요. 아래 조건도 모두 해야 해요.</p>${C.comboNeeds(p)}</section>
  ${can?`<button class="btn" data-a="cbCmp:${idOf(p)}">다른 조합과 비교하기</button>`:''}<p class="sub">관련 직무와 프로젝트는 진로 탐색을 위한 예시예요.</p></div>`};
const parse=a=>{const p=String(a).split('-').map(i=>TK[+i]);return p.length===2&&p[0]&&p[1]&&p[0]!==p[1]?p:null};
V.combo=a=>{const p=parse(a);return p?detail(p):C.comboList()||'<div class="combo"><h1>고를 수 있는 조합이 없어요</h1><p class="lead">입학할 때 전공이 정해져 있어 트랙을 고르지 않아요.</p></div>'};
A.cbBack=()=>C.go('combo');
A.cbSw=(i,id)=>{const p=ordered(parse(id)),on=U.con||(U.con=[1,1]);i=+i;on[i]=on[i]?0:1;if(!on[0]&&!on[1])on[1-i]=1;const r=document.querySelector('#page .combo');r.querySelector('.cbs').innerHTML=say(p,on);r.querySelector('.cba').classList.toggle('a0',!on[0]);r.querySelector('.cba').classList.toggle('b0',!on[1]);r.querySelectorAll('.cbw button').forEach((b,j)=>b.setAttribute('aria-checked',!!on[j]));[0,1].forEach(j=>r.querySelectorAll('.cbh,.cbm,.cqz').forEach(e=>e.classList.toggle('x'+j,!on[j])))};
const mineFirst=p=>{const l=C.groups().flatMap(g=>g[1]);return l.includes(p[0])?p:[p[1],p[0]]};
A.cbWish=id=>{const p=parse(id),w=S.wish||[];S.wish=p.every(n=>w.includes(n))?[]:[...p];keep();C.toast(S.wish.length?'관심 조합으로 저장했어요. 언제든 바꿀 수 있어요':'관심 조합에서 뺐어요');render(true)};
A.cbCmp=id=>C.go('vs',idOf(mineFirst(parse(id)))+'_');
A.cbPlan=id=>C.fillPlan(mineFirst(parse(id)));
Object.assign(C,{comboScene:p=>sceneOf(p),comboHas:p=>!!(sceneOf(p)||C.pairText(p)),comboArt:p=>art(ordered(p)),comboTitle:p=>title(ordered(p)),comboNames:p=>names(ordered(p)),comboId:idOf,comboParse:a=>parse(a),trackCls:cls,canOf,labOf:lab});
C.comboCard=card;C.comboSay=p=>say(ordered(p),[1,1]);C.comboTwin=twin;
}
