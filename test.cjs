const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(2200);
const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
let url=pathToFileURL(process.cwd()+'/index.html').href;
await p.goto(url);await p.screenshot({path:'/tmp/abc-web.png'});
const act=a=>p.locator('[data-action="'+a+'"]').first().click(),go=async n=>{await p.goto(url+'#'+n);await p.waitForFunction(n=>page===n,n)};
for(let i=0;i<19;i++){await go(i);assert.ok(await p.locator('h1').isVisible());if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log('overflow',i)}
await go(1);await act('school:0');await act('star:0');await act('block:0');await p.locator('tbody input').first().check();await act('pick');await p.locator('#notice a').click();await p.getByText('교육과정 로드맵 그리기',{exact:true}).filter({visible:true}).last().click();await act('term:0');await p.locator('dialog input').first().check();await act('apply:0');await act('archive:maps');await p.locator('#save button').click();await go(16);await act('open:maps:0');await p.waitForSelector('.total');
await go(10);await p.fill('input[type=search]','노사');await p.keyboard.press('Enter');assert.equal(await p.locator('tbody tr').count(),1);await p.locator('tbody input').check();await act('pick');await go(17);await act('schedule');await act('generate');await act('applytime');await act('archive:times');await p.locator('#save button').click();await p.reload();await act('load:times');await act('open:times:0');assert.equal(await p.locator('.week .block').count(),2);
const d=p.waitForEvent('download');await act('download:times');assert.match((await d).suggestedFilename(),/png$/);await go(1);await act('school:10');await act('block:9');await p.waitForSelector('tbody input');assert.equal(await p.locator('tbody input').count(),3);
await go(11);await p.fill('#goal input','전공 탐색');await p.keyboard.press('Enter');await p.reload();assert.equal(await p.inputValue('#goal input'),'전공 탐색');
await p.setViewportSize({width:1024,height:768});for(let i=0;i<19;i++){await go(i);if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))console.log('overflow 1024',i)}
await p.locator('nav > div > button').first().focus();await p.keyboard.press('Enter');await p.keyboard.press('Enter');await p.waitForFunction(()=>page===0);assert.deepEqual(errors,[]);console.log('Passed');
}finally{await b.close()}})()
