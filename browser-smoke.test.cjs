'use strict';
// Synthetic browser test. Never connects to production or reads private records.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { setTimeout: delay } = require('node:timers/promises');
// Poll via direct CDP evaluation rather than waitForFunction's in-page eval.
// Keep the application's Content Security Policy enabled.
async function eventually(page,predicate,arg){
 const until=Date.now()+15000;
 do{if(await page.evaluate(predicate,arg))return;await delay(100);}while(Date.now()<until);
 throw Error('Timed out checking: '+predicate.toString());
}
const origin = 'https://academicos-101.pages.dev';
const user = '00000000-0000-4000-8000-000000000001';
const rows = [
 ['profile',{id:'p',name:'Example Student',chineseName:'测试',nationality:'Example'}],
 ['degrees',{id:'d',name:'Master of Engineering',level:'Postgraduate',university:'Example University',status:'Ongoing',currentTerm:1,semesters:4,termStart:'2026-08-24',termWeeks:21}],
 ['courses',{id:'c',name:'Example Mathematics',degree:'Postgraduate',term:1,credits:2,assessmentMethod:'Examination',assessmentStatus:'Pending',assessmentDate:'2026-12-22',assessmentStart:'13:30',assessmentEnd:'15:05'}],
 ['courses',{id:'u',name:'Example Undergraduate Course',degree:'Undergraduate',term:1,credits:2,score:90}],
 ['routine',{id:'r',name:'Example Mathematics',day:'Tuesday',start:'13:30',end:'15:05',room:'Room A',termStart:'2026-08-24',weekFrom:3,weekTo:18}],
 ['tasks',{id:'t',name:'Example assignment',date:'2026-12-23',status:'Pending'}],
 ['research',{id:'s',name:'Example research',kind:'Research overview',direction:'Wireless networks',progress:0}]
].map(([collection,payload])=>({collection,record_id:payload.id,payload,updated_at:'2026-12-06T00:00:00Z'}));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webmanifest':'application/manifest+json'};
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const context=await browser.newContext();
  await context.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin===origin){
    const rel=u.pathname==='/'?'index.html':u.pathname.slice(1);
    const file=path.resolve(__dirname,rel);
    if(!file.startsWith(__dirname+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
    return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',body:fs.readFileSync(file)});
   }
   if(u.hostname==='gqlmlxjfkredszlekqrg.supabase.co'){
    const headers={'access-control-allow-origin':origin,'access-control-allow-methods':'GET,POST,OPTIONS','access-control-allow-headers':'*'};
    if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers});
    if(u.pathname==='/auth/v1/token')return route.fulfill({headers,json:{access_token:'synthetic-token',refresh_token:'synthetic-refresh',expires_in:3600,user:{id:user}}});
    if(u.pathname==='/auth/v1/logout')return route.fulfill({status:204,headers});
    if(u.pathname==='/rest/v1/academic_records'&&route.request().method()==='GET')return route.fulfill({headers,json:rows});
   }
   return route.abort();
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin);
  await page.locator('#loginEmail').fill('example@example.test');
  await page.locator('#loginPassword').fill('synthetic-password');
  await page.locator('#loginButton').click();
  await eventually(page,()=>!document.body.classList.contains('signed-out'));
  const routes=['dashboard','profile','postgraduate','undergraduate','awards','research','routine','calendar','tasks','settings'];
  for(const [width,height] of [[320,700],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1366,768],[1920,1080],[2560,1440],[844,390]]){
   await page.setViewportSize({width,height});
   for(const route of routes){
    await page.evaluate(r=>{location.hash=r},route);
    await eventually(page,r=>document.querySelector('#nav a[aria-current="page"]')?.getAttribute('href')==='#'+r,route);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
    assert.equal(overflow,false,'Horizontal page overflow: '+width+'x'+height+' '+route);
   }
   console.log('Viewport passed '+width+'x'+height);
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('#menuToggle').click();
  assert.equal(await page.locator('#menuToggle').getAttribute('aria-expanded'),'true');
  await page.locator('#nav a[href="#profile"]').click();
  await eventually(page,()=>location.hash==='#profile'&&!document.body.classList.contains('drawer-open'));
  await page.locator('#theme').click();
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('theme-dark')),true);
  await page.locator('.mobile-brand').click();
  await eventually(page,()=>!location.hash&&document.querySelector('#heading').textContent==='Overview');
  await page.locator('#menuToggle').click();
  await page.locator('#logout').click();
  await eventually(page,()=>document.body.classList.contains('signed-out'));
  assert.equal(await page.locator('#view').innerHTML(),'');
  assert.deepEqual(errors,[]);
  console.log('Synthetic browser smoke checks passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
