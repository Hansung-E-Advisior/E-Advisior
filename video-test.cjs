const {chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({channel:'chrome'});try{
const p=await b.newPage({viewport:{width:1440,height:900}});p.setDefaultTimeout(2600);
const errors=[];p.on('pageerror',e=>errors.push(e.message));
let url=pathToFileURL(process.cwd()+'/index.html').href;
const act=a=>p.locator('[data-action="'+a+'"]').first().click(),go=async n=>{await p.goto(url+'#'+n);await p.waitForFunction(n=>page===n,n)};
await go(1);await act('school:1');await act('block:15');await p.waitForSelector('tbody input');for(let box of await p.locator('tbody input').all())await box.check();await act('pick');
await go(13);await p.locator('[type=color]').first().fill('#00bb8f');await go(15);await act('term:3');for(const box of await p.locator('dialog input').all())await box.check();
assert.equal(await p.locator('.selectedTag').count(),3);await act('apply:3');assert.match(await p.innerText('.total'),/9/);
await go(10);await act('episode');assert.equal(await p.locator('#list tbody tr').count(),5);await p.selectOption('[name=분야]','ABC명');await p.fill('input[type=search]','산업');await p.keyboard.press('Enter');assert.equal(await p.locator('#list tbody tr').count(),3);
await p.selectOption('[name=분야]','교과목명');await p.fill('input[type=search]','공업수학A');await p.keyboard.press('Enter');assert.equal(await p.locator('#list tbody tr').count(),3);await p.locator('#list input').first().check();await p.locator('#list input').nth(1).check();await act('pick');await go(17);await act('schedule');await act('generate');await p.waitForSelector('.conflict');await p.locator('dialog input').nth(1).uncheck();await act('generate');await act('directsave');await p.locator('#save button').click();await go(14);await act('mytab:1');assert.match(await p.innerText('main'),/C125/);assert.deepEqual(errors,[]);console.log('ICT block, term 2-2, keyword, sections, conflict, direct save and history OK')
}finally{await b.close()}})()
