'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='academicos.preview.v1', days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const degrees=['Postgraduate','Undergraduate'];
const navGroups=[['Workspace',[['dashboard','▦','Overview'],['profile','♙','My profile']]],['Academics',[['postgraduate','▤','Postgraduate'],['undergraduate','▤','Undergraduate'],['awards','☆','Scholarships & awards']]],['Research',[['research','◇','Research & thesis']]],['Planning',[['routine','▥','Weekly routine'],['calendar','□','Schedule & exams'],['tasks','✓','Assignments']]],['System',[['settings','⚙','Settings']]]];
const pages=navGroups.flatMap(([,links])=>links);
function workspaceIcon(name){
 const shapes={dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',profile:'<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',postgraduate:'<path d="m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',undergraduate:'<path d="m2 9 10-5 10 5-10 5zM6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',awards:'<circle cx="12" cy="9" r="6"/><path d="m8 14-2 7 6-3 6 3-2-7"/>',research:'<path d="M9 3h6M10 3v7L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2l-6-9V3M7 16h10"/>',routine:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M7 14h3m4 0h3m-10 3h3"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m-12 6 2 2 4-4"/>',tasks:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 13l2 2 5-5"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2.2 2.2m9.6 9.6L19 19M5 19l2.2-2.2m9.6-9.6L19 5"/><circle cx="12" cy="12" r="7"/>',moon:'<path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5Z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',shield:'<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2M12 14v3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',date:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 return '<svg class="workspace-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[name]||shapes.dashboard)+'</svg>';
}
function sidebarNavigation(active){return navGroups.map(([label,links])=>'<div class="nav-group" role="group" aria-label="'+esc(label)+'"><div class="nav-group-label" aria-hidden="true">'+esc(label)+'</div>'+links.map(([p,i,n])=>'<a href="#'+p+'" class="'+(p===active?'active':'')+'" '+(p===active?'aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+workspaceIcon(p)+'</span>'+esc(n)+'</a>').join('')+'</div>').join('');}
const schemas={courses:[['name','Course name','text'],['degree','Degree','select',false,degrees],['term','Semester number','number',false,1,30],['code','Course code','text',false],['teacher','Instructor','text',false],['credits','Credits','number',true,0,30],['score','Score / 100','number',false,0,100],['semester','Semester / academic year','text',false],['assessmentMethod','Final assessment method','select',false,['Written examination','Examination','Report','PPT','Report + PPT','Project','Practical','Other']],['assessmentStatus','Final assessment status','select',false,['Pending','In progress','Finished']],['assessmentTitle','Report / assessment title','text',false],['assessmentDate','Assessment date','date',false],['assessmentStart','Exam start time','time',false],['assessmentEnd','Exam end time','time',false],['assessmentRoom','Exam location','text',false],['assessmentLink','GitHub project URL','url',false],['assessmentNotes','Assessment notes','text',false]],routine:[['name','Class / activity','text'],['day','Day','select',true,days],['start','Start time','time'],['end','End time','time'],['room','Room / location','text',false],['termStart','Week 1 start (Monday)','date',false],['weekFrom','First teaching week','number',false,1,52],['weekTo','Last teaching week','number',false,1,52]],calendar:[['name','Event name','text'],['date','Date','date'],['time','Time','time',false],['type','Category','select',true,['Exam','Meeting','Class','Deadline','Personal']]],tasks:[['name','Assignment','text'],['course','Course','text',false],['date','Deadline','date'],['status','Status','select',true,['Pending','In progress','Completed']]],research:[['name','Title / milestone','text'],['kind','Record type','select',false,['Research overview','Milestone','Literature','Publication','Thesis']],['date','Target date','date',false],['progress','Progress (%)','number',false,0,100],['reference','Reference / DOI / URL','text',false],['venue','Journal / conference','text',false],['notes','Notes','text',false],['direction','Research direction','text',false],['supervisor','Supervisor','text',false],['campus','Laboratory / campus','text',false],['started','Start date','date',false],['target','Publication target','text',false],['stage','Research stage','text',false],['tools','Research tools','text',false]],profile:[['name','Full name','text'],['chineseName','Chinese name','text',false],['nationality','Nationality','text',false],['title','Academic title','text',false]],degrees:[['name','Degree title','text'],['level','Degree level','select',true,degrees],['studentId','Student ID','text',false],['university','University','text'],['faculty','Faculty / school','text',false],['major','Major','text',false],['country','Country','text',false],['admission','Admission date','date',false],['graduation','Graduation / expected date','date',false],['status','Status','select',true,['Ongoing','Graduated']],['semesters','Total semesters','number',false,1,30],['currentTerm','Current semester','number',false,1,30],['termStart','Current semester start (Monday)','date',false],['termWeeks','Calendar weeks','number',false,1,52],['requiredCredits','Required credits','number',false,0,500],['officialCredits','Official completed credits','number',false,0,500],['officialGpa','Recorded CGPA / 5','number',false,0,5],['officialAverage','Official average / 100','number',false,0,100],['supervisor','Supervisor','text',false],['thesis','Thesis title','text',false]],awards:[['name','Award / scholarship','text'],['institution','Institution','text',false],['year','Academic year','text',false],['date','Award date','date',false],['honor','Title / distinction','text',false],['notes','Notes','text',false]]};
const singular={courses:'course',routine:'class',calendar:'event',tasks:'assignment',research:'research record',profile:'profile',degrees:'degree',awards:'award'};
const blank=()=>({courses:[],routine:[],calendar:[],tasks:[],research:[],profile:[],degrees:[],awards:[],theme:'light'});
const THEME_KEY='academicos.theme.v1';
function readTheme(){try{return localStorage.getItem(THEME_KEY)==='dark'?'dark':'light';}catch{return 'light';}}
function applyTheme(theme){const dark=theme==='dark';document.documentElement.classList.toggle('theme-dark',dark);document.body.classList.toggle('dark',dark);const b=$('#theme');if(b){b.innerHTML=workspaceIcon(dark?'sun':'moon')+'<span class="action-label">'+(dark?'Light':'Dark')+'</span>';b.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');b.setAttribute('title',dark?'Switch to light theme':'Switch to dark theme');}}
function saveTheme(theme){data.theme=theme==='dark'?'dark':'light';try{localStorage.setItem(THEME_KEY,data.theme);}catch{}applyTheme(data.theme);}
let data=blank();data.theme=readTheme();
let page='dashboard',editing=null,timer;
function validate(o){if(!o||typeof o!=='object')throw Error('Invalid backup');const out=blank();for(const [k,fs] of Object.entries(schemas)){const rows=o[k]===undefined&&['profile','degrees','awards'].includes(k)?[]:o[k];if(!Array.isArray(rows)||rows.length>5000)throw Error('Invalid '+k);const ids=new Set();out[k]=rows.map(r=>{if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id))throw Error('Invalid record ID');ids.add(r.id);const v={id:r.id};for(const f of fs){const [key,,type,required=true,min,max]=f;let a=r[key];if(a==null||a===''){if(required)throw Error('Missing '+key);v[key]='';continue;}if(type==='number'){if(typeof a!=='number'&&(typeof a!=='string'||!a.trim()||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(a.trim())))throw Error('Invalid numeric value for '+key);a=Number(a);if(!Number.isFinite(a)||a<min||a>max)throw Error('Invalid '+key);}else{if(typeof a!=='string'||a.length>1000)throw Error('Invalid '+key);if(type==='select'&&!min.includes(a))throw Error('Invalid selection');if(type==='url'&&!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:[/?#][^\s]*)?$/.test(a))throw Error('Use a valid HTTPS GitHub repository URL');if(type==='date'&&!validDate(a))throw Error('Invalid calendar date for '+key+' (use a real date between 1900 and 2100)');if(type==='time'&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(a))throw Error('Invalid time');}v[key]=a;}if(k==='research'&&(!v.kind||v.kind==='Milestone')&&v.progress==='')throw Error('Set milestone progress from 0 to 100');if(k==='routine'&&v.end<=v.start)throw Error('End must follow start');if(k==='courses'&&v.degree==='Undergraduate'&&(v.credits<0.5||!Number.isInteger(v.credits*2)))throw Error('Undergraduate credits must be positive multiples of 0.5');if(k==='courses'&&(v.assessmentStart!==''||v.assessmentEnd!=='')){if(!v.assessmentDate||!v.assessmentStart||!v.assessmentEnd||v.assessmentEnd<=v.assessmentStart)throw Error('Set the exam date and both valid times');}if(k==='courses'&&v.term!==''&&!Number.isInteger(v.term))throw Error('Semester number must be an integer');if(k==='routine'){const has=[v.termStart,v.weekFrom,v.weekTo].filter(x=>x!=='').length;if(has&&has!==3)throw Error('Set all three teaching week fields or leave all blank');if(has&&(!Number.isInteger(v.weekFrom)||!Number.isInteger(v.weekTo)||v.weekTo<v.weekFrom||new Date(v.termStart+'T00:00:00Z').getUTCDay()!==1))throw Error('Teaching weeks require a Monday start and valid whole week range');}if(k==='degrees'){if([v.semesters,v.currentTerm].some(x=>x!==''&&!Number.isInteger(x)))throw Error('Semester counts must be whole numbers');if(v.semesters!==''&&v.currentTerm!==''&&v.currentTerm>v.semesters)throw Error('Current semester cannot exceed total semesters');const has=[v.termStart,v.termWeeks].filter(x=>x!=='').length;if(has&&has!==2)throw Error('Set both semester start and calendar weeks');if(has&&(!Number.isInteger(v.termWeeks)||new Date(v.termStart+'T00:00:00Z').getUTCDay()!==1))throw Error('Use a Monday semester start and whole calendar weeks');}return v;});}out.theme=o.theme==='dark'?'dark':'light';return out;}
function toast(msg){const el=$('#toast');el.textContent=msg;el.style.display='block';clearTimeout(timer);timer=setTimeout(()=>el.style.display='none',2500);}
const academicDate=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d).reduce((o,p)=>(o[p.type]=p.value,o),{});const today=(d=new Date())=>{const p=academicDate(d);return p.year+'-'+p.month+'-'+p.day;};const academicDay=(d=new Date())=>days[(new Date(today(d)+'T00:00:00Z').getUTCDay()+6)%7];const teachingWeek=(r,d=today())=>r.termStart?Math.floor((Date.parse(d+'T00:00:00Z')-Date.parse(r.termStart+'T00:00:00Z'))/604800000)+1:null;const activeClass=(r,d=today())=>{const w=teachingWeek(r,d);return w===null||w>=r.weekFrom&&w<=r.weekTo;};
const empty=m=>`<div class="empty">${esc(m)}</div>`, panel=(title,body,link='')=>`<div class="panel"><div class="panelhead"><h2>${esc(title)}</h2>${link}</div>${body}</div>`, navlink=(p,label)=>`<a href="#${p}" class="muted">${esc(label)} →</a>`;
function controls(k,r){return `<button class="secondary" data-edit="${k}" data-id="${esc(r.id)}">Edit</button><button class="secondary danger" data-delete="${k}" data-id="${esc(r.id)}">Delete</button>`;}
function overviewClock(now=new Date()){
 const d=today(now),time=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
 return {d,time,now,greeting:Number(time.slice(0,2))<12?'Good morning':Number(time.slice(0,2))<18?'Good afternoon':'Good evening'};
}
const overviewDays=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);
function overviewCountdown(d,t,clock){
 if(!t)return d===clock.d?'Today':overviewDays(clock.d,d)+' days remaining';
 const mins=Math.ceil((Date.parse(d+'T'+t+':00+08:00')-clock.now.getTime())/60000);
 if(mins<=0)return 'Starting now';
 const days=Math.floor(mins/1440),hours=Math.floor(mins%1440/60),m=mins%60;
 return 'In '+(days?days+'d ':'')+(hours?hours+'h ':'')+(!days?m+'m':'');
}
function overviewIcon(name){
 const shapes={book:'<path d="M4 5h6a3 3 0 0 1 3 3v13a4 4 0 0 0-4-3H4zM20 5h-6a3 3 0 0 0-3 3m9-3v13h-6a3 3 0 0 0-3 3"/>',check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18m-12 5h2m4 0h2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',spark:'<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4L12 3z"/>',research:'<path d="M9 3h6M10 3v7L4 19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2l-6-9V3M7 16h10"/>',chart:'<path d="M4 4v16h16M8 15l4-5 4 3 4-6"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>',task:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 9h6m-6 4h6m-6 4h3"/>'};
 return '<svg class="overview-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[name]||shapes.arrow)+'</svg>';
}
function overviewLink(page,label){return '<a class="overview-link" href="#'+page+'">'+esc(label)+' '+overviewIcon('arrow')+'</a>';}
function overviewPanel(title,body,page,label,cls=''){return '<section class="panel overview-panel '+cls+'"><div class="panelhead"><h2>'+esc(title)+'</h2>'+(page?overviewLink(page,label):'')+'</div>'+body+'</section>';}
// A linked course is authoritative. Matching manual events remain editable.
function examRecords(){
 const normalize=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
 const linked=data.courses.filter(isWritten).map(c=>({id:c.id,name:c.name,date:c.assessmentDate,start:c.assessmentStart||'',end:c.assessmentEnd||'',time:examTime(c),room:c.assessmentRoom||'',course:c,done:finished(c),term:c.term,degree:c.degree,duplicates:[]}));
 const manual=[];
 for(const e of data.calendar.filter(r=>r.type==='Exam')){
  const matches=linked.filter(c=>c.date===e.date&&normalize(c.name)===normalize(e.name)&&(!e.time||!c.start||e.time===c.start));
  if(matches.length===1){matches[0].duplicates.push(e);continue;}
  manual.push({id:e.id,name:e.name,date:e.date,start:e.time||'',end:'',time:e.time||'',room:'',event:e,done:false,duplicates:[]});
 }
 return [...linked,...manual].sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||(a.start||'99:99').localeCompare(b.start||'99:99')||a.name.localeCompare(b.name));
}
function examPhase(r,clock){
 if(r.done)return 'completed';
 if(!r.date)return 'undated';
 if(r.date<clock.d||r.date===clock.d&&r.end&&r.end<=clock.time)return 'past';
 if(r.date===clock.d&&r.start&&r.start<=clock.time)return r.end?'live':'started';
 return 'upcoming';
}
function overviewExams(clock){
 return examRecords().filter(r=>['upcoming','live','started'].includes(examPhase(r,clock))).map(r=>({...r,time:r.start,linked:!!r.course}));
}
function overviewAcademicPeriod(d,b,term='',start='',level='Postgraduate'){
 const knownTerm=term||'',sameCalendar=!!b&&(!start||start===b.start)&&level==='Postgraduate'&&(!knownTerm||!b.term||knownTerm===b.term);
 const w=sameCalendar?teachingWeek({termStart:b.start},d):null;
 const within=w!==null&&w>=1&&w<=b.weeks;
 const label=knownTerm||(within?b.term:'');
 return [label?'Semester '+label:'',within?(b.official?'Week ':'Teaching week ')+w:''].filter(Boolean).join(' · ');
}
function overviewIdentity(clock,degree,bounds){
 const p=data.profile[0],name=p?.name||'Your academic workspace',term=degree?.currentTerm||'',total=degree?.semesters||'';
 const week=bounds?teachingWeek({termStart:bounds.start},clock.d):null,inside=week!==null&&week>=1&&week<=bounds.weeks;
 const avatar=p?'<div class="profile-avatar overview-avatar" aria-hidden="true"><span>'+esc(profileInitials(p.name))+'</span><img class="profile-photo" src="assets/profile/fahim.jpg" alt="" width="76" height="76" decoding="async"></div>':'';
 const period=term||inside?'<div class="overview-period-grid">'+(term?'<div><strong>Semester '+esc(term)+'</strong>'+(total?'<span>'+esc(total)+' semesters in total</span>':'')+'</div>':'')+(inside?'<div><strong>'+(!bounds.official?'Teaching week ':'Week ')+esc(week)+'</strong><span>'+esc(bounds.weeks)+(bounds.official?'-week semester':'-week teaching span')+'</span></div>':'')+'</div>':'';
 return '<section class="overview-identity'+(!avatar?' no-avatar':'')+'"><div class="overview-identity-main">'+avatar+'<div class="overview-person"><span class="overview-greeting">'+esc(clock.greeting)+'</span><h2>'+esc(name)+'</h2><p>'+esc([p?.chineseName,degree?.name||p?.title].filter(Boolean).join(' · '))+'</p>'+(degree?.studentId?'<div class="overview-person-meta">Student ID <strong>'+esc(degree.studentId)+'</strong></div>':'')+'</div></div>'+(degree?'<div class="overview-university">'+universityLogo(degree)+'<div><strong>'+esc(degree.university)+'</strong>'+(degree.status==='Ongoing'?'<span class="overview-active">● Current student</span>':'')+'</div></div>':'')+period+'</section>';
}
function overviewResearch(r,degree){
 const direction=r?.direction||'',thesis=degree?.thesis||'',stage=r?.stage||'',supervisor=r?.supervisor||degree?.supervisor||'',target=r?.target||'';
 if(!r&&!thesis&&!supervisor&&!degree?.graduation)return '';
 const fields=[['Supervisor',supervisor],['Current stage',stage],['Publication target',target],['Expected graduation',validDate(degree?.graduation)?dateLabel(degree.graduation,{month:'long',year:'numeric'}):'']].filter(([,v])=>v);
 const title=direction||thesis||r?.name||'Graduate research';
 const thesisLine=thesis&&thesis!==title?'<div class="overview-thesis-title"><span class="muted">Thesis title</span><strong>'+esc(thesis)+'</strong></div>':'';
 const details=fields.length?'<dl class="overview-research-facts">'+fields.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd'+(k==='Current stage'?' class="overview-stage-value"':'')+'>'+esc(v)+'</dd></div>').join('')+'</dl>':'';
 const body='<div class="overview-research-intro"><span class="overview-symbol blue">'+overviewIcon('research')+'</span><div>'+(direction?'<span class="overview-kicker">Research direction</span>':'')+'<h3>'+esc(title)+'</h3></div></div>'+thesisLine+details;
 return overviewPanel('Research & thesis',body,'research','Research workspace','overview-research-primary');
}
function overviewCoursework(clock,degree,b,pg){
 const current=pg.filter(c=>!degree?.currentTerm||c.term===degree.currentTerm||c.term===''),pending=pg.filter(c=>finished(c)&&c.score===''),unfinished=current.filter(c=>!finished(c));
 const official=degree?.officialCredits,required=degree?.requiredCredits;
 const known=v=>typeof v==='number'&&Number.isFinite(v);
 const creditSummary=!!degree&&(known(official)||known(required));
 // Keep degree credits visible after current assessments finish. Never infer earned credits from exams.
 if(!unfinished.length&&!pending.length&&!creditSummary)return '';
 const compact=!unfinished.length;
 const registered=current.reduce((sum,c)=>sum+c.credits,0);
 const creditNumber=v=>Number(v.toFixed(4)).toString();
 const metrics=compact?(pending.length?[['Results pending',pending.length]]:[]):[
  ['Registered courses',current.length],['Registered credits',creditNumber(registered)],['Assessments completed',current.filter(finished).length],['Results pending',pending.length]
 ];
 const termNote=!compact&&(!degree?.currentTerm||current.some(c=>c.term===''))?'<p class="muted overview-credit-note">'+(!degree?.currentTerm?'Semester not set; totals cover recorded postgraduate courses.':'Totals include courses without an assigned semester.')+'</p>':'';
 const scope=!compact&&degree?.currentTerm?'<p class="overview-credit-scope">Semester '+esc(degree.currentTerm)+'</p>':'';
 const credits=degree?'<div class="overview-degree-credits"><div><span>Official completed credits (degree)</span><strong>'+esc(known(official)?creditNumber(official):'Not recorded')+'</strong></div>'+(known(required)?'<div><span>Required credits (degree)</span><strong>'+esc(creditNumber(required))+'</strong></div>':'')+'</div>':'';
 let calendar='';
 if(!compact&&b){const end=datePlus(b.start,b.weeks*7-1),week=teachingWeek({termStart:b.start},clock.d);if(week>=1&&week<=b.weeks){const pct=Math.max(0,Math.min(100,overviewDays(b.start,clock.d)/(b.weeks*7)*100));calendar='<div class="overview-course-calendar"><div><span class="muted">'+(b.official?'Semester progress':'Teaching schedule progress')+'</span><strong>Week '+week+'</strong></div><div class="bar" role="progressbar" aria-label="Calendar progress" aria-valuenow="'+Math.round(pct)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><div class="overview-calendar-end"><span class="muted">'+(b.official?'Semester ends':'Teaching span ends')+' '+esc(dateLabel(end))+'</span></div></div>';}}
 const pendingText=compact&&pending.length?'<p class="muted overview-results-note">'+esc(pending.map(c=>c.name).join(' · '))+'</p>':'';
 const tiles=metrics.length?'<div class="overview-course-metrics">'+metrics.map(([k,v])=>'<div><strong>'+esc(v)+'</strong><span>'+esc(k)+'</span></div>').join('')+'</div>':'';
 return overviewPanel(compact?(pending.length?'Awaiting results':'Degree credit summary'):'Current coursework',scope+tiles+termNote+pendingText+credits+calendar,'postgraduate','Course records','overview-coursework'+(compact?' compact-coursework':''));
}
function overviewUpcomingClasses(clock){
 const upcoming=d=>classesOn(d).filter(r=>!r.exam&&(d!==clock.d||!r.end||r.end>clock.time));
 const rows=upcoming(clock.d);if(rows.length)return rows.map(r=>({...r,date:clock.d,time:r.start,kind:'class'}));
 const dates=new Set();for(const r of data.routine){
  let first=datePlus(clock.d,1);if(r.termStart){const start=datePlus(r.termStart,(r.weekFrom-1)*7);if(start>first)first=start;}
  let candidate=datePlus(first,(days.indexOf(r.day)-weekdayIndex(first)+7)%7);
  for(let i=0;i<=data.courses.length&&activeClass(r,candidate);i++,candidate=datePlus(candidate,7)){if(upcoming(candidate).length){dates.add(candidate);break;}}
 }
 const next=[...dates].sort()[0];return next?upcoming(next).map(r=>({...r,date:next,time:r.start,kind:'class'})):[];
}
function overviewAgenda(clock,exams){
 const classes=overviewUpcomingClasses(clock);
 const tasks=data.tasks.filter(t=>t.status!=='Completed'&&validDate(t.date)).map(t=>{const matches=data.courses.filter(c=>t.course&&c.name.trim().toLowerCase()===t.course.trim().toLowerCase()),c=matches.length===1?matches[0]:null;return {name:t.name,course:t.course||'',term:c?.term||'',degree:c?.degree||'',status:t.status,date:t.date,kind:'assignment',time:'',source:'tasks'};});
 const projects=data.courses.filter(c=>isProjectAssessment(c)&&!finished(c)&&validDate(c.assessmentDate)).map(c=>({name:c.assessmentTitle||c.name,course:c.name,term:c.term||'',degree:c.degree,status:c.assessmentStatus||'Pending',date:c.assessmentDate,kind:'assignment',time:'',source:'tasks'}));
 const milestones=data.research.filter(r=>['Milestone','Publication','Thesis'].includes(researchKind(r))&&r.progress!==100&&validDate(r.date)).map(r=>({name:r.name,date:r.date,kind:'research',time:'',source:'research'}));
 const events=data.calendar.filter(e=>e.type!=='Exam'&&validDate(e.date)&&e.date>=clock.d).map(e=>({name:e.name,date:e.date,time:e.time,kind:e.type==='Deadline'?'deadline':e.type==='Meeting'?'meeting':e.type==='Class'?'class':'event',source:'calendar'}));
 const rows=[...classes,...exams.map(e=>({...e,kind:'exam'})),...projects,...tasks,...milestones,...events];
 const normalize=v=>String(v||'').trim().toLowerCase();
 const unique=rows.filter((r,i)=>rows.findIndex(s=>normalize(s.name)===normalize(r.name)&&s.date===r.date&&(s.time||'')===(r.time||'')&&((r.kind!=='assignment'&&s.kind!=='assignment')||(r.kind===s.kind&&normalize(s.course)===normalize(r.course))))===i);
 return unique.sort((a,b)=>(a.date+(a.time||'99:99')).localeCompare(b.date+(b.time||'99:99')));
}
function overviewRoutine(clock,b){
 const todayRows=classesOn(clock.d).filter(r=>!r.exam),nextRows=overviewUpcomingClasses(clock),next=nextRows[0],nextDate=next?.date;
 if(!todayRows.length&&!nextRows.length)return '';
 const row=(r,d)=>{
  const ended=d===clock.d&&r.end&&r.end<=clock.time,ongoing=d===clock.d&&r.start&&r.start<=clock.time&&r.end>clock.time;
  const isNext=!!next&&r.id===next.id&&d===nextDate;
  const status=ended?'Ended':ongoing?'In progress':isNext?'Next class':'Scheduled';
  const timing=isNext&&!ongoing&&!ended?overviewCountdown(d,r.start,clock):'';
  return '<div class="overview-session '+(isNext?'overview-session-next':'')+'"><div class="overview-time"><strong>'+esc(r.start||'—')+'</strong><small>'+esc(r.end||'')+'</small></div><div class="overview-session-info"><strong>'+esc(r.name)+'</strong>'+(r.room?'<small>'+esc(r.room)+'</small>':'')+'<span class="overview-session-state '+(ended?'session-ended':ongoing?'session-live':isNext?'session-next':'session-scheduled')+'">'+esc(status)+'</span></div>'+(timing?'<span class="overview-countdown">'+esc(timing)+'</span>':'')+'</div>';
 };
 const dateHeading=(d,rows)=>{
  const labels=[...new Set(rows.map(r=>overviewAcademicPeriod(d,b,'',r.termStart||'')))];
  const period=labels.length===1?labels[0]:'';
  return '<strong>'+esc(dateLabel(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</strong>'+(period?'<span class="overview-period-label">'+esc(period)+'</span>':'');
 };
 let body=todayRows.length?'<div class="overview-routine-next-date">'+dateHeading(clock.d,todayRows)+'</div>'+todayRows.map(r=>row(r,clock.d)).join(''):'';
 if(nextDate&&nextDate!==clock.d){body+='<div class="overview-routine-next-date">'+(todayRows.length?'Next scheduled routine':'No classes today')+dateHeading(nextDate,nextRows)+'</div>'+nextRows.map(r=>row(r,nextDate)).join('');}
 return overviewPanel(todayRows.length?"Today's routine":'Next scheduled routine',body,'routine','Full routine','overview-routine-panel');
}
function overviewExamPanel(exams,clock,b){
 if(!exams.length)return '';
 const body=exams.slice(0,4).map(e=>{
  const phase=examPhase(e,clock),live=phase==='live';
  const days=overviewDays(clock.d,e.date),timing=live?'In progress':days===0?'Today':days===1?'Tomorrow':days+' days remaining';
  const detail=[e.time+(e.end?'–'+e.end:''),e.room].filter(Boolean).join(' · '),period=overviewAcademicPeriod(e.date,b,e.term||'','',e.degree||'Postgraduate');
  return '<div class="overview-exam"><div class="overview-date"><strong>'+Number(e.date.slice(8))+'</strong><small>'+esc(dateLabel(e.date,{month:'short',year:'numeric'}))+'</small></div><div class="overview-exam-info"><strong>'+esc(e.name)+'</strong><small>'+esc(dateLabel(e.date,{weekday:'long'}))+'</small>'+(period?'<small class="overview-period-label">'+esc(period)+'</small>':'')+(detail?'<small>'+esc(detail)+'</small>':'')+'</div><div class="overview-exam-status">'+statusLabel(live?'In progress':phase==='started'?'Start time passed':'Scheduled')+'<small>'+esc(timing)+'</small></div></div>';
 }).join('');
 return overviewPanel('Upcoming examinations',body,'calendar','All exams','overview-exam-panel');
}
function overviewOtherSchedule(clock,exams,b=semesterBounds()){
 const rows=overviewAgenda(clock,exams).filter(r=>r.kind!=='exam'&&(r.kind!=='class'||r.source==='calendar'));if(!rows.length)return '';
 const labels={class:'Class',assignment:'Assignment deadline',research:'Research milestone',deadline:'Deadline',meeting:'Meeting',event:'Event'};
 const body=rows.slice(0,5).map(r=>{
 const days=overviewDays(clock.d,r.date),timing=days<0?Math.abs(days)+' '+(days===-1?'day':'days')+' overdue':days===0?'Today':days===1?'Tomorrow':days+' days remaining';
 const assignment=r.kind==='assignment',title=r.course||r.name,period=assignment&&r.degree?overviewAcademicPeriod(r.date,b,r.term||'','',r.degree):'';
 const detail=assignment&&r.course&&r.name.trim().toLowerCase()!==r.course.trim().toLowerCase()?r.name:labels[r.kind]||'Event';
 const state=days<0?'Overdue':assignment?(r.status||'Pending'):'Scheduled';
 return '<a class="overview-agenda-row overview-exam" href="#'+(r.source||'calendar')+'"><div class="overview-date '+(days<0?'overview-date-warm':'')+'"><strong>'+Number(r.date.slice(8))+'</strong><small>'+esc(dateLabel(r.date,{month:'short',year:'numeric'}))+'</small></div><div class="overview-exam-info"><strong>'+esc(title)+'</strong><small>'+esc(dateLabel(r.date,{weekday:'long'}))+'</small>'+(period?'<small class="overview-period-label">'+esc(period)+'</small>':'')+'<small class="overview-agenda-detail">'+esc(detail)+(r.time?' · '+esc(r.time):'')+'</small></div><div class="overview-exam-status">'+statusLabel(state)+'<small>'+esc(timing)+'</small></div></a>';
 }).join('');
 return overviewPanel('Other deadlines & events',body,'','','overview-agenda overview-exam-panel');
}
// Keep coursework and its deadlines together; never render a vacant column.
function overviewBalancedColumns(coursework,routine,examination,other){
 let left=[coursework,other].filter(Boolean),right=[routine,examination].filter(Boolean);
 if(!coursework&&routine){left=[routine,other].filter(Boolean);right=[examination].filter(Boolean);}
 if(!left.length){left=right;right=[];}
 if(!right.length&&left.length>1)right=[left.pop()];
 if(!left.length)return '';
 const column=panels=>'<div class="overview-column">'+panels.join('')+'</div>';
 return '<div class="overview-secondary balanced-layout '+(right.length?'two-panels':'one-panel')+'">'+column(left)+(right.length?column(right):'')+'</div>';
}
function dashboard(now=new Date()){
 const clock=overviewClock(now),degree=data.degrees.find(r=>r.level==='Postgraduate'&&r.status==='Ongoing'),bounds=semesterBounds(),pg=data.courses.filter(c=>c.degree==='Postgraduate'),research=primaryResearchRecord(),exams=overviewExams(clock);
 const primary=overviewResearch(research,degree),coursework=overviewCoursework(clock,degree,bounds,pg),routine=overviewRoutine(clock,bounds),examination=overviewExamPanel(exams,clock,bounds),other=overviewOtherSchedule(clock,exams,bounds);
 return '<div class="overview-page research-first"><div class="overview-date-line"><span class="overview-date-item">'+workspaceIcon('date')+esc(dateLabel(clock.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</span><span class="overview-date-item">'+workspaceIcon('clock')+esc(clock.time)+' · China time</span></div>'+overviewIdentity(clock,degree,bounds)+primary+overviewBalancedColumns(coursework,routine,examination,other)+'</div>';
}
function table(k){
 const fs=schemas[k];let rows=[...data[k]];if(k==='calendar'||k==='tasks')rows.sort((a,b)=>a.date.localeCompare(b.date));
 return panel(pages.find(p=>p[0]===k)[2],rows.length?'<div class="tablewrap"><table class="responsive-record-table" role="table"><thead role="rowgroup"><tr role="row">'+fs.map(f=>'<th role="columnheader" scope="col">'+esc(f[1])+'</th>').join('')+'<th class="manage-column" scope="col" role="columnheader">Actions</th></tr></thead><tbody role="rowgroup">'+rows.map(r=>'<tr role="row">'+fs.map((f,i)=>'<td role="cell" '+(i===0?'class="record-title"':'data-label="'+esc(f[1])+'"')+'>'+(f[0]==='status'?statusLabel(r[f[0]]):esc(r[f[0]]===''?'—':r[f[0]]))+(r[f[0]]!==''&&['score','progress'].includes(f[0])?'%':'')+'</td>').join('')+'<td role="cell" class="record-actions">'+controls(k,r)+'</td></tr>').join('')+'</tbody></table></div>':empty('No records yet. Use the Add button to create your first record.'));
}

const isWritten=c=>['Written examination','Examination'].includes(c.assessmentMethod);
const isProjectAssessment=c=>['Report','PPT','Report + PPT','Project','Practical'].includes(c.assessmentMethod);
const finished=c=>c.assessmentStatus==='Finished';
function statusLabel(value){
 const text=String(value||'Not set');
 const tone=['Finished','Completed','Done','Result recorded','All graded','Graduated'].includes(text)?'complete':['Pending','Result pending','Date pending','Status pending','Start time passed'].includes(text)?'pending':['Scheduled','In progress','Ongoing','Current study'].includes(text)?'active':text==='Overdue'?'overdue':'neutral';
 return '<span class="record-status status-'+tone+'">'+esc(text)+'</span>';
}
const resultLabel=c=>c.score!==''?'Result recorded':finished(c)?'Result pending':'Not available';
const assessmentState=c=>c.assessmentStatus==='Pending'&&isWritten(c)&&c.assessmentDate?'Scheduled':c.assessmentStatus||'Not set';
const examTime=c=>[c.assessmentStart,c.assessmentEnd].filter(Boolean).join('–');
function linkedAssessments(kind){
 const eligible=data.courses.filter(kind==='exam'?isWritten:isProjectAssessment);
 const sorted=eligible.slice().sort((a,b)=>Number(finished(a))-Number(finished(b))||(a.assessmentDate||'9999').localeCompare(b.assessmentDate||'9999')||a.name.localeCompare(b.name));
 const groups=[['Open assessments',sorted.filter(c=>!finished(c))],['Completed assessments',sorted.filter(finished)]];
 return groups.map(([label,rows])=>panel(label,rows.length?rows.map(c=>assessmentCard(c)).join(''):empty('No '+label.toLowerCase()+'.'))).join('');
}
function examSchedule(d=today(),clock=overviewClock()){
 const rows=examRecords(),context={...clock,d};
 const phase=r=>examPhase(r,context);
 const upcoming=rows.filter(r=>['upcoming','live','started'].includes(phase(r))),undated=rows.filter(r=>phase(r)==='undated'),past=rows.filter(r=>phase(r)==='past'),completed=rows.filter(r=>phase(r)==='completed');
 const section=(title,entries,emptyText)=>panel(title,entries.length?'<div class="exam-list">'+entries.map(r=>examScheduleCard(r,context)).join('')+'</div>':empty(emptyText));
 const other=data.calendar.filter(r=>r.type!=='Exam').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const otherPanel=other.length?panel('Other scheduled events','<div class="exam-list">'+other.map(r=>examScheduleCard({name:r.name,date:r.date,time:r.time,event:r,other:true},context)).join('')+'</div>'):'';
 return section('Upcoming exams',upcoming,'No upcoming exams scheduled.')+(undated.length?section('Exams without a date',undated,''):'')+(past.length?section('Past exams · status not confirmed',past,''):'')+section('Completed exams',completed,'No completed exams recorded.')+otherPanel;
}
function examScheduleCard(r,clock=overviewClock()){
 const c=r.course,day=r.date?dateLabel(r.date,{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'Date not recorded';
 const phase=examPhase(r,clock);
 const state=r.other?r.event.type:phase==='completed'?c.score!==''?'Result recorded':'Result pending':phase==='undated'?'Date pending':phase==='past'?'Status pending':phase==='live'?'In progress':phase==='started'?'Start time passed':'Scheduled';
 const note=c?.assessmentNotes||'',showNote=note&&!/^Credits provisional, based on earlier reference transcripts; confirm against official CUST results\.?$/i.test(note.trim());
 const detail=[r.time||'',r.room||''].filter(Boolean).join(' · ');
 const edit=c?'<button class="secondary" data-edit="courses" data-id="'+esc(c.id)+'">Edit exam</button>':controls('calendar',r.event);
 const duplicate=r.duplicates?.length?'<details class="exam-related" data-exam-related="'+esc(c.id)+'"><summary>Matching calendar '+(r.duplicates.length===1?'entry':'entries')+' ('+r.duplicates.length+')</summary>'+r.duplicates.map(e=>'<div><span>'+esc(e.name+(e.time?' · '+e.time:''))+'</span><div class="actions">'+controls('calendar',e)+'</div></div>').join('')+'</details>':'';
 return '<article class="exam-row"><div class="exam-date"><strong>'+esc(r.date?Number(r.date.slice(8)):'—')+'</strong><small>'+esc(r.date?dateLabel(r.date,{month:'short',year:'numeric'}):'Date')+'</small></div><div class="exam-info"><h3>'+esc(r.name)+'</h3><p class="muted">'+esc(day)+'</p>'+(detail?'<p class="exam-detail">'+esc(detail)+'</p>':'')+(showNote?'<p class="muted">'+esc(note)+'</p>':'')+(r.done&&c.score!==''?'<p class="exam-detail">Score: '+esc(c.score)+'/100</p>':'')+duplicate+'</div><div class="exam-row-actions">'+statusLabel(state)+'<div class="actions">'+edit+'</div></div></article>';
}
function assessmentCard(c){
 return `<article class="assessment-card"><div class="assessment-heading"><div><h3>${esc(c.assessmentTitle||c.name)}</h3><p class="muted">${esc(c.name)} · ${esc(c.assessmentMethod||'Method not set')}${c.semester?' · '+esc(c.semester):''}</p></div>${statusLabel(assessmentState(c))}</div><p class="muted">Assessment date: ${esc(c.assessmentDate||'Not set')}${examTime(c)?' · '+esc(examTime(c)):''}${c.assessmentRoom?' · '+esc(c.assessmentRoom):''} · ${statusLabel(resultLabel(c))}${c.score!==''?' · '+esc(c.score)+'/100':''}</p>${c.assessmentNotes?'<p class="muted">'+esc(c.assessmentNotes)+'</p>':''}<div class="assessment-actions">${c.assessmentLink?'<a class="muted" href="'+esc(c.assessmentLink)+'" target="_blank" rel="noopener noreferrer">GitHub project ↗</a>':''}<button type="button" class="secondary" data-edit="courses" data-id="${esc(c.id)}">Edit course assessment</button></div></article>`;
}

function metric(label,value,note=''){return '<div class="stat"><p>'+esc(label)+'</p><strong>'+esc(value)+'</strong>'+(note?'<small class="metric-note">'+(note==='All graded'?statusLabel(note):esc(note))+'</small>':'')+'</div>';}
const num=(n,d=2)=>n===null||n===undefined?'—':Number(n).toFixed(d);
function universityLogo(r){
 const u=String(r.university||'').trim().toLowerCase(),asset=u==='hubei university of technology'?'assets/logos/hbut.png':u==='changchun university of science and technology'?'assets/logos/cust.png':'';
 return asset?'<img class="university-logo" src="'+asset+'" alt="" width="52" height="52" decoding="async">':'';
}
function metadataCard(k,r,omit=[]){return '<article class="assessment-card"><div class="assessment-heading"><div class="degree-heading">'+(k==='degrees'?universityLogo(r):'')+'<h3>'+esc(r.name)+'</h3></div><div>'+controls(k,r)+'</div></div><dl class="record-grid">'+schemas[k].filter(f=>f[0]!=='name'&&!omit.includes(f[0])&&r[f[0]]!=='').map(f=>'<div><dt>'+esc(f[1])+'</dt><dd>'+(f[0]==='status'?statusLabel(r[f[0]]):esc(r[f[0]]))+'</dd></div>').join('')+'</dl></article>';}
function termGroups(rows){const m=new Map();for(const c of rows){const key=c.term===''?'Unassigned semester':String(c.term);if(!m.has(key))m.set(key,[]);m.get(key).push(c);}return [...m].sort((a,b)=>(Number(a[0])||99)-(Number(b[0])||99)).map(([key,courses])=>({name:key==='Unassigned semester'?key:'Semester '+key,courses}));}
const officialFields=['officialCredits','officialGpa','officialAverage'];
function semesterLabel(group){const labels=[...new Set(group.courses.map(c=>c.semester).filter(Boolean))];return labels.length===1?labels[0]:labels.length>1?'Multiple academic-year labels':'';}
function degreeMetrics(rows,graduate,stats){
 const done=rows.filter(finished).length,pending=rows.filter(c=>finished(c)&&c.score==='').length,graded=rows.filter(c=>c.score!=='');
 return graduate?[['Courses',rows.length],['Assessments completed',done],['Results pending',pending],['Average score / 100',num(graded.length?graded.reduce((n,c)=>n+c.score,0)/graded.length:null)]]:[['CGPA / 5',num(stats.gpa)],['Average score / 100',num(stats.averageScore)],['Earned credits',stats.earnedCredits],['Graded courses',stats.gradedCourses,stats.courses>0?(stats.gradedCourses===stats.courses?'All graded':(stats.courses-stats.gradedCourses)+' awaiting grades'):'']];
}
function degreeCourseTable(courses,graduate){
 const headers=['Course','Credits','Score / 100',graduate?'Assessment':'Grade point / 5','Actions'];
 return '<div class="tablewrap"><table role="table" class="semester-table '+(graduate?'postgraduate-table':'undergraduate-table')+'"><colgroup><col class="col-course"><col class="col-credits"><col class="col-score"><col class="col-gp"><col class="col-actions"></colgroup><thead role="rowgroup"><tr role="row">'+headers.map(h=>'<th role="columnheader" scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody role="rowgroup">'+courses.map(r=>{
 const context=graduate?[r.code,r.teacher].filter(Boolean).join(' · '):'';
 const course='<strong class="degree-course-name">'+esc(r.name)+'</strong>'+(context?'<small class="muted degree-course-context">'+esc(context)+'</small>':'');
 const score=r.score===''?(graduate&&finished(r)?statusLabel('Pending'):'—'):esc(r.score);
 const detail=graduate?'<span>'+esc(r.assessmentMethod||'—')+'</span><small class="degree-course-context">'+statusLabel(assessmentState(r))+'</small>':num(r.score===''?null:HBUTGrading.gradePoint(r.score));
 return '<tr role="row"><td role="cell" class="mobile-course-title">'+course+'</td><td role="cell" data-label="Credits">'+esc(r.credits)+'</td><td role="cell" data-label="Score / 100">'+score+'</td><td role="cell" data-label="'+(graduate?'Assessment':'Grade point / 5')+'">'+detail+'</td><td role="cell" class="mobile-course-actions">'+controls('courses',r)+'</td></tr>';
 }).join('')+'</tbody></table></div>';
}
function degreeSemester(group,graduate,stats,open=false){
 const c=group.courses,label=semesterLabel(group),graded=c.filter(r=>r.score!=='');
 const metrics=graduate?[['Credits',c.reduce((n,r)=>n+r.credits,0)],['Assessments completed',c.filter(finished).length],['Results pending',c.filter(r=>finished(r)&&r.score==='').length],['Average / 100',num(graded.length?graded.reduce((n,r)=>n+r.score,0)/graded.length:null)]]:[['GPA / 5',num(stats.gpa)],['Average / 100',num(stats.averageScore)],['Earned credits',stats.earnedCredits],['Cumulative GPA',num(stats.cumulative.gpa)]];
 return '<details class="panel semester-panel" data-semester="'+esc(group.name)+'"'+(open?' open':'')+'><summary><span class="semester-title"><strong>'+esc(group.name)+'</strong><span class="muted">'+esc([label,c.length+' courses'].filter(Boolean).join(' · '))+'</span></span><span class="semester-metrics">'+metrics.map(([k,v])=>'<span><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></span>').join('')+'</span><span class="semester-chevron" aria-hidden="true"></span></summary><div class="semester-body">'+degreeCourseTable(c,graduate)+'</div></details>';
}
function degreeView(level){
 const graduate=level==='Postgraduate',rows=data.courses.filter(c=>c.degree===level),records=data.degrees.filter(d=>d.level===level),groups=termGroups(rows);
 const g=graduate?null:HBUTGrading.bySemester(groups);
 const meta=panel(level+' degree',records.map(r=>metadataCard('degrees',r,graduate?[]:officialFields)).join('')||empty('No degree details recorded.'),'<button class="secondary" data-new="degrees">Add degree details</button>');
 const metrics='<div class="stats">'+degreeMetrics(rows,graduate,g?.overall).map(([k,v,note])=>metric(k,v,note)).join('')+'</div>';
 const current=graduate?records.find(r=>r.status==='Ongoing')?.currentTerm:null;
 const terms=groups.map((group,i)=>degreeSemester(group,graduate,g?.semesters[i],graduate&&(current?group.name==='Semester '+current:i===groups.length-1))).join('');
 const header=groups.length?'<div class="semester-toolbar"><h2>Semester results <span class="muted">('+groups.length+')</span></h2><div class="actions"><button type="button" class="secondary" data-semester-action="expand">Expand all</button><button type="button" class="secondary" data-semester-action="collapse">Collapse all</button></div></div>':'';
 const assessmentLinks=graduate&&rows.some(c=>c.assessmentMethod||c.assessmentTitle)?'<div class="degree-assessment-links">'+navlink('calendar','Schedule & exams')+navlink('tasks','Assignments')+'</div>':'';
 return meta+metrics+header+(terms||panel('Semester results',empty('No courses recorded.')))+assessmentLinks+(graduate?postgraduateAnalytics(rows):undergraduateAnalytics(g));
}
function setSemesters(root,open){for(const d of root.querySelectorAll('details[data-semester]'))d.open=open;}
function restoreSemesterState(root,previous){for(const d of root.querySelectorAll('details[data-semester]')){if(previous.has(d.dataset.semester))d.open=previous.get(d.dataset.semester);}}

let analyticsMetric='gpa';
function analyticsAction(button){
 const m=button.dataset.analyticsMetric;
 if(page==='undergraduate'&&['gpa','averageScore','earnedCredits'].includes(m)){analyticsMetric=m;render();}
}
function progressRing(done,total){
 const p=total?done/total*100:0;
 return '<div class="analytics-ring"><svg viewBox="0 0 160 160" role="img" aria-label="'+esc(done+' of '+total+' final assessments finished')+'"><circle class="ring-track" cx="80" cy="80" r="65" fill="none" stroke-width="12"/><circle class="ring-fill" cx="80" cy="80" r="65" fill="none" stroke-width="12" pathLength="100" stroke-dasharray="'+p+' '+(100-p)+'" transform="rotate(-90 80 80)"/><text class="ring-value" x="80" y="77" text-anchor="middle">'+(total?Math.round(p)+'%':'—')+'</text><text class="ring-caption" x="80" y="98" text-anchor="middle">Finished</text></svg></div>';
}
function statusRow(label,n,total,style){return '<div class="analytics-status"><span class="analytics-dot '+style+'"></span><span>'+esc(label)+'</span><strong>'+n+'</strong><div class="analytics-track"><i class="'+style+'" style="width:'+(total?n/total*100:0)+'%"></i></div></div>';}
function postgraduateAnalytics(pg){
 if(!pg.length)return '';
 const done=pg.filter(finished),pending=done.filter(c=>c.score===''),scheduled=pg.filter(c=>isWritten(c)&&['upcoming','live','started'].includes(examPhase({done:finished(c),date:c.assessmentDate,start:c.assessmentStart,end:c.assessmentEnd},overviewClock()))),other=pg.filter(c=>!finished(c)&&!scheduled.includes(c));
 const progress='<div class="degree-assessment-chart">'+progressRing(done.length,pg.length)+'<div class="analytics-status-list">'+statusRow('Finished · scored',done.length-pending.length,pg.length,'complete')+statusRow('Finished · awaiting results',pending.length,pg.length,'awaiting')+statusRow('Scheduled exams',scheduled.length,pg.length,'scheduled')+statusRow('Other unfinished courses',other.length,pg.length,'remaining')+'</div></div>';
 return panel('Assessment progress',progress);
}
function trendChart(rows,key,max){
 const values=rows.map((r,i)=>({i,value:r[key],label:r.semester})),points=values.filter(r=>r.value!==null&&Number.isFinite(r.value));if(!points.length)return empty('No semester results recorded.');
 const W=720,H=250,L=48,R=20,T=24,B=43,plotW=W-L-R,plotH=H-T-B;
 const x=i=>L+(rows.length===1?plotW/2:i*plotW/(rows.length-1)),y=v=>T+plotH*(1-v/max);
 const ticks=Array.from({length:5},(_,i)=>i*max/4);
 let paths='',segment=[];const flush=()=>{if(segment.length>1)paths+='<polyline class="trend-line" points="'+segment.map(p=>x(p.i)+','+y(p.value)).join(' ')+'" fill="none"/>';segment=[];};
 for(const p of values){if(p.value===null||!Number.isFinite(p.value)){flush();continue;}segment.push(p);}flush();
 const grid=ticks.map(v=>'<line class="trend-grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+y(v)+'" y2="'+y(v)+'"/><text class="trend-axis" x="'+(L-9)+'" y="'+(y(v)+4)+'" text-anchor="end">'+esc(Number(v.toFixed(2)))+'</text>').join('');
 const labels=values.map(p=>'<text class="trend-axis" x="'+x(p.i)+'" y="'+(H-13)+'" text-anchor="middle">'+esc(p.label.replace('Semester ','S'))+'</text>').join('');
 const dots=points.map(p=>'<g><title>'+esc(p.label+': '+num(p.value))+'</title><circle class="trend-dot" cx="'+x(p.i)+'" cy="'+y(p.value)+'" r="4.5"/></g>').join('');
 return '<div class="trend-scroll"><svg class="trend-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(values.map(p=>p.label+': '+num(p.value)).join('; '))+'">'+grid+paths+dots+labels+'</svg></div>';
}
function undergraduateAnalytics(g){
 if(!g.semesters.some(r=>r.gradedCourses>0||r.gpa!==null&&Number.isFinite(r.gpa)))return '';
 const measures=[['gpa','GPA'],['averageScore','Average'],['earnedCredits','Credits']],max=analyticsMetric==='gpa'?5:analyticsMetric==='averageScore'?100:Math.max(4,Math.ceil(Math.max(0,...g.semesters.map(r=>r.earnedCredits))/4)*4);
 const tabs='<div class="analytics-switch">'+measures.map(([k,label])=>'<button type="button" class="'+(analyticsMetric===k?'primary':'secondary')+'" data-analytics-metric="'+k+'" aria-pressed="'+(analyticsMetric===k)+'">'+label+'</button>').join('')+'</div>';

 return panel('Semester performance',trendChart(g.semesters,analyticsMetric,max),tabs);
}
function profileInitials(name){
 const words=String(name||'').trim().split(/\s+/).filter(Boolean);
 return words.length>1?(Array.from(words[0])[0]+Array.from(words.at(-1))[0]).toUpperCase():Array.from(words[0]||'Student').slice(0,2).join('').toUpperCase();
}
function profileField(label,value){
 return '<div><dt>'+esc(label)+'</dt><dd>'+esc(value===null||value===undefined||value===''?'—':value)+'</dd></div>';
}
function profileDate(value){return value?dateLabel(value,{month:'short',year:'numeric'}):'—';}
function profileDegreeCard(r){
 const pg=r.level==='Postgraduate',active=r.status==='Ongoing';
 const details=[['Student ID',r.studentId],['Faculty / school',r.faculty],['Admission',profileDate(r.admission)],[active?'Expected graduation':'Graduation',profileDate(r.graduation)],['Supervisor',r.supervisor]];
 if(active&&r.currentTerm)details.push(['Current semester',r.currentTerm+(r.semesters?' of '+r.semesters:'')]);
 if(!active&&r.officialGpa!=='')details.push(['CGPA / 5',num(r.officialGpa)]);
 if(pg||!active&&r.officialCredits!=='')details.push(['Completed credits',r.officialCredits]);
 return '<article class="panel profile-degree '+(active?'profile-current':'')+'"><div class="profile-degree-head">'+universityLogo(r)+'<div class="profile-degree-name"><span class="profile-kicker">'+esc(r.level)+'</span><h3>'+esc(r.name)+'</h3><p>'+esc(r.university)+'</p><p class="muted">'+esc(r.major||'')+'</p></div><span class="profile-status '+(active?'active-study':'graduated-study')+'">'+esc(active?'Current study':r.status)+'</span></div><dl class="profile-fields">'+details.map(([k,v])=>profileField(k,v)).join('')+'</dl><div class="profile-degree-footer"><a class="profile-link" href="#'+(pg?'postgraduate':'undergraduate')+'">View academic records →</a><div class="actions">'+controls('degrees',r)+'</div></div></article>';
}
function profileView(){
 const records=data.degrees.slice().sort((a,b)=>degrees.indexOf(a.level)-degrees.indexOf(b.level)||Number(b.status==='Ongoing')-Number(a.status==='Ongoing'));
 const current=records.find(r=>r.status==='Ongoing'&&r.level==='Postgraduate')||records.find(r=>r.status==='Ongoing');
 const hero=data.profile.map(r=>'<section class="profile-hero"><div class="profile-avatar" aria-hidden="true"><span>'+esc(profileInitials(r.name))+'</span><img class="profile-photo" src="assets/profile/fahim.jpg" alt="" width="104" height="104" decoding="async"></div><div class="profile-identity"><span class="profile-kicker">Academic profile</span><h2>'+esc(r.name)+'</h2>'+(r.chineseName?'<p class="profile-chinese" lang="zh">'+esc(r.chineseName)+'</p>':'')+(r.title?'<p class="profile-title">'+esc(r.title)+'</p>':'')+'<div class="profile-identity-meta">'+(r.nationality?'<span>'+esc(r.nationality)+'</span>':'')+(current?'<span>'+esc(current.university)+'</span>':'')+'</div></div><div class="profile-hero-actions">'+controls('profile',r)+'</div></section>').join('')||panel('Academic profile',empty('Add your basic academic profile.'));
 const education='<div class="profile-section-heading"><h2>Education</h2><button class="secondary" data-new="degrees">Add degree</button></div>'+(records.length?'<div class="profile-education">'+records.map(profileDegreeCard).join('')+'</div>':panel('Education',empty('No degrees recorded.')));
 return '<div class="profile-page">'+hero+education+'</div>';
}
// Legacy records retain their original values; grouping is a display-only inference.
function researchKind(r){
 return r.kind||([r.direction,r.supervisor,r.campus,r.started,r.target,r.stage,r.tools].some(Boolean)?'Research overview':'Milestone');
}
function primaryResearchRecord(){
 const overviews=data.research.filter(r=>researchKind(r)==='Research overview');
 return overviews.find(r=>r.progress!==100&&r.direction)||overviews.find(r=>r.progress!==100)||overviews[0]||data.research.find(r=>researchKind(r)==='Milestone'&&r.progress!==100);
}
function researchCard(r,kind){
 const date=validDate(r.date)?dateLabel(r.date):'',due=!!date&&['Milestone','Publication','Thesis'].includes(kind)&&r.progress!==100;
 const state=r.progress===100?'Completed':due&&r.date<today()?'Overdue':r.progress!==''&&r.progress>0?'In progress':r.progress===0?'Not started':'';
 const fields=schemas.research.filter(f=>!['name','kind','progress','date','notes'].includes(f[0])&&r[f[0]]!=='').map(f=>'<div><dt>'+esc(f[1])+'</dt><dd>'+esc(r[f[0]])+'</dd></div>').join('');
 const progress=r.progress!==''?'<div class="research-progress"><div><span>Progress</span><strong>'+esc(r.progress)+'%</strong></div><div class="bar" role="progressbar" aria-label="Recorded progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+esc(r.progress)+'"><i style="width:'+esc(r.progress)+'%"></i></div></div>':'';
 return '<article class="research-record"><div class="research-record-head"><div><h3>'+esc(r.name)+'</h3>'+(date?'<p class="muted">Target date · '+esc(date)+'</p>':'')+'</div>'+(state?statusLabel(state):'')+'</div>'+progress+(fields?'<dl class="record-grid">'+fields+'</dl>':'')+(r.notes?'<div class="research-notes"><span class="muted">Notes</span><p>'+esc(r.notes)+'</p></div>':'')+'<div class="research-record-actions actions">'+controls('research',r)+'</div></article>';
}
function researchView(){
 const groups=[['Research overview','Research direction, supervision and current stage.','research'],['Milestone','Research objectives and target dates.','tasks'],['Literature','Paper titles, references and reading notes.','undergraduate'],['Publication','Manuscripts, target journals and submission milestones.','awards'],['Thesis','Writing, submission and defense milestones.','postgraduate']];
 const records=data.research,degree=data.degrees.find(r=>r.level==='Postgraduate'&&r.status==='Ongoing');
 const overview=groups[0],primary=records.filter(r=>researchKind(r)===overview[0]);
 const thesis=degree?.thesis?'<div class="research-thesis-heading"><span class="muted">Recorded thesis title</span><strong>'+esc(degree.thesis)+'</strong></div>':'';
 const supervisor=degree?.supervisor&&!primary.some(r=>r.supervisor)?'<p class="muted research-fallback">Supervisor · '+esc(degree.supervisor)+'</p>':'';
 const group=(g,rows)=>'<section class="panel research-section"><div class="research-section-head"><span class="overview-symbol">'+workspaceIcon(g[2])+'</span><div><h2>'+esc(g[0]==='Milestone'?'Research milestones':g[0]==='Literature'?'Literature review':g[0]==='Publication'?'Publications':g[0])+'</h2><p class="muted">'+esc(g[1])+'</p></div></div>'+(g[0]==='Research overview'?supervisor:'')+(g[0]==='Thesis'?thesis:'')+(rows.length?rows.map(r=>researchCard(r,g[0])).join(''):empty('No '+(g[0]==='Research overview'?'research overview':g[0].toLowerCase()+' records')+' yet.'))+'</section>';
 const order=rows=>rows.slice().sort((a,b)=>Number(a.progress===100)-Number(b.progress===100)||(a.date||'9999').localeCompare(b.date||'9999')||a.name.localeCompare(b.name));
 const active=groups.filter(g=>g[0]==='Research overview'||records.some(r=>researchKind(r)===g[0])||g[0]==='Thesis'&&degree?.thesis);
 const missing=groups.filter(g=>!active.includes(g));
 return '<div class="research-workspace">'+active.map(g=>group(g,order(records.filter(r=>researchKind(r)===g[0])))).join('')+(missing.length?'<div class="panel research-empty-guide"><h2>Available record types</h2><p class="muted">Use Add research record and choose a type when you have relevant information.</p><div class="research-type-list">'+missing.map(g=>'<span>'+workspaceIcon(g[2])+esc(g[0]==='Milestone'?'Milestones':g[0])+'</span>').join('')+'</div></div>':'')+'</div>';
}
let lastRenderDate='',routineMode='week',routineDate=null;
const datePlus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const weekdayIndex=d=>(new Date(d+'T00:00:00Z').getUTCDay()+6)%7;
const monday=d=>datePlus(d,-weekdayIndex(d));
const dateLabel=(d,opts={day:'numeric',month:'short',year:'numeric'})=>new Intl.DateTimeFormat('en-GB',{...opts,timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'));
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'))&&datePlus(d,0)===d&&d>='1900-01-01'&&d<='2100-12-31';
function semesterBounds(){
 const degree=data.degrees.find(d=>d.level==='Postgraduate'&&d.status==='Ongoing'&&d.termStart&&d.termWeeks);
 if(degree)return {start:degree.termStart,weeks:degree.termWeeks,term:degree.currentTerm,official:true,id:degree.id};
 const dated=data.routine.filter(r=>r.termStart).sort((a,b)=>b.termStart.localeCompare(a.termStart));
 if(!dated.length)return null;
 const start=dated[0].termStart;
 return {start,weeks:Math.max(...dated.filter(r=>r.termStart===start).map(r=>r.weekTo)),term:'',official:false,id:data.degrees.find(d=>d.level==='Postgraduate'&&d.status==='Ongoing')?.id};
}
function examsOn(d){return examRecords().filter(r=>r.date===d).map(r=>({id:r.id,name:r.name,start:r.start,end:r.end,room:r.room,exam:true,manual:!!r.event,finished:r.done}));}
function classesOn(d){
 const exams=examsOn(d),classes=data.routine.filter(r=>r.day===days[weekdayIndex(d)]&&activeClass(r,d));
 const remaining=classes.filter(r=>!exams.some(e=>e.name.trim().toLowerCase()===r.name.trim().toLowerCase()&&e.start===r.start&&e.end===r.end));
 return [...remaining,...exams].sort((a,b)=>(a.start||'99:99').localeCompare(b.start||'99:99'));
}
function slotTime(r){return [r.start,r.end].filter(Boolean).join('–')||'Time not set';}
function weekDates(d){return Array.from({length:7},(_,i)=>datePlus(monday(d),i));}
function scheduledCount(dates){return dates.reduce((n,d)=>n+classesOn(d).length,0);}
function semesterDateRows(bounds){return Array.from({length:bounds.weeks},(_,i)=>{const start=datePlus(bounds.start,i*7),dates=weekDates(start);return {week:i+1,start,end:dates[6],count:scheduledCount(dates),exams:dates.reduce((n,d)=>n+examsOn(d).length,0)};});}
function weekCaption(d,b){if(!b)return '';const w=teachingWeek({termStart:b.start},d);return w>=1&&w<=b.weeks?'Week '+w+' of '+b.weeks:'Outside semester';}
function routineAction(b){const {routineMode:mode,routineDate:date,routineNav:nav,routineWeek:week}=b.dataset;
 if(['day','week','month','semester'].includes(mode))routineMode=mode;
 if(validDate(date)){routineDate=date;routineMode='day';}
 if(validDate(week)){routineDate=week;routineMode='week';}
 if(nav==='today')routineDate=today();
 if(nav==='prev'||nav==='next'){
  const d=routineDate||today(),n=nav==='prev'?-1:1;
  if(routineMode==='month'){const t=new Date(d.slice(0,7)+'-01T00:00:00Z');t.setUTCMonth(t.getUTCMonth()+n);routineDate=t.toISOString().slice(0,10);}
  else routineDate=datePlus(d,n*(routineMode==='week'?7:1));
 }
 render();
}
function classCard(r){return '<div class="event calendar-class '+(r.exam?'exam-slot':'')+'">'+(r.exam?'<span class="exam-label">FINAL EXAM</span>':'')+'<strong>'+esc(r.name)+'</strong><small>'+esc(slotTime(r))+'<br>'+esc(r.room||'Location not set')+'</small></div>';}
function daySchedule(d){const rows=classesOn(d);return '<div class="daily-classes">'+(rows.length?rows.map(r=>'<div class="daily-class '+(r.exam?'exam-slot':'')+'"><strong class="daily-time">'+esc(slotTime(r))+'</strong><div>'+(r.exam?'<span class="exam-label">FINAL EXAM</span>':'')+'<h3>'+esc(r.name)+'</h3><p class="muted">'+esc(r.room||'Location not set')+'</p></div><div class="actions">'+(r.exam?'<button class="secondary" data-edit="'+(r.manual?'calendar':'courses')+'" data-id="'+esc(r.id)+'">Edit exam</button>':controls('routine',r))+'</div></div>').join(''):empty('No classes scheduled for this date.'))+'</div>';}
function monthSchedule(d,b){
 const first=d.slice(0,7)+'-01',t=new Date(first+'T00:00:00Z');t.setUTCMonth(t.getUTCMonth()+1);const next=t.toISOString().slice(0,10),last=datePlus(next,-1),start=monday(first),end=datePlus(monday(last),6),dates=[];
 for(let day=start;day<=end;day=datePlus(day,1))dates.push(day);
 return '<div class="month-grid">'+days.map(x=>'<span class="month-weekday">'+x.slice(0,3)+'</span>').join('')+dates.map(x=>{const c=classesOn(x),inMonth=x>=first&&x<next;return '<button type="button" class="month-day '+(!inMonth?'outside-month ':'')+(x===today()?'is-today ':'')+(x===d?'is-selected':'')+'" data-routine-date="'+x+'" aria-label="'+esc(dateLabel(x)+', '+c.length+' scheduled sessions')+'"><strong>'+Number(x.slice(8))+'</strong>'+(c.length?'<span class="month-count">'+c.length+' <span class="count-word">sessions</span></span>'+(c.some(r=>r.exam)?'<span class="exam-label month-exam">Exam</span>':'')+'<span class="month-names">'+c.map(r=>'<span>'+esc((r.exam?'Exam · ':'')+r.start+' '+r.name)+'</span>').join('')+'</span>':'')+'</button>';}).join('')+'</div><p class="muted calendar-foot">'+scheduledCount(dates.filter(x=>x>=first&&x<next))+' scheduled sessions this month. Select a date to see its routine.</p>';
}
function routine(){
 const d=validDate(routineDate)?routineDate:today(),b=semesterBounds(),end=b?datePlus(b.start,b.weeks*7-1):null,caption=weekCaption(today(),b);
 const overview=b?'<div class="stats calendar-stats">'+metric('Semester',b.term||'Current')+metric('Current teaching week',caption==='Outside semester'?caption:caption.split(' of ')[0]||'—')+metric('Calendar weeks',b.weeks)+metric('Semester ends',dateLabel(end,{day:'numeric',month:'short',year:'numeric'}))+'</div>':'';
 const label=b?dateLabel(b.start)+' – '+dateLabel(end):'Semester calendar not configured';
 const settings=b?.id?'<button type="button" class="secondary" data-edit="degrees" data-id="'+esc(b.id)+'">Calendar settings</button>':'';
 const bar='<div class="calendar-toolbar"><div class="calendar-tabs">'+[['day','Daily'],['week','Weekly'],['month','Monthly'],['semester','Semester']].map(([k,v])=>'<button type="button" class="'+(routineMode===k?'primary':'secondary')+'" data-routine-mode="'+k+'" aria-pressed="'+(routineMode===k)+'">'+v+'</button>').join('')+'</div><div class="calendar-range"><strong>'+esc(label)+'</strong>'+(b&&!b.official?'<small class="muted">Teaching schedule span; set full calendar weeks in settings.</small>':'')+'</div>'+settings+'</div>';
 let title='',body='';
 if(routineMode==='semester'){
  title='Semester calendar';body=b?'<div class="semester-calendar-list">'+semesterDateRows(b).map(w=>'<button type="button" class="semester-week '+(today()>=w.start&&today()<=w.end?'current-week':'')+'" data-routine-week="'+w.start+'"><span><strong>Week '+w.week+'</strong><small>'+esc(dateLabel(w.start,{day:'numeric',month:'short'})+' – '+dateLabel(w.end))+'</small></span><span>'+w.count+' sessions'+(w.exams?' · '+w.exams+' exams':'')+'</span><span aria-hidden="true">›</span></button>').join('')+'</div>':empty('Set the semester start date and calendar weeks in your postgraduate degree.');
 }else{
  title=routineMode==='day'?dateLabel(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}):routineMode==='month'?dateLabel(d,{month:'long',year:'numeric'}):dateLabel(monday(d),{day:'numeric',month:'short'})+' – '+dateLabel(datePlus(monday(d),6));
  const nav='<div class="calendar-nav"><button type="button" class="secondary" data-routine-nav="prev" aria-label="Previous period">‹</button><button type="button" class="secondary" data-routine-nav="today">Today</button><button type="button" class="secondary" data-routine-nav="next" aria-label="Next period">›</button><input type="date" id="routineDatePicker" aria-label="Choose date" value="'+d+'"></div>';
  body=(routineMode!=='month'?'<p class="muted calendar-foot">'+esc(weekCaption(d,b))+'</p>':'')+(routineMode==='day'?daySchedule(d):routineMode==='month'?monthSchedule(d,b):'<div class="week-grid">'+weekDates(d).map(x=>'<section class="day '+(x===today()?'today-column ':'')+(classesOn(x).length?'has-sessions':'no-sessions')+'"><button type="button" class="week-date" data-routine-date="'+x+'"><strong>'+esc(days[weekdayIndex(x)])+'</strong><small>'+esc(dateLabel(x,{day:'numeric',month:'short'}))+'</small></button>'+(classesOn(x).map(classCard).join('')||'<p class="muted">No classes</p>')+'</section>').join('')+'</div><p class="muted calendar-foot">'+scheduledCount(weekDates(d))+' scheduled sessions this week.</p>');
  body=nav+body;
 }
 const templates=data.routine.slice().sort((a,b)=>days.indexOf(a.day)-days.indexOf(b.day)||a.start.localeCompare(b.start));
 const schedule='<details class="panel routine-templates" data-routine-templates><summary>Recurring class schedule · '+templates.length+' entries</summary><div class="tablewrap"><table class="responsive-record-table routine-record-table" role="table"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Course</th><th role="columnheader" scope="col">Day</th><th role="columnheader" scope="col">Time</th><th role="columnheader" scope="col">Location</th><th role="columnheader" scope="col">Teaching weeks</th><th role="columnheader" scope="col">Actions</th></tr></thead><tbody role="rowgroup">'+templates.map(r=>'<tr role="row"><td role="cell" class="record-title">'+esc(r.name)+'</td><td role="cell" data-label="Day">'+esc(r.day)+'</td><td role="cell" data-label="Time">'+esc(r.start+'–'+r.end)+'</td><td role="cell" data-label="Location">'+esc(r.room)+'</td><td role="cell" data-label="Teaching weeks">'+esc(r.termStart?r.weekFrom+'–'+r.weekTo:'Weekly')+'</td><td role="cell" class="record-actions">'+controls('routine',r)+'</td></tr>').join('')+'</tbody></table></div></details>';
 return overview+panel('Teaching calendar',bar)+panel(title,body)+schedule;
}
function awardView(){
 const rows=data.awards.slice().sort((a,b)=>(b.date||b.year||'').localeCompare(a.date||a.year||''));
 return panel('Scholarships & awards',rows.map(r=>'<article class="assessment-card award-card"><div class="assessment-heading"><h3>'+esc(r.name)+'</h3><div>'+controls('awards',r)+'</div></div><dl class="award-grid">'+[['Institution',r.institution],['Academic year',r.year],['Title / distinction',r.honor],['Notes',r.notes]].map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v||'—')+'</dd></div>').join('')+'</dl>'+(r.date?'<p class="muted">Award date: '+esc(r.date)+'</p>':'')+'</article>').join('')||empty('No awards recorded.'));
}
function courseRecovery(){const rows=data.courses.filter(c=>!c.degree);return rows.length?panel('Courses requiring a degree', '<p class="muted">Assign each existing course to Postgraduate or Undergraduate. Your records have been preserved.</p><div class="tablewrap"><table><thead><tr><th>Course</th><th>Credits</th><th class="manage-column">Action</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.name)+'</td><td>'+esc(r.credits)+'</td><td class="manage-column"><button class="secondary" data-edit="courses" data-id="'+esc(r.id)+'">Assign degree</button></td></tr>').join('')+'</tbody></table></div>'):'';}
function settings(){return courseRecovery()+panel('Application experience','<div class="settingsrow app-install-row"><div><h3>Install AcademicOS</h3><p class="muted">Optional home-screen or desktop access. AcademicOS remains an online, sign-in protected workspace.</p></div></div><details class="install-guide"><summary>Installation instructions</summary><div class="install-guide-grid"><div><h3>Android</h3><p>Open the official site in Chrome or a compatible browser. Open the browser menu and choose Install app or Add to Home screen, if offered.</p></div><div><h3>iPhone / iPad</h3><p>Open in Safari. Choose Share, then Add to Home Screen.</p></div><div><h3>Desktop</h3><p>In a supported browser, use the address-bar installation icon or browser menu to install this site as an app.</p></div></div><p class="muted">Availability depends on your browser and device. Internet access is required. Installation does not bypass sign-in; use Remember me only on trusted devices.</p></details>')+panel('Workspace settings',`<div class="settingsrow"><div><h3>Export backup</h3><p class="muted">Download your cloud records as JSON. The file is not encrypted.</p></div><button class="secondary" data-action="export">Export JSON</button></div><div class="settingsrow manage-only"><div><h3>Import backup</h3><p class="muted">Merge a backup without replacing existing IDs, or apply an explicitly confirmed record-update file.</p></div><button class="secondary" data-action="import">Import JSON</button></div><div class="settingsrow manage-only"><div><h3>Sample records</h3><p class="muted">Add fictional sample records without replacing existing records.</p></div><button class="secondary" data-action="demo">Load sample data</button></div><div class="settingsrow"><div><h3>Privacy and synchronization</h3><p class="muted">Cloud records require sign-in. Remember me is optional on the official Cloudflare address; it stores a rotating refresh token in browser storage for up to 30 days. Access tokens and records remain in memory. Use only on trusted devices.</p></div></div>`)+'<div class="manage-only danger-zone">'+panel('Danger zone','<div class="settingsrow"><div><h3>Clear records</h3><p class="muted">Permanently delete all currently loaded records. Export a private backup first.</p></div><button class="secondary danger" data-action="clear">Clear all</button></div>')+'</div>';}
// Render only changed regions. Keep native disclosure and table scroll state.
let renderedPage='',renderedMarkup=null;
function viewMarkup(route){
 switch(route){
  case 'dashboard':return dashboard();
  case 'routine':return routine();
  case 'settings':return settings();
  case 'profile':return profileView();
  case 'undergraduate':return degreeView('Undergraduate');
  case 'postgraduate':return degreeView('Postgraduate');
  case 'research':return researchView();
  case 'awards':return awardView();
  case 'tasks':return table('tasks')+linkedAssessments('assignment');
  case 'calendar':return examSchedule();
  default:return table(route);
 }
}
function render(){
 lastRenderDate=today();
 const previousPage=page,view=$('#view'),nav=$('#nav');
 let route=location.hash.slice(1);
 if(route==='analytics')route='postgraduate';
 if(!pages.some(p=>p[0]===route))route='dashboard';
 page=route;
 applyTheme(data.theme);
 if(renderedPage!==page||!nav.hasChildNodes()){
  const scrollTop=nav.scrollTop,scrollLeft=nav.scrollLeft;
  nav.innerHTML=sidebarNavigation(page);
  $('#heading').textContent=pages.find(p=>p[0]===page)[2];
  const add=$('#add'),label='Add '+(singular[page]||'course');
  add.hidden=['settings','dashboard'].includes(page);
  add.innerHTML=workspaceIcon('plus')+'<span class="action-label">'+esc(label)+'</span>';
  add.setAttribute('aria-label',label);
  nav.scrollTop=scrollTop;nav.scrollLeft=scrollLeft;
 }
 const markup=viewMarkup(page);
 const samePage=renderedPage===page;
 if(!samePage||renderedMarkup!==markup||!view.hasChildNodes()){
  const templatesOpen=samePage&&view.querySelector('[data-routine-templates]')?.open;
  const related=new Set(samePage?[...view.querySelectorAll('details[data-exam-related][open]')].map(d=>d.dataset.examRelated):[]);
  const previous=new Map(samePage?[...view.querySelectorAll('details[data-semester]')].map(d=>[d.dataset.semester,d.open]):[]);
  const semesterScrolls=new Map(samePage?[...view.querySelectorAll('details[data-semester]')].map(d=>[d.dataset.semester,d.querySelector('.tablewrap')?.scrollLeft||0]):[]);
  view.innerHTML=markup;
  renderedMarkup=markup;
  if(samePage&&page==='calendar')for(const d of view.querySelectorAll('details[data-exam-related]'))d.open=related.has(d.dataset.examRelated);
  if(samePage&&page==='routine'&&templatesOpen){const t=view.querySelector('[data-routine-templates]');if(t)t.open=true;}
  if(samePage&&['undergraduate','postgraduate'].includes(page)){
   restoreSemesterState(view,previous);
   for(const d of view.querySelectorAll('details[data-semester]')){const t=d.querySelector('.tablewrap');if(t&&semesterScrolls.has(d.dataset.semester))t.scrollLeft=semesterScrolls.get(d.dataset.semester);}
  }
 }
 renderedPage=page;
 if(page!==previousPage)window.scrollTo(0,0);
}

function openEditor(k,id){if(!canManage())return;const r=id?data[k].find(x=>x.id===id):k==='courses'||k==='degrees'?{[k==='courses'?'degree':'level']:page==='undergraduate'?'Undergraduate':page==='postgraduate'?'Postgraduate':''}:{};if(!r)return;editing={k,id,version:id?versions.get(k+'|'+id):null};$('#formTitle').textContent=(id?'Edit ':'Add ')+singular[k];$('#fields').innerHTML=schemas[k].map(([key,label,type,required=true,min,max])=>{if(k==='courses'&&key==='degree')required=true;return `<label for="f-${key}">${esc(label)}${required?' *':''}</label>${type==='select'?`<select id="f-${key}" name="${key}" ${required?'required':''}>${!required?'<option value="">Not set</option>':k==='courses'&&key==='degree'?'<option value="" disabled '+(!r[key]?'selected':'')+'>Select degree</option>':''}${min.map(v=>`<option ${r[key]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`:`<input id="f-${key}" name="${key}" type="${type}" value="${esc(r[key]??'')}" ${required?'required':''} ${type==='number'?`min="${min}" max="${max}" step="any"`:'maxlength="1000"'}>`}`;}).join('');$('#editor').showModal();}
function uid(){return globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);}
function demo(){let d=blank();d.theme=data.theme;d.courses=[{name:'Wireless Communication',code:'DEMO101',teacher:'Example instructor',credits:3,score:92},{name:'Research Methods',code:'DEMO102',teacher:'',credits:2,score:86},{name:'Chinese Language',code:'DEMO103',teacher:'',credits:2,score:''}].map(r=>({...r,id:uid(),degree:'Postgraduate'}));d.routine=[{name:'Wireless Communication',day:'Monday',start:'09:00',end:'10:30',room:'Example classroom'},{name:'Research Methods',day:'Wednesday',start:'14:00',end:'15:30',room:'Example classroom'}].map(r=>({...r,id:uid()}));d.calendar=[{id:uid(),name:'Example supervisor meeting',date:today(),time:'14:00',type:'Meeting'}];d.tasks=[{id:uid(),name:'Example literature review',course:'Research Methods',date:today(),status:'In progress'}];d.research=[{id:uid(),name:'Literature review',date:'',progress:35,notes:'Example milestone'}];return d;}
