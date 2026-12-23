'use strict';
let KEY='ferro-idle';
const presets=[
 ['Upper A',['Supino com halteres',3,'8–12'],['Remada baixa',3,'8–12'],['Elevação lateral',2,'12–15'],['Rosca martelo',2,'10–12'],['Tríceps corda',2,'10–12']],
 ['Lower A',['Leg press',3,'8–12'],['Mesa flexora',3,'10–12'],['Elevação pélvica',2,'10–12'],['Panturrilha em pé',2,'12–15']],
 ['Upper B',['Puxada alta',3,'8–12'],['Supino na máquina',3,'8–12'],['Desenvolvimento com halteres',2,'10–12'],['Rosca alternada',2,'10–12'],['Tríceps francês',2,'10–12']],
 ['Lower B',['Agachamento sem carga',3,'10–12'],['Stiff com halteres',3,'8–12'],['Cadeira extensora',2,'10–12'],['Panturrilha sentado',2,'12–15'],['Abdominal',2,'10–15']]
];
function uid(){
 if(crypto.randomUUID)return crypto.randomUUID()
 const b=crypto.getRandomValues(new Uint8Array(16))
 b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128
 return Array.from(b,(x,i)=>([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('')
}
function initial(){return {version:1, name:'Atleta',goal:4,rest:90, timer:null,history:[],active:null,plans:presets.map(([name,...list],pic)=>({id:uid(),pic:pic===3?9:pic,name,ex:list.map(([name,n,reps])=>({name,n,reps}))}))}}
const pad=n=>String(n).padStart(2,'0');
function day(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function byDays(date,n){let d=new Date(date+'T12:00:00');d.setDate(d.getDate()+n);return day(d)}
function weekIndex(d){return (new Date(d+'T12:00:00').getDay()+(db?.iron?.sunday?0:6))%7}
function weekStart(d){return byDays(d,-weekIndex(d))}
function week(offset){let base=byDays(weekStart(day()),offset*7);return Array.from({length:7},(_,i)=>byDays(base,i))}
function stamp(d=day(),fmt={day:'numeric',month:'long'}){if(fmt.dateStyle&&db?.iron?.iso)return d;return new Date(d+'T12:00:00').toLocaleDateString('pt-BR',fmt)}
function firstCap(s){return s[0].toUpperCase()+s.slice(1)}
function clock(sec){return (sec>=3600?pad(Math.floor(sec/3600))+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60)}
function elapsed(a){return a.past?a.duration:Math.max(0,Math.floor(((a.paused||Date.now())-a.start)/1000))}
const fmt=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
const parse=v=>Number(String(v).replace(',','.'));
const norm=v=>v.trim().replace(/\s+/g,' ').toLocaleLowerCase('pt-BR');
function series(p){return p.ex.reduce((n,x)=>n+x.n,0)}
function done(a){return a.ex.flatMap(x=>x.sets.filter(s=>s.done))}
function volume(a){return done(a).reduce((n,s)=>n+parse(s.kg)*parse(s.rep),0)}
function last(name,limit=day()){return db.history.filter(a=>a.date<=limit).map(a=>a.ex.find(x=>norm(x.name)==norm(name)&&x.sets.some(s=>s.done))).find(Boolean)?.sets.filter(s=>s.done)||[]}
function nextPlan(){return Planner.next()}
function legacyNext(){
 let i=db.plans.findIndex(p=>p.id===db.history[0]?.id);
 return db.plans[(i+1)%db.plans.length];
}
function blank(){return {kg:'',rep:'',rir:'',done:false}}
function liveEx(x,date){let prev=last(x.name,date).filter(s=>!s.warm);return {...x,sets:Array.from({length:x.n},(_,i)=>({...blank(),warm:x.tech==='Aquecimento',kg:x.load||prev[i]?.kg||'',rep:prev[i]?.rep||''}))}}
function useTargets(p){
 return {...p,ex:p.ex.map(x=>({...x,...(x.nextLoad?{load:x.nextLoad}:{}),...(!x.repGoal?{}:{repGoal:{...x.repGoal}})}))}
}
function usedTargets(a){
 if(a.past)return
 let p=db.plans.find(t=>t.id===a.id);if(!p)return
 for(let [i,x] of a.ex.entries()){
  const y=p.ex[i]
  if(!y||x.name!==y.name||!x.sets.some(s=>s.done&&!s.warm))continue
  if(x.nextLoad&&x.nextLoad===y.nextLoad)delete y.nextLoad
  if(x.repGoal?.once&&x.sets[x.repGoal.idx]?.done&&JSON.stringify(x.repGoal)===JSON.stringify(y.repGoal))delete y.repGoal
 }
}
function session(p,date){if(!date)p=useTargets(p);return {...p,start:Date.now(),date:date||day(),past:!!date,duration:0,paused:0,note:'',ex:p.ex.map(x=>liveEx(x,date||day()))}}
function sorted(){db.history.sort((a,b)=>b.date.localeCompare(a.date)||b.start-a.start)}
function validSet(s){return /^\d{1,4}([.,]\d{1,2})?$/.test(s.kg)&&/^\d{1,3}$/.test(s.rep)&&parse(s.rep)>0&&(!s.rir||/^(10|[0-9])$/.test(s.rir))}
function verify(o){
 const str=(x,n)=>typeof x=='string'&&x.length<=n, integer=(x,n,min=0)=>Number.isInteger(x)&&x>=min&&x<=n,
 id=x=>str(x,64)&&/^[a-z0-9-]+$/i.test(x), date=x=>str(x,10)&&/^\d{4}-\d\d-\d\d$/.test(x)&&byDays(x,0)===x,
 plan=(p,live=false)=>!p.agendaDraft&&(!p.program||id(p.program))&&id(p.id)&&integer(p.pic,11)&&str(p.name,80)&&p.name.trim()&&Array.isArray(p.ex)&&p.ex.length>0&&p.ex.every(x=>str(x.name,100)&&x.name.trim()&&integer(x.n,50,1)&&[x.cue,x.load,x.wait,x.tech,x.effort].every(z=>z===undefined||str(z,400))&&(!x.wait||integer(+x.wait,8640000000000))&&(!x.nextLoad||validSet({kg:x.nextLoad,rep:'1'}))&&(!x.repGoal||integer(x.repGoal.idx,49)&&integer(x.repGoal.n,999,1))&&(!x.load||validSet({kg:x.load,rep:"1"}))&&str(x.reps,40)&&(!live||(Array.isArray(x.sets)&&x.sets.length===x.n&&x.sets.every(s=>typeof s.done==='boolean'&&str(s.kg,12)&&str(s.rir,12)&&str(s.rep,12)&&(!s.done||validSet(s)))))),
 sessionOK=a=>plan(a,true)&&date(a.date)&&integer(a.start,1e13)&&integer(a.paused,1e13)&&typeof a.past==='boolean'&&integer(a.duration,1e10)&&str(a.note,2000);
 try{return (!o.iron||validIron(o.iron))&&(!o.agenda||Planner.validate(o.agenda))&&(!o.archive||Array.isArray(o.archive)&&o.archive.every(list=>Array.isArray(list)&&list.length>0&&list.every(p=>plan(p))))&&verifyJournal(o,date,id,str,integer)&&o.version===1&&str(o.name,40)&&integer(o.goal,7,1)&&integer(o.rest,8640000000000)&&Array.isArray(o.plans)&&o.plans.length>0&&o.plans.every(p=>plan(p))&&new Set(o.plans.map(p=>p.id)).size===o.plans.length&&Array.isArray(o.history)&&o.history.every(a=>sessionOK(a)&&id(a.key)&&a.ex.every(x=>x.sets.every(s=>s.done)))&&(!o.active||sessionOK(o.active))&&(!o.timer||(integer(o.timer.end,Number.MAX_SAFE_INTEGER)&&integer(o.timer.total,8640000000000,o.timer.up?0:1)))}catch{return false}
}
let db,held=false;
function warning(txt){document.querySelector('#warn').textContent=txt}
try{db=initial();if(!verify(db))throw Error()}catch{db=initial();held=true;warning('Sem acesso aos dados locais. Exporte um backup antes de fechar.')}
function verifyJournal(o,date,id,str,int){
 if(o.cardioGoal!==undefined&&!int(o.cardioGoal,10080,1))return false;
 if(o.bar!==undefined&&(!Number.isFinite(o.bar)||o.bar<0||o.bar>100))return false;
 return ['body','cardio'].every(type=>o[type]===undefined||(Array.isArray(o[type])&&o[type].every(r=>id(r.key)&&date(r.date)&&str(r.note,400)&&(type==='body'?['peso','cintura','peito','braco','coxa','quadril','ombros','panturrilha','antebraco','gordura'].every(k=>r[k]==null||r[k]===''||(Number.isFinite(r[k])&&r[k]>0&&r[k]<=999)):str(r.kind,50)&&(r.tracked?int(r.ms,Number.MAX_SAFE_INTEGER)&&int(r.min,Number.MAX_SAFE_INTEGER)&&Array.isArray(r.splitMs)&&Array.isArray(r.pauses):int(r.min,1440,1))&&['km','speed','incline'].every(k=>r[k]===''||(Number.isFinite(r[k])&&r[k]>=0&&(r.tracked||r[k]<=999)))))));
}
function save(){if(!held)try{localStorage.setItem(KEY,JSON.stringify(db));queueCloud()}catch{warning('O navegador não salvou as mudanças. Exporte um backup no perfil.')}}

// Validar a extensão opcional também ao trazer cópias locais de outras versões.
function validIron(p){
 const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
 if(!object(p))return false
 if(p.mentorCycle!=null&&(!object(p.mentorCycle)||typeof p.mentorCycle.start!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.mentorCycle.start)||byDays(p.mentorCycle.start,0)!==p.mentorCycle.start||!Number.isInteger(p.mentorCycle.goal)||p.mentorCycle.goal<1||p.mentorCycle.goal>7||!['regular','strength','quality'].includes(p.mentorCycle.focus)))return false
 if(p.increments&&(!object(p.increments)||Object.values(p.increments).some(x=>!Number.isFinite(x)||x<=0||x>100)))return false
 for(const k of ['awards','points','social','winWeeks','notifications'])if(p[k]!=null&&!object(p[k]))return false
 for(const k of ['pins','won','fav','dismiss'])if(p[k]!=null&&(!Array.isArray(p[k])||p[k].some(x=>typeof x!=='string')))return false
 const indexes=xs=>Array.isArray(xs)&&xs.every(i=>Number.isInteger(i)&&i>=0&&i<22)
 return (!p.feedback||Array.isArray(p.feedback)&&p.feedback.every(x=>object(x)&&indexes([x.i])&&Number.isInteger(x.pain)&&x.pain>=0&&x.pain<=5))&&
 (!p.custom||Array.isArray(p.custom)&&p.custom.every(x=>object(x)&&typeof x.name==='string'&&typeof x.kit==='string'&&indexes(x.direct)&&indexes(x.indirect)))&&
 (!p.events||Array.isArray(p.events)&&p.events.every(x=>object(x)&&typeof x.id==='string'&&typeof x.label==='string'&&Number.isFinite(x.at)))&&
 Object.values(p.points||{}).every(n=>Number.isFinite(n)&&n>=0&&n<=30)&&Object.values(p.awards||{}).every(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&byDays(d,0)===d)
}
