'use strict';
// Credentials and cloud records live in memory only; no third-party scripts.
let session=null, expires=0, versions=new Map(), busy=false, refreshPromise=null;
const collections=Object.keys(schemas);
const status=m=>{$('#notice').textContent=m+' · Cloud preview: use sample data until a separate origin is configured.';};
const fail=e=>toast(e.message||'Cloud operation failed');
async function request(path,opts={},token=null){
 const headers={apikey:CLOUD.key,Accept:'application/json',...opts.headers};
 if(token)headers.Authorization='Bearer '+token;
 if(opts.body)headers['Content-Type']='application/json';
 const res=await fetch(CLOUD.url+path,{...opts,headers,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(20000)});
 const raw=await res.text();let body=null;try{body=raw?JSON.parse(raw):null;}catch{}
 if(!res.ok){const e=new Error(body?.msg||body?.message||body?.error_description||'Request failed ('+res.status+')');e.status=res.status;throw e;}
 return body;
}
function setSession(s){if(!s?.access_token||!s?.refresh_token||!s?.user?.id)throw Error('Invalid sign-in response');session=s;expires=Date.now()+Number(s.expires_in||3600)*1000;}
async function token(){
 if(!session)throw Error('Please sign in');
 if(Date.now()<expires-60000)return session.access_token;
 if(!refreshPromise){const old=session;refreshPromise=(async()=>{
  const next=await request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:old.refresh_token})});
  if(session!==old)throw Error('Session changed');setSession(next);return session.access_token;
 })().finally(()=>refreshPromise=null);}
 return refreshPromise;
}
async function api(query='',opts={}){return request('/rest/v1/academic_records?'+query,opts,await token());}
const filter=(k,id,v)=>new URLSearchParams({user_id:'eq.'+session.user.id,collection:'eq.'+k,record_id:'eq.'+id,...(v?{updated_at:'eq.'+v}:{})}).toString();
function row(k,r){return {user_id:session.user.id,collection:k,record_id:r.id,payload:r};}
function download(o,name){const u=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
$('#legacyExport').onclick=()=>{try{const raw=localStorage.getItem(KEY);if(!raw){$('#authMessage').textContent='No previous local records on this device.';return;}download(validate(JSON.parse(raw)),'academicos-local-backup.json');$('#authMessage').textContent='Backup exported. Import it from Settings after signing in.';}catch(e){$('#authMessage').textContent='Could not export: '+e.message;}};
function lock(){
 session=null;expires=0;versions.clear();data=blank();editing=null;
 if($('#editor').open)$('#editor').close();
 $('#view').replaceChildren();$('#loginPassword').value='';
 document.body.classList.remove('dark');document.body.classList.add('signed-out');
}
async function load(){
 const next=blank();next.theme=data.theme;const map=new Map();const who=session.user.id;
 for(let offset=0;;offset+=500){
  const q=new URLSearchParams({select:'collection,record_id,payload,updated_at',user_id:'eq.'+who,order:'collection.asc,record_id.asc',limit:'500',offset:String(offset)});
  const rows=await api(q.toString());
  if(!Array.isArray(rows))throw Error('Unexpected database response');
  for(const r of rows){if(!collections.includes(r.collection)||!r.updated_at)throw Error('Invalid cloud record');next[r.collection].push({...r.payload,id:r.record_id});map.set(r.collection+'|'+r.record_id,r.updated_at);}
  if(rows.length<500)break;if(offset>=25000)throw Error('Workspace exceeds preview capacity');
 }
 if(session?.user.id!==who)return;
 data=validate(next);versions=map;render();status('Synced '+new Date().toLocaleTimeString());
}
async function run(fn,{quiet=false}={}){
 if(busy||!session)return;busy=true;$('#syncNow').disabled=true;$('#logout').disabled=true;
 try{await fn();}
 catch(e){if(e.status===401||e.status===403){lock();$('#authMessage').textContent='Session or database access denied. Sign in again or verify permissions.';}else{status('Sync unavailable — retry when connected');if(!quiet)fail(e);}}
 finally{busy=false;$('#syncNow').disabled=false;$('#logout').disabled=false;}
}
$('#loginForm').onsubmit=async e=>{
 e.preventDefault();if(busy)return;busy=true;$('#loginButton').disabled=true;$('#authMessage').textContent='Signing in…';
 try{
  const s=await request('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:$('#loginEmail').value.trim(),password:$('#loginPassword').value})});
  $('#loginPassword').value='';setSession(s);await load();document.body.classList.remove('signed-out');$('#authMessage').textContent='';
 }catch(e){lock();$('#authMessage').textContent=e.message||'Sign-in failed';}
 finally{busy=false;$('#loginButton').disabled=false;}
};
$('#logout').onclick=async()=>{if(busy)return;busy=true;try{if(session)await request('/auth/v1/logout?scope=local',{method:'POST'},await token());}catch{}finally{lock();busy=false;$('#authMessage').textContent='Signed out.';}};
$('#syncNow').onclick=()=>run(load);
$('#add').onclick=()=>{if(!busy&&session)openEditor(singular[page]?page:'courses');};
$('#close').onclick=$('#cancel').onclick=()=>$('#editor').close();
$('#theme').onclick=()=>{if(session){data.theme=data.theme==='dark'?'light':'dark';render();}};
function checkRecord(k,r){const d=blank();d[k]=[r];return validate(d)[k][0];}
async function write(k,r,id,v){
 if(id&&!v)throw Error('Record changed or was removed. Reopen it.');
 const opts={method:id?'PATCH':'POST',headers:{Prefer:'return=representation'},body:JSON.stringify(id?{payload:r,updated_at:new Date(Math.max(Date.now(),Date.parse(v)+1)).toISOString()}:row(k,r))};
 const result=await api(id?filter(k,id,v):'',opts);
 if(!Array.isArray(result)||result.length!==1)throw Error('Record changed on another device. Sync and reopen it before editing.');
}
$('#entry').onsubmit=e=>{
 e.preventDefault();if(!editing||busy||!session)return;
 const {k,id,version}=editing;let r={id:id||uid()};
 for(const [key,,type] of schemas[k]){let a=$('#f-'+key).value.trim();r[key]=type==='number'&&a!==''?Number(a):a;}
 try{r=checkRecord(k,r);}catch(err){fail(err);return;}
 run(async()=>{await write(k,r,id,version);$('#editor').close();toast('Saved to cloud');await load();});
};
async function remove(k,id,v){
 if(!v)throw Error('Record not loaded; sync first.');
 const result=await api(filter(k,id,v),{method:'DELETE',headers:{Prefer:'return=representation'}});
 if(!Array.isArray(result)||result.length!==1)throw Error('Record changed on another device; sync and retry.');
}
async function merge(d){
 const rows=collections.flatMap(k=>d[k].map(r=>row(k,r)));
 for(let i=0;i<rows.length;i+=100)await api('on_conflict=user_id,collection,record_id',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates,return=minimal'},body:JSON.stringify(rows.slice(i,i+100))});
 await load();toast('Backup merged; existing record IDs kept');
}
$('#view').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||busy||!session)return;
 const {edit,delete:del,id,action,new:newKind}=b.dataset;
 if(newKind&&collections.includes(newKind))openEditor(newKind);
 if(edit)openEditor(edit,id);
 if(del&&confirm('Delete this record from all devices?'))run(async()=>{await remove(del,id,versions.get(del+'|'+id));toast('Deleted from cloud');await load();});
 if(action==='export')download(data,'academicos-cloud-backup.json');
 if(action==='import')$('#importFile').click();
 if(action==='demo'&&confirm('Add fictional sample records to your existing cloud workspace?'))run(()=>merge(demo()));
 if(action==='clear'&&confirm('Delete every currently loaded record from your cloud workspace? Export a backup first.')){
  const targets=collections.flatMap(k=>data[k].map(r=>[k,r.id,versions.get(k+'|'+r.id)]));
  run(async()=>{let count=0;try{for(const [k,id,v] of targets){await remove(k,id,v);count++;}}catch(e){await load();throw Error('Deleted '+count+' records before stopping: '+e.message);}await load();toast('Cloud records cleared');});
 }
});
$('#importFile').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f||!session||busy)return;
 try{if(f.size>5000000)throw Error('Backup is too large');const next=validate(JSON.parse(await f.text()));if(confirm('Merge these records into your cloud workspace? Existing IDs will not be overwritten.'))run(()=>merge(next));}catch(err){fail(err);}
};
window.addEventListener('hashchange',()=>{if(session)render();});
const auto=()=>{if(session&&!busy&&!document.hidden&&!$('#editor').open)run(load,{quiet:true});};
setInterval(auto,10000);window.addEventListener('focus',auto);document.addEventListener('visibilitychange',auto);
