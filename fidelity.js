// 공개 영상에서 제목만 확인한 ABC는 과목을 임의로 연결하지 않는다.
const ictMeta={
 17:[9,'박성준 · 오일권 · 김정민','지능형반도체공학전공'],
 15:[9,'이하영 · 지동우 · 이종민','지능형반도체공학전공'],
 18:[9,'정재성','전자공학전공'],
 19:[8,'송봉섭 · 이상현','미래모빌리티공학전공']
};
blocks.push(['반도체소자공정'],['스마트그리드'],['자율주행자동차']);
byCollege[1]=[17,15,18,19,13];
const majorRows=[
 ['안테나공학','4-2','6G 무선통신 및 K-위성 응용 전파 전송 이론'],
 ['전파공학','3-1','',1],
 ['센서인터페이스설계','4-2','시스템 반도체 응용 아날로그 집적회로 설계'],
 ['아날로그집적회로','3-2','시스템 반도체 응용 아날로그 집적회로 설계'],
 ['RF회로','3-2','시스템 반도체 응용 아날로그 집적회로 설계']
];
for(const [n] of majorRows)if(!courses.includes(n))courses.push(n);
function ictList(){
 return '<form id="ict" class="collegeSearch"><b>전공</b>'+select(['전공학과 선택',...uniq(Object.values(ictMeta).map(x=>x[2]))],'전공학과 선택','전공학과')+'<button class="btn">⌕　검색</button></form><div id="cards">'+cards(byCollege[1])+'</div>'
}
function unknownABC(i){
 const [points,names]=ictMeta[i];
 return '<div class="blueTitle">'+blocks[i][0]+star(i)+'</div>'+grid(['구분','내용'],[['이수 학점',points+'학점'],['제안자',names]])+tip('영상에 교과목 목록이 공개되지 않은 ABC입니다. 스크랩하거나 반도체회로설계의 교과목을 확인해 보세요.')+tools('',link('목록','1/1','btn outline')+link('반도체회로설계','1/detail/1/15','btn'))
}
function siteGroups(){
 const group=(i,items)=>'<div><b>'+groups[i][0]+'</b>'+join(items,x=>typeof x==='number'?link(menus[x].replace('My 팔레트 · ',''),x):x)+'</div>';
 const sub=t=>'<strong>'+t+'</strong>';
 return group(0,[0,1,join(colleges,(t,i)=>link(t,'1/'+i,'indent')),2])+group(1,[3,sub('전공 교육과정'),...plans.slice(0,5).map((x,j)=>link(x[0],4+j,'indent')),9])+group(2,[10])+group(3,[11,sub('My 팔레트'),12,13,14,sub('My 드로잉'),link('교육과정 로드맵',15),link('모의시간표',17),link('로드맵 보관함',16,'indent'),link('시간표 보관함',18,'indent')])
}
const paths={
 '공과대학':['기계공학과','기계공학전공'],
 '첨단ICT융합대학':['전자공학과','전자공학전공']
};
let majorCollege='공과대학',majorYear='2025';
function majorPage(){
 const [dept,degree]=paths[majorCollege];
 const field=(t,opts,val)=>'<label><b>'+t+'</b>'+select(opts,val,t)+'</label>';
 return tip('전공 교육과정에서 과목명과 개설 이력을 확인하세요.','영상과 매뉴얼에 공개된 과목만 표시합니다. 이수 요건은 해당 학년도 요람에서 확인하세요.')+
 '<form id="degree"><div>'+field('년도 설정',['2025','2026'],majorYear)+'</div><div>'+field('단과대학',Object.keys(paths),majorCollege)+field('학과(학부)',[dept],dept)+field('전공',[degree],degree)+'<button class="btn">⌕　검색</button></div></form><div id="majorBody">'+majorBody()+'</div>'
}
function majorBody(){
 const ict=majorCollege==='첨단ICT융합대학';
 return '<div class="blueTitle">'+paths[majorCollege][1]+'(과)</div>'+grid([], [['전공 소개',ict?external('바로가기','https://ece.ajou.ac.kr/'):external('학교 홈페이지','https://www.ajou.ac.kr/')],['이수 요건',external('요람 다운로드 페이지 바로가기','https://www.ajou.ac.kr/kr/bachelor/bulletin.do')]])+
 '<div class="tabs">'+join(['전공 과목','교양필수(대학필수/BSM/계열필수)'],(t,i)=>btn(t,'major:'+i,i===majorTab?'on':''))+'</div>'+
 (majorTab?'':'<div class="row" id="kinds">'+join(['전공기초','전공선택','전공필수'],t=>'<label><input type="checkbox" value="'+t+'" checked> '+t+'</label>')+'</div>')+'<div id="majorRows">'+majorTable()+'</div>'
}
function majorTable(kinds=['전공기초','전공선택','전공필수']){
 if(majorYear!=='2025')return '<p class="blank">2026년 자료는 공개 예시에 없습니다.</p>';
 if(majorTab)return tip('교양필수 체험용 예시입니다.')+results(plans[5].slice(4,6));
 const ict=majorCollege==='첨단ICT융합대학';
 const values=ict?majorRows:plans[0].slice(1).map(n=>[n,'—','']);
 const rows=kinds.includes('전공선택')?values.map(([n,rec,abc,group],i)=>[i+1,check(n,picked.has(n)),abc?'<span class="badge">'+abc+'</span>':badge(n),'전공과목','전선',paths[majorCollege][1]+'(과)',detailBtn(n),group||'—',credit(n),rec,btn('상세보기','history:'+n,'')]):[];
 return grid(['번호','선택','ABC','교과구분','학수구분','개설전공','과목명','그룹선택','학점','이수권장','개설이력'],rows,'현재 조건에 해당하는 예시 과목이 없습니다.')+tray(false,false)
}
function myCourses(){
 const rows=state.courses.map((n,i)=>{
 const isChip=chipCourses.includes(n),isEE=majorRows.find(x=>x[0]===n),kind=plans[5].includes(n)?'교양':'전공과목';
 return [i+1,check(n,picked.has(n)),'<input type="color" data-color="'+n+'" aria-label="'+n+' 색상" value="'+color(n)+'">',badge(n),kind,isChip||isEE?'전선':'—',isChip?'지능형반도체공학전공(과)':isEE?'전자공학전공(과)':'—',detailBtn(n),isEE?.[3]||'—',credit(n),isChip?(n===chipCourses[1]?'3-1':'3-2'):isEE?.[1]||'—','—']
 });
 return tip('Color clip으로 색상을 지정하면 교육과정 로드맵에 반영됩니다.','이수 여부는 학교 학사 정보와 연결되지 않아 표시되지 않습니다.')+
 grid(['번호','선택','Color clip','ABC','교과구분','학수구분','개설 전공','과목명','그룹선택','학점','이수권장','수강 여부'],rows,'담은 교과목이 없습니다. '+link('교과목 조회 →',3))+tray(false,true)+tools('',link('더 담기',3,'btn outline')+link('교육과정 로드맵 그리기',15,'btn'))
}
function crumbs(g,heading,isSchool,isBlock){
 let html=link('⌂','home')+select(groups.map(x=>x[0]),g[0],'메뉴');
 if(page>=12){
 const type=page<15?'MY 팔레트':'MY 드로잉';
 html+=select(['나의 수강내역','MY 팔레트','MY 드로잉'],type,'MY 메뉴');
 if(page<15)html+=select(['ABC','교과목','수업'],heading,'MY 항목');
 else html+=select(['교육과정 로드맵','모의시간표'],page<17?'교육과정 로드맵':'모의시간표','드로잉')+select(menus.slice(page<17?15:17,page<17?17:19),menus[page],'하위 메뉴');
 }else{
 html+=select(g.slice(1),menus[page],'하위 메뉴');
 if(isSchool||isBlock)html+=select([...colleges,'학생 설계 ABC'],heading,'단과대학')
 }
 return '<div class="crumb">'+html+'</div>'
}
function roadmapBoard(terms,readOnly=false,colors={}){
 const years=terms.length/2;
 return '<div class="board"><table><tbody>'+join([0,1],s=>{
 const cells=Array.from({length:years},(_,i)=>i*2+s);
 return '<tr>'+join(cells,i=>'<th>'+(readOnly?'':'<input type="checkbox" class="termCheck" aria-label="'+termName(i)+' 학점 합산" value="'+i+'" checked> ')+termName(i)+'</th>')+'</tr><tr>'+join(cells,i=>'<td>'+join(terms[i],n=>'<span class="block" style="'+ink(n,colors[n])+'">'+n+'</span>')+(readOnly?'':btn('설정','term:'+i,'btn tiny pill'))+'</td>')+'</tr>'
 })+'</tbody></table>'+(!readOnly&&years<6?btn('＋','year','yearAdd'):'')+'</div><div class="total">총 학점　<strong>'+sum(terms.flat())+'</strong></div>'
}
function inspectSave(k,i){
 const x=state[k][i];
 modal(esc(x.title),'<div id="savedView">'+tools(x.date,btn('다운로드 ↓','exportSaved:'+k+':'+i,'btn pill'))+(k==='maps'?roadmapBoard(x.items,true,x.colors):week(x.items,x.colors))+tools('현재 편집 내용은 불러올 때 바뀝니다.',btn('목록','close','btn outline')+btn('불러오기','open:'+k+':'+i))+'</div>')
}
function digital(mode){
 const close=btn('닫기','close','btn dark pill');
 if(mode==='history'){
 const rows=Array.from({length:6},(_,i)=>[i+1,2025-Math.floor(i/2),(2-i%2)+'학기',i===5?'신설':'','전선','디지털집적회로',3,3,'']);
 modal('개설 이력 상세 보기',grid(['번호','년도','학기','변경','학수구분','과목명','학점','시간','비고'],rows)+tools('공식 영상에 표시된 교육과정 이력 · 실제 분반 개설과 다를 수 있습니다.',close))
 }else modal('디지털집적회로','<table class="facts"><tbody><tr><th>교과목 명</th><td>디지털집적회로</td><th>교과목 키워드</th><td colspan="3">#디지털 #IC #CombinationalLogic #SequentialLogic #Timing #PhysicalLayout</td></tr><tr><th>교과목 해설</th><td colspan="5">전자소자의 동작부터 논리 게이트, 레지스터, 제어기, 연산기, 메모리 설계까지 다룹니다. 회로의 속도와 소비 전력, 배선과 잡음이 시스템 설계에 미치는 영향을 살펴봅니다.</td></tr><tr><th>학점</th><td>3 (이론+설계)</td><th>권장 이수 학년·학기</th><td>3-2</td><th>과목코드</th><td>ASE341</td></tr><tr><th>개설 대학</th><td>첨단ICT융합대학</td><th>공학인증여부</th><td>N</td><th>ABC</th><td>반도체회로설계</td></tr><tr><th>관련 전공</th><td colspan="5">미래반도체 연계전공 · 미래반도체(핵심) · 인공지능반도체 연계전공 · 인공지능반도체설계(심화) · 전자공학전공</td></tr></tbody></table>'+tools('영상 기준',btn('개설 이력','history:디지털집적회로','btn outline')+btn('교과목 Pick','add:디지털집적회로')+close))
}
function newsGallery(q='',scope='전체'){
 const entries=[[3,'[필독] ABC팔레트 사용자 매뉴얼',''],...news].filter(([id,title])=>(scope==='작성자'?'교육혁신팀':scope==='제목'?title:title+' 교육혁신팀').includes(q));
 return '<div class="newsGallery">'+join(entries,([id,t,d])=>'<article><a href="'+(id===3?board(3):'#2/'+id)+'" '+(id===3?'target="_blank" rel="noopener"':'')+'><div class="poster">'+img('img-combination')+'<strong>'+(id===3?'사용자 매뉴얼':id===24?'모의시간표 설계':id===13?'학생 설계 ABC':id===6?'수업 탐색':id===7?'시간표 설계':'ABC 팔레트 소식')+'</strong></div><h3>'+esc(t)+'</h3></a><small>교육혁신팀　'+d+'</small></article>')+'</div>'+(entries.length?'':'<p class="blank">일치하는 공지가 없습니다.</p>')
}
render();
// 각 목록에서 현재 보이는 행만 정렬하고 선택 상태는 유지한다.
function sortable(){
 for(const th of document.querySelectorAll('#majorRows thead th,.classRows thead th,#content:has(.blueTitle) thead th,dialog:has(#termPicks) thead th')){
 const title=th.textContent;
 if(!['번호','과목명','학점','이수권장','수강번호','개설전공','교과구분','교수명','요일/교시','시간','학수구분'].includes(title)||th.querySelector('button'))continue;
 const button=document.createElement('button');button.textContent=title;button.className='sort';button.setAttribute('aria-label',title+' 정렬');th.replaceChildren(button);
 button.onclick=()=>{
 const table=th.closest('table'),body=table.tBodies[0],dir=th.getAttribute('aria-sort')==='ascending'?-1:1;
 table.querySelectorAll('[aria-sort]').forEach(x=>x.removeAttribute('aria-sort'));th.setAttribute('aria-sort',dir===1?'ascending':'descending');
 const text=r=>r.cells[th.cellIndex]?.textContent.trim()||'';
 body.append(...[...body.rows].sort((a,b)=>dir*text(a).localeCompare(text(b),'ko',{numeric:true})))
 }
 }
}
for(const root of [main,dlg])new MutationObserver(events=>{if(events.some(e=>[...e.addedNodes].some(n=>n.nodeType===1&&(n.matches('table')||n.querySelector('table')))))sortable()}).observe(root,{childList:true,subtree:true});
sortable()
