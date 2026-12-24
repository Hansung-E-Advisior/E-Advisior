// 입학 당시 소속, 현재 학적, 모의 계획은 서로 덮어쓰지 않는다.
const entryRoutes=[
 ['신입학','standard','신입학'],['편입학','standard','편입학'],
 ['신입학','overseas','재외국민 신입학'],['신입학','foreign','순수외국인 신입학'],['편입학','foreign','순수외국인 편입학'],['편입학','overseas','재외국민 편입학']
];
const entryYears=[...new Set(admissions.rows.map(r=>r.year))];
const entryLabel=r=>[r.unit,r.major].filter(Boolean).join(' · ');
const entryRoute=p=>entryRoutes.findIndex(([kind,group])=>kind===p.kind&&group===p.group);
const entryRows=p=>admissions.rows.filter(r=>r.year===p.year&&r.kind===p.kind&&r.refs.some(([group])=>group===p.group));
const entryRow=p=>p&&!p.manual&&entryRows(p).find(r=>r.unit===p.unit&&r.major===p.major&&r.shift===p.shift);
const entryText=p=>[p.year+'학년도',entryRoutes[entryRoute(p)][2],entryLabel(p),p.shift].filter(Boolean).join(' · ');
const isTransfer=p=>p?.kind==='편입학';
const entryGrade=()=>freshman()&&isTransfer(ui.entry)?(ui.entry.grade?ui.entry.grade+'학년 편입':'편입생'):Math.floor(nowTerm/2)+1+'학년';
const entryStart=()=>freshman()&&isTransfer(ui.entry)&&ui.entry.grade?(ui.entry.grade-1)*2:0;
function syncEntry(){
 const p=ui.entry;
 state.year=p?.year??account.year;
 state.unit=freshman()&&p?p.unit:account.unit;
 state.graduation=isTransfer(p)?'':(state.year+4)+'-02';
}
function initialEntry(){
 if(ui.entry===undefined&&!freshman())ui.entry={...admissions.demo[account.id]};
 entryDraft={...(ui.entry||{year:account.year,kind:'신입학',group:'standard',unit:'',major:'',shift:''})};
 syncEntry();
}
let entryDraft;
const needsEntry=()=>freshman()&&!ui.entry&&!ui.entryLater;
const showCandidatesOnSave=()=>!ui.pair.length&&!draft.some(Boolean);
const entryLink=(p=ui.entry)=>btn(esc(p?entryLabel(p)+' · '+p.shift:'입학 정보 입력')+icon('ChevronDown',14),'editEntry','entryLink','aria-label="입학 정보 수정"');
function entryForm(inDialog=false){
 const p=entryDraft,rows=entryRows(p);
 const choices=[...new Set(rows.map(entryLabel))];
 const units=[['',rows.length?'입학한 대학 · 학부 · 학과 선택':'자료 없음 · 직접 입력 가능'],...choices,['other','목록에 없어요 · 직접 입력']];
 const shifts=rows.filter(r=>entryLabel(r)===entryLabel(p)).map(r=>r.shift);
 const shiftOptions=p.manual?['주간','야간','확인 필요']:shifts;
 const controls=select('entryYear',entryYears.map(y=>[y,y+'학년도']),p.year,'입학년도')+
   select('entryRoute',entryRoutes.map((r,i)=>[i,r[2]]),entryRoute(p),'입학 구분');
 const valid=!!entryRow(p)||p.manual&&p.unit.trim()&&p.shift;
 const row=entryRow(p);
 const tip=p.manual?'직접 입력한 소속은 학사 기준을 따로 확인해 주세요.':
  !rows.length?'해당 연도 자료를 확보하지 못했어요. 직접 입력할 수 있어요.':
  row?.renamed?'개편 후 명칭은 '+row.renamed+'예요.':
  isTransfer(p)?'편입학년과 인정 학점은 별도로 확인해요.':
  p.unit==='IT공과대학'?'학부와 트랙은 지금 정하지 않아도 돼요.':
  p.unit==='상상력인재학부'?'자율전공으로 시작해 여러 분야를 둘러보세요.':
  '입학 당시 소속을 기준으로 트랙을 찾아드려요.';
 return `<section class="enroll${inDialog?' editing':''}" aria-label="입학 정보">
  ${inDialog?'':'<div class="split"><h2>어디로 입학했나요?</h2>'+btn('나중에','laterEntry','text')+'</div>'}
  <div class="entryFields">
   <div class="entryPair">${controls}</div>
   ${select('entryUnit',units,p.manual?'other':entryLabel(p),'입학 당시 모집단위')}
   ${p.manual?'<input type="text" autocomplete="off" aria-label="모집단위 직접 입력" maxlength="45" placeholder="입학 당시 소속 이름" data-manual value="'+esc(p.unit)+'">':''}
   ${shiftOptions.length?'<div class="entryShift"><b>주야 구분</b>'+shiftOptions.map(s=>btn((s===p.shift?icon('Check',15):'')+s,'entryShift:'+s,'',`aria-pressed="${s===p.shift}"`)).join('')+'</div>':''}
   ${isTransfer(p)?select('entryGrade',[['','편입학년 미확인'],[2,'2학년 편입'],[3,'3학년 편입']],p.grade||'','편입학년'):''}
  </div>
  <small aria-live="polite">${esc(tip)}</small>
  ${inDialog&&row?entrySources(p):''}
  ${btn((inDialog?'저장하기':p.unit&&showCandidatesOnSave()?'저장하고 트랙 보기':'입학 정보 저장')+arrow,'saveEntry','primary wide',valid?'':'disabled')}
  </section>`;
}
function entrySources(p){
 const r=entryRow(p);
 if(!r)return '';
 const refs=new Map();
 for(const [group,key,page] of r.refs)if(group===p.group&&!refs.has(key))refs.set(key,page);
 return '<details class="entryRefs"><summary>모집단위 출처</summary>'+[...refs].map(([key,page])=>{
  const [title,url]=admissions.links[key];
  return '<p>'+link(title+' · PDF '+page+'쪽',url+'#page='+page)+'</p>';
 }).join('')+'</details>';
}
function repaintEntry(control){
 const inDialog=modal.open;
 const parent=inDialog?modal:main;
 const form=parent.querySelector('.enroll');
 if(!form)return;
 form.outerHTML=entryForm(inDialog);
 parent.querySelector(control)?.focus({preventScroll:true})
}
function changeEntry(key,value){
 const p=entryDraft;
 if(key==='entryGrade'){p.grade=Number(value)||null;return}
 if(key==='entryYear'||key==='entryRoute'){
  if(key==='entryYear')p.year=Number(value);
  else [p.kind,p.group]=entryRoutes[Number(value)];
  Object.assign(p,{unit:'',major:'',shift:'',grade:null,manual:false});
 }else if(key==='entryUnit'){
  const list=entryRows(p).filter(r=>entryLabel(r)===value);
  Object.assign(p,{unit:list[0]?.unit||'',major:list[0]?.major||'',manual:value==='other',shift:list.length===1?list[0].shift:''});
 }else if(key==='entryShift'){p.shift=value}
 repaintEntry(p.manual&&key==='entryUnit'?'[data-manual]':key==='entryShift'?'[aria-pressed=true]':'[data-key="'+key+'"]')
}
function entryAction(k,v){
 switch(k){
 case 'editEntry':
   initialEntry();
   pop('입학 정보',entryForm(true)+'<small>가상 계정에만 저장해요. 현재 소속과 계획은 유지돼요.</small>');break;
 case 'laterEntry':ui.entryLater=true;save();draw();break;
 case 'entryShift':changeEntry(k,v);break;
 case 'saveEntry':{
   const p={...entryDraft,unit:entryDraft.unit.trim()};
   if(!entryRow(p)&&!(p.manual&&p.unit&&p.shift))return;
   const firstSetup=!modal.open;
   ui.entry=p;delete ui.entryLater;syncEntry();
   if(freshman()){
     term=Math.max(term,entryStart());
     if(firstSetup||screen==='home')term=entryStart();
     if(trial&&screen==='cart'){trial=null;config=0}
   }
   const stored=save();modal.close();draw();
   if(!stored)notify('저장 공간이 부족해 이 창에서만 유지돼요.');
   else if(firstSetup&&showCandidatesOnSave())pick(0);
   else notify('입학 정보를 저장했어요. 기존 계획은 그대로예요.');
   break}
 default:return false
 }
 return true
}
function entryAccount(a){
 const p=a===account?ui.entry:read(a.id)?.entry||(a.id!=='first'?admissions.demo[a.id]:null);
 return {grade:a.id==='first'&&isTransfer(p)?'편입생':Math.floor(a.term/2)+1+'학년',detail:(p?entryLabel(p)+' · '+p.shift:a.group)+' · '+duo(a.tracks)}
}

// 2026 교육과정에 연결되는 후보만 우선 안내한다. 규정상 자격 통과로 처리하지 않는다.
function entryTracks(p=ui.entry){
 const r=entryRow(p);
 if(!r||p.group!=='standard')return [];
 const unit=r.unit;
 if(unit==='상상력인재학부')return tracks.filter(t=>t!=='창업트랙'&&DB[t].dept!=='예술학부');
 if(unit==='IT공과대학'){
   const names=Object.values(admissions.it[p.year===2027&&!isTransfer(p)?2027:2026].학부별트랙).flat();
   return tracks.filter(t=>names.includes(short(t)));
 }
 const dept=({'미래융합사회과학대학':'사회과학부','AI패션학부':'글로벌패션산업학부','AI융합디자인학부':'ICT디자인학부','AI뷰티디자인학과':'뷰티디자인매니지먼트학과'})[unit]||unit;
 if(dept==='ICT디자인학부'&&p.year!==2027){
   return tracks.filter(t=>DB[t].dept===dept&&(p.shift==='야간'?admissions.night:admissions.day).includes(short(t)))
 }
 if(r.major)return tracks.filter(t=>t===r.major);
 const names=admissions.groups[dept];
 return tracks.filter(t=>names?names.includes(short(t)):t===dept)
}
function entryHint(p=ui.entry){
 if(!p)return '입학 정보를 입력하면 내 소속의 1트랙부터 볼 수 있어요.';
 if(!entryTracks(p).length)return '이 입학 조건의 1트랙 후보는 확인이 필요해요. 전체 목록에서 탐색할 수 있어요.';
 if(isTransfer(p))return '입학 당시 소속 기준이에요. 학사편입과 일반편입의 트랙 수가 다를 수 있어요.';
 if(p.year===2027&&p.unit==='IT공과대학')return '2027학년도 개편안에 있는 지능형실감미디어공학은 수업 자료가 없어 비교 목록에서 제외했어요.';
 if(p.year===2027)return '개편 전 2026년 자료로 살펴봐요. 신규 트랙과 신청 조건은 학교 공지를 확인하세요.';
 if(p.unit==='IT공과대학'&&freshman()&&p.year===2026)return '1학년 2학기에 트랙을 신청해요. 지금은 학부를 정하지 않고 관심 있는 트랙을 골라 보세요.';
 if(p.unit==='IT공과대학')return '2026년 기준으로 세 학부의 트랙을 모았어요. 2트랙은 다른 대학에서도 찾을 수 있어요.';
 if(p.unit==='상상력인재학부')return '자율전공의 1트랙 탐색 예시예요. 자기설계전공은 별도 확인이 필요해요.';
 return '입학 당시 소속 기준이에요. 2트랙은 다른 대학에서도 찾아보세요.';
}
function entryCaution(t){
 const p=ui.entry,local=entryTracks();
 if(!p||!t)return '';
 if(!local.length)return '이 입학 조건은 1트랙 선택 자격을 별도로 확인해 주세요.';
 if(!local.includes(t))return entryLabel(p)+' 입학 기준으로는 '+short(t)+'이 1트랙 후보에 없어요. 다른 소속의 조합으로 미리 볼 수 있어요.';
 return '';
}
function entryAuditLimit(){
 const p=ui.entry;
 if(!p)return '';
 const r=entryRow(p);
 if(isTransfer(p))return '편입 전 인정 학점과 적용 교육과정이 필요해요.';
 if(!r||p.group!=='standard'||p.year===2027||!['모집단위 내 트랙 탐색','자율전공'].includes(r.role))return '이 입학 조건의 졸업 기준은 별도 확인이 필요해요.';
 return '';
}
