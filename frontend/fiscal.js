'use strict';
let fiscalKey='idle-fiscal';
const weekday=d=>(new Date(d+'T12:00:00').getDay()+6)%7;
function readFiscal(){
 let raw;try{raw=JSON.parse(localStorage.getItem(fiscalKey))}catch{}
 const codes=['rest','miss','skip','both','plan','aero','double','later'];
 let notes={};for(let [d,k] of Object.entries(raw?.notes||{}))if(/^\d{4}-\d\d-\d\d$/.test(d)&&codes.includes(k))notes[d]=k;
 return {alerts:!!raw?.alerts,tone:['heavy','light','off','soft','brutal'].includes(raw?.tone)?raw.tone:'light',notes,
 since:/^\d{4}-\d\d-\d\d$/.test(raw?.since)?raw.since:day(),privateText:raw?.privateText!==false}
}
let fiscal=readFiscal();
function writeFiscal(){
 try{if(ready){db.coach={tone:fiscal.tone,since:fiscal.since,notes:fiscal.notes};save()}localStorage.setItem(fiscalKey,JSON.stringify(fiscal));return true}catch{warning('Não foi possível salvar as preferências do Fiscal neste navegador.');return false}
}
function computeDay(d,at=Date.now()){
 const dow=weekIndex(d),mon=byDays(d,-dow),y=byDays(d,-1),flag=fiscal.notes[d],prev=fiscal.notes[y];
 const sessions=(a,b)=>db.history.filter(r=>r.date>=a&&r.date<=b).length;
 const minutesBetween=(a,b)=>(db.cardio||[]).filter(r=>r.date>=a&&r.date<=b).reduce((s,r)=>s+(r.ms!=null?r.ms/60000:r.min),0);
 const goal=db.cardioGoal||150,trained=!!sessions(d,d),todayMin=minutesBetween(d,d),count=sessions(mon,d),left=Math.ceil(Math.max(0,goal-minutesBetween(mon,d))),pending=Math.max(0,db.goal-count);
 const active=db.active,info={date:d,flag,active,trained,todayMin,left,pending,count,code:'-',origin:d};
 if(db.pauseUntil>=d){info.flag='later';return info}if(fiscal.tone==='off'||d<fiscal.since||flag==='rest'||flag==='later')return info;
 let plan=Planner.reminder(d)
 if(plan.rest){info.flag='rest';return info}
 let code='-';
 if(active)code=active.paused||at-active.start>=7200000?'R':'A';
 else if(plan.miss)code='M'
 else if(plan.skip)code='S'
 else if((flag==='miss'||flag==='both')&&!trained)code='M';
 else if((flag==='skip'||flag==='both')&&!todayMin&&left)code='S';
 else if(plan.prev?.lift){code='T';info.origin=y}
 else if(plan.prev?.aero){code='C';info.origin=y}
 else if(plan.lift)code='P'
 else if(plan.aero)code='D'
 else if(['plan','double'].includes(flag)&&!trained)code='P';
 else if(['aero','double'].includes(flag)&&!todayMin&&left)code='D';
 else if(plan.free||plan.scheduled)code='-'
 else if(['plan','double'].includes(prev)&&!sessions(y,d)){code='T';info.origin=y}
 else if(['aero','double'].includes(prev)&&!minutesBetween(y,d)&&left){code='C';info.origin=y}
 else if(trained||todayMin)code='-';
 else if(dow===0&&fiscal.since<=byDays(mon,-7)){
   let from=byDays(mon,-7),missed=Math.max(0,db.goal-sessions(from,y)),deficit=Math.max(0,goal-minutesBetween(from,y));
   if(missed||deficit){code=missed?'W':'K';info.missed=missed;info.deficit=deficit;info.origin=y}
 }
 if(!plan.free&&!plan.scheduled&&code==='-'&&!trained&&!todayMin&&pending>0&&pending>=7-dow&&fiscal.since<=mon)code='G';
 info.code=code;return info
}
function mask(){
 return '<svg class="mask" aria-hidden="true" width="40" height="43" viewBox="0 0 44 46" fill="currentColor"><path d="m3 10 9-8h20l9 8-1 17-7 4-1 8-6 4v-9h-3v10h-3V34h-3v9l-6-4-1-8-6-4z"/><path fill="#17191a" d="m7 14 13 5-5 6-7-3zm30 0-13 5 5 6 7-3zM22 22l4 8h-8zM24 2l-5 9h4l-2 5L30 6h-5l4-4z"/></svg>'
}
function fiscalPanel(){
 let a=fiscalState();if(!a)return '';
 return `<section class="fiscalPanel ${a.urgent?'urgent':''}">${mask()}<div class="speech"><button data-a="fiscal" class="fiscalTitle">${a.tag}${ic('edit',13)}</button><div>${e(a.txt)}</div></div>${btn(a.action,a.label,a.action==='session'?'play':'check','secondary')}</section>`
}
function checkFiscal(){
 let state=fiscalState();if(!state)return modal.close();
 let x=state.info,old=fiscal.notes[state.info.date],items='';
 if(db.active)items+=btn('session','Voltar à sessão','play','menu');
 else if(!x.trained)items+=btn('record','Treinei e esqueci de registrar','lift','menu',day());
 if(!x.todayMin)items+=btn('fastCardio','Registrar cardio','pulse','menu');
 if(!db.active&&x.origin!==x.date&&x.code==='T')items+=btn('record','Registrar o treino de ontem','history','menu',x.origin);
 if(x.code==='C')items+=btn('fastCardio','Registrar o cardio de ontem','history','menu',x.origin);
 if(!x.trained&&!x.active&&!['plan','double'].includes(old))items+=btn('flag','Vou treinar hoje','cal','menu','plan');
 if(!x.todayMin&&x.left&&!['aero','double'].includes(old))items+=btn('flag','Vou fazer cardio hoje','timer','menu','aero');
 if(!x.trained&&!x.active)items+=btn('flag','Faltei ao treino','x','menu','miss');
 if(!x.todayMin)items+=btn('flag','Pulei o cardio','x','menu','skip');
 if(old!=='rest')items+=btn('flag','Descanso hoje','pause','menu','rest');
 items+=btn('recovery','Pausa por doença ou lesão','pause','menu');
 if(!old)items+=btn('flag','Silenciar hoje','bell','menu','later');
 if(db.pauseUntil>=day())items+=btn('endPause','Encerrar pausa','play','menu');
 if(old)items+=btn('flag','Desfazer marcação de hoje','history','menu','clear');
 if(x.todayMin||x.trained)items+=btn('day','Ver registros de hoje','cal','menu',day());
 pop('Check-in de hoje',`<div class="fiscalQuote">${mask()}<span>${e(state.txt)}</span></div>${items}${btn('fiscal','Ajustar cobranças','bell','menu')}`)
}
function setFlag(flag){
 let d=day(),prev=fiscal.notes[d];if(flag==='clear')delete fiscal.notes[d];
 else if(['plan','aero'].includes(flag)&&['plan','aero','double'].includes(prev)&&flag!==prev)fiscal.notes[d]='double';
 else fiscal.notes[d]=(['skip','miss'].includes(flag)&&(prev==='both'||prev==='miss'&&flag==='skip'||prev==='skip'&&flag==='miss'))?'both':flag;
 onDayFlag(flag);writeFiscal();render();checkFiscal()
}
