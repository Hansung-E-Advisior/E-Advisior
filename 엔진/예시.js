// 가상 학생과 연동이 필요한 자리의 예시 값. 과목·시간표·비교과·공지는 실제 자료를 쓴다.
{const {S,LIB,AREAS,uid,plus,DEMO,hash,rnd,A,F,termName}=C;
C.FRIENDS=[['f1','이하늘','미디어디자인',3],['f2','박지우','경제금융투자',3],['f3','최서준','빅데이터',2],['f4','정다은','시각디자인',4],['f5','강민재','웹공학',1]];
C.seed=(p={})=>{
  const entry=p.entry||2024,t=p.t??5,fresh=p.fresh??t<2,pair=fresh?[null,null]:p.pair||['모바일소프트웨어트랙','웹공학트랙'],unit=p.unit||(pair[0]?T[pair[0]].college:'IT공과대학'),G=['A+','A0','A0','B+','B+','B0'];
  const courses={},put=(code,t0,s)=>{if(!courses[code])courses[code]={t:t0,s,...(s==='done'?{g:G[hash(code)%6]}:{})}};
  const st=x=>x<t?'done':'now';
  // 전공은 권장 학기 순서대로, 교양은 한 학기에 한두 과목씩 들은 것으로 본다.
  if(pair[0])build({pair,entry,way:p.way,now:0,auto:true}).items.filter(x=>x.t<=t).forEach(x=>put(x.code,x.t,st(x.t)));
  else{const c=C.UNITS[unit].flatMap(g=>g[1]);let k=0;for(const n of c)for(const x of INDEX[n].values())if(x.kind==='전공기초'&&x.sems[t%2+1]!==undefined&&k<2&&!courses[x.code]){k++;put(x.code,t,'now')}}
  const cr=c=>(NAME[c]||C.BOOK[c]).credit,load=x=>Object.keys(courses).filter(c=>courses[c].t===x).reduce((a,c)=>a+cr(c),0);
  [['q1',0],['q2',0],['q5',0],['q6',0],['q3',1],['q4',1]].filter(x=>RULE.must(entry,unit).includes(x[0])).forEach(([q,x])=>{for(let i=x;i<=t;i++)if(load(i)+cr(q)<=19){put(q,i,st(i));break}});
  for(let i=1;i<=t&&i<7;i++){const c=LIB.filter(c=>c[3]===AREAS[i%AREAS.length]&&c[2]===3&&c[4].includes(i%2+1)&&(i<t||SEC[c[0]]?.[i%2+1])&&!courses[c[0]]);if(c.length&&load(i)+3<=19)put(c[hash(entry+'|'+i)%c.length][0],i,st(i));
    // 자유 학점으로 들은 교양 하나 더
    const f=LIB.filter(c=>!c[3]&&c[2]>=2&&c[2]<=3&&!/군사학/.test(c[1])&&c[4].includes(i%2+1)&&(i<t||SEC[c[0]]?.[i%2+1])&&!courses[c[0]]);if(f.length&&load(i)+3<=19)put(f[hash(t+'f'+i)%f.length][0],i,st(i))}
  // 계획했지만 못 들은 과목 하나
  if(t>2&&pair[0]){const m=[...INDEX[pair[0]].values()].find(c=>c.kind==='전공선택'&&!courses[c.code]&&openAt(c,t-1)&&!(SAME[c.code]||[]).some(x=>courses[x]));if(m)courses[m.code]={t:t-1,s:'miss'}}
  // 일부는 계획 없이 들은 과목으로 둔다(비계획)
  Object.keys(courses).forEach(c=>{if(courses[c].s!=='miss'&&hash('np'+c)%5<2)courses[c].np=1});
  // 이번 학기 시간표
  const cur=()=>Object.keys(courses).filter(c=>courses[c].s==='now'&&SEC[c]?.[t%2+1]).map(code=>({code})),sec={};
  const tt=timetable(cur(),t);tt.ok.forEach(x=>sec[x.c.code]=x.s[0]);tt.clash.forEach(c=>{delete courses[c.code]});
  const L=tt.ok.map(x=>x.c.code),n=i=>L[i%Math.max(1,L.length)];
  const cs=!!pair?.[0]&&pair.some(x=>T[x]?.unit==='컴퓨터공학부');
  return {v:1,in:false,lang:'ko',name:'김한성',photo:'',mode:t<2?'new':t>5?'job':'now',entry,t,pair,unit,way:p.way||'',courses,sec,nick:{},retake:{},
    todos:!L.length?[]:[{id:uid(),code:n(0),kind:'과제',day:DEMO,text:'10주차 과제 내기',done:false},{id:uid(),code:n(1),kind:'퀴즈',day:DEMO,text:'9주차 퀴즈 풀기',done:true},{id:uid(),code:n(2),kind:'토론',day:plus(DEMO,2),text:'토론에 의견 남기기',done:false},{id:uid(),code:'',kind:'개인',day:DEMO,text:'포트폴리오 초안 쓰기',done:false,from:'18:00',to:'19:00'},{id:uid(),code:n(1),kind:'평가',day:plus(DEMO,7),text:'발표 준비하기',done:false}],
    notes:L.length?[{id:uid(),code:n(0),day:plus(DEMO,-7),title:'9주차 정리',text:'중간고사 뒤 첫 수업. 다음 시간까지 예제 다시 풀기.',share:[]},{id:uid(),code:n(1),day:plus(DEMO,-1),title:'팀 과제 메모',text:'역할 나누기: 화면, 자료, 발표.',share:[]}]:[],
    friends:[{id:'f1',time:true,sim:true},{id:'f2',time:true,sim:false}],asked:[{id:'f3',dir:'in'},{id:'f4',dir:'out'}],findable:true,shared:{time:['f1','f2'],sim:['f1']},
    extra:[cs?{id:uid(),kind:'자격',name:'정보처리기사',words:'자격증, 정보처리',t:Math.min(7,t+1),done:''}:{id:uid(),kind:'어학',name:'토익 다시 보기',words:'토익, 어학',t:Math.min(7,t+1),done:''},{id:uid(),kind:'프로그램',name:'취업 특강 듣기',words:'취업, 특강',t,done:''}],
    acts:t<1?[]:[{id:uid(),kind:'프로그램',name:'전공설계지도 상담',day:'2026-04-15',points:5,memo:''},{id:uid(),kind:'프로그램',name:'진로 특강',day:'2025-10-02',points:10,memo:''},{id:uid(),kind:'학생활동',name:'학과 학생회',org:'한성대학교',place:'학교',day:'2025-03-02',points:t>2?300:100,memo:'행사 기획'},{id:uid(),kind:'어학',name:'토익 780점',day:'2026-07-12',points:0,memo:''},{id:uid(),kind:'봉사',name:'초등학생 학습 멘토링',hours:20,org:'지역아동센터',place:'성북구',day:'2026-05-20',points:0,memo:''}].filter(a=>+a.day.slice(0,4)>=entry),
    goal:t<2||!pair[0]?{track:'',field:'',job:''}:cs?{track:'개발',field:'정보통신',job:'앱 개발자'}:{track:'',field:'',job:(C.roadOf?.(pair[0])||[])[0]?.[1]||''},values:t<2?{}:{mine:{day:'2025-04-10',text:'쓰는 사람이 편한 것을 만드는 일'},goal:{day:'2025-04-12',text:cs?'졸업 전에 앱 하나 출시하기':'졸업 전에 보여 줄 결과물 하나 완성하기'}},
    essays:[{id:'e0',title:'기본 자기소개서',text:t<2?'대학에서 여러 분야를 경험하며 제게 맞는 전공을 찾고 있습니다.':cs?'쓰기 편한 앱을 만들고 싶어 두 트랙을 함께 공부하고 있습니다.':'두 트랙에서 배운 것을 이어 제 결과물을 만들고 싶습니다.'}],reports:t<2?[]:[['r0','나의 이력서','2026-05-10',false],['r1','인턴 지원용 이력서','2026-10-20',true]].map(([id,title,day,on])=>({id,title,day,on,link:on?'demo1':'',parts:['resume','essay','gpa','course','program','skill','act'],hide:[],essay:'e0'})),
    books:{},seat:'',qna:null,msgs:{},consent:{},read:{},alert:null,words:['장학','취업','공모전'],onlyMine:{},sim:null,stars:[],opinions:[]}};
// 묻고 답하기 예시 글
C.qna=()=>S.qna??=C.now().slice(0,4).flatMap((c,i)=>[{id:'q'+i,code:c.code,title:['과제 제출 형식이 궁금해요','중간고사 범위가 어디까지인가요?','팀은 어떻게 정하나요?','실습실은 언제 쓸 수 있나요?'][i],text:['PDF로 내면 되나요, 아니면 저장소 주소도 같이 올려야 하나요?','7주차 내용까지 나오는지 궁금해요.','직접 짜도 되는지, 교수님이 정해 주시는지 알고 싶어요.','과제 때문에 저녁에 쓰고 싶은데 언제까지 여나요?'][i],tags:[['과제'],['시험'],['팀플'],['실습']][i],mine:i===0,day:plus(DEMO,-i*2),views:12-i*3,answers:i%2?[]:[{id:'a'+i,text:['둘 다 올리면 돼요. 자료실 공지에 적혀 있어요.','','3주차에 네 명씩 직접 짰어요.',''][i],mine:false,comments:[]}],comments:[]}]);
// 교수 메시지와 정보 공유 요청 예시
C.msgs=code=>S.msgs[code]??=code==='adv'?[{from:'prof',text:'이번 달 안에 상담 한 번 해요. 편한 시간을 알려 주세요.',day:plus(DEMO,-2)}]:[{from:'prof',text:'이번 주 과제를 잊지 마세요.',day:plus(DEMO,-1)}];
C.LIFE_CAT=['상상광장','주거정보','맛집/상권','벼룩시장','아르바이트','분실물'];
C.LIFE=[['시험 기간 스터디 모집','동아리 공연 보러 오세요','졸업사진 의상 같이 빌릴 분','축제 부스 같이 할 분','공모전 팀원 모집'],['학교 근처 방 구할 때 확인할 것','2학기 룸메이트 구해요','방학 동안 방 빌려드려요','이삿짐 같이 옮길 분 구해요','원룸 계약 때 볼 서류'],['혼자 밥 먹기 좋은 곳 모음','성북천 근처 카페 추천','공부하기 좋은 늦게 여는 카페','동아리 회식하기 좋은 곳','점심 빨리 나오는 곳'],['전공책 나눔해요','노트북 거치대 팔아요','디자인 재료 나눠요','공학용 계산기 팔아요','모니터 받침대 드려요'],['주말 카페 근무자 구해요','학과 사무실 근로 모집','방학 단기 근무 구해요','행사 안내 하루 근무','과외 학생 구해요'],['상상관에서 우산을 주웠어요','학생증 찾아가세요','이어폰을 잃어버렸어요','파란 텀블러 찾아요','도서관에서 열쇠 주웠어요']].flatMap((l,i)=>l.map((x,j)=>({id:'l'+i+j,cat:C.LIFE_CAT[i],title:x,day:plus(DEMO,-j*3-i%2)})));
C.HIRE=[['A기업','앱 개발 신입','정규직','신입','서울','개발'],['B기업','화면 디자인 인턴','인턴','신입','서울','디자인'],['C기업','회계 담당','정규직','경력','경기','회계'],['D기업','온라인 마케팅','계약직','경력무관','서울','마케팅'],['E기업','데이터 분석 인턴','인턴','신입','인천','데이터'],['F기업','웹 개발 경력','정규직','경력','경기','개발']].map((x,i)=>({id:'h'+i,co:x[0],title:x[1],type:x[2],career:x[3],area:x[4],word:x[5],from:plus(DEMO,-i*2),v:3+i*4%11,day:plus(DEMO,10+i*3)}));
// e-Class 연동 예시: 과목마다 늘 같은 값이 나온다.
C.EL=['출결','동영상','학습자료','퀴즈/평가','과제','토론','게시글','접속현황'];
C.score=(code,who=0)=>C.EL.map((e,i)=>Math.round(Math.min(100,[rnd(code+e,45,98),rnd('u'+code+e,78,99),rnd('p'+code+e,55,75)][who])));
C.weekly=(code,el,who=0)=>Array.from({length:C.weekNo(DEMO)},(_,w)=>Math.round([rnd(code+el+w,40,100),rnd('u'+el+w,82,100),rnd('p'+el+w,55,78)][who]));

/* ---------- 가상 학생으로 시작하기 ---------- */
A.intro=()=>C.open('<h2>이 앱은 무엇을 하나요?</h2><p>입학부터 졸업까지 전공 선택, 학기별 계획, 수업 일정, 활동 기록을 한곳에서 돕는 서비스예요.</p><p class="sub">추천은 졸업 조건과 개설 학기로 계산해요. AI 모델은 아직 연결하지 않았어요.</p>','small');
A.enter=()=>{S.in=true;C.keep();C.go('home')};
A.setup=()=>{C.open(`<h2>어떤 학생으로 볼까요?</h2><form data-f="setup">${C.field('입학한 해',C.sel('entry',[2026,2025,2024,2023,2022,2021],S.entry))}${C.field('지금 학기',C.sel('t',Array.from({length:4},(_,i)=>[i*2+1,termName(i*2+1)]),S.t))}<p class="sub">시간표 자료에 맞춰 2학기로 보여 줘요.</p><div class="y1">${C.field('입학한 학부·학과',C.sel('unit',Object.keys(C.UNITS),S.unit))}</div><div class="y2">${C.field('첫 번째 트랙',C.sel('a',Object.keys(T).filter(n=>n!=='창업트랙').map(n=>[n,short(n)]),S.pair[0]||'모바일소프트웨어트랙'))}${C.field('두 번째 트랙',C.sel('b',Object.keys(T).map(n=>[n,short(n)]),S.pair[1]||'웹공학트랙'))}</div><p class="err" id="err"></p><button class="btn main big">이 학생으로 보기</button></form><p class="sub">지금까지 적은 계획과 활동은 새로 바뀌어요.</p>`)};
F.setup=o=>{if(+o.t>1&&o.a===o.b){C.$('#err').textContent='서로 다른 트랙을 골라 주세요.';return}
  const l=S.lang;['hMap','m_home','m_mm','m_ex','mapTrack','mapShow','mapCol','mapUnit','exMode','exTrack','ex','exT','jc'].forEach(k=>delete C.U[k]);C.close();C.change('새 학생으로 바꿨어요',()=>{const n=C.seed({entry:+o.entry,t:+o.t,pair:[o.a,o.b],unit:+o.t<2?o.unit:undefined});Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,n,{in:true,lang:l})});C.go('home')};
A.out=()=>{S.in=false;C.keep();C.close();C.go('login')};
}
