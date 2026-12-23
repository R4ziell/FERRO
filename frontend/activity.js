'use strict'
const Activity=(()=>{
 let active,storage,owner,watch,interval,reading,loading,selected,track,zoom=0,follow=false,busy=false,lastDraw=0,card,webLock
 const number=Routes.number,pace=Routes.pace,display=Timers.display
 const liveKey='pending'
 const key=k=>owner+'/'+k
 async function cache(k,value,op='get'){
  let id=key(k)
  if(!storage)storage=new Promise((resolve,reject)=>{
   let req=indexedDB.open('ferro-cardio',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('sessions')
   req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
  })
  const disk=await storage
  return new Promise((resolve,reject)=>{
   let tx=disk.transaction('sessions',op==='get'?'readonly':'readwrite'),s=tx.objectStore('sessions')
   let req=op==='get'?s.get(id):op==='put'?s.put(value,id):op==='clear'?s.delete(IDBKeyRange.bound(id,id+'\uffff')):s.delete(id)
   tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
  })
 }
 async function lock(){
  if(Mobile.native||webLock||!navigator.locks)return true
  return new Promise(resolve=>navigator.locks.request(key('captura'),{ifAvailable:true},l=>{
   if(!l)return resolve(false)
   return new Promise(done=>{webLock=done;resolve(true)})
  }))
 }
 function unlock(){webLock?.();webLock=null}
 async function checkpoint(){
  if(!active)return
  active.checkpoint=Date.now()
  try{await cache(liveKey,active,'put')}catch(x){warning('Sem espaço para salvar o cardio no aparelho.');throw x}
 }
 async function drain(a){
  if(!Mobile.native)return false
  if(reading)await reading
  reading=(async()=>{
   let r
   do{
    r=await Mobile.call('read',{id:a.id,offset:a.offset})
    for(let row of r.events)Motion.ingest(a,row)
    a.offset=r.offset
   }while(r.more)
   return r.running
  })()
  try{return await reading}finally{reading=null}
 }
 function alarm(){
  if(!active||active.paused||active.clock?.up!==false||active.clock.hit)return Mobile.alarm(4102,0)
  Mobile.alarm(4102,active.since+active.clock.end-active.acc)
 }
 function pulse(){
  clearInterval(interval)
  if(!active)return
  interval=setInterval(()=>{
   if(!ready||busy||!active||active.paused||reading)return
   update().catch(()=>warning('Falha na leitura da atividade. Confira os sensores e o espaço disponível.'))
  },1000)
 }
 async function update(){
  let a=active
  if(!a||a.paused||!ready)return
  if(Mobile.native){
   const running=await drain(a)
   if(a!==active||busy)return
   if(a.off||a.nativeRecording&&!running&&Date.now()-a.since>7000){
    Motion.recover(a,false,Date.now());alarm();await checkpoint();render()
    if($('#runNow')&&modal.open)live()
    return flash('Sensores interrompidos. Cardio pausado no último registro.')
   }
  }
  paint()
  if(Date.now()-a.checkpoint>4500)await checkpoint()
 }
 async function restore(){
  owner=KEY
  if(typeof indexedDB==='undefined')return
  if(!await lock())return
  let a=await cache(liveKey)
  if(!a||!ready||owner!==KEY)return unlock()
  if(db.cardio?.some(r=>r.key===a.id)){
   await cache(liveKey,0,'delete');if(Mobile.native)await Mobile.call('purge',{id:a.id});return unlock()
  }
  let running=await drain(a)
  active=Motion.recover(a,running,Date.now())
  alarm();pulse();render()
  if(!modal.open)live()
 }
 function load(){loading=restore();return loading}
 async function sensors(a){
  if(Mobile.native){
   let r=await Mobile.call('start',{id:a.id,gps:a.gps})
   a.nativeRecording=!!(r.gps||r.steps);a.noGPS=!r.gps;a.noSteps=!r.steps
  }else if(a.gps){
   if(!navigator.geolocation){a.noGPS=true;return}
   watch=navigator.geolocation.watchPosition(p=>{
    if(a!==active||a.paused)return
    let c=p.coords;a.noGPS=false
    Motion.point(a,p.timestamp,c.latitude,c.longitude,c.accuracy,Date.now(),c.speed??-1)
   },()=>a.noGPS=true,{enableHighAccuracy:true,timeout:15000,maximumAge:0})
  }
 }
 async function start(a){
  Mobile.soundReady()
  if(a.paused)Motion.resume(a,Date.now())
  active=a
  try{await checkpoint();await sensors(a);await checkpoint()}
  catch(x){Motion.pause(a,Date.now());if(Mobile.native)await Mobile.call('stop',{id:a.id}).catch(()=>{});render();throw x}
  alarm();pulse();render();live()
 }
 async function pause(){
  let a=active;if(!a||a.paused)return
  let now=Date.now()
  if(watch!=null){navigator.geolocation.clearWatch(watch);watch=null}
  if(Mobile.native){await Mobile.call('stop',{id:a.id});await drain(a)}
  Motion.pause(a,Math.max(a.since,a.off||now))
  alarm();await checkpoint()
 }
 async function forget(){
  if(!active)return
  await pause()
  if(Mobile.native)await Mobile.call('purge',{id:active.id})
  await cache(liveKey,null,'delete');active=null;clearInterval(interval);alarm();unlock()
 }
 async function exit(erase=false){
  Mobile.alarm(4101,0);Mobile.alarm(4102,0)
  if(erase){await forget();if(owner)await cache('',null,'clear')}
  else await pause()
  clearInterval(interval);active=null;selected=null;track=null;card=null;unlock()
 }
 async function finish(){
  await pause();let a=active
  if(!a||a.acc<1000){live();return err('Registre pelo menos um segundo ou descarte a atividade.')}
  let r=Motion.summary(a)
  if(a.points.length)await cache(a.id,{points:a.points,splits:a.splits},'put')
  if(!db.cardio?.some(x=>x.key===a.id)){
   db.cardio=[r,...db.cardio||[]].sort((a,b)=>b.date.localeCompare(a.date))
   save()
  }
  if(!JSON.parse(ls.getItem(KEY)||'{}').cardio?.some(x=>x.key===r.key)){
   db.cardio=db.cardio.filter(x=>x.key!==r.key);return err('Sem espaço para salvar. O cardio segue pausado.')
  }
  await forget()
  Forge.refresh(r);save()
  if(r.date===day())say('cardio',r.kind,r.min)
  render();await open(r.key);flash('Cardio salvo.')
 }
 const banner=()=>active?btn('runLive',(active.paused?'Continuar · ':'Em andamento · ')+active.name,'pulse','resume full'):''
 const launch=()=>btn(active?'runLive':'runNew',active?'Voltar à atividade':'Iniciar atividade','pulse','primary full')+btn('runStats','Ver estatísticas','','menu')
 const field=(id,label,v='',max=999)=>`<label>${label}<input id="${id}" placeholder="Opcional" inputmode="decimal" type="number" step="any" min="0" max="${max}" value="${e(v||'')}"></label>`
 const rail=(id,label,on=false)=>`<label class="rail"><input id="${id}" type="checkbox" ${on?'checked':''}>${label}</label>`
 function setup(){
  if(active)return live()
  let p=Timers.prefs('cardio')
  pop('Novo cardio',`<div class="runSetup"><label>Atividade<select id="sport">${Object.entries(Motion.names).map(([v,n])=>`<option value="${v}" ${v===p.type?'selected':''}>${n}</option>`).join('')}</select></label>
  <small id="sensorAdvice"></small>
  <div class="pair">${field('runKG','Peso (kg)',newest('peso')||parse(db.pref?.weight))}<label>Meta<select id="runGoal"><option value="free">Livre</option><option value="time">Tempo</option><option value="km">Distância (km)</option>${Mobile.native?'<option value="steps">Passos</option>':''}<option value="kcal">Calorias estimadas</option></select></label></div>
  <div class="pair" id="beltFields">${field('belt','Velocidade fixa (km/h)','',70)}${field('grade','Inclinação (%)','',100)}</div>
  ${field('met','MET da atividade, se souber','',40)}
  ${field('runTarget','Valor da meta','',1e9)}
  <div id="cardioClock">${Timers.fields('cardio')}</div>
  <small>Sem meta de tempo, o cronômetro conta para cima. Calorias estimadas são ativas, acima do repouso. Na esteira, a distância usa a velocidade informada. No ciclismo e no cardio livre, a estimativa usa o MET informado.</small>
  ${Mobile.native?btn('tmAlerts','Ativar avisos de tempo','bell','menu'):''}
  ${btn('runStart','Começar agora','play','primary full')}</div>`)
  configure()
 }
 function configure(){
  let type=$('#sport').value,goal=$('#runGoal'),free=type==='free',belt=type.startsWith('tread')
  goal.querySelector('[value="km"]').disabled=free
  if(free&&goal.value==='km')goal.value='free'
  $('#beltFields').hidden=!belt;$('#met').parentElement.hidden=!free&&type!=='bike'
  if(Mobile.native)goal.querySelector('[value="steps"]').disabled=type==='bike'
  if(type==='bike'&&goal.value==='steps')goal.value='free'
  $('#runTarget').parentElement.hidden=['free','time'].includes(goal.value)
  $('#cardioClock').hidden=goal.value!=='time'
  $('#sensorAdvice').textContent=(free||belt?'Sem GPS. ':'Localização precisa para registrar a rota. ')+(Mobile.native?'Os passos dependem do sensor e da permissão de movimento.':'Na web, mantenha a tela aberta. Passos disponíveis no app nativo.')
 }
 async function begin(){
  if(active)return live()
  let type=$('#sport').value,goal=$('#runGoal').value,b=type.startsWith('tread')
  const val=k=>+$('#'+k).value||null
  let belt=b?val('belt'):null,grade=b?val('grade'):null,kg=val('runKG'),met=['free','bike'].includes(type)?val('met'):null
  let target=goal==='time'?Timers.read():goal==='free'?null:val('runTarget')
  if($$('.runSetup input').some(x=>x.offsetWidth&&!x.checkValidity())||goal!=='free'&&!(target>0)||goal==='steps'&&!Number.isInteger(target))return err('Confira os valores da atividade e da meta.')
  if(goal==='kcal'&&(!kg||['free','bike'].includes(type)&&!met)||b&&['km','kcal'].includes(goal)&&!belt)return err('Para esta meta, preencha os dados necessários ao cálculo.')
  if(!await lock())return err('Já há uma atividade em outra aba.')
  if(await cache(liveKey)){await restore();return live()}
  let prefs=Timers.prefs('cardio');prefs.type=type;if(goal==='time')prefs.last=target;save()
  await start(Motion.fresh({type,goal,target,id:uid(),date:day(),kg,grade,met,belt,clock:{up:goal!=='time',end:goal==='time'?target*1000:0}},Date.now()))
 }
 function metric(k,v,unit=''){return `<div><small>${k}</small><b>${e(v)}</b> <small>${unit}</small></div>`}
 function metrics(s,live){
  return metric('Distância',number(s.km),'km')+metric('Passos',s.steps??'—')+metric('Calorias estimadas',s.kcal==null?'—':Math.round(s.kcal),'kcal ativas')+metric('Em pausa',display(s.pausedMs/1000))+
   (live?metric('Velocidade atual',number(s.current,1),'km/h')+metric('Ritmo atual',pace(s.current),'/km'):'')+metric('Velocidade média',number(s.avg,1),'km/h')+metric('Ritmo médio',pace(s.avg),'/km')
 }
 function live(){
  if(!active)return journal('cardio')
  selected=null;track=active;zoom=0;follow=false;lastDraw=-1
  pop(active.name,`<section id="runNow"><small id="runState"></small><strong class="runTime"></strong><div id="runGoalBar" role="status"></div>
  <div class="actions">${btn(active.paused?'runResume':'runPause',active.paused?'Retomar':'Pausar','','primary')}${btn('runEnd','Concluir')}</div>
  <div id="runData" class="runGrid"></div>
  ${active.gps?Routes.section():''}
  <details><summary>Ajustar relógio</summary><small>O tempo ativo e a meta original são preservados.</small><div class="chronoKeys">${btn('runLess','−15 s')}${btn('runMore','+15 s')}${btn('runReset','Reiniciar')}</div>${Timers.fields('cardio')}<div class="actions">${btn('runUp','Cronômetro')}${btn('runDown','Contagem')}</div></details>
  <p>${active.belt?'Distância estimada a '+number(active.belt,1)+' km/h. ':''}Um traço indica falta de dados. Fechar esta tela mantém o cardio.</p>${btn('runTrash','Descartar atividade','remove','menu red')}</section>`)
  paint()
 }
 function map(){
  const canvas=$('#geoCanvas'),a=track
  if(!canvas||!a)return
  lastDraw=a.points.length
  let use=$('#geoMap').checked
  Routes.draw(canvas,a.points,{map:use,zoom,follow,splits:a.splits,live:a===active&&!a.paused}).then(ok=>{
   if(canvas!==$('#geoCanvas'))return
   $('#geoInfo').textContent=!a.points.length?'Aguardando sinal preciso…':(use&&!ok?'Mapa indisponível · ':'')+'Verde marca o início. '+(a===active&&!a.paused?'Azul mostra a posição atual.':'Vermelho marca o fim.')
  })
 }
 function paint(){
  const a=active;if(!a)return
  let t=Date.now(),s=Motion.stats(a,t),p=Motion.progress(a,s),c=a.clock
  let now=Math.max(0,c.up?s.ms-c.end:c.end-s.ms)
  let alert=''
  if(!c.up&&!c.hit&&now===0){c.hit=true;alert='Tempo concluído.'}
  if(p>=1&&!a.hit){a.hit=true;alert='Meta atingida! Continue se quiser.'}
  if(alert){Mobile.feedback();flash(alert);checkpoint().catch(()=>{})}
  if(!modal.open||!$('#runNow'))return
  $('#runState').textContent=(a.paused?'Pausado':'Em andamento')+(a.gps?' · GPS '+(a.noGPS?'indisponível':!a.fix||t-a.fix>20000?'sem sinal preciso':'± '+Math.ceil(a.points.at(-1)[3])+' m'):'')+(a.noSteps?' · Sem pedômetro':'')
  $('.runTime').textContent=display((c.up?Math.floor:Math.ceil)(now/1000))
  const unit={time:'',km:' km',steps:' passos',kcal:' kcal'}
  $('#runGoalBar').innerHTML='<small>Tempo ativo · '+display(s.ms/1000)+'</small>'+(a.target?`<div class="meter"><i style="width:${Math.min(100,p*100)}%"></i></div><small>${a.hit?'Meta atingida':Math.floor(100*p)+'%'} · ${a.goal==='time'?display(a.target):e(String(a.target).replace('.',','))+unit[a.goal]}</small>`:'')
  $('#runData').innerHTML=metrics(s,true)
  if(a.gps&&a.points.length!==lastDraw)map()
 }
 async function clockEdit(action){
  let c=active.clock,ms=Motion.duration(active,Date.now())
  if(action==='runUp')Object.assign(c,{up:true,end:ms,total:0})
  else if(action==='runDown'){
   let n=Timers.read();if(!(n>0))return err('Confira a duração.')
   Timers.prefs('cardio').last=n;save();Object.assign(c,{up:false,end:ms+n*1000,total:n})
  }else if(action==='runReset')c.end=ms+(c.up?0:1000*(c.total||active.target))
  else{
   let v=action==='runMore'?15000:-15000
   c.end=c.up?Math.min(ms,c.end-v):Math.max(ms,c.end+v)
  }
  c.hit=false;alarm();paint();await checkpoint()
 }
 async function open(id){
  let r=db.cardio?.find(x=>x.key===id)
  if(!r)return journal('cardio')
  if(!r.tracked){journalType='cardio';return logJournal(id)}
  let route=await cache(id).catch(()=>null)
  if(!ready||owner!==KEY)return
  selected=r;track=route;zoom=0;follow=false
  pop(r.kind,`<small>${stamp(r.date,{dateStyle:'long'})} · Tempo ativo</small><strong class="runTime">${display(r.ms/1000)}</strong>
  <div class="runGrid">${metrics({...r,avg:r.speed},false)}</div>
  ${route?Routes.section():['walk','run','bike'].includes(r.mode)?'<p>Sem trajeto neste aparelho.</p>':''}
  ${r.splitMs.length?'<details><summary>Parciais por quilômetro</summary>'+r.splitMs.map((v,i)=>'<div class="row between">'+(i+1)+' km <b>'+display(v/1000)+'</b></div>').join('')+'</details>':''}
  ${btn('runShare','Criar cartão','','primary full')}
  ${Mobile.native?btn('runHealth','Exportar para '+healthName(),'','menu'):''}
  ${btn('cardio','Voltar ao histórico','','menu')}${btn('runRemove','Excluir registro','remove','menu red')}`)
  if(route)map()
 }
 function stats(){
  const arr=db.cardio||[],d=day()
  let out=['Hoje','Nesta semana','Neste mês','Desde o início'].map((label,i)=>{
   let rows=arr.filter(r=>[d===r.date,week(0).includes(r.date),d.slice(0,7)===r.date.slice(0,7),true][i])
   function sum(k){
    const set=rows.filter(r=>r[k]!=null&&r[k]!=='')
    return set.length?set.reduce((s,r)=>s+r[k],0):null
   }
   return `<h3>${label} · ${rows.length}</h3><div class="runGrid">${metric('Tempo ativo',display(rows.reduce((s,r)=>s+(r.ms??r.min*60000),0)/1000))}${metric('Distância',number(sum('km')),'km')}${metric('Passos',sum('steps')??'—')}${metric('Calorias ativas',rows.some(r=>r.tracked&&r.kcal!=null)?rows.reduce((s,r)=>s+(r.tracked?r.kcal||0:0),0):'—','kcal')}</div>`
  })
  pop('Estatísticas de cardio',out.join('')+'<p>Somente valores registrados. As calorias totais de lançamentos manuais ficam fora da soma de calorias ativas.</p>'+btn('cardio','Voltar ao cardio'))
 }
 function share(){
  card=null
  pop('Criar cartão',`<div class="pair"><label>Formato<select id="shape"><option value="story">Stories</option><option value="square">Quadrado</option></select></label><label>Fundo<select id="theme"><option value="dark">Escuro</option><option value="clear">Transparente</option>${track?'<option value="map">Mapa</option>':''}</select></label></div>
  ${rail('hideData','Ocultar passos e calorias',true)+rail('hideTime','Ocultar tempo, distância e ritmo')+rail('hideDate','Ocultar data')}
  ${track?rail('showTrack','Incluir traçado',true)+rail('protect','Ocultar 200 m do início e do fim',true)+'<small>O percurso ainda pode identificar lugares. O fundo de mapa consulta a área no OpenStreetMap.</small>':''}
  <div id="cardPreview"></div>${btn('runPreview','Gerar prévia','','secondary full')}<div id="doShare"></div>${btn('runDetail','Voltar','','menu')}`)
 }
 const healthName=()=>Mobile.platform==='ios'?'Apple Saúde':'Health Connect'
 function health(){
  pop(healthName(),'<p>Exporte apenas se esta atividade ainda não foi gravada por outro app ou relógio. A verificação de exercícios depende da permissão de leitura. Apagar do Ferro não apaga do serviço.</p>'+
  (selected.pausedMs?'<p>Confira as pausas. O serviço pode exibir o intervalo completo entre início e fim.</p>':'')+
  (track?rail('sendRoute','Enviar o trajeto completo, incluindo as pontas'):'')+
  (Mobile.platform==='android'&&selected.steps?rail('sendSteps','Incluir passos, caso ainda não registrados'):'')+
  rail('approveExport','Confirmei que não há outro registro')+btn('runExport','Exportar atividade','','primary full')+btn('runDetail','Cancelar','','menu'))
 }
 async function action(name,v){
  if(loading)await loading
  if(!ready||owner!==KEY)return
  switch(name){
   case 'runLive':return live()
   case 'runNew':return setup()
   case 'runStats':return stats()
   case 'runStart':return begin()
   case 'runPause':await pause();render();return live()
   case 'runResume':return start(active)
   case 'runEnd':case 'runTrash':{
    let remove=name==='runTrash'
    await pause();render()
    return pop(remove?'Descartar cardio?':'Concluir cardio?',`<p>${active.name} · ${display(active.acc/1000)} de atividade. ${remove?'Os dados desta atividade serão apagados.':'A gravação está pausada.'}</p>${btn(remove?'runDiscard':'runSave',remove?'Descartar definitivamente':'Salvar no histórico','',remove?'danger full':'primary full')}${btn('runLive','Voltar ao cardio','','menu')}`)
   }
   case 'runDiscard':await forget();render();return journal('cardio')
   case 'runSave':return finish()
   case 'runZoom':zoom=Math.max(-5,Math.min(10,zoom+Number(v)));return map()
   case 'runCenter':follow=true;return map()
   case 'runFit':follow=false;zoom=0;return map()
   case 'runMore':case 'runLess':case 'runUp':case 'runDown':case 'runReset':return clockEdit(name)
   case 'runDetail':return open(selected.key)
   case 'runRemove':return confirmBox('Excluir cardio?','O registro e a rota neste aparelho serão excluídos.','runDelete','Excluir')
   case 'runDelete':
    await cache(selected.key,null,'delete')
    db.cardio=db.cardio.filter(x=>x.key!==selected.key);selected=null;track=null;save();render();return journal('cardio')
   case 'runShare':return share()
   case 'runPreview':{
    let box=$('#cardPreview'),p={story:$('#shape').value==='story',theme:$('#theme').value,hide:$('#hideData').checked,privateStats:$('#hideTime').checked,hideDate:$('#hideDate').checked,trim:$('#protect')?.checked,route:$('#showTrack')?.checked}
    if(p.theme==='map'&&!p.route)return err('Selecione um fundo sem mapa ou inclua o traçado.')
    box.textContent='Gerando prévia…'
    const canvas=await Routes.card(selected,track?.points||[],p)
    if(!ready||box!==$('#cardPreview')||box.textContent==='')return
    card=canvas;box.replaceChildren(card)
    $('#doShare').innerHTML=btn('runSend',Mobile.native?'Compartilhar imagem':'Compartilhar ou baixar PNG','','primary full');return
   }
   case 'runSend':if(card)return Mobile.share(card);return
   case 'runHealth':return health()
   case 'runExport':{
    if(!$('#approveExport').checked)return err('Confira se a atividade já foi registrada.')
    let r=selected
    const points=$('#sendRoute')?.checked?track.points.filter(p=>p[2]>=r.start&&p[2]<r.end).map(p=>[p[2],p[0],p[1],p[3]]):[]
    const result=await Mobile.call('exportHealth',{id:r.key,start:r.start,end:r.end,type:r.mode,meters:Number(r.km)*1000,steps:$('#sendSteps')?.checked?r.steps:0,energy:r.kcal||0,pauses:r.pauses,points})
    await open(r.key);return flash(result?.partial?'Atividade salva sem o trajeto. Confira as permissões.':'Exportado para '+healthName()+'.')
   }
  }
 }
 document.addEventListener('click',async ev=>{
  const b=ev.target.closest('button[data-a^="run"]')
  if(!b||busy||!ready)return
  busy=true;b.disabled=true
  try{await action(b.dataset.a,b.dataset.v)}
  catch(x){
   if(x.name!=='AbortError')Forge.report('cardio');if(x.name!=='AbortError'&&ready&&modal.open)err(b.dataset.a==='runExport'?x.message||'Confira o acesso aos dados de saúde.':'Não foi possível concluir. Confira as permissões e o armazenamento do aparelho.')
  }finally{busy=false;b.disabled=false}
 })
 document.addEventListener('change',ev=>{
  if(['sport','runGoal'].includes(ev.target.id))configure()
  if(ev.target.id==='geoMap')map()
  if($('#cardPreview')){card=null;$('#cardPreview').innerHTML='';$('#doShare').innerHTML=''}
 })
 window.addEventListener('online',()=>{if(modal.open&&$('#geoMap')?.checked)map()})
 document.addEventListener('visibilitychange',()=>{
  if(!ready||!active||busy)return
  if(document.hidden)checkpoint().catch(()=>{})
  else if(!reading)update().catch(()=>warning('Confira a atividade em andamento.'))
 })
 return {load,banner,exit,launch,open}
})()
