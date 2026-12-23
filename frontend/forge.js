'use strict'
const Forge=(()=>{
 const {on,b,bar,menu,sel,field,check,val,yes,fig,detail,pref,date,kg,work,sum,samples,units,estimate,records,show}=Iron
 const themes={'':'Ferro Original',obsidian:'Obsidiana',blood:'Sangue',steel:'Aço',gold:'Ouro Negro',mono:'Monocromático',black:'AMOLED Black'}
 const categories={award:'Conquistas',record:'Recordes',friend:'Pedidos e novidades de parceiros',follow:'Pedidos e seguidores',reply:'Comentários',like:'Curtidas',invite:'Convites para desafios',win:'Desafios concluídos',timer:'Fim do temporizador',plan:'Revisão da ficha',coach:'Fiscal do Ferro',rest:'Revisar recuperação',body:'Revisar medidas',news:'Comunicados'}
 const labels={friend:'Pedido de parceria',connected:'Parceria confirmada',shared:'Novo compartilhamento de parceiro',request:'Pedido para seguir',follow:'Novo seguidor',approved:'Pedido aprovado',reply:'Novo comentário',like:'Curtida recebida',invite:'Convite para desafio'}
 const config=()=>pref().notifications??={}
 const allowed=k=>config()[k]??!['rest','body'].includes(k)
 const quietNow=(d=new Date())=>quiet({from:config().from,to:config().to},d)
 const can=(kind,at)=>allowed(kind)&&!quietNow(new Date(at))&&config().freq!=='off'
 const boxes=()=>pref().events??=[]
 function notice(k,key,label,action,v='',at=Date.now(),silent=false){
  if(!allowed(k)||pref().hide&&k==='award')return
  let id=[k,key].join(':'),list=boxes()
  if(list.some(x=>x.id===id)||at<=(pref().readThrough||0))return
  list.push({id,k,label,action,v,at})
  list.sort((a,b)=>b.at-a.at);list.splice(100)
  const c=config(),now=Date.now()
  if(!silent&&!ls.getItem(KEY+'alertsPaused')&&c.device&&can(k,now)&&!['timer','coach'].includes(k)&&now-(c.last||0)>({day:86400000,hour:3600000,each:60000}[c.freq]||3600000)){
   c.last=now
   if(Mobile.native)Mobile.call('schedule',{notifications:[{id:3187,title:'FERRO',body:'Há novidades na tua central.',schedule:{at:new Date(now+2000).toISOString()}}]},'LocalNotifications').catch(()=>{})
   else if(window.Notification?.permission==='granted')Alerts.local()
  }
 }
 let polling=null,checked=0,observed=''
 function visibleNotices(){
  const today=day(),p=pref()
  return boxes().filter(x=>allowed(x.k)&&(x.k!=='body'||db.body?.[0]?.date<=byDays(today,-28))&&(!p.hide||x.k!=='award')&&(x.k!=='plan'||x.v===today&&Planner.kind()==='weekly'&&Iron.metrics(today).planned>Iron.metrics(today).hit&&!Iron.metrics(today).s.rest))
 }
 function tally(){
  const n=visibleNotices().filter(x=>!x.read).length
  return n?'Avisos · '+n+' '+(n===1?'novo':'novos'):'Avisos'
 }
 function redrawCount(){
  const t=$('#feCount button');if(t)t.textContent=tally()
 }
 async function collect(){
  const today=day(),p=pref(),user=me.code,old=JSON.stringify(boxes()),fresh=observed!==user,still=()=>ready&&user===me.code&&p===pref()
  let offline=!navigator.onLine
  if(!offline)try{
   const {items,settings:s,participating}=await Community.call('inbox')
   if(!still())return true
   observed=user
   for(let x of items){
    const k=['friend','connected','shared'].includes(x.kind)?'friend':['approved','request'].includes(x.kind)?'follow':x.kind
    notice(k,x.created+x.item,labels[x.kind],k==='friend'?'partners':k==='invite'?'contests':k==='follow'?'people':'thread',x.item,x.created,Alerts.enabled()||fresh||Date.now()-x.created>900000)
    if(x.kind==='approved'&&!p.social?.follow){
     ;(p.social??={}).follow=day();refresh(null,true);save()
    }
   }
   const live=new Set(items.map(x=>x.created+'|'+x.item))
   if(p.events)p.events=p.events.filter(x=>!['like','follow','friend','reply','invite'].includes(x.k)||live.has(x.at+'|'+x.v))
   if(s.announcement)notice('news',s.announcement,s.announcement,'Community','',Date.now(),fresh)
   if(participating&&!ls.getItem(KEY+'dirty')&&!db.active){
    const {list}=await Community.call('contestList')
    if(!still())return true
    Community.markWins(list)
   }
  }catch{offline=true}
  if(!still())return true
  if(allowed('plan')&&Planner.kind()==='weekly'&&!db.active){
   let m=Iron.metrics(today)
   if(!m.s.rest&&m.planned>m.hit)notice('plan',today,'Confere os registros planejados de hoje.','inspect',today)
  }
  if(allowed('rest')&&db.history.length)notice('rest',today,'Como estão as regiões trabalhadas?','muscle')
  if(allowed('body')&&db.body?.length&&db.body[0].date<=byDays(today,-28))notice('body',db.body[0].date,'Quer atualizar as medidas?','body')
  if(old!==JSON.stringify(boxes()))save()
  redrawCount()
  return offline
 }
 function poll(force=false){
  if(!ready||!me.code)return true
  if(polling)return polling
  if(!force&&(db.active||document.hidden||!navigator.onLine||ls.getItem(KEY+'dirty')||Date.now()-checked<120000))return
  checked=Date.now()
  return polling=collect().catch(()=>true).finally(()=>{polling=null})
 }
 async function inbox(){
  const user=me.code,offline=await poll(true)
  if(!ready||user!==me.code)return
  let list=visibleNotices()
  pop('Central de avisos',bar(b('read','Marcar todos como lidos'),b('prefs','Preferências'),action('fiscal','Fiscal'))+Alerts.manage()+(offline?'<small>Exibindo somente avisos salvos.</small>':'')+(list.map(x=>b('openNotice',(x.read?'':'● ')+x.label+' · '+new Date(x.at).toLocaleDateString('pt-BR'),x.id,'menu full')).join('')||'<p>Sem avisos por enquanto.</p>'))
 }
 on('inbox',inbox)
 on('read',()=>{pref().readThrough=Date.now();boxes().forEach(x=>x.read=true);Alerts.clearBanners();Alerts.sync().catch(()=>{});save();return inbox()})
 on('openNotice',id=>{
  const x=boxes().find(x=>x.id===id);if(!x)return
  x.read=true;redrawCount();save()
  if(!['badge','partners','people','thread','contests','Community','inspect','body','muscle','timer','fiscal','records'].includes(x.action))return
  let t=document.createElement('button');t.type='button';t.dataset.a=(['timer','fiscal','body'].includes(x.action)?'':'fe')+x.action;t.dataset.v=x.v;modal.append(t);t.click();t.remove()
 })
 function preferences(){
  const p=pref(),c=config()
  pop('Meu Ferro',sel('theme','Tema',themes,p.theme)+check('accent','Personalizar destaque',p.accent)+field('color','Cor',p.accent||'#ff6969','color')+
   detail('Tela inicial e medidas',check('hide','Ocultar conquistas, nível e XP',p.hide)+check('noStats','Ocultar atalhos de análise no início',p.noStats)+check('noShort','Ocultar atalhos de medidas e anilhas no início',p.noShort)+check('noPlans','Ocultar lista de fichas no início',p.noPlans)+check('noFigures','Ocultar indicadores no início',p.noFigures)+check('noCoach','Ocultar painel do Fiscal no início',p.noCoach)+check('iso','Data numérica em AAAA-MM-DD',p.iso)+check('sunday','Começar a semana no domingo · agenda, metas e Fiscal',p.sunday)+check('lbs','Libras nos resumos, nas análises e na calculadora (registros em kg)',p.lbs))+
   detail('Treino e progressão',check('wake','Manter tela acesa durante o treino, se disponível',p.wake)+check('assist','Sugestões no histórico do exercício',p.assist)+sel('experience','Experiência',{'':'Não informar',0:'Iniciante',1:'Intermediário',2:'Avançado'},p.experience)+field('step','Incremento disponível em kg',p.step,'number','min=".01" max="25" step=".01"'))+
   detail('Som, vibração e movimento',check('mute','Silenciar efeitos do app',p.mute)+check('noHaptic','Desativar vibração do app',p.noHaptic)+check('softFeedback','Permitir ao Fiscal suavizar o tom quando eu relatar dor ou cansaço na recuperação',p.softFeedback)+check('still','Reduzir movimentos',p.still)+check('errors','Comunicar contagem de erros sem conteúdo',p.errors))+
   detail('Central de avisos',Object.entries(categories).map(([k,v])=>check('cat'+k,v,allowed(k))).join('')+field('from','Silêncio a partir de',c.from||'22:00','time')+field('to','Até',c.to||'08:00','time')+
    sel('freq','Frequência de novidades',{off:'Desligados',day:'No máximo um a cada 24 h',hour:'No máximo um por hora',each:'No máximo um por minuto'},c.freq||'off')+
    '<p>Para receber novidades sociais com o app fechado, use Avisos → Avisos com o app fechado em cada aparelho. O Fiscal tem preferências próprias. A frequência não limita alarmes de tempo.</p>'+action('fiscal','Configurar Fiscal'))+b('apply','Salvar preferências','','primary full'))
 }
 on('prefs',preferences)
 on('apply',async()=>{
  let p=pref(),c=config()
  if(val('step')&&!(+val('step')>=.01&&+val('step')<=25))return err('Confira o incremento de carga.')
  for(let k of ['hide','noStats','noShort','noPlans','noFigures','noCoach','iso','sunday','lbs','wake','assist','mute','noHaptic','softFeedback','still','errors'])p[k]=yes(k)
  Object.assign(p,{theme:val('theme'),accent:yes('accent')?val('color'):'',step:+val('step'),experience:val('experience')})
  for(let k of Object.keys(categories))c[k]=yes('cat'+k)
  Object.assign(c,{from:val('from'),to:val('to'),freq:val('freq'),device:val('freq')!=='off'})
  wk=0;if(db.timer)Timers.schedule()
  if(Mobile.native&&(!c.device||quietNow()))Mobile.alarm(3187,0)
  save();render();modal.close();flash('Preferências salvas')
  Alerts.sync().catch(()=>{})
  if(c.device&&!ls.getItem(KEY+'alertsPaused')){
   if(Mobile.native)await Mobile.alerts()
   else if(!window.Notification||await Notification.requestPermission()!=='granted')flash('Avisos disponíveis apenas na central.')
  }
 })
 let lock,pending=false
 async function wake(){
  if(!navigator.wakeLock||pending)return
  let need=ready&&db.active&&!db.active.paused&&!db.active.past&&pref().wake&&!document.hidden
  if(!need&&lock){await lock.release().catch(()=>{});lock=null}
  if(need&&!lock){
   pending=true;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch{}finally{pending=false}
  }
 }
 document.addEventListener('visibilitychange',wake)
 function paint(){
  let el=document.documentElement,p=pref()
  if(!el?.style)return
  el.dataset.forge=p.theme||'';el.classList.toggle('feStill',!!p.still)
  if(/^#[\da-f]{6}$/i.test(p.accent))el.style.setProperty('--acid',p.accent);else el.style.removeProperty('--acid')
  wake()
 }
 function refresh(a,retro=false){
  const p=pref(),before=Honor.progress().xp,changes=Honor.refresh(),xp=Honor.progress().xp
  if(!retro){
   for(let x of changes)notice('award',x.id,'Conquista · '+x.title,'badge',x.id)
   if(a){
    const pr=[...records().values()].map(l=>l.find(x=>x.a.key===a.key&&x.prev)).filter(Boolean)
    a.earned=xp-before;a.unlocks=changes.map(x=>x.id)
    if(pr.length)notice('record',a.key,pr.length+(pr.length===1?' melhoria de marca · ':' melhorias de marca · ')+date(a.date),'records')
    if((pr.length||changes.length&&!p.hide)&&!a.past&&a.date===day()&&!quietNow())Mobile.feedback()
    if(changes.length&&!p.hide&&!a.past&&a.date===day()&&!muted()&&!['week','pr','repWin','better','early','omit'].includes(F().current?.id))say('award',changes[0].title,changes.length)
   }
  }
  return !!changes.length||before!==xp
 }
 function shortcuts(){
  return bar(b('mentor','Plano de evolução'),b('muscle','Recuperação muscular'),b('analytics','Análises'),b('annual','Frequência'),b('catalog','Exercícios'),...pref().hide?[]:[b('hall','Conquistas')])
 }
 function strip(){
  return '<div id="feCount">'+b('inbox',tally(),'','small')+'</div>'+(pref().hide?'':'<div class="feStrip">'+Honor.strip()+b('hall','Conquistas','','small')+'</div>')+(pref().noStats?'':shortcuts())
 }
 function panel(){
  return menu('prefs','Personalizar meu Ferro')+menu('inbox','Central de avisos')+menu('Community','Comunidade e perfil social')+menu('contests','Desafios')+shortcuts()+bar(b('sync','Sincronizar agora'),b('compare','Comparar cópias'),'<small>'+(ls.getItem(KEY+'dirty')?'Alterações locais pendentes':'Sem alterações pendentes')+'</small>')
 }
 on('sync',async()=>{await push();flash(ls.getItem(KEY+'dirty')?'Ainda há alterações pendentes':'Sem alterações pendentes')})
 function quick(i,x){
  if(!x.sets.some(s=>!s.done))return ''
  let step=+pref().increments?.['x'+norm(x.name)]||+pref().step||1
  return '<div class="feQuick"><small>Próxima</small>'+[[-step,'kg'],[step,'kg'],[-1,'rep'],[1,'rep']].map(([n,k])=>b('adjust',(n>0?'+':'')+fmt(n)+' '+k,[i,k,n].join('|'),'small')).join('')+'</div>'
 }
 on('adjust',v=>{
  let [i,k,n]=v.split('|'),el=$('#ex-'+i+' .setrow:not(.ok):not(.labels) input[data-field="'+k+'"]')
  if(!el)return
  el.value=Math.min(k==='kg'?9999:999,Math.max(0,Math.round(((parse(el.value)||0)+Number(n))*100)/100))
  el.dispatchEvent(new Event('input',{bubbles:true}))
 })
 function stats(a){
  let rows=samples([a]),primary=[...new Set(rows.flatMap(x=>x.direct))],volume=sum(rows,x=>x.volume),n=sum(rows,x=>x.sets.length),r=sum(rows,x=>x.reps)
  return {rows,primary,volume,n,r}
 }
 function summary(a,finished=false){
  const {rows,n,r,primary,volume}=stats(a),other=db.history.slice(db.history.indexOf(a)+1).find(x=>x.id===a.id&&x.name===a.name)
  const prs=[...records().values()].flat().filter(x=>x.a.key===a.key&&x.prev),list=samples()
  let celebration=''
  if(finished){
   const gained=pref().hide?[]:(a.unlocks||[]).map(id=>Honor.items.find(x=>x.id===id)).filter(Boolean)
   celebration='<section class="feFinish"><small>SESSÃO CONCLUÍDA</small><h3>Treino registrado.</h3><p>'+n+' séries de trabalho · '+r+' repetições'+(!pref().hide&&a.earned>0?' · +'+Number(a.earned)+' XP':'')+'</p>'+(gained.length?'<p>'+gained.length+' conquista(s) desbloqueada(s).</p><div class="feFinishMedals">'+gained.slice(0,3).map(x=>'<button type="button" class="feFinishMedal" data-a="febadge" data-v="'+x.id+'">'+Honor.badge(x.id,x.rank)+'<small>'+e(x.title)+'</small></button>').join('')+'</div>':'')+'</section>'
  }
  return '<div class="feRecap">'+celebration+'<small>FERRO / SÉRIES DE TRABALHO</small>'+fig([[clock(a.duration||0),'Duração'],[rows.length,'Exercícios'],[n,'Séries'],[r,'Repetições'],[kg(volume),'Volume'],[prs.length,'Marcas superadas']])+(other?'<p>Volume anterior · '+kg(stats(other).volume)+'</p>':'')+Mentor.recap(a)+prs.map(q=>'<p class="feBest">'+e(q.name)+' · '+show(q)+'</p>').join('')+
   (pref().hide||!a.earned?'':bar('<b>+'+Number(a.earned)+' XP</b>',...(a.unlocks||[]).map(id=>b('badge',Honor.items.find(x=>x.id===id)?.title||'Conquista',id))))+
   (primary.length?detail('Regiões diretas e janelas estimadas',primary.map(i=>{let val=estimate(i,list.filter(row=>row.date<=a.date&&db.history.indexOf(row.a)>=db.history.indexOf(a)));return b('muscle',units[i]+' · '+val.low+'–'+val.high+' h',i)}).join('')+'<small>Não confirma recuperação biológica.</small>',true):'')+bar(b('card','Criar cartão',a.key),b('publish','Publicar resumo',a.key))+'</div>'
 }
 let card
 on('card',key=>{
  const [id,...rest]=key.split('|'),rec=rest.length?records().get(rest.join('|'))?.find(x=>x.a.key===id):null
  const a=db.history.find(x=>x.key===id)
  if(!rec&&!a)return
  const fields=rec?[rec.name,show(rec),date(rec.date),rec.prev?'Melhora de '+fmt(rec.delta)+'%':'Primeira marca']:(()=>{
   let {n,r,primary,volume}=stats(a)
   return [a.name,date(a.date),clock(a.duration||0),n+(n===1?' série':' séries')+' · '+r+(r===1?' repetição':' repetições'),kg(volume)+' de volume',primary.map(i=>units[i]).join(' · ')]
  })().filter(Boolean)
  const defaultCount=fields.length
  if(!rec){
   const {rows,primary}=stats(a),prior=db.history.slice(db.history.indexOf(a)+1).find(x=>x.id===a.id&&x.name===a.name)
   const marks=[...records().values()].flat().filter(x=>x.a.key===a.key&&x.prev)
   fields.push(rows.length+(rows.length===1?' exercício':' exercícios'))
   if(prior)fields.push('Volume anterior · '+kg(stats(prior).volume))
   if(marks.length)fields.push(marks.length+(marks.length===1?' marca superada':' marcas superadas'))
   if(marks[0])fields.push(marks[0].name+' · '+show(marks[0]))
   if(primary.length){
    const history=samples().filter(row=>row.date<=a.date&&db.history.indexOf(row.a)>=db.history.indexOf(a)),ranges=primary.map(i=>estimate(i,history))
    fields.push('Recuperação estimada · '+Math.min(...ranges.map(v=>v.low))+' a '+Math.max(...ranges.map(v=>v.high))+' h')
   }
   if(!pref().hide&&a.earned>0)fields.push('+'+Number(a.earned)+' XP')
   if(!pref().hide)for(let id of (a.unlocks||[]).slice(0,4)){
    const medal=Honor.items.find(t=>t.id===id)
    if(medal)fields.push('Insígnia · '+medal.title)
   }
  }
  if(db.name)fields.push(String(db.name))
  card=null
  pop('Cartão do Ferro',sel('ratio','Formato',{vertical:'Stories · 1080 × 1920',square:'Quadrado · 1080 × 1080'})+sel('bg','Fundo',{dark:'Grafite',alpha:'Transparente',photo:'Minha foto'})+Community.upload('cover','Foto opcional')+fields.map((s,i)=>check('show'+i,s,i<defaultCount)).join('')+bar(b('draw','Gerar prévia'),rec?b('postPR','Publicar recorde',key):'')+'<div id="fePreview"></div>')
  $('#fePreview').parentElement.onchange=()=>{card=null;$('#fePreview').innerHTML=''}
  design=async()=>{
   const lines=fields.filter((_,i)=>yes('show'+i))
   if(!lines.length)return err('Selecione o que deseja compartilhar.')
   const mode=val('bg'),canvas=document.createElement('canvas'),w=canvas.width=1080,h=canvas.height=val('ratio')==='square'?1080:1920,ctx=canvas.getContext('2d')
   if(mode==='photo'){
    let f=$('#icover').files[0]
    if(!f||f.size>12000000||!/^image\/(jpeg|png|webp)$/.test(f.type))return err('Selecione uma foto de até 12 MB.')
    let pic=await createImageBitmap(f),scale=Math.max(w/pic.width,h/pic.height)
    ctx.drawImage(pic,(w-pic.width*scale)/2,(h-pic.height*scale)/2,pic.width*scale,pic.height*scale);pic.close()
    ctx.fillStyle='#000a';ctx.fillRect(0,0,w,h)
   }else if(mode==='dark'){ctx.fillStyle='#101114';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#2e3036';ctx.lineWidth=2;for(let i=-h;i<w;i+=48){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+h,h);ctx.stroke()}}
   ctx.fillStyle='#be2b36';ctx.fillRect(70,h*.21,105,14);ctx.fillStyle='#fff';ctx.font='italic 900 86px sans-serif';ctx.fillText('FERRO',70,h*.18)
   ctx.font='bold 30px sans-serif';ctx.fillText(rec?'RECORDE PESSOAL':'TREINO REGISTRADO',630,h*.18,375)
   const fit=scale=>{
    const rows=[]
    let y=h*.258
    for(let [i,line] of lines.entries()){
     const size=Math.round((i?52:82)*scale),font='bold '+size+'px sans-serif'
     ctx.font=font
     const add=s=>{y+=size*1.18;rows.push({s,y,font,i})}
     let l=''
     for(let word of String(line).split(/\s+/)){
      const test=(l?l+' ':'')+word
      if(l&&ctx.measureText(test).width>925){add(l);l=word}else l=test
     }
     if(l)add(l)
     y+=size*.33
    }
    return rows
   }
   let rows=fit(1)
   for(let scale=.96;rows.at(-1)?.y>h-62&&scale>.35;scale-=.04)rows=fit(scale)
   if(rows.at(-1)?.y>h-62)return err('Escolha menos campos ou use o formato Stories para manter o texto legível.')
   for(let item of rows){
    ctx.font=item.font;ctx.fillStyle=item.i?'#dadce1':'#fff';ctx.fillText(item.s,70,item.y,930)
   }
   card=canvas;canvas.className='fePhoto';$('#fePreview').replaceChildren(canvas);$('#fePreview').insertAdjacentHTML('beforeend',menu('sendCard','Salvar ou compartilhar'))
  }
 })
 let design
 on('postPR',key=>Community.compose('Recorde',key));on('draw',()=>design());on('sendCard',()=>card&&Mobile.share(card))
 let failed=false
 function report(type){
  if(typeof ready!=='undefined'&&ready&&db.iron?.errors&&!failed&&navigator.onLine){failed=true;Community.call('error',{type}).catch(()=>{})}
 }
 window.addEventListener?.('error',()=>report('interface'))
 return {notice,poll,inbox,refresh,paint,shortcuts,strip,panel,quick,summary,allowed,can,report,timerAllowed:at=>allowed('timer')&&!quietNow(new Date(at))}
})()

const Reconcile=(()=>{
 const fields={history:'Treino',cardio:'Cardio',body:'Medida'}
 const {on,b,menu,check,yes,sel,val,detail}=Iron
 let pending
 async function compare(){
  if(db.active||pushing)return err('Termine a sessão e aguarde a sincronização antes de comparar.')
  let remote=await api('open')
  if(!remote.payload||remote.code!==me.code)return err('Não há uma cópia online para comparar.')
  const next=JSON.parse(remote.payload)
  if(!verify(next)||next.active)return err('A cópia online está em uso ou incompatível. Ela continua preservada.')
  let diff=[]
  for(let k of Object.keys(fields)){
   const a=new Map((db[k]||[]).map(x=>[x.key,x])),c=new Map((next[k]||[]).map(x=>[x.key,x]))
   for(let key of new Set([...a.keys(),...c.keys()])){
    let left=a.get(key),right=c.get(key)
    if(JSON.stringify(left)!==JSON.stringify(right))diff.push({k,left,right})
   }
  }
  pending={next,diff,rev:remote.rev,base:JSON.stringify(db),owner:me.code}
  const describe=x=>x?JSON.stringify(x):'Registro ausente'
  pop('Comparar cópias','<p>As duas cópias continuam intactas até a confirmação. Escolhe a origem dos ajustes, fichas e agenda, depois revisa os registros diferentes. A ausência pode indicar exclusão intencional. Exporta os dados antes de decidir.</p>'+action('download','Backup local')+menu('cloudJSON','Backup online de treino')+sel('base','Fichas, agenda e demais dados',{cloud:'Nuvem',local:'Aparelho'})+diff.map(({k,left,right},i)=>{
   let r=left||right,t=fields[k]+' · '+r.date+' · '+(r.name||r.kind||'')
   return detail(t,'<p>Aparelho</p><p>'+e(describe(left))+'</p><p>Nuvem</p><p>'+e(describe(right))+'</p>')+sel('diff'+i,'Manter registro de '+t,{'':'Escolher',local:left?'Aparelho':'Remover como no aparelho',cloud:right?'Nuvem':'Remover como na nuvem'})
  }).join('')+check('confirmRev','Revisei as escolhas e quero sincronizar essa versão nos aparelhos.')+b('reconcile','Aplicar escolhas','','primary full'))
 }
 on('compare',compare)
 on('privateCopy',()=>{
  pop('Exportar dados pessoais','<p>O arquivo inclui medidas, diário, respostas do Fiscal e relatos de recuperação deste perfil. É um arquivo legível, sem senha. Guarde em local privado. Não inclui fotos, coordenadas, credenciais nem dados sociais. Exporte os dados sociais no editor do perfil da Comunidade.</p>'+check('personalOK','Quero incluir os dados privados deste perfil.')+menu('confirmCopy','Baixar meus dados'))
 })
 on('confirmCopy',()=>{
  if(!yes('personalOK'))return err('Confirme para exportar os dados sensíveis.')
  const content={...backupObj(),personal:db.personal,iron:db.iron}
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(content)],{type:'application/json'}));a.download='ferro-privado-'+day()+'.json'
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 on('cloudJSON',()=>{
  if(!pending||pending.owner!==me.code)return
  const a=document.createElement('a'),d=structuredClone(pending.next);delete d.personal
  if(d.iron){delete d.iron.feedback;delete d.iron.events}
  a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download='ferro-nuvem.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
 on('reconcile',async()=>{
  if(!pending||pushing||pending.owner!==me.code||JSON.stringify(db)!==pending.base)return err('Houve alterações. Compare novamente.')
  let {next,diff,rev}=pending
  if(!yes('confirmRev')||diff.some((_,i)=>!val('diff'+i)))return err('Escolha cada versão e confirme a revisão.')
  let combined=structuredClone(val('base')==='local'?db:next)
  diff.forEach(({k,left,right},i)=>{
   let match=val('diff'+i)==='local'?left:right
   combined[k]=(combined[k]||[]).filter(r=>r.key!==(left||right).key)
   if(match)combined[k].push(match)
   combined[k].sort((x,y)=>y.date.localeCompare(x.date)||(y.start||0)-(x.start||0))
  })
  combined.iron??={}
  for(let k of ['points','awards'])combined.iron[k]={...next.iron?.[k],...db.iron?.[k]}
  if(!verify(combined))return err('Dados incompatíveis. Nenhuma mudança aplicada.')
  let lock=pending
  pushing=true;clearTimeout(delay)
  try{
   let r=await api('save',{rev,data:combined})
   if(!ready||JSON.stringify(db)!==lock.base||lock.owner!==me.code){warning('Alteração simultânea. Compare as cópias novamente.');return}
   ls.setItem(KEY,JSON.stringify(combined));ls.setItem(KEY+'rev',r.rev);ls.removeItem(KEY+'dirty');pending=null;location.reload()
  }finally{pushing=false}
 })
})()
