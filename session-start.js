'use strict';
// Select the loading screen before first paint, without trusting stored credentials.
(() => {
 try{if(localStorage.getItem('academicos.theme.v1')==='dark')document.documentElement.classList.add('theme-dark');}catch{}
 if(location.origin!=='https://academicos-101.pages.dev'||typeof navigator.locks?.request!=='function')return;
 try{
  const r=JSON.parse(localStorage.getItem('academicos.remember.v1')||'null');
  if(r&&typeof r.id==='string'&&typeof r.refreshToken==='string'&&typeof r.userId==='string'&&Number.isFinite(r.until)&&r.until>Date.now()){
   document.documentElement.classList.add('restoring-session');
   // Fail open to the sign-in interface only, never to private records, if startup fails.
   window.addEventListener('load',()=>{if(!document.documentElement.classList.contains('restore-managed'))document.documentElement.classList.remove('restoring-session');},{once:true});
  }
 }catch{}
})();
