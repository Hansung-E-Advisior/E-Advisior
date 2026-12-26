'use strict';
const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),key='ajou-web-v1';
const state={abc:[],courses:[],classes:[],colors:{},terms:Array.from({length:8},()=>[]),slots:[],maps:[],times:[],goal:'',login:false};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('이 브라우저에서 저장할 수 없습니다.')}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const join=(arr,fn)=>arr.map(fn).join(''),uniq=arr=>[...new Set(arr)],img=n=>'<img alt="" src="'+assets[n]+'">',icon=n=>img('ico-abc'+String(n).padStart(2,'0'));
const link=(t,p,c='')=>'<a class="'+c+'" href="#'+p+'">'+t+'</a>',btn=(t,a,c='btn')=>'<button type="button" class="'+c+'" data-action="'+a+'">'+t+'</button>';
const options=(a,v)=>join(a,x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>'),select=(a,v,id)=>'<select aria-label="'+id+'" name="'+id+'">'+options(a,v)+'</select>';
const grid=(head,rows,empty='조회 결과가 없습니다.')=>'<table><thead><tr>'+join(head,x=>'<th>'+x+'</th>')+'</tr></thead><tbody>'+(rows.length?join(rows,r=>'<tr>'+join(r,x=>'<td>'+x+'</td>')+'</tr>'):'<tr><td colspan="'+head.length+'" class="blank">'+empty+'</td></tr>')+'</tbody></table>';
const tools=(label,content)=>'<div class="tools"><strong>'+label+'</strong>'+content+'</div>',tip=(...a)=>'<div class="tip">'+join(a,x=>'<p>'+x+'</p>')+'</div>',check=(n,yes=false)=>'<input aria-label="'+n+' 선택" type="checkbox" value="'+n+'" '+(yes?'checked':'')+'>';
let page,sub,which,picked=new Set(),timer,draft=[],majorTab=0;
function toast(t,p){clearTimeout(timer);$('#notice').innerHTML=t+(p!=null?link('이동 →',p):'');timer=setTimeout(()=>$('#notice').textContent='',3700)}
function modal(t,s){dlg.innerHTML='<div class="bar">'+t+btn('×','close','')+'</div><section>'+s+'</section>';if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
function go(p){if(location.hash==='#'+p)render();else location.hash=p}
const svg=(d,v=24)=>'<svg viewBox="0 0 '+v+' '+v+'" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
function shell(){
 $('header').innerHTML='<a href="#home" aria-label="아주 ABC 팔레트 홈">'+img('img-logo')+'</a><nav>'+join(groups,(g,i)=>'<div class="'+(which===i?'active':'')+'">'+btn(g[0],'menu','')+'<div class="drop site">'+siteGroups()+'</div></div>')+'</nav><div class="icons"><button aria-label="계정" data-action="account">'+svg(state.login?'M12 4H3V20H12M9 12H22M17 7L22 12L17 17':'M17 8a5 5 0 1 1-10 0a5 5 0 1 1 10 0M3 21a9 9 0 0 1 18 0')+'</button><button aria-label="사이트맵" data-action="site">'+svg('M4 5H20M4 12H20M4 19H20')+'</button></div>';
 $('footer').innerHTML=img('img-logo-foot')+'16499 경기도 수원시 영통구 월드컵로 206 아주대학교　T. 031-219-2114 <a href="https://www.ajou.ac.kr/kr/guide/policy.do" target="_blank" rel="noopener">개인정보처리방침</a><span>'+btn('비공식 체험판 · 자료 안내','info','')+'</span>'
}
const groupLinks=g=>join(g.slice(1),n=>link(n,menus.indexOf(n)));
function home(){
 main.className='home';
 const pt=(x,y,t,p,c='',style='')=>'<a '+(t.startsWith('<img')?'aria-label="'+menus[p]+'" ':'')+'href="#'+p+'" style="left:'+x/10+'%;top:'+y/5+'%;'+style+'" class="pt '+c+'">'+t+'</a>';
 const tag=(x,y,t,p,bg,d=false)=>pt(x,y,t,p,d?'tag dash':'tag','background:'+bg);
 const round=n=>'<i>'+icon(n)+'</i>';
 const arrows=(x,y,r=0)=>'<path transform="translate('+x+' '+y+') rotate('+r+')" d="M0 -6L10 0L0 6ZM10 -6L20 0L10 6ZM20 -6L30 0L20 6Z" fill="#0b2474"/>';
 main.innerHTML='<div class="flow"><svg viewBox="0 0 1000 500"><path fill="none" stroke="#858585" stroke-width="1.6" d="M122 376H201 M350 376H912Q990 376 990 291V235Q990 186 939 186H631 M460 186 Q432 186 432 148V118Q432 79 470 79H878 M460 186V190Q460 144 503 144H595Q631 144 631 184Q631 229 595 229H503Q460 229 460 188 M460 376V346Q460 304 503 304H838Q880 304 880 346V407Q880 449 838 449H503Q460 449 460 407Z"/><path stroke="white" stroke-width="32" d="M691 376H768M773 304H837M555 143H606M555 229H610M97 376H122"/>'+arrows(582,79)+arrows(380,376)+arrows(497,304)+arrows(809,449)+arrows(990,284,-90)+'<g fill="#555"><circle cx="460" cy="376" r="3.5"/><circle cx="880" cy="376" r="3.5"/><circle cx="460" cy="186" r="3.5"/><circle cx="631" cy="186" r="3.5"/></g></svg><div class="intro">'+img('img-combination')+'<p>아주인의 자기주도 융합교육지원 플랫폼</p>'+link('more　→',0)+'</div>'+
 pt(84,376,icon(1),1)+pt(239,376,icon(2),10)+tag(315,376,'SEARCH',10,'#263d9c')+tag(542,304,icon(5),10,'#e3f6fc',true)+pt(753,304,round(6)+'수업계획서',10)+tag(543,376,'EXPLORE',3,'#ff426e')+pt(682,376,round(3)+'교육과정',3)+pt(612,449,round(4)+'교과목',3)+tag(720,449,'CHECK',13,'#e3f6fc',true)+tag(934,376,'PICK',10,'#ffa510')+tag(892,186,'SCRAP',12,'#e3f6fc',true)+pt(800,188,round(7)+'My ABC팔레트',11,'vertical')+tag(695,186,'DRAWING',15,'#7976c6')+pt(544,144,round(9)+'모의<br>시간표',17)+pt(545,229,round(8)+'교육과정<br>로드맵',15)+tag(746,79,'DESIGN YOUR OWN PATH',15,'#3986ca')+pt(895,56,icon(10),1,'','width:9%')+'</div>'
}
function intro(ch=0){
 return '<div class="hero"><h2>전공을 넘어, 꿈을 설계하는 ABC 팔레트</h2><p>ABC는 아주대만의 주제 특화형 교과목 묶음입니다.</p><div class="row">'+join(['A','B','C'],(x,i)=>(i?'＋':'')+'<div class="letter" style="--c:'+['#ffa100','#3986ca','#ff426e'][i]+'">'+x+'<br><small>'+['AJOU','BLOCK','COMBINATION'][i]+'</small></div>')+'</div><div class="tabs">'+join([0,1],i=>btn('Chapter '+(i+1),'chapter:'+i,ch===i?'on':''))+'</div><h3>'+(ch?'나의 ABC 팔레트 그리기':'ABC를 둘러보며 나의 관심 분야 찾아가기')+'</h3>'+join(ch?[13,15,17]:[1,3,10],i=>link(menus[i]+' →',i,'btn pill'))+'</div>'
}
const symbols=['M8 8H40V40H8ZM15 15H33V33H15ZM14 2V8M24 2V8M34 2V8M14 40V46M24 40V46M34 40V46M2 14H8M2 24H8M2 34H8M40 14H46M40 24H46M40 34H46','M4 5H44V16H4ZM4 20H44V31H4ZM24 31V37H8V42M24 37H40V42M24 37V45M9 10H11M9 25H11','M4 41V6H44V41M4 13H44M9 9H10M14 9H15M24 43V21M16 43V27L11 22M32 43V27L37 22','M3 25H45A21 20 0 0 1 3 25ZM10 21L4 15L10 9L16 15ZM25 17L19 11L25 5L31 11ZM38 24L32 18L38 12L44 18Z','M5 43V28H14V43ZM20 43V20H29V43ZM35 43V12H44V43ZM4 22L16 11L23 14L41 3H33M41 3V10','M8 19a6 6 0 1 0 12 0a6 6 0 1 0-12 0M2 42V35Q2 28 14 28Q26 28 26 35V42M25 23Q25 18 22 15A11 11 0 1 1 42 15Q39 18 39 23ZM28 28H36M31 23V14','M24 4a7 7 0 1 0 .1 0M12 44V32Q12 23 24 23Q36 23 36 32V44M4 36V29Q4 23 10 23M44 36V29Q44 23 38 23','M3 5H15M5 5V37A4 4 0 0 0 13 37V5M18 5H30M20 5V37A4 4 0 0 0 28 37V5M33 5H45M35 5V37A4 4 0 0 0 43 37V5M5 19H13M20 25H28M35 15H43','M10 3a6 6 0 1 0 .1 0M3 43V26Q3 19 10 19Q17 19 17 26V43M24 8V42M24 9H34V4H44V14H34V9M24 25H34V20H44V30H34V25M24 40H34V35H44V45H34V40','M24 3A21 21 0 1 1 23.9 3M3 24H45M6 13H42M6 35H42M24 3Q4 24 24 45Q44 24 24 3Z'];
function schools(){return '<div class="schools">'+join(colleges,(n,i)=>btn(n+'<small>ABC 둘러보기 ↗</small>'+svg(symbols[i],48),'school:'+i,''))+'<div class="feature">'+img('img-combination')+'</div></div>'+tools('학생 설계 ABC',btn('수상작 7개 보기','school:10'))}
function star(i){return btn(state.abc.includes(i)?'★':'☆','star:'+i,'star').replace('<button','<button aria-label="'+blocks[i][0]+' 스크랩" aria-pressed="'+state.abc.includes(i)+'"')}
function cards(arr){return '<div class="cards">'+join(arr,i=>'<article class="card"><small>'+(ictMeta[i]?ictMeta[i][0]+'학점':i>=8&&i<15?'학생 설계 ABC':i<8?'공학 분야':'융합 분야')+'</small>'+btn(blocks[i][0],'block:'+i,'')+'<div class="row">'+(ictMeta[i]?'<span>'+ictMeta[i][1].split(' · ').join(' 교수님<br>')+' 교수님</span>':(blocks[i].length-1)+'개 교과목')+star(i)+'</div></article>')+'</div>'}
function school(i){if(i===1)return ictList();return '<form id="school" class="row center">'+select([...colleges,'학생 설계 ABC'],colleges[i]||'학생 설계 ABC','단과대학')+'<input type="search" placeholder="ABC 또는 교과목 검색"><button class="btn">조회</button></form><p class="muted">체험용 분야 분류입니다. 학생 설계 ABC는 교육혁신팀 공개 수상작입니다.</p><div id="cards">'+cards(byCollege[i]||[8,9,10,11,12,13,14])+'</div>'}
function blockView(i){
 if(i===15)return chipView();if(i>=17)return unknownABC(i);
 const [n,...ns]=blocks[i];
 return tools(n,star(i))+grid([], [['구성',i===0?'고체역학, 동역학, 진동학을 연결해 기계 시스템의 움직임을 탐색합니다.':i>=8&&i<15?'ABC 블록 실험실 수상작 · 학생 설계 교과목 구성':'매뉴얼과 공개 자료를 바탕으로 구성한 체험용 과목 조합'],['교과목',ns.join('　·　')]])+'<h2>교과목 리스트</h2>'+results(ns)+tools('',link('목록',sub[2]?'1/'+sub[2]:1,'btn dark pill'))
}
const badge=n=>subject(n)<0?'—':btn(blocks[subject(n)][0],'block:'+subject(n),'badge');
const color=n=>state.colors[n]||session(n)?.[5]||'#cce9ff';
function ink(n,override){let c=override||color(n);return 'background:'+c+';color:'+([1,3,5].reduce((v,k,i)=>v+parseInt(c.slice(k,k+2),16)*[299,587,114][i],0)<135000?'white':'#172a40')}
const detailBtn=n=>btn(n,'detail:'+n,'');
function results(ns,lesson=false,mine=false){

 const header=['선택',...(mine?['Color clip']:[]),'ABC','교과구분','과목명','학점',...(lesson?['교수명','요일/교시','강의실','수업계획서']:['개설 이력'])];
 return grid(header,ns.map(n=>{let m=session(n);return [check(n,picked.has(n)),...(mine?['<input type="color" aria-label="'+n+' 색상" data-color="'+n+'" value="'+color(n)+'">']:[]),badge(n),m?.[1]||(plans[5].includes(n)?'교양':'전공과목'),detailBtn(n),credit(n),...(lesson?[m[2],m[3],m[4],btn('보기','syllabus:'+n,'')]:[btn('상세보기','history:'+n,'')])]}),mine?'아직 담은 항목이 없습니다. '+link('조회하러 가기 →',lesson?10:3):'일치하는 항목이 없습니다.')+'<div class="tray"><b>선택 '+(lesson?'수업':'교과목')+'</b><span id="chosen">'+[...picked].join(' · ')+'</span>'+btn('초기화','reset','btn outline')+btn(mine?'삭제':'✓ Pick',mine?'remove':'pick',mine?'btn dark':'btn')+'</div>'
}
function searchPage(){
 if(page===10)return classSearch();if(page===4)return majorPage();
 let lesson=page===10,major=page>=4&&page<=5;
 let ns=lesson?meetings.map(x=>x[0]):page===3?courses:majorTab?plans[5].slice(4,6):plans[page-4].slice(1);
 return (lesson?tip('수업명을 누르면 수업 정보를 확인할 수 있습니다.','Pick한 수업은 MY ABC 팔레트에서 색상을 지정하고 모의시간표에 넣을 수 있습니다.'): '')+
 '<form id="search"><div class="filters"><label><b>학년도</b>'+select(['2025','2026'],'2025','학년도')+'</label><label><b>'+(lesson?'학기':'교과구분')+'</b>'+select(lesson?['전체','1학기','2학기']:['전체','전공과목','교양'],'전체','분류')+'</label><label><b>'+(lesson?'교과구분':'교육과정')+'</b>'+select(lesson?['전체','전공과목','영역별교양']:['전체',...plans.map(x=>x[0])],lesson||page===3?'전체':menus[page],'과정')+'</label><label><b>'+(lesson?'수업 요일':'학점')+'</b>'+select(lesson?['전체','월','화','수','목','금']:['전체','3','4'],'전체','추가조건')+'</label><label><b>키워드 검색</b><input type="search" placeholder="'+(lesson?'과목명, 교수명, 강의실':'과목명, ABC')+'"></label></div>'+tools('공개 자료 기반 체험 데이터 · 학기 및 일부 학점은 예시입니다.',btn('초기화','clear','btn outline')+'<button class="btn">⌕　조회</button>')+'</form>'+
 (major?'<div class="tabs">'+join(['전공 과목','교양필수'],(n,i)=>btn(n,'major:'+i,majorTab===i?'on':''))+'</div>':'')+'<div id="list">'+tools('전체 '+ns.length+'건','')+results(ns,lesson)+'</div>'
}
function filter(f){
 const lesson=page===10,[year,type,plan,extra]=[...f.querySelectorAll('select')].map(x=>x.value),q=f.querySelector('input').value.trim().toLowerCase();
 const ns=(lesson?meetings.map(x=>x[0]):majorTab?plans[5].slice(4,6):plan==='전체'?courses:plans.find(x=>x[0]===plan).slice(1)).filter(n=>{
 const m=session(n),text=[n,...blocks.filter(x=>x.slice(1).includes(n)).map(x=>x[0]),...(m||[])].join(' ').toLowerCase();
 if(!text.includes(q))return false;
 if(lesson)return year==='2025'&&type!=='2학기'&&(plan==='전체'||plan===m[1])&&(extra==='전체'||m[3].includes(extra));
 return year==='2025'&&(type==='전체'||(plans[5].includes(n)||m?.[1]==='영역별교양'?'교양':'전공과목')===type)&&(extra==='전체'||credit(n)===+extra)
 });
 $('#list').innerHTML=tools('전체 '+ns.length+'건',year==='2026'||lesson&&type==='2학기'?'해당 기간의 공개 예시가 없습니다.':'')+results(ns,lesson)
}
function detail(n,a){if(n==='디지털집적회로')return digital(a);
 
 const m=session(n),rows=[['과목명',label(n)],['학점',credit(n)+(units(n)||m?'':' (예시)')],['연결 ABC',blocks.filter(x=>x.slice(1).includes(n)).map(x=>x[0]).join(' · ')||'—']];
 if(chipCourses.includes(n))rows.push(['개설 전공','지능형반도체공학전공(과)'],['이수 권장',chipCourses.indexOf(n)===1?'3학년 1학기':'3학년 2학기'],['수업 구분',chipCourses.indexOf(n)?'이론':'이론 + 설계']);
 if(sectionInfo.has(n))rows.push(['수강번호',sectionInfo.get(n).code],['개설학과',sectionInfo.get(n).dept]);
 if(m)rows.push(['교수명',m[2]],['요일 / 교시',m[3]],['강의실',m[4]]);
 modal(a==='history'?'개설 이력':a==='syllabus'?'수업계획서 · 공개 정보':'교과목 상세',grid(['구분','내용'],rows)+(a==='history'?'<p>'+(m?'공식 시간표 예시 기준입니다.':'공개 자료에서 개설 학기를 확인할 수 없습니다.')+'</p>':'')+(a==='syllabus'?'<p>계획서 전문은 아주대 포털에서 확인하세요.</p>':'')+tools('',btn('교과목 Pick','add:'+n)+(m?btn('수업 Pick','lesson:'+n):'')))
}
function profile(){
 return grid(['이름','입학년도','소속'],[['홍길동 (체험 계정)','2024','공과대학']])+'<form id="goal" class="tip row"><b>나의 목표</b><input style="flex:1" maxlength="100" placeholder="목표를 작성해 주세요. (100자 이내)" value="'+esc(state.goal)+'"><button class="btn">저장</button></form><h2>나의 수강 내역 · 예시</h2>'+grid(['이수년도','학기','ABC','과목명','학점','Color clip'],['고체역학','동역학','기계제도'].map(n=>['2024','1학기',badge(n),detailBtn(n),credit(n),'<input type="color" data-color="'+n+'" aria-label="'+n+' 색상" value="'+color(n)+'">']))
}
function palette(){
 const l=page===14;
 if(l)return classPalette();if(page===13)return myCourses();
 if(page===12)return tools('스크랩한 ABC '+state.abc.length+'개',link('ABC 둘러보기',1,'btn'))+(state.abc.length?cards(state.abc):'<p class="blank">ABC 카드의 ☆을 누르면 여기에 저장됩니다.</p>');
 return tip('Color clip으로 과목별 색상을 지정할 수 있습니다.',l?'선택한 색상은 모의시간표에도 적용됩니다.':'선택한 색상은 교육과정 로드맵에도 적용됩니다.')+tools('Pick '+(l?'수업':'교과목'),link('더 담기',l?10:3,'btn outline')+link(l?'모의시간표 그리기':'교육과정 로드맵 그리기',l?17:15,'btn'))+results(l?state.classes:state.courses,l,true)
}
const termName=i=>(Math.floor(i/2)+1)+'학년 '+(i%2+1)+'학기',sum=a=>a.reduce((s,n)=>s+credit(n),0);
const actions=k=>tools(k==='maps'?'나의 교육과정 로드맵':'나의 모의시간표',btn('불러오기','load:'+k,'btn pill')+btn('저장','archive:'+k,'btn dark pill')+btn('다운로드 ↓','download:'+k,'btn pill'));
function roadmap(){
 return tip('설정에서 교과목을 고르세요. 체크한 학기의 학점만 합산됩니다.','공개 자료에 학점이 없는 과목은 3학점으로 계산합니다.')+actions('maps')+roadmapBoard(state.terms)+tools('',link('교과목 담기',3,'btn outline')+link('수업 찾기',10,'btn'))
}
const days=[...'월화수목금토'],periods=[...'ABCDEFGHIJ'];
function week(ns,colors={}){return '<div class="weekwrap">'+grid(['교시',...days],periods.map(p=>[p+'<small>'+timeAt(p)+'</small>',...days.map(d=>ns.filter(n=>session(n)[3].includes(d+p)).map(n=>'<div class="block" style="'+ink(n,colors[n])+'">'+label(n)+'<small>'+session(n)[2]+' · '+session(n)[4]+'</small></div>').join(''))])).replace('<table>','<table class="week">')+'</div>'+tools(ns.length+'과목　'+sum(ns)+'학점','')}
function timetable(){return tip('수업 전체 조회에서 Pick한 수업으로 모의시간표를 만드세요.','시간표는 수강신청과 연동되지 않습니다.')+actions('times')+week(state.slots)+tools('',link('수업 담기',10,'btn outline')+btn('설정','schedule')+btn('저장','archive:times','btn dark'))}
function schedule(){
 const ns=uniq([...state.classes,...state.slots]);draft=[];
 modal('모의시간표 설정',ns.length?grid(['선택','ABC','교과구분','과목명','학점','교수명','요일/교시','강의실'],ns.map(n=>[check(n,!state.slots.length||state.slots.includes(n)),sectionInfo.get(n)?.abc||badge(label(n)),session(n)[1],n,credit(n),...session(n).slice(2,5)]))+tools('',btn('초기화','uncheck','btn outline')+btn('시간표 생성','generate'))+'<div id="preview"></div>':tools('먼저 수업을 Pick해 주세요.',link('수업 찾기',10,'btn')))
}
function records(k,arr=state[k]){return grid(['번호','제목','저장 날짜','관리'],arr.map(x=>[state[k].indexOf(x)+1,btn(esc(x.title),'inspect:'+k+':'+state[k].indexOf(x),''),x.date,btn('불러오기','open:'+k+':'+state[k].indexOf(x),'btn tiny')+' '+btn('삭제','delete:'+k+':'+state[k].indexOf(x),'btn tiny outline')]),'저장한 항목이 없습니다.')}
function archiveList(k){return '<form id="archive" class="row"><b>기간별 검색</b><input type="date"> ~ <input type="date"><input type="search" placeholder="제목"><button class="btn">조회</button>'+btn('초기화','clear','btn outline')+'</form>'+tools('',link('그리기',k==='times'?17:15,'btn dark'))+'<div id="records">'+records(k)+'</div>'}
function archive(k){
 if(k==='maps'?!state.terms.flat().length:!state.slots.length)return toast('저장할 과목을 먼저 설정해 주세요.');
 modal(k==='maps'?'교육과정 로드맵 저장':'모의시간표 저장','<form id="save" data-key="'+k+'" class="row"><b>제목</b><input required maxlength="60" style="flex:1" value="'+(k==='maps'?'로드맵':'시간표')+' '+(state[k].length+1)+'"><button class="btn">저장</button></form>');dlg.querySelector('input').select()
}
function download(k,record){
 const a=document.createElement('a');
 if(k==='maps'){
 const rows=(record?.items||state.terms).flatMap((t,i)=>t.map(n=>[termName(i),n,credit(n)]));
 if(!rows.length)return toast('교과목을 배치해 주세요.');
 a.href=URL.createObjectURL(new Blob(['\ufeff학기,교과목,학점\n'+rows.map(r=>r.join(',')).join('\n')],{type:'text/csv'}));a.download='교육과정 로드맵.csv';setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }else{
 if(!record&&!state.slots.length)return toast('수업을 설정해 주세요.');
 const canvas=document.createElement('canvas');canvas.width=1800;canvas.height=1740;let c=canvas.getContext('2d');
 c.fillStyle='white';c.fillRect(0,0,1800,canvas.height);c.textAlign='center';c.font='bold 36px sans-serif';c.fillStyle='#173473';c.fillText('ABC 팔레트　모의시간표',900,68);
 [...document.querySelectorAll(record?'#savedView .week tr':'main .week tr')].forEach((tr,y)=>[...tr.cells].forEach((cell,x)=>{
 const l=25+250*x,t=108+y*145,b=cell.querySelector('.block');c.fillStyle=b?b.style.background:x*y?'#fff':'#f2f6fc';c.fillRect(l,t,250,145);c.strokeStyle='#c6cedd';c.strokeRect(l,t,250,145);c.fillStyle=b?b.style.color:'#162949';c.font='600 26px sans-serif';c.fillText(b?b.firstChild.textContent:cell.innerText.replace('\n',' '),l+125,t+(b?61:82),235);if(b){c.font='21px sans-serif';c.fillText(b.lastChild.textContent,l+125,t+99)}}));
 a.href=canvas.toDataURL();a.download='모의시간표.png'
 }a.click()
}
const board=i=>'https://abc.ajou.ac.kr/ajouabc/abc/gallery-board.do?mode=view&articleNo='+i;
const external=(text,url)=>'<a target="_blank" rel="noopener" href="'+url+'">'+text+' ↗</a>';
function notices(q=''){return grid(['번호','제목','작성자','등록일'],news.filter(r=>r[1].includes(q)).map(([id,t,d])=>[id,link(esc(t),'2/'+id),'교육혁신팀',d]))}
function newsView(id){
 const x=news.find(n=>n[0]===id);
 if(!x)return '<form id="news" class="collegeSearch">'+select(['전체','제목','작성자'],'전체','검색 구분')+'<input type="search" placeholder="검색어를 입력해 주세요"><button class="btn">검색</button></form><div id="records">'+newsGallery()+'</div>';
 const target=({6:10,7:17,13:'1/10',14:'1/10',24:17,23:15})[id];
 return '<h2>'+esc(x[1])+'</h2><p>교육혁신팀　'+x[2]+'</p><div class="tip">'+external('아주대학교 공지 원문 보기',board(id))+'</div>'+tools('',target!=null?link('직접 해보기',target,'btn')+link('목록',2,'btn dark'):link('목록',2,'btn dark'))
}
function render(reset=true){
 const y=scrollY;dlg.close();$('#notice').textContent='';sub=location.hash.slice(1).split('/');page=sub[0]===''?-1:Number(sub[0]);if(!menus[page])page=-1;
 if(reset){picked.clear();majorTab=0}
 which=groups.findIndex(g=>g.includes(menus[page]));shell();main.className='';
 document.title=(menus[page]||'홈')+' | 아주 ABC 팔레트 체험판';
 if(page<0){home();scrollTo(0,0);return}
 const g=groups[which],idx=+sub[1],isBlock=page===1&&sub[1]==='detail'&&blocks[+sub[3]],isSchool=page===1&&Number.isInteger(idx)&&idx>=0&&idx<=10;
 const heading=isBlock?(colleges[+sub[2]]||'학생 설계 ABC'):isSchool?(colleges[idx]||'학생 설계 ABC'):menus[page].replace('My 팔레트 · ','');
 let content=page===0?intro():page===1?(isBlock?blockView(+sub[3]):isSchool?school(idx):schools()):page===2?newsView(idx):page<=10?searchPage():page===11?profile():page<=14?palette():page===15?roadmap():page===17?timetable():archiveList(page===16?'maps':'times');
 main.innerHTML='<h1>'+heading+'</h1>'+crumbs(g,heading,isSchool,isBlock)+'<section id="content">'+content+'</section>';
 scrollTo(0,reset?0:y)
}
function selected(){return [...dlg.querySelectorAll('input:checked')].map(x=>x.value)}
function add(k,ns){state[k]=uniq([...state[k],...ns]);save();dlg.close();toast(ns.length+'개를 My 팔레트에 담았습니다.',k==='classes'?14:13)}
function act(el){
 let [a,b,c]=el.dataset.action.split(':'),i=+b;
 const k=page===10||page===14?'classes':'courses';
 switch(a){
 case 'menu':el.parentNode.classList.toggle('open');if(el.parentNode.classList.contains('open'))el.parentNode.querySelectorAll('.site>div')[[...el.closest('nav').children].indexOf(el.parentNode)].querySelector('a').focus();break;
 case 'close':dlg.close();break;
 case 'site':modal('전체 메뉴','<div class="site">'+siteGroups()+'</div><div class="row center">'+btn('×','close','roundClose')+'</div>');break;
 case 'mytab':$('#content').innerHTML=classPalette(i);picked.clear();break;
 case 'account':modal('아주 ABC 팔레트','<p>체험 계정으로 이용합니다. 개인 정보와 비밀번호를 입력할 필요가 없습니다.</p>'+btn(state.login?'체험 로그아웃':'체험 로그인','login'));break;
 case 'login':state.login=!state.login;save();go(state.login?11:'home');break;
 case 'info':modal('비공식 체험판 · 자료 안내','<p>아주대학교 학생용 매뉴얼과 공식 공개 자료를 참고한 로컬 웹입니다. 실제 수강신청, 학교 계정, 성적과 연결되지 않습니다.</p><p>학생 설계 수상작 7개와 공식 시간표의 수업 6개, 공식 시연 분반 12개와 영상 속 반도체회로설계 ABC를 수록했습니다. 단과대학별 연결, 일부 교과목 조합과 학점은 체험용입니다. 저장한 내용은 현재 브라우저에 남습니다.</p>'+external('대학혁신팀 소개 영상','https://www.youtube.com/watch?v=V6swLIkTG20')+'　'+external('학생 설계 ABC',board(13))+'　'+external('시간표 예시',board(24)));break;
 case 'chapter':$('#content').innerHTML=intro(i);break;
 case 'school':go('1/'+b);break;
 case 'star':state.abc=state.abc.includes(i)?state.abc.filter(x=>x!==i):[...state.abc,i];save();if(page===12)render(false);else{el.textContent=state.abc.includes(i)?'★':'☆';el.setAttribute('aria-pressed',state.abc.includes(i))}toast(state.abc.includes(i)?'스크랩했습니다.':'스크랩을 해제했습니다.',12);break;
 case 'block':go('1/detail/'+(page===1&&sub[1]!==undefined?sub[1]:i<8?0:i===15||i>=17?1:i===16?9:10)+'/'+i);break;
 case 'major':majorTab=i;if(page===4)$('#majorBody').innerHTML=majorBody();else render(false);break;
 case 'episode':$('#classes').reset();$('#list').innerHTML=classList(videoSet);break;
 case 'clear':render();break;
 case 'reset':picked.clear();main.querySelectorAll('[type=checkbox]').forEach(x=>x.checked=false);$('#chosen').textContent='';break;
 case 'pick':if(!picked.size)return toast('담을 항목을 선택해 주세요.');add(k,[...picked]);act($('[data-action=reset]'));break;
 case 'detail':case 'syllabus':case 'history':detail(b,a);break;
 case 'lesson':case 'add':add(a==='lesson'?'classes':'courses',[a==='lesson'?b:label(b)]);break;
 case 'remove':if(!picked.size)return toast('삭제할 항목을 선택해 주세요.');state[k]=state[k].filter(n=>!picked.has(n));picked.clear();save();render(false);break;
 case 'year':if(state.terms.length<12)state.terms.push([],[]);save();render(false);break;
 case 'term':termPicker(i);break;
 case 'uncheck':dlg.querySelectorAll('input').forEach(x=>x.checked=false);updatePicks();if($('#preview'))$('#preview').innerHTML='';break;
 case 'apply':state.terms[i]=selected();save();render(false);break;
 case 'schedule':schedule();break;
 case 'generate':timePreview();break;
 case 'directsave':state.slots=draft.slice();save();render(false);archive('times');break;
 case 'applytime':state.slots=draft.slice();save();render(false);break;
 case 'archive':archive(b);break;
 case 'load':modal('보관함',records(b));break;
 case 'inspect':inspectSave(b,c);break;
 case 'exportSaved':download(b,state[b][c]);break;
 case 'open':{const x=state[b][c];if(b==='maps')state.terms=structuredClone(x.items);else state.slots=x.items.slice();Object.assign(state.colors,x.colors);save();go(b==='maps'?15:17);break}
 case 'delete':if(confirm('선택한 저장본을 삭제할까요?')){state[b].splice(+c,1);save();if(dlg.open)modal('보관함',records(b));else render(false)}break;
 case 'download':download(b);break
 }}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-action]');document.querySelectorAll('nav .open').forEach(x=>{if(!x.contains(e.target))x.classList.remove('open')});
 if(el){e.preventDefault();act(el)}
 const a=e.target.closest('a[href^="#"]');if(a){dlg.close();if(a.hash===location.hash)render()}
});
document.addEventListener('change',e=>{
 const x=e.target;
 if(x.closest('#degree')&&x.name==='단과대학'){
 const pair=paths[x.value];['학과(학부)','전공'].forEach((name,i)=>$('#degree [name="'+name+'"]').innerHTML=options([pair[i]],pair[i]));return
 }
 if(x.closest('#kinds')){$('#majorRows').innerHTML=majorTable([...document.querySelectorAll('#kinds :checked')].map(e=>e.value));return}
 if(x.matches('.termCheck')){$('.total strong').textContent=sum([...document.querySelectorAll('.termCheck:checked')].flatMap(e=>state.terms[+e.value]));return}
 if(x.name==='MY 메뉴')return go([11,12,15][x.selectedIndex]);
 if(x.name==='MY 항목')return go(12+x.selectedIndex);
 if(x.name==='드로잉')return go(15+2*x.selectedIndex);
 if(x.closest('.crumb'))return go(x.name==='메뉴'?menus.indexOf(groups[x.selectedIndex][1]):x.name==='하위 메뉴'?menus.indexOf(x.value):'1/'+x.selectedIndex);
 if(x.dataset.color){state.colors[x.dataset.color]=x.value;save()}
 if(x.type==='checkbox'&&!x.closest('#classes')){
 if(x.closest('dialog')){updatePicks();if($('#preview'))$('#preview').innerHTML='';return}
 x.checked?picked.add(x.value):picked.delete(x.value);$('#chosen').textContent=[...picked].join(' · ')
 }
});
document.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,inputs=f.querySelectorAll('input'),v=inputs[0]?.value.trim()||'';
 if(f.id==='ict'){const d=f.querySelector('select');$('#cards').innerHTML=cards(byCollege[1].filter(i=>!d.selectedIndex||ictMeta[i]?.[2]===d.value))}
 if(f.id==='degree'){const data=new FormData(f);majorCollege=data.get('단과대학');majorYear=data.get('년도 설정');majorTab=0;$('#majorBody').innerHTML=majorBody()}
 if(f.id==='search')filter(f);
 if(f.id==='classes')classFilter(f);
 if(f.id==='school'){const i=f.querySelector('select').selectedIndex;if(i!==+sub[1]){history.replaceState(null,'','#1/'+i);render();$('#school input').value=v}
 const arr=(byCollege[i]||[8,9,10,11,12,13,14]).filter(j=>blocks[j].join(' ').toLowerCase().includes(v.toLowerCase()));$('#cards').innerHTML=arr.length?cards(arr):'<p class="blank">일치하는 ABC가 없습니다.</p>'}
 if(f.id==='news')$('#records').innerHTML=newsGallery(v,f.querySelector('select').value);
 if(f.id==='goal'){state.goal=v;save();toast('목표를 저장했습니다.')}
 if(f.id==='archive'){let k=page===16?'maps':'times';$('#records').innerHTML=records(k,state[k].filter(x=>(!v||x.date>=v)&&(!inputs[1].value||x.date<=inputs[1].value)&&x.title.includes(inputs[2].value.trim())))}
 if(f.id==='save'&&v){const k=f.dataset.key,items=structuredClone(k==='maps'?state.terms:state.slots),colors=Object.fromEntries(items.flat().map(n=>[n,color(n)]));state[k].unshift({title:v,items,colors,date:new Date().toLocaleDateString('sv-SE')});save();dlg.close();toast('보관함에 저장했습니다.',k==='maps'?16:18)}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')document.querySelectorAll('nav .open').forEach(d=>{d.classList.remove('open');d.querySelector('button').focus()})
});
document.addEventListener('focusin',e=>document.querySelectorAll('nav .open').forEach(d=>{if(!d.contains(e.target))d.classList.remove('open')}));
window.addEventListener('hashchange',()=>render());
