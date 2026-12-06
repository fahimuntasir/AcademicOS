'use strict';
// Access tokens and academic records stay in memory. Optional refresh-token storage
// is restricted to the exact isolated production origin, and coordinated by Web Locks.
const PRODUCTION='https://academicos-101.pages.dev';
const trusted=location.origin===PRODUCTION;
const REMEMBER_KEY='academicos.remember.v1', LOCK_NAME='academicos.auth.v1', REMEMBER_MS=30*86400000;
let rememberedId=null;
const canRemember=trusted&&typeof navigator.locks?.request==='function'&&(()=>{try{const k=REMEMBER_KEY+'.probe';localStorage.setItem(k,'1');localStorage.removeItem(k);return true;}catch{return false;}})();
function saved(){if(!canRemember)return null;try{const r=JSON.parse(localStorage.getItem(REMEMBER_KEY)||'null');return r&&typeof r.id==='string'&&typeof r.refreshToken==='string'&&typeof r.userId==='string'&&Number.isFinite(r.until)?r:null;}catch{return null;}}
function persist(r){localStorage.setItem(REMEMBER_KEY,JSON.stringify(r));}
function forget(id){if(canRemember&&(!id||saved()?.id===id))localStorage.removeItem(REMEMBER_KEY);}
const authLock=fn=>canRemember?navigator.locks.request(LOCK_NAME,fn):fn();
let session=null, expires=0, versions=new Map(), busy=false, refreshPromise=null;
let importPending=false,lastSyncAttempt=0,lastClockMinute='',syncFailures=0;
const collections=Object.keys(schemas);
const status=m=>{const el=$('#notice');el.textContent=m;el.classList.toggle('notice-synced',m.startsWith('Synced '));};
const fail=e=>toast(e.message||'Cloud operation failed');
async function request(path,opts={},token=null){
 if(!trusted)throw Error('Use the official AcademicOS address.');
 const headers={apikey:CLOUD.key,Accept:'application/json',...opts.headers};
 if(token)headers.Authorization='Bearer '+token;
 if(opts.body)headers['Content-Type']='application/json';
 const res=await fetch(CLOUD.url+path,{...opts,headers,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)});
 const raw=await res.text();let body=null;try{body=raw?JSON.parse(raw):null;}catch{}
 if(!res.ok){const e=new Error(body?.msg||body?.message||body?.error_description||'Request failed ('+res.status+')');e.status=res.status;throw e;}
 return body;
}
function setSession(s){if(!s?.access_token||!s?.refresh_token||!s?.user?.id)throw Error('Invalid sign-in response');session=s;expires=Date.now()+Number(s.expires_in||3600)*1000;}
async function refreshSaved(id){
 return authLock(async()=>{
  const record=saved();
  if(!record||record.id!==id||record.until<=Date.now()){if(record?.id===id)forget(id);throw Object.assign(Error('Remembered sign-in expired or was removed. Sign in again.'),{status:401});}
  const next=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:record.refreshToken})});
  if(saved()?.id!==id||rememberedId!==id)throw Object.assign(Error('Session changed.'),{status:401});
  if(next?.user?.id!==record.userId)throw Object.assign(Error('Session owner changed.'),{status:401});
  setSession(next);
  persist({...record,refreshToken:next.refresh_token});
  return session.access_token;
 });
}
async function token(){
 if(!session)throw Error('Please sign in');
 if(rememberedId){const r=saved();if(r?.id!==rememberedId||r.until<=Date.now())throw Object.assign(Error('Remembered sign-in expired or was removed.'),{status:401});}
 if(Date.now()<expires-60000)return session.access_token;
 if(!refreshPromise){const old=session,id=rememberedId;refreshPromise=(id?refreshSaved(id):(async()=>{
  const next=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:old.refresh_token})});
  if(session!==old)throw Error('Session changed');setSession(next);return session.access_token;
 })()).finally(()=>refreshPromise=null);}
 return refreshPromise;
}

const MANAGE_IDLE=300000;
let management=null,manageAttempt=0,manageBusy=false,manageTouchBusy=false;
const manageRpc=(name,body,t)=>request('/rest/v1/rpc/academicos_manage_'+name,{method:'POST',body:JSON.stringify(body||{})},t);
function paintManagement(){
 const active=!!management;
 document.body.classList.toggle('manage-active',active);
 $('#manageWorkspace').setAttribute('aria-pressed',String(active));
 $('#manageLabel').textContent=active?'Lock':'Manage';
 $('#manageIcon').innerHTML=workspaceIcon(active?'unlock':'lock');
 const mode=$('#workspaceMode');
 mode.innerHTML=workspaceIcon(active?'unlock':'shield')+'<span>'+(active?'Manage mode':'View mode')+'</span>';
 mode.setAttribute('title',active?'Editing enabled':'Editing locked');
 mode.setAttribute('aria-label',active?'Manage mode · Editing enabled':'View mode · Editing locked');
}
async function revokeManagement(t){
 if(!t)return;
 try{await manageRpc('lock',{},t);}catch{}
 try{await request('/auth/v1/logout?scope=local',{method:'POST'},t);}catch{}
}
function endManagement(){
 manageAttempt++;const old=management;management=null;manageTouchBusy=false;
 if($('#manageDialog').open)$('#manageDialog').close();
 $('#managePassword').value='';$('#manageMessage').textContent='';
 if($('#editor').open)$('#editor').close();editing=null;
 paintManagement();
 if(old)void revokeManagement(old.token);
}
function canManage(){
 if(!management||!session||management.user!==session.user.id)return false;
 const now=Date.now();
 if(now>=management.deadline||now>=management.tokenUntil||now>=management.serverUntil){endManagement();return false;}
 return true;
}
function requireManage(){if(!canManage())throw Error('Workspace locked. Verify your password with Manage before modifying records.');return management;}
$('#manageWorkspace').onclick=()=>{
 if(!session||busy||manageBusy)return;
 if(canManage()){endManagement();return;}
 $('#managePassword').value='';$('#manageMessage').textContent='';$('#manageDialog').showModal();
};
$('#manageCancel').onclick=()=>{manageAttempt++;$('#manageDialog').close();$('#managePassword').value='';};
$('#manageDialog').addEventListener('cancel',()=>{manageAttempt++;$('#managePassword').value='';});
$('#manageForm').onsubmit=async e=>{
 e.preventDefault();if(!session||manageBusy||busy)return;
 const password=$('#managePassword').value,email=session.user.email,who=session.user.id,attempt=++manageAttempt;
 $('#managePassword').value='';manageBusy=true;$('#manageSubmit').disabled=true;$('#manageMessage').textContent='Verifying…';
 let fresh=null,activated=false;
 try{
  if(!email)throw Error('Sign out and sign in again before unlocking.');
  const challenge=await manageRpc('begin',{},await token());
  if(typeof challenge!=='string'||!challenge)throw Error('Management protection is not configured.');
  if(attempt!==manageAttempt||session?.user.id!==who)return;
  fresh=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})});
  if(!fresh?.access_token||fresh.user?.id!==who)throw Error('Password verification failed.');
  if(attempt!==manageAttempt||session?.user.id!==who)return;
  const started=Date.now();
  if(await manageRpc('unlock',{challenge_id:challenge},fresh.access_token)!==true)throw Error('Management session was not authorized. Retry with your password.');
  if(attempt!==manageAttempt||session?.user.id!==who)return;
  const now=Date.now();
  management={token:fresh.access_token,user:who,deadline:now+MANAGE_IDLE,serverUntil:started+MANAGE_IDLE-2000,tokenUntil:started+Number(fresh.expires_in||3600)*1000-30000,lastTouch:now,lastActivity:now};
  activated=true;$('#manageDialog').close();$('#manageMessage').textContent='';paintManagement();
 }catch(err){if(attempt===manageAttempt)$('#manageMessage').textContent=err.status===404?'Management protection is not installed in Supabase. Contact the project owner.':(err.message||'Could not unlock.');}
 finally{if(fresh?.access_token&&!activated)void revokeManagement(fresh.access_token);manageBusy=false;$('#manageSubmit').disabled=false;}
};
function managementActivity(e){
 if(!e.isTrusted||!canManage())return;
 management.lastActivity=Date.now();management.deadline=management.lastActivity+MANAGE_IDLE;
}
async function managementTick(){
 if(!canManage()||manageTouchBusy)return;
 const m=management,now=Date.now();
 if(m.lastActivity<=m.lastTouch||now-m.lastTouch<20000)return;
 manageTouchBusy=true;
 try{if(await manageRpc('touch',{},m.token)!==true)throw Error('Management session expired');if(management===m){m.lastTouch=now;m.serverUntil=now+MANAGE_IDLE-2000;}}
 catch{if(management===m)endManagement();}
 finally{manageTouchBusy=false;}
}
for(const type of ['pointerdown','keydown','input','wheel'])document.addEventListener(type,managementActivity,{capture:true,passive:true});
setInterval(managementTick,5000);
window.addEventListener('focus',managementTick);
document.addEventListener('visibilitychange',managementTick);

async function api(query='',opts={}){
 const method=(opts.method||'GET').toUpperCase();
 if(method==='GET'||method==='HEAD')return request('/rest/v1/academic_records?'+query,opts,await token());
 const m=requireManage();
 try{return await request('/rest/v1/academic_records?'+query,opts,m.token);}
 catch(e){if(e.status===401||e.status===403){endManagement();throw Error('Write permission expired or denied. Unlock again.');}throw e;}
}

const filter=(k,id,v)=>new URLSearchParams({user_id:'eq.'+session.user.id,collection:'eq.'+k,record_id:'eq.'+id,...(v?{updated_at:'eq.'+v}:{})}).toString();
function row(k,r){return {user_id:session.user.id,collection:k,record_id:r.id,payload:r};}
function download(o,name){const u=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$('#legacyExport').onclick=()=>{try{const raw=localStorage.getItem(KEY);if(!raw){$('#authMessage').textContent='No previous local records on this device.';return;}download(validate(JSON.parse(raw)),'academicos-local-backup.json');$('#authMessage').textContent='Backup exported. Import it from Settings after signing in.';}catch(e){$('#authMessage').textContent='Could not export: '+e.message;}};
function lock(){
 endManagement();session=null;rememberedId=null;expires=0;versions.clear();data=blank();data.theme=readTheme();editing=null;routineMode='week';routineDate=null;analyticsMetric='gpa';
 if($('#editor').open)$('#editor').close();
 $('#view').replaceChildren();$('#nav').replaceChildren();renderedPage='';renderedMarkup=null;lastClockMinute='';lastSyncAttempt=0;syncFailures=0;$('#loginPassword').value='';
 applyTheme(data.theme);document.body.classList.add('signed-out');setDrawer(false);
}
async function load(){
 lastSyncAttempt=Date.now();const next=blank();next.theme=data.theme;const map=new Map();const who=session.user.id;
 for(let offset=0;;offset+=500){
  const q=new URLSearchParams({select:'collection,record_id,payload,updated_at',user_id:'eq.'+who,order:'collection.asc,record_id.asc',limit:'500',offset:String(offset)});
  const rows=await api(q.toString());
  if(!Array.isArray(rows))throw Error('Unexpected database response');
  for(const r of rows){if(!collections.includes(r.collection)||!r.updated_at)throw Error('Invalid cloud record');next[r.collection].push({...r.payload,id:r.record_id});map.set(r.collection+'|'+r.record_id,r.updated_at);}
  if(rows.length<500)break;if(offset>=25000)throw Error('Workspace exceeds preview capacity');
 }
 if(session?.user.id!==who)return;
 // Theme can change in another tab during a network request.
 next.theme=data.theme;
 const validated=validate(next),changed=JSON.stringify(validated)!==JSON.stringify(data)||lastRenderDate!==today();
 data=validated;versions=map;syncFailures=0;if(changed||document.body.classList.contains('signed-out')||!$('#view').hasChildNodes())render();status('Synced '+overviewClock().time+' · China time');
}
async function run(fn,{quiet=false}={}){
 if(busy||!session)return;busy=true;$('#syncNow').disabled=true;$('#logout').disabled=true;
 try{await fn();}
 catch(e){if(quiet)syncFailures=Math.min(syncFailures+1,4);if(e.status===401||e.status===403){const id=rememberedId;if(id)try{await authLock(()=>forget(id));}catch{}lock();$('#authMessage').textContent='Session or database access denied. Sign in again or verify permissions.';}else{status('Sync unavailable — retry when connected');if(!quiet)fail(e);}}
 finally{busy=false;$('#syncNow').disabled=false;$('#logout').disabled=false;}
}
$('#loginForm').onsubmit=async e=>{
 e.preventDefault();if(busy||!trusted)return;busy=true;$('#loginButton').disabled=true;$('#authMessage').textContent='Signing in…';
 try{
  const s=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:$('#loginEmail').value.trim(),password:$('#loginPassword').value})});
  $('#loginPassword').value='';setSession(s);
  const want=canRemember&&$('#rememberMe').checked;
  if(canRemember)await authLock(()=>{forget();if(want){const id=crypto.randomUUID();persist({id,userId:s.user.id,refreshToken:s.refresh_token,until:Date.now()+REMEMBER_MS});rememberedId=id;}});
  await load();document.body.classList.remove('signed-out');$('#authMessage').textContent='';
 }catch(e){const id=rememberedId;if(id)try{await authLock(()=>forget(id));}catch{}lock();$('#authMessage').textContent=e.message||'Sign-in failed';}
 finally{busy=false;$('#loginButton').disabled=false;}
};
$('#logout').onclick=async()=>{if(busy)return;endManagement();busy=true;const id=rememberedId;let revoked=true;try{if(session)await request('/auth/v1/logout?scope=local',{method:'POST'},await token());}catch{revoked=false;}finally{if(id)try{await authLock(()=>forget(id));}catch{revoked=false;}lock();busy=false;$('#authMessage').textContent=revoked?'Signed out.':'Signed out locally. Server logout could not be confirmed.';}};
$('#syncNow').onclick=()=>run(load);
$('#add').onclick=()=>{if(!busy&&session&&canManage())openEditor(singular[page]?page:'courses');};
$('#close').onclick=$('#cancel').onclick=()=>$('#editor').close();
$('#theme').onclick=()=>{if(session)saveTheme(data.theme==='dark'?'light':'dark');};
function checkRecord(k,r){const d=blank();d[k]=[r];return validate(d)[k][0];}
async function write(k,r,id,v){
 if(id&&!v)throw Error('Record changed or was removed. Reopen it.');
 const opts={method:id?'PATCH':'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(id?{payload:r,updated_at:new Date(Math.max(Date.now(),Date.parse(v)+1)).toISOString()}:row(k,r))};
 const result=await api(id?filter(k,id,v):'',opts);
 if(!Array.isArray(result)||result.length!==1)throw Error('Record changed on another device. Sync and reopen it before editing.');
}
$('#entry').onsubmit=e=>{
 e.preventDefault();if(!editing||busy||!session||!canManage())return;
 const {k,id,version}=editing;let r={id:id||uid()};
 for(const [key,,type] of schemas[k]){let a=$('#f-'+key).value.trim();r[key]=type==='number'&&a!==''?Number(a):a;}
 try{if(k==='courses'&&!degrees.includes(r.degree))throw Error('Select Postgraduate or Undergraduate.');r=checkRecord(k,r);}catch(err){fail(err);return;}
 run(async()=>{await write(k,r,id,version);$('#editor').close();toast('Saved to cloud');await load();});
};
async function remove(k,id,v){
 if(!v)throw Error('Record not loaded; sync first.');
 const result=await api(filter(k,id,v),{method:'DELETE',headers:{Prefer:'return=representation'}});
 if(!Array.isArray(result)||result.length!==1)throw Error('Record changed on another device; sync and retry.');
}
const patchFields={degrees:['termStart','termWeeks','studentId'],awards:['year','honor','notes'],courses:['assessmentMethod','assessmentStatus','assessmentDate','assessmentStart','assessmentEnd','assessmentRoom']};
function planRecordUpdates(file){
 if(!file||file.format!=='academicos-record-update-v1'||!Array.isArray(file.updates)||!file.updates.length||file.updates.length>100)throw Error('Invalid update file');
 const seen=new Set(),plans=[];
 for(const p of file.updates){
  if(!p||!Object.hasOwn(patchFields,p.collection)||typeof p.id!=='string'||!p.id||!p.set||!p.expected||typeof p.set!=='object'||typeof p.expected!=='object'||Array.isArray(p.set)||Array.isArray(p.expected))throw Error('Invalid record update');
  const k=p.collection,id=p.id,key=k+'|'+id;
  if(seen.has(key))throw Error('Duplicate record update');seen.add(key);
  const fields=Object.keys(p.set);
  if(!fields.length||fields.some(f=>!patchFields[k].includes(f)||!Object.hasOwn(p.expected,f)))throw Error('Unsupported update field');
  const old=data[k].find(r=>r.id===id);
  if(!old)throw Error('Record not found: '+id+'. Use your original account or edit the record manually.');
  const next={...old};
  for(const f of fields){if(old[f]!==p.expected[f]&&old[f]!==p.set[f])throw Error('Existing value changed for '+old.name+' ('+f+'). Edit manually to avoid overwriting.');next[f]=p.set[f];}
  const validated=checkRecord(k,next);
  if(fields.some(f=>validated[f]!==old[f]))plans.push({k,id,record:validated,version:versions.get(key),fields,name:old.name});
 }
 return plans;
}
async function applyRecordUpdates(file){
 const plans=planRecordUpdates(file);let count=0;
 try{for(const p of plans){await write(p.k,p.record,p.id,p.version);count++;}}
 catch(e){await load();throw Error('Updated '+count+' records before stopping: '+e.message+'; retry the same update file.');}
 await load();toast('Updated '+count+' existing records.');
}

async function merge(d){
 const rows=collections.flatMap(k=>d[k].map(r=>row(k,r)));
 for(let i=0;i<rows.length;i+=100)await api('on_conflict=user_id,collection,record_id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(rows.slice(i,i+100))});
 await load();
 const missing=rows.filter(r=>!data[r.collection].some(x=>x.id===r.record_id));
 if(missing.length)throw Error('Import incomplete: '+missing.length+' of '+rows.length+' records missing. Retry the same file.');
 toast('Import verified: '+rows.length+' records present (existing IDs preserved).');
}
$('#view').addEventListener('error',e=>{if(e.target.classList?.contains('university-logo')||e.target.classList?.contains('profile-photo'))e.target.hidden=true;},true);
$('#view').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!session)return;
 if(b.dataset.routineMode||b.dataset.routineDate||b.dataset.routineNav||b.dataset.routineWeek){routineAction(b);return;}
 if(b.dataset.analyticsMetric){analyticsAction(b);return;}
 if(b.dataset.semesterAction){setSemesters($('#view'),b.dataset.semesterAction==='expand');return;}
 if(b.dataset.action==='import'){if(!canManage())return;if(importPending){toast('An import is already in progress.');return;}$('#importFile').click();return;}
 if(busy||importPending)return;
 const {edit,delete:del,id,action,new:newKind}=b.dataset;
 if((edit||del||newKind||['demo','clear'].includes(action))&&!canManage())return;
 if(newKind&&collections.includes(newKind))openEditor(newKind);
 if(edit)openEditor(edit,id);
 if(del&&collections.includes(del)&&confirm('Delete '+(data[del].find(r=>r.id===id)?.name||'this record')+' from all devices?'))run(async()=>{await remove(del,id,versions.get(del+'|'+id));toast('Deleted from cloud');await load();});
 if(action==='export')download(data,'academicos-cloud-backup.json');
 if(action==='demo'&&confirm('Add fictional sample records to your existing cloud workspace?'))run(()=>merge(demo()));
 if(action==='clear'&&prompt('This permanently deletes all currently loaded cloud records. Export a backup first. Type DELETE ALL to proceed.')==='DELETE ALL'&&canManage()){
  const targets=collections.flatMap(k=>data[k].map(r=>[k,r.id,versions.get(k+'|'+r.id)]));
  run(async()=>{let count=0;try{for(const [k,id,v] of targets){await remove(k,id,v);count++;}}catch(e){await load();throw Error('Deleted '+count+' records before stopping: '+e.message);}await load();toast('Cloud records cleared');});
 }
});
$('#view').addEventListener('change',e=>{if(session&&e.target.id==='routineDatePicker'&&validDate(e.target.value)){routineDate=e.target.value;render();}});
$('#importFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 if(!session||!canManage()){toast('Unlock workspace before importing.');return;}
 if(importPending){toast('An import is already in progress.');return;}
 const who=session.user.id;importPending=true;
 try{
  if(f.size>5000000)throw Error('Backup is too large');
  const input=JSON.parse(await f.text()),isUpdate=input?.format==='academicos-record-update-v1';
  const next=isUpdate?null:validate(input);
  const count=isUpdate?0:collections.reduce((n,k)=>n+next[k].length,0);
  if(!isUpdate&&!count)throw Error('This backup contains no records.');
  const until=Date.now()+45000;
  while(busy&&session?.user.id===who&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,150));
  if(!session||session.user.id!==who)throw Error('Account changed. Sign in and select the file again.');
  if(busy)throw Error('Cloud sync is still busy. Try importing again.');requireManage();
  if(isUpdate){const plans=planRecordUpdates(input);if(!plans.length){toast('All updates are already applied.');return;}if(confirm('Update '+plans.length+' existing records? Only the listed academic record fields will change:\n'+plans.map(p=>p.name+' — '+p.fields.join(', ')).join('\n')))await run(()=>applyRecordUpdates(input));return;}
  if(!confirm('Import '+count+' academic records into this account? Existing record IDs will not be overwritten.'))return;
  await run(async()=>{status('Importing '+count+' academic records…');await merge(next);});
 }catch(err){fail(err);}
 finally{importPending=false;}
};
const compactNav=window.matchMedia('(max-width: 960px)');
function setDrawer(open,restoreFocus=false){
 const show=!!open&&compactNav.matches&&!document.body.classList.contains('signed-out')&&!document.body.classList.contains('restoring-session');
 document.body.classList.toggle('drawer-open',show);
 $('#menuToggle').setAttribute('aria-expanded',String(show));
 $('#menuToggle').setAttribute('aria-label',show?'Close navigation':'Open navigation');
 $('#navBackdrop').hidden=!show;
 $('#sidebar').inert=compactNav.matches&&!show;
 $('main').inert=show;
 $('#mobileBar').inert=show;
 if(show){$('#menuClose').focus();}
 else if(restoreFocus&&compactNav.matches&&!document.body.classList.contains('signed-out'))$('#menuToggle').focus();
}
$('#menuToggle').addEventListener('click',()=>setDrawer(true));
$('#menuClose').addEventListener('click',()=>setDrawer(false,true));
$('#navBackdrop').addEventListener('click',()=>setDrawer(false,true));
$('#nav').addEventListener('click',e=>{
 if(e.target.closest('a')&&compactNav.matches&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){setDrawer(false);$('#heading').setAttribute('tabindex','-1');$('#heading').focus({preventScroll:true});}
});
document.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('drawer-open'))return;
 if(e.key==='Escape'){e.preventDefault();setDrawer(false,true);}
 if(e.key==='Tab'){
  const items=[...$('#sidebar').querySelectorAll('a[href],button:not([disabled])')].filter(el=>el.getClientRects().length);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1],current=document.activeElement;
  if(e.shiftKey&&(current===first||!$('#sidebar').contains(current))){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&(current===last||!$('#sidebar').contains(current))){e.preventDefault();first.focus();}
 }
});
compactNav.addEventListener('change',()=>setDrawer(false));
setDrawer(false);
document.querySelectorAll('.home-link').forEach(link=>link.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!session)return;
 e.preventDefault();setDrawer(false);
 if(location.pathname!=='/'||location.search||location.hash)history.pushState(null,'','/');
 render();window.scrollTo(0,0);
}));
window.addEventListener('hashchange',()=>{if(session){setDrawer(false);render();}});
// Read-only background synchronization; do not interrupt an active editor/import.
function autoSyncAllowed(){
 return !!session&&!busy&&!importPending&&!document.hidden&&!$('#editor').open&&!$('#manageDialog').open&&!manageBusy&&!document.body.classList.contains('drawer-open')&&!document.body.classList.contains('signed-out')&&!document.documentElement.classList.contains('restoring-session')&&!$('#view').contains(document.activeElement)&&!$('#nav').contains(document.activeElement);
}
function refreshAcademicClock(){
 if(!autoSyncAllowed())return;
 const clock=overviewClock(),key=clock.d+'T'+clock.time;
 if(key===lastClockMinute)return;
 lastClockMinute=key;
 if(page==='dashboard'||page==='calendar'||lastRenderDate!==clock.d)render();
}
function autoSync(){
 if(!autoSyncAllowed()||Date.now()-lastSyncAttempt<30000*2**syncFailures)return;
 run(load,{quiet:true});
}
function refreshWorkspace(){refreshAcademicClock();autoSync();}
setInterval(refreshWorkspace,15000);
window.addEventListener('focus',refreshWorkspace);
document.addEventListener('visibilitychange',refreshWorkspace);
window.addEventListener('online',()=>{lastSyncAttempt=0;syncFailures=0;refreshWorkspace();});
window.addEventListener('storage',e=>{if(e.key===THEME_KEY||e.key===null){data.theme=readTheme();applyTheme(data.theme);}if(e.key===REMEMBER_KEY||e.key===null){if(rememberedId&&saved()?.id!==rememberedId){lock();$('#authMessage').textContent='Signed out in another tab.';}}});
async function restore(){
 if(!canRemember||busy)return;
 const r=saved();if(!r)return;
 if(r.until<=Date.now()){await authLock(()=>forget(r.id));return;}
 busy=true;rememberedId=r.id;$('#loginButton').disabled=true;$('#authMessage').textContent='Restoring remembered sign-in…';
 try{await refreshSaved(r.id);await load();if(rememberedId!==r.id||!session)throw Error('Session changed.');document.body.classList.remove('signed-out');$('#authMessage').textContent='';}
 catch(e){if([400,401,403].includes(e.status))try{await authLock(()=>forget(r.id));}catch{}lock();$('#authMessage').textContent='Could not restore sign-in. Please sign in again.';}
 finally{busy=false;$('#loginButton').disabled=false;}
}
if(!trusted){document.documentElement.classList.remove('restoring-session');$('#loginForm').hidden=true;$('#loginNote').textContent='This address is retired for sign-in. Open the official AcademicOS site. Legacy local backup export remains available.';$('#officialSite').hidden=false;}
else{
 document.documentElement.classList.add('restore-managed');
 if(!canRemember){$('#rememberMe').disabled=true;$('#rememberHint').textContent='Remember me is unavailable in this browser. You can still sign in normally.';}
 restore().catch(()=>{lock();$('#authMessage').textContent='Could not restore sign-in.';}).finally(()=>document.documentElement.classList.remove('restoring-session'));
}
