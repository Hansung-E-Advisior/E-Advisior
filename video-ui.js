function chipView(){
 const rows=chipCourses.map((n,i)=>[check(n,picked.has(n)),badge(n),'전공과목','전선','지능형반도체공학전공(과)',detailBtn(n),3,3,['3-2','3-1','3-2'][i],i?'이론':'이론+설계',btn('상세보기','history:'+n,'')]);
 return '<div class="blueTitle">반도체회로설계'+star(15)+'</div>'+grid([], [['개요','아날로그·디지털 집적회로의 원리를 익히고 회로를 해석하고 설계합니다. 관련 진로는 반도체 회로 설계, IP 개발, 검증입니다.'],['제안자','이하영　 지동우　 이종민']])+'<h2>교과목 리스트</h2>'+grid(['선택','ABC','교과구분','학수구분','개설 전공','과목명','학점','시간','이수권장','수업구분','개설이력'],rows)+tray(false,false)+tools('','<a class="btn dark pill" href="#1/1">목록</a>')
}
function tray(lesson,mine){
 return '<div class="tray"><b>선택 '+(lesson?'수업':'교과목')+'</b><span id="chosen">'+[...picked].join(' · ')+'</span>'+btn('↻ 초기화','reset','btn outline')+btn(mine?'삭제':'✓ Pick',mine?'remove':'pick',mine?'btn dark':'btn')+'</div>'
}
function classSearch(){
 const group=(title,items)=>'<div class="wide"><b>'+title+'</b>'+join(items,x=>'<label><input type="checkbox" checked name="'+title+'" value="'+x+'"> '+x+'</label>')+'</div>';
 const field=(t,opts)=>'<label><b>'+t+'</b>'+select(opts,opts[0],t)+'</label>';
 return tip('과목명에서 상세 정보를 확인하고, 수강번호로 분반을 구분하세요.','공식 시간표와 큐레이션에 나온 수업입니다. 학기 분류는 체험용입니다.')+
 '<form id="classes"><div class="filters classFilter">'+field('학년도',['2025','2026'])+field('학기',['전체','1학기','2학기'])+field('교과구분',['전체','전공과목','영역별교양'])+field('개설학과(전공)',['전체',...uniq([...sectionInfo.values()].map(x=>x.dept))])+group('수업 언어',['한국어','영어'])+group('수업 방식',['대면수업','비대면수업','혼용수업(대면+비대면)'])+group('공학인증여부',['Y','N'])+'<div class="wide"><b>키워드 검색</b>'+select(['전체','교과목명','교과목 키워드','ABC명','교수명','수강번호'],'전체','분야')+'<input type="search" name="검색어" placeholder="수업명, 교수명, 수강번호 등">'+select(['요일 전체',...days],'요일 전체','요일')+'</div></div>'+tools(btn('EP.02 시연 수업 5개 보기','episode','btn outline'),btn('초기화','clear','btn outline')+'<button class="btn">⌕　검색</button>')+'</form><div id="list">'+classList(meetings.map(x=>x[0]))+'</div>'
}
function classFilter(f){
 const d=new FormData(f),get=n=>d.get(n),match=(k,v)=>get(k)==='전체'||get(k)===v;
 const ns=meetings.filter(([n,type,prof,t,room])=>{
 const meta=sectionInfo.get(n),abc=meta?.abc||blocks[subject(label(n))]?.[0]||'';
 const fields={'교과목명':label(n),'교과목 키워드':[label(n),abc,meta?.dept].join(' '),'ABC명':abc,'교수명':prof,'수강번호':meta?.code||''};
 const text=fields[get('분야')]??[...Object.values(fields),room,t].join(' ');
 const allowed=(k,v)=>v?d.getAll(k).includes(v):d.getAll(k).length===2;
 return get('학년도')==='2025'&&match('학기',meta?'2학기':'1학기')&&match('교과구분',type)&&match('개설학과(전공)',meta?.dept)&&allowed('수업 언어',meta?.lang)&&allowed('공학인증여부',meta?.cert)&&d.getAll('수업 방식').includes('대면수업')&&(get('요일')==='요일 전체'||t.includes(get('요일')))&&text.toLowerCase().includes(get('검색어').trim().toLowerCase())
 }).map(r=>r[0]);
 $('#list').innerHTML=classList(ns)
}
function classList(ns,mine=false){
 const head=['번호','선택',...(mine?['Color clip']:[]),'ABC','수강번호','개설학과','교과구분','과목명','수업계획서','공학인증','교수명','학점','시간','요일/교시','강의실','영어강의'];
 const rows=ns.map((n,i)=>{
 const m=session(n),meta=sectionInfo.get(n),title=label(n);
 return [ns.length-i,check(n,picked.has(n)),...(mine?['<input type="color" data-color="'+n+'" aria-label="'+n+' 색상" value="'+color(n)+'">']:[]),meta?.abc?'<span class="badge">'+meta.abc+'</span>':badge(title),meta?.code||'—',meta?.dept||'—',m[1],btn(title+' ⧉','detail:'+n,''),btn('보기','syllabus:'+n,''),meta?.cert||'—',m[2],credit(n),meta?.hours||3,m[3],m[4],meta?meta.lang==='영어'?'O':'X':'—']
 });
 return tools('전체 '+ns.length+'건',ns.length?'':'공개 예시에 맞는 항목이 없습니다. 조건을 바꿔보세요.')+'<div class="classRows">'+grid(head,rows)+'</div>'+tray(true,mine)
}
function clashes(ns){
 const used=new Map,issues=[];
 for(let n of ns)for(let t of session(n)[3].split(' ')){
 if(used.has(t))issues.push(t+'　'+used.get(t)+' / '+n);else used.set(t,n)
 }
 return issues
}
function timePreview(){
 draft=selected();const bad=clashes(draft);
 $('#preview').innerHTML=bad.length?'<p class="conflict" role="alert">수업 시간이 겹칩니다. 한 분반만 선택하세요.<br>'+bad.join('<br>')+'</p>':week(draft)+tools('',btn('시간표 적용','applytime')+(draft.length?btn('저장','directsave','btn dark'):''));
 $('#preview').scrollIntoView({block:'nearest'})
}
function categories(){
 return '<div class="site">'+join(groups,(g,j)=>'<div><b>'+g[0]+'</b>'+join(g.slice(1),(n,k)=>{
 const branch=j===3&&[1,4].includes(k)?'<strong>'+(k===1?'MY 팔레트':'MY 드로잉')+'</strong>':'';
 return branch+link(n.replace('My 팔레트 · ',''),menus.indexOf(n))+(j===0&&k===1?join(colleges,(t,i)=>link(t,'1/'+i,'indent')):'')
 })+'</div>')+'</div>'
}
function classPalette(historyTab=0){
 return tip('Color clip으로 모의시간표의 수업 색상을 지정하세요.','수업 전체 조회에서 Pick한 분반만 표시됩니다.')+tools('MY 팔레트',link('수업 담기',10,'btn outline')+link('모의시간표 그리기',17,'btn'))+
 '<div class="tabs">'+join(['수업','History'],(s,i)=>btn(s,'mytab:'+i,historyTab===i?'on':''))+'</div>'+
 (historyTab?tools('저장한 모의시간표 기준',link('보관함',18,'btn outline'))+grid(['저장일','제목','수업명','요일 / 교시'],state.times.flatMap(o=>o.items.map(n=>[o.date,esc(o.title),detailBtn(n),session(n)[3]])),'저장한 수업 이력이 없습니다.'):classList(state.classes,true))
}
function termPicker(i){
 const ns=uniq([...state.courses,...state.terms[i]]);
 const rows=ns.map(n=>[check(n,state.terms[i].includes(n)),'<span class="swatch" style="'+ink(n)+'"></span>',badge(n),plans[5].includes(n)?'교양':'전공과목',chipCourses.includes(n)?'전선':'—',chipCourses.includes(n)?'지능형반도체공학전공(과)':'—',n,credit(n),chipCourses.includes(n)?(chipCourses.indexOf(n)===1?'3-1':'3-2'):'—']);
 modal('나의 교육과정 · '+termName(i),ns.length?grid(['선택','Color clip','ABC','교과구분','학수구분','개설 전공','과목명','학점','이수권장'],rows)+'<div class="tray"><b>선택 교과목</b><span id="termPicks"></span>'+btn('↻ 초기화','uncheck','btn outline')+btn('✓ 저장','apply:'+i)+'</div>':tools('먼저 교과목을 Pick해 주세요.',link('교과목 찾기',3,'btn')));
 updatePicks()
}
function updatePicks(){
 const pane=$('#termPicks');if(!pane)return;
 pane.innerHTML=join(selected(),n=>'<span class="selectedTag">'+n+'</span>')
}
