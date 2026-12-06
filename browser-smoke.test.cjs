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
let mockGranted=false, mockPasswordCalls=0, mockWrites=0;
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
    if(u.pathname==='/auth/v1/token'){const body=route.request().postDataJSON();if(body.password!=='synthetic-password')return route.fulfill({status:400,headers,json:{message:'Invalid login credentials'}});mockPasswordCalls++;return route.fulfill({headers,json:{access_token:mockPasswordCalls===1?'synthetic-token':'synthetic-manage-token',refresh_token:'synthetic-refresh',expires_in:3600,user:{id:user,email:'example@example.test'}}});}
    if(u.pathname.startsWith('/rest/v1/rpc/academicos_manage_')){const auth=route.request().headers().authorization;const action=u.pathname.split('_').pop();if(action==='begin'&&auth==='Bearer synthetic-token')return route.fulfill({headers,json:'00000000-0000-4000-8000-000000000002'});if(auth==='Bearer synthetic-manage-token'){if(action==='unlock')mockGranted=true;if(action==='lock')mockGranted=false;return route.fulfill({headers,json:action==='lock'||mockGranted});}return route.fulfill({status:403,headers,json:{message:'Denied'}});}
    if(u.pathname==='/rest/v1/academic_records'&&route.request().method()!=='GET'){if(!mockGranted||route.request().headers().authorization!=='Bearer synthetic-manage-token')return route.fulfill({status:403,headers,json:{message:'Denied'}});mockWrites++;return route.fulfill({headers,json:[{}]});}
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
  await page.setViewportSize({width:1366,height:768});
  const signOutStyle=await page.locator('#logout').evaluate(el=>{const s=getComputedStyle(el);return {width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,fontSize:s.fontSize,border:s.borderTopColor,background:s.backgroundColor,iconWidth:el.querySelector('svg').getBoundingClientRect().width}});
  assert.ok(signOutStyle.width<140,'Compact desktop sign-out width');
  assert.ok(signOutStyle.height>=34&&signOutStyle.height<=40,'Compact desktop sign-out height');
  assert.equal(signOutStyle.fontSize,'12px');
  assert.equal(signOutStyle.border,'rgba(0, 0, 0, 0)');
  assert.equal(signOutStyle.background,'rgba(0, 0, 0, 0)');
  assert.equal(signOutStyle.iconWidth,15);
  console.log('Compact desktop sign-out computed styles passed.');
  assert.equal(await page.locator('#manageIcon svg').count(),1);
  assert.equal(await page.locator('#workspaceMode svg').count(),1);
  assert.equal(await page.locator('.workspace-statusline #notice').count(),1);
  assert.equal((await page.locator('#workspaceMode').textContent()).trim(),'View mode');
  assert.equal(await page.locator('#workspaceMode').getAttribute('aria-label'),'View mode · Editing locked');
  for(const id of ['#theme','#syncNow']){const box=await page.locator(id).boundingBox();assert.ok(box&&box.width<=44&&box.height>=40,'Compact header action '+id);assert.ok(await page.locator(id).getAttribute('aria-label'));}
  const statusPositions=await page.evaluate(()=>[...document.querySelectorAll('#workspaceMode,#notice')].map(e=>e.getBoundingClientRect().top));
  assert.ok(Math.abs(statusPositions[0]-statusPositions[1])<=4,'Unified desktop status row');
  console.log('Workspace header layout passed.');
  const routes=['dashboard','profile','postgraduate','undergraduate','awards','research','routine','calendar','tasks','settings'];
  for(const theme of ['light','dark']){
   await page.evaluate(t=>applyTheme(t),theme);
  for(const [width,height] of [[320,700],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1280,720],[1366,768],[1440,900],[1920,1080],[2560,1440],[844,390]]){
   await page.setViewportSize({width,height});
   for(const route of routes){
    await page.evaluate(r=>{location.hash=r},route);
    await eventually(page,r=>document.querySelector('#nav a[aria-current="page"]')?.getAttribute('href')==='#'+r,route);
    assert.equal(await page.locator('#view :is([data-edit],[data-delete],[data-new],[data-action="import"],[data-action="demo"],[data-action="clear"]):visible').count(),0,'Locked controls '+route);
    assert.equal(await page.locator('#add').isVisible(),false);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
    assert.equal(overflow,false,'Horizontal page overflow: '+width+'x'+height+' '+route);
   }
   // Fixed synthetic date ensures upcoming cards exist independently of the CI clock.
   const layout=await page.evaluate(()=>{
    const view=document.querySelector('#view'),saved=view.innerHTML;
    view.innerHTML=dashboard(new Date('2026-12-06T12:00:00+08:00'));
    const grid=view.querySelector('.balanced-layout'),columns=[...grid.children],rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,b:r.bottom}};
    const result={columns:columns.map(rect),groups:columns.map(c=>[...c.querySelectorAll('.panelhead h2')].map(h=>h.textContent)),overflow:document.documentElement.scrollWidth>innerWidth+2,innerOverflow:[...grid.querySelectorAll('.overview-panel')].some(p=>p.scrollWidth>p.clientWidth+2)};
    view.innerHTML=saved;return result;
   });
   assert.equal(layout.columns.length,2,'Both overview columns populated');
   assert.ok(layout.groups[0].includes('Current coursework')&&layout.groups[0].includes('Other deadlines & events'),'Coursework and deadlines grouped');
   assert.ok(layout.groups[1].includes('Upcoming examinations'),'Exams in schedule column');
   assert.equal(layout.overflow,false,'Overview horizontal overflow');
   assert.equal(layout.innerOverflow,false,'Overview card overflow');
   if(width>=1240){assert.ok(layout.columns[1].x>layout.columns[0].x&&Math.abs(layout.columns[0].y-layout.columns[1].y)<2,'Desktop columns aligned');assert.ok(Math.abs(layout.columns[0].w-layout.columns[1].w)<2,'Equal column widths');}
   else{assert.ok(Math.abs(layout.columns[0].x-layout.columns[1].x)<2&&layout.columns[1].y>=layout.columns[0].b,'Stacked narrow layout');}
   console.log('Viewport passed '+width+'x'+height+' '+theme);
  }
  }
  await page.evaluate(()=>applyTheme('light'));
  await page.setViewportSize({width:390,height:844});
  await page.locator('#menuToggle').click();
  assert.equal(await page.locator('#menuToggle').getAttribute('aria-expanded'),'true');
  assert.ok(await page.locator('#logout').evaluate(el=>el.getBoundingClientRect().height>=44),'Mobile sign-out touch target');
  await page.locator('#nav a[href="#profile"]').click();
  await eventually(page,()=>location.hash==='#profile'&&!document.body.classList.contains('drawer-open'));
  assert.equal(await page.evaluate(async()=>{try{await api('',{method:'POST',body:'{}'});return false}catch{return true}}),true);
  await page.locator('#manageWorkspace').click();
  await page.locator('#managePassword').fill('wrong-password');
  await page.locator('#manageSubmit').click();
  await eventually(page,()=>document.querySelector('#manageMessage').textContent.includes('Invalid login'));
  assert.equal(await page.evaluate(()=>document.body.classList.contains('manage-active')),false);
  await page.locator('#managePassword').fill('synthetic-password');
  await page.locator('#manageSubmit').click();
  await eventually(page,()=>document.body.classList.contains('manage-active'));
  assert.ok(await page.locator('#view [data-edit]:visible').count()>0);
  assert.equal(await page.locator('#manageIcon svg').count(),1);
  assert.equal((await page.locator('#workspaceMode').textContent()).trim(),'Manage mode');
  assert.equal(await page.locator('#workspaceMode').getAttribute('aria-label'),'Manage mode · Editing enabled');
  assert.equal(mockGranted,true);
  await page.evaluate(()=>api('',{method:'POST',body:'{}'}));
  assert.equal(mockWrites,1);
  await page.locator('#manageWorkspace').click();
  await eventually(page,()=>!document.body.classList.contains('manage-active'));
  assert.equal(await page.locator('#view [data-edit]:visible').count(),0);
  for(let i=0;i<30&&mockGranted;i++)await delay(100);
  assert.equal(mockGranted,false);
  assert.equal(await page.evaluate(async()=>{try{await api('',{method:'DELETE'});return false}catch{return true}}),true);
  assert.equal(mockWrites,1);
  console.log('Protected workspace mock unlock, write gate and lock passed.');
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
