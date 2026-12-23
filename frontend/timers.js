'use strict'
const Timers=(()=>{
 const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=(8640000000000000-Date.now())/1000
 const pad=n=>String(n).padStart(2,'0')
 const display=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n)%60].map(pad).join(':')
 function parseTime(v){
  if(/^\d+$/.test(v))return +v
  if(!/^\d+:[0-5]\d:[0-5]\d$/.test(v))return NaN
  return v.split(':').reduce((s,x)=>60*s+Number(x),0)
 }
 function prefs(k){
  db.clocks??={};return db.clocks[k]??={last:k==='work'?db.rest:0,list:[]}
 }
 const fields=(k,n=prefs(k).last)=>`<div class="chrono" data-clock="${k}"><div class="digits">${display(n).split(':').map((v,i)=>`<label>${['Horas','Minutos','Segundos'][i]}<input type="number" inputmode="numeric" value="${v}" min="0" ${i?'max="59"':''}></label>`).join('')}</div>
 <div class="chronoKeys">${[30,60,90,120,180].map(x=>btn('tmSet',x+'s','','small',x)).join('')}</div>
 <details><summary>Meus tempos</summary><div class="myTimes">${list(k)}</div><div class="pair"><input placeholder="Nome do tempo" aria-label="Nome do tempo" maxlength="35">${btn('tmSave','Guardar tempo')}</div></details></div>`
 const list=k=>prefs(k).list.map(({label,n},i)=>`<div class="between">${btn('tmSet',label+' · '+display(n),'','small',n)}${ib('tmName','Renomear','edit',i)}${ib('tmDelete','Excluir','remove',i)}</div>`).join('')
 function read(){
  let v=Array.from($$('.chrono .digits input'),x=>x.value===''?0:+x.value)
  if(v.length!==3||v.some((x,i)=>!valid(x)||i&&x>=60))return NaN
  let n=v[0]*3600+v[1]*60+v[2];return valid(n)?n:NaN
 }
 function value(t,now){
  if(t.hold!=null)return t.hold
  return Math.max(0,t.up?now-t.end:t.end-now)
 }
 function schedule(){
  const t=db.timer
  Mobile.alarm(4101,t&&!t.up&&t.hold==null?t.end:0);save();paintTimer();tick()
 }
 function modify(action,now=Date.now()){
  let t=db.timer;if(!t)return
  let ms=value(t,now)
  if(action==='tmPause'&&t.hold==null)t.hold=ms
  else{
   if(action==='tmPause')delete t.hold
   if(action==='tmReset')ms=t.up?0:t.total*1000
   if(action==='minus'||action==='more')ms=Math.max(0,ms+(action==='more'?15000:-15000))
   if(t.hold!=null&&(!t.up&&!ms))delete t.hold
   if(t.hold!=null)t.hold=ms
   t.end=now+(t.up?-ms:ms)
  }
  schedule()
 }
 document.addEventListener('click',ev=>{
  let b=ev.target.closest('button[data-a^="tm"]');if(!b||!ready)return
  let {a,v}=b.dataset
  if(['tmPause','tmReset'].includes(a))return modify(a)
  if(a==='tmAlerts')return Mobile.alerts().catch(()=>flash('Não foi possível ativar os avisos.'))
  let root=b.closest('.chrono')
  if(root){
   let k=root.dataset.clock,arr=prefs(k).list,n=read()
   if(a==='tmSet')return $$('.chrono .digits input').forEach((x,i)=>x.value=display(+v).split(':')[i])
   if(a==='tmSave'){
    let i=root.querySelector('details input')
    if(!(n>0&&i.value.trim()))return err('Informe o nome e a duração.')
    arr.push({label:i.value.trim(),n});i.value=''
   }
   if(a==='tmName'){
    let i=root.querySelector('details input')
    if(!i.value.trim()){i.value=arr[v].label;i.focus();i.select();return flash('Edite o nome e toque no lápis de novo.')}
    arr[v].label=i.value.trim();i.value=''
   }
   if(a==='tmDelete')arr.splice(+v,1)
   root.querySelector('.myTimes').innerHTML=list(k);save();return
  }
  let n=read()
  if(a==='tmUp'){modal.close();return startTimer(0,true)}
  if(!valid(n)||!n&&a!=='tmRest')return err('Confira as horas, os minutos e os segundos.')
  prefs('work').last=n
  if(a==='tmRest'){db.rest=n;return persist('Descanso atualizado')}
  modal.close();startTimer(n)
 })
 return {valid,display,parseTime,modify,value,schedule,read,fields,prefs}
})()
function timerBox(){
 pop('Temporizador',Timers.fields('work')+btn('tmStart','Iniciar contagem','timer','primary full')+btn('tmUp','Iniciar cronômetro','','secondary full')+'<p>Descanso automático após cada série · '+Timers.display(db.rest)+'. Use zero para desativar.</p>'+btn('tmRest','Usar como descanso padrão','','secondary full')+(Mobile.native?btn('tmAlerts','Permitir avisos com a tela bloqueada','bell','menu'):''))
}
function startTimer(n,up=false){
 if(!Timers.valid(n))return
 Mobile.soundReady();F().over=null;db.timer={end:Date.now()+n*1000,total:n,up};Timers.schedule()
}
function stopTimer(){db.timer=null;Mobile.alarm(4101,0);save();paintTimer()}
function paintTimer(){
 let t=db.timer
 document.body.classList.toggle('counting',!!t)
 $('#rest').innerHTML=t?`<div class="timer flex"><button data-a="timer"><small>${t.up?'Cronômetro':'Descanso'}</small><b id="left"></b></button>${btn('minus','−15','','small')}${btn('more','+15','','small')}${btn('tmPause',t.hold==null?'Pausar':'Retomar','','small')}${btn('tmReset',t.up?'Zerar':'Reiniciar','','small')}${ib('skip','Encerrar','x')}</div>`:''
}
function tick(){
 if(db.active)$$('.elapsed').forEach(el=>el.textContent=clock(elapsed(db.active)))
 let t=db.timer
 if(t&&$('#left')){
  let ms=Timers.value(t,Date.now())
  if(!t.up&&!ms){
   if(db.active&&!db.active.paused)F().over={at:t.end,name:db.active.name}
   Forge.notice('timer',String(db.timer.end),'Tempo concluído','timer');stopTimer();if(Forge.timerAllowed(Date.now()))Mobile.feedback();if(!Mobile.native&&Forge.timerAllowed(Date.now()))notifyUser('Descanso concluído!');flash('Tempo concluído!');return
  }
  $('#left').textContent=Timers.display((t.up?Math.floor:Math.ceil)(ms/1000))
 }
}
