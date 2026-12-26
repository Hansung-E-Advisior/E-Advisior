const {chromium}=require('playwright-core'),{pathToFileURL}=require('url');
(async()=>{let b=await chromium.launch({channel:'chrome'});try{let p=await b.newPage({viewport:{width:1440,height:810}}),url=pathToFileURL(process.cwd()+'/index.html').href;
await p.goto(url);await p.evaluate(()=>{state.courses=chipCourses.slice();state.terms[3]=chipCourses.slice();state.classes=videoSet.slice();state.slots=videoSet.slice();chipCourses.forEach((n,i)=>state.colors[n]=['#00cf8a','#7445cd','#df0b17'][i]);save()});
for(let [i,h,a] of [[118,1,'site'],[153,4],[200,13],[270,14,'hover'],[330,15],[359,16],[380,17],[440,2],[72,'1/detail/1/15'],[460,'home']]){
await p.goto(url+'#'+h);await p.waitForTimeout(90);if(a==='site')await p.locator('[data-action=site]').click();if(a==='hover')await p.locator('nav>div').last().hover();else await p.mouse.move(1,1);if(h==='home')await p.waitForTimeout(670);await p.screenshot({path:'/tmp/web'+i+'.png'})}
}finally{await b.close()}})()
