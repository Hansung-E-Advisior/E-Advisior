// 먼저 고른 선배들의 답: 두 트랙이 정해진 3·4학년에게 "다시 고른다면?" 하나만 묻고, 트랙 조합 화면에서 후배에게 보여 준다.
// 5명이 모이기 전에는 수도 글도 보이지 않는다. 적은 수의 답은 누가 썼는지 짐작할 수 있기 때문이다.
{const {S,U,V,A,F,esc}=C,MIN=5,lab=C.labOf,key=p=>[...p].sort().join('+');
// 아래 답은 모두 시연용 예시다. 실제 학생에게 받은 답이 아니다. 과목과 학기는 교육과정표에 있는 것만 적는다.
// 조합: [답한 사람, 또 고를 사람, 또 고를 이유, 바꿀 이유]
const EG=new Map([
 [['웹공학트랙','모바일소프트웨어트랙'],8,5,'데이터베이스에서 배운 걸 웹서버 과제에 바로 썼어요. 같은 학기에 들으니 서로 도움이 됐어요.','캡스톤디자인 두 개가 4학년 1학기에 같이 열려요. 그 학기가 제일 힘들었어요.'],
 [['웹공학트랙','문학문화콘텐츠학과'],6,4,'웹소설 사이트를 분석하고, 그걸 웹프로그래밍 과제로 직접 만들었어요.','한쪽은 글, 한쪽은 코드예요. 겹치는 전공과목도 하나도 없어서 하루에 둘 다 하기 벅찼어요.'],
 [['미디어디자인트랙','시각디자인트랙'],9,7,'브랜드디자인에서 만든 로고를 모바일인터페이스 과제 화면에 그대로 썼어요.','종합설계 두 개가 4학년 1학기에 같이 열려요. 발표 준비가 겹쳐서 빡빡했어요.'],
 [['기업경영트랙','회계·재무경영트랙'],10,8,'경영전략에서 다룬 회사를 관리회계 과제에서 숫자로 다시 봤어요.','회계는 앞 과목을 알아야 다음이 들려요. 한 학기 쉬었더니 앞 내용을 다시 봐야 했어요.'],
 [['영미문화콘텐츠트랙','역사콘텐츠트랙'],6,4,'셰익스피어 수업에서 읽은 작품의 시대를 다큐멘터리 주제로 잡았어요. 자료를 한 번만 찾으면 됐어요.','촬영과 편집이 생각보다 오래 걸려요. 다른 과제 할 시간이 모자랐어요.']
].map(([p,n,y,a,b])=>[key(p),{p,n,y,a,b}]));
const ANS={y:'또 고를래요',n:'하나는 바꿀래요'},mine=p=>S.again?.[key(p)],own=p=>S.pair[0]&&S.pair[1]&&key(S.pair)===key(p),two=S=>S.pair[0]&&S.pair[1]&&S.pair[1]!=='창업트랙'?S.pair:null;
const names=p=>`${esc(lab(p[0]))} + ${esc(lab(p[1]))}`;

/* ---------- 묻기: 단추 하나로 끝나고, 이유는 쓰고 싶은 사람만 ---------- */
const ask=p=>{const m=mine(p);return `<section class="sn-q" id="snq">${C.boogi(m?'proud':'ask',118)}<div>${m?`<h2>‘${ANS[m.v]}’로 답했어요</h2>${m.why&&!U.snE?`<p>이유: ${esc(m.why)} <button data-a="snEdit">고치기</button></p>`:`<form data-f="snWhy"><input name="why" maxlength="80" value="${esc(m.why||'')}" placeholder="${m.v==='y'?'좋았던 점 한 줄':'힘들었던 점 한 줄'}" aria-label="이유 한 줄"><button class="btn main">남기기</button></form>`}<small>이름은 보이지 않아요. ${MIN}명이 답하면 후배에게 보여요. <button data-a="snUndo">다시 답하기</button></small>`
  :`<h2>${names(p)}, <span>다시 고른다면?</span></h2><div class="sn-b"><button class="btn main" data-a="snAns:y">${ANS.y}</button><button class="btn" data-a="snAns:n">${ANS.n}</button></div><small>트랙을 고르는 후배가 참고해요. 이름은 보이지 않아요.</small>`}</div></section>`};
const may=p=>own(p)&&S.t>=4;
const save=(f,msg)=>{const y=scrollY;f();U.snE=0;C.keep();C.render(true);scrollTo(0,y);if(msg)C.toast(msg)};
A.snAns=v=>save(()=>{(S.again??={})[key(S.pair)]={v,why:''}});
A.snUndo=()=>save(()=>{delete S.again[key(S.pair)]});
A.snEdit=()=>{U.snE=1;C.render(true)};
F.snWhy=o=>{const w=(o.why||'').trim();if(!w)return C.toast('한 줄을 적어 주세요');save(()=>{S.again[key(S.pair)].why=w},'남겼어요')};

/* ---------- 보여 주기 ---------- */
const say=(k,t,w)=>`<div class="sn-s ${k}">${C.boogi(w,92)}<blockquote><b>${ANS[k]}</b>${esc(t)}</blockquote></div>`;
const panel=p=>{const e=EG.get(key(p)),m=mine(p),q=may(p)?ask(p):'';
  if(!e)return q||`<p class="sn-0">먼저 고른 선배들의 답은 아직 없어요. ${MIN}명이 답하면 보여요. <button data-a="snList">답이 있는 조합 보기</button></p>`;
  const n=e.n+(m?1:0),y=e.y+(m?.v==='y'?1:0);
  return `<section class="sn"><div class="sn-l"><h2>먼저 고른 선배들의 답 <i class="eg">예시</i></h2><p class="sn-n"><b>${n}명 중 ${y}명</b>이 이 조합을 또 고른대요</p><div class="sn-f" role="img" aria-label="${n}명 가운데 ${y}명이 또 고른다고 답했어요">${Array.from({length:n},(_,i)=>`<span class="${i<y?'':'no'}">${C.face(46)}</span>`).join('')}</div></div><div class="sn-r">${say('y',e.a,'proud')}${say('n',e.b,'quiet')}</div></section>${q}`};
A.snList=()=>C.open(`<h2>선배들의 답이 있는 조합 <i class="eg">예시</i></h2><div class="sn-m">${[...EG.values()].map(e=>`<button data-a="snGo:${C.comboId(e.p)}"><b>${names(e.p)}</b><span>${e.n}명 중 ${e.y}명이 또 고른대요</span></button>`).join('')}</div>`);
A.snGo=id=>{C.close();C.go('combo',id)};
C.seniorPanel=panel;C.seniorAsk=()=>{const p=two(S);return p&&may(p)&&!C.fixed()?ask(p):''};
{const f=V.progress;V.progress=()=>{const p=two(S);const h=f(),i=h.indexOf('</section>')+10;return p&&may(p)&&!C.fixed()&&i>9?h.slice(0,i)+ask(p)+h.slice(i):h}}
// 예전 주소(#crew, #crewfind)로 들어오면 트랙 조합으로 보낸다
const old=()=>{const m=location.hash.match(/^#crew(?:find)?(?:\/(.+))?$/);if(m)history.replaceState(null,'','#combo'+(m[1]?'/'+m[1]:''))};old();addEventListener('hashchange',old);
}
