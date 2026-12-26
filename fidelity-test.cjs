const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 const p=await b.newPage({viewport:{width:1366,height:820}}),url=pathToFileURL(process.cwd()+'/index.html').href; p.setDefaultTimeout(2700);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const act=a=>p.locator('[data-action="'+a+'"]').first().click(),go=async n=>{await p.goto(url+'#'+n);await p.waitForFunction(n=>page===n,n)};
 await go(1);await act('school:1');await act('block:15');await act('detail:디지털집적회로');assert.match(await p.innerText('dialog'),/ASE341/);await p.locator('dialog [data-action="history:디지털집적회로"]').click();assert.equal(await p.locator('dialog tbody tr').count(),6);await p.keyboard.press('Escape');
 await go(4);await p.selectOption('#degree [name=단과대학]','첨단ICT융합대학');await p.locator('#degree button').click();assert.equal(await p.locator('#majorRows tbody tr').count(),5);await p.locator('#majorRows .sort').first().click();await p.locator('#kinds input').nth(1).uncheck();assert.match(await p.innerText('#majorRows'),/없습니다/);
 await p.evaluate(()=>{state.terms[3]=chipCourses.slice();state.slots=videoSet.slice();state.colors[videoSet[0]]='#228844';save()});
 await go(15);await p.locator('.termCheck[value="3"]').uncheck();assert.equal(await p.innerText('.total strong'),'0');
 for(const [k,n] of [['maps',15],['times',17]]){
 if(n===17)await p.evaluate(()=>{state.slots=videoSet.slice();state.colors[videoSet[0]]='#228844';save()});await go(n);await act('archive:'+k);await p.locator('#save button').click();
 await p.evaluate(()=>{state.terms[3]=[];state.slots=[];state.colors[videoSet[0]]='#ffffff';save()});await go(n+1);await act('inspect:'+k+':0');
 assert.ok(await p.evaluate(()=>!state.terms[3].length&&!state.slots.length));if(n===17)assert.equal(await p.locator('#savedView .block').evaluateAll(es=>es.some(x=>x.style.background==='rgb(34, 136, 68)')),true);
 const d=p.waitForEvent('download');await act('exportSaved:'+k+':0');const f=await d;await f.saveAs('/tmp/ajou-'+k+(n===17?'.png':'.csv'));await p.keyboard.press('Escape');
 }
 await go(2);await p.fill('#news input','매뉴얼');await p.keyboard.press('Enter');assert.equal(await p.locator('.newsGallery article').count(),1);assert.deepEqual(errors,[]);console.log('Details, major filters, credits, archive preview and exports, notice search OK')
 }finally{await b.close()}})()
