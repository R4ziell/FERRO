'use strict'
// As preferências pertencem à conta. A autorização de entrega pertence a esta instalação.
const Alerts=(()=>{
 const {on,b,bar,menu,sel,val,pref}=Iron
 const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo'
 const settings=()=>pref().notifications??={}
 const current=()=>ready&&me.code
 const pace={hour:'Até um por hora',day:'Até um a cada 24 horas',each:'Até um por minuto'}
 const ios=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 const needsIcon=()=>ios()&&!navigator.standalone&&!window.matchMedia?.('(display-mode: standalone)').matches
 const supported=()=>!Mobile.native&&window.isSecureContext&&'Notification'in window&&'PushManager'in window&&'serviceWorker'in navigator
 const apiPush=(action,data={})=>api('push',{action,...data})
 const marker=()=>KEY+'push32'
 const remember=on=>{if(on)ls.setItem(marker(),'1');else ls.removeItem(marker())}
 const enabled=()=>!!(current()&&!ls.getItem(KEY+'alertsPaused')&&ls.getItem(marker())&&settings().device&&settings().freq!=='off')
 const manage=()=>menu('deliver','Avisos com o app fechado')
 const ttl=(p,ms=8000)=>Promise.race([p,new Promise((_,fail)=>setTimeout(()=>fail(Error('timeout')),ms))])
 const registration=()=>ttl(navigator.serviceWorker.ready)
 let reg,state,sub,activating=false,opening=false
 const details=()=>'<p>Na tela bloqueada aparece só “Há novidades na tua central.” Toque para abrir o Ferro. A entrega usa a conexão do aparelho.</p><p>Inclui parcerias, seguidores, respostas, curtidas e convites para desafios. Escolha as categorias e o intervalo de silêncio nas preferências. O Fiscal e os cronômetros têm controles próprios.</p>'
 const info=()=>'<p>Silêncio das '+e(settings().from||'22:00')+' às '+e(settings().to||'08:00')+' · '+e(zone())+'. Horários iguais desativam o silêncio.</p>'
 const back=()=>bar(b('prefs','Preferências'),b('inbox','Voltar aos avisos'))
 const body=html=>pop('Avisos no aparelho',html+back())
 const tip=s=>{const t=$('#feDelivery');if(t)t.textContent=s;else flash(s)}
 const describe=()=>state.pending&&state.stale?'O teste expirou sem confirmação. Toque para testar de novo.':state.failed?'O último envio falhou. Tente o teste de novo.':state.pending?'À espera da confirmação deste aparelho.':state.active&&state.matched?enabled()?'Entrega confirmada neste aparelho.':'Novidades em pausa.':state.matched?'Recebimento ainda não confirmado.':'Desativados neste aparelho.'
 const delayControl=()=>sel('pushPace','Limite de novidades no aparelho',pace,settings().freq in pace?settings().freq:'hour')
 const options=()=>({...settings(),device:true,freq:val('pushPace')||'hour'})
 const apply=p=>{Object.assign(settings(),p);save()}
 const message=m=>({'429':'Aguarde um minuto antes de testar outra vez.','403':'Entre de novo para ativar neste aparelho.','409':'Esta assinatura já está em uso ou há muitos aparelhos. Desative no perfil anterior e tente de novo.','503':'O servidor de avisos ainda não está disponível.','400':'Este serviço de entrega não é compatível. Tente outro navegador atualizado.'})[m]||'Não consegui confirmar. Confira a conexão e tente novamente.'
 async function deliver(){
  if(Mobile.native)return nativePanel()
  if(needsIcon())return body('<h3>Instale o Ferro no iPhone ou iPad</h3><p>No Safari, abra Compartilhar → Adicionar à Tela de Início. Abra pelo ícone, entre e volte aqui para ativar. Requer iOS ou iPadOS 16.4 ou posterior.</p>')
  if(!supported())return body('<p>Este navegador não oferece os recursos necessários. Use um navegador atualizado com notificações permitidas. A central continua disponível no app.</p>')
  const owner=current()
  body('<p id="feDelivery" role="status">Conferindo este aparelho…</p>')
  try{
   reg=await registration();sub=await reg.pushManager.getSubscription()
   state=await apiPush('status',{endpoint:sub?.endpoint})
   if(current()!==owner||!$('#feDelivery'))return
   remember(state.active&&state.matched&&Notification.permission==='granted')
   const denied=Notification.permission==='denied'
   body('<section class="feSignal"><small>FERRO / AVISOS</small><h3 id="feDelivery" role="status">'+(denied?'Permissão bloqueada pelo sistema.':describe())+'</h3>'+details()+info()+
    (denied?'<p>Habilite as notificações do Ferro nos ajustes do aparelho ou do navegador. Volte e confira o estado.</p>':delayControl()+'<p>Ao ativar, o Ferro salva a assinatura deste navegador e envia um teste imediato, inclusive durante o silêncio. O serviço de notificações do aparelho recebe uma mensagem cifrada. Você pode desativar aqui.</p>'+b('pushEnable',state.matched?'Salvar e testar agora':'Ativar e testar agora','','primary full'))+
    bar(b('deliver','Conferir estado'),sub||state.active||state.pending?b('pushOff','Desativar neste aparelho'):'')+'</section>')
  }catch(x){tip(message(x.message))}
 }
 async function checkReceipt(owner){
  const next=await apiPush('status',{endpoint:sub?.endpoint})
  if(current()!==owner)return
  state=next
  remember(next.active&&next.matched)
  if($('#feDelivery'))tip(describe())
 }
 on('deliver',deliver)
 on('pushEnable',async()=>{
  const owner=current(),p=options()
  if(activating||!owner)return
  activating=true
  try{
   // A primeira chamada precisa vir diretamente do toque (inclusive no Safari).
   const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission()
   if(permission!=='granted')return tip('Permissão não concedida. Confira os ajustes de notificações do aparelho.')
   const value=state.key.replace(/-/g,'+').replace(/_/g,'/')
   const key=Uint8Array.from(atob(value),c=>c.charCodeAt(0))
   if(sub?.options?.applicationServerKey){
    const previous=new Uint8Array(sub.options.applicationServerKey)
    if(previous.length!==key.length||previous.some((v,i)=>v!==key[i])){await sub.unsubscribe();sub=null}
   }
   sub??=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
   if(current()!==owner)return
   tip('Enviando teste…')
   const res=await apiPush('enable',{subscription:sub.toJSON(),zone:zone(),prefs:p})
   if(current()!==owner)return
   if(!res.accepted){
    if(res.expired){await sub.unsubscribe();sub=null;remember(false)}
    return tip(res.expired?'Assinatura expirada. Toque novamente para renovar.':'O serviço não aceitou o teste. Confira a conexão e tente de novo.')
   }
   ls.removeItem(KEY+'alertsPaused');apply(p);await deliver()
   for(let ms of [1200,2400,4800]){
    if(!$('#feDelivery')||!state.pending||current()!==owner)return
    await new Promise(resolve=>setTimeout(resolve,ms))
    if(current()===owner&&$('#feDelivery'))await checkReceipt(owner)
   }
  }catch(x){tip(x.name==='NotAllowedError'?'Autorize o Ferro nos ajustes de notificações e tente novamente.':message(x.message))}
  finally{activating=false}
 })
 on('pushOff',async()=>{
  const owner=current()
  try{
   await apiPush('disable')
   if(current()!==owner)return
   remember(false);ls.setItem(KEY+'alertsPaused','1')
   await sub?.unsubscribe().catch(()=>{})
   await clearBanners();await deliver()
  }catch(x){tip(message(x.message))}
 })
 async function clearBanners(){
  if(!supported())return
  try{const sw=await navigator.serviceWorker.getRegistration();for(let n of await sw?.getNotifications()||[])if(n.tag?.startsWith('ferro'))n.close()}catch{}
 }
 async function sync(){
  const owner=current()
  if(!owner)return
  if(Mobile.native)return syncNative()
  if(!navigator.onLine)return
  if(!supported())return
  try{
   const r=await registration(),s=await r.pushManager.getSubscription()
   if(owner!==current())return
   if(ls.getItem(KEY+'alertsPaused')||!s||Notification.permission!=='granted'){
    if(ls.getItem(marker())){await apiPush('disable');remember(false)}
    return
   }
   const result=await apiPush('renew',{zone:zone(),prefs:settings(),endpoint:s.endpoint})
   if(owner===current())remember(result.active)
  }catch(x){if(x.message==='404'&&owner===current())remember(false)}
 }
 function open(){
  if(!current()){opening=true;return}
  opening=false
  if(location.hash==='#avisos')history.replaceState(null,'','/')
  if(modal.open&&modal.querySelector('input,textarea,select'))return flash('Abra Avisos depois de fechar esta edição.')
  Forge.inbox()
 }
 function init(){
  if(opening||typeof location!=='undefined'&&location.hash==='#avisos')open()
  sync().catch(()=>{if(Mobile.native&&enabled()){remember(false);flash('Confira a atualização em segundo plano do aparelho.')}})
 }
 if(typeof navigator!=='undefined')navigator.serviceWorker?.addEventListener?.('message',ev=>{
  if(ev.data?.type==='ferro-open')open()
  if(ev.data?.type==='ferro-received'&&current()){
   if(ev.data.test&&$('#feDelivery'))checkReceipt(current()).catch(()=>{})
   else if(!document.hidden)Forge.poll(true)
  }
 })
 async function local(){
  try{
   const sw=await navigator.serviceWorker?.getRegistration()
   const options={body:'Há novidades na tua central.',icon:'/icon192.png',tag:'ferro-central',data:{central:true}}
   if(sw?.showNotification)await sw.showNotification('FERRO',options)
   else new Notification('FERRO',options).onclick=open
  }catch{}
 }
 async function nativePanel(){
  const android=Mobile.platform==='android'
  let p=await Mobile.call('checkPermissions',{},'LocalNotifications')
  body('<section class="feSignal"><h3 id="feDelivery" role="status">'+(p.display==='granted'?enabled()?'Consultas habilitadas neste aparelho.':'Permissão concedida. Consultas desativadas.':'Permissão necessária.')+'</h3>'+details()+info()+delayControl()+
  (android?'<p>O Android consulta o Ferro periodicamente quando há rede. O sistema decide o momento da consulta e pode adiá-la para economizar bateria.</p>':'<p>O iOS decide quando atualizar o app em segundo plano. Para receber avisos enviados na hora da interação, adicione o Ferro à Tela de Início pelo Safari e ative os avisos ali.</p>')+
  b('nativeEnable','Ativar consultas e testar','','primary full')+b('nativeOff','Desativar novidades neste aparelho','','secondary full')+'</section>')
 }
 async function syncNative(){
  const r=await Mobile.call('socialAlerts',{active:enabled(),owner:me.code,device:deviceID,seen:pref().readThrough||0})
  if(r?.open)open()
 }
 on('nativeEnable',async()=>{
  const p=options(),r=await Mobile.call('requestPermissions',{},'LocalNotifications')
  if(r.display!=='granted')return tip('Libere as notificações nos ajustes do aparelho.')
  ls.removeItem(KEY+'alertsPaused');apply(p);remember(true)
  try{
   await syncNative()
   await Mobile.call('schedule',{notifications:[{id:3186,title:'FERRO',body:'Teste de avisos do Ferro.',schedule:{at:new Date(Date.now()+2000).toISOString()}}]},'LocalNotifications')
   tip('Teste agendado. Confira os avisos do sistema.')
  }catch{remember(false);await syncNative().catch(()=>{});tip('Não foi possível ativar. Confira as notificações e a atualização em segundo plano nos ajustes do aparelho.')}
 })
 on('nativeOff',async()=>{
  remember(false);ls.setItem(KEY+'alertsPaused','1');await syncNative()
  Mobile.alarm(3186,0);Mobile.alarm(3187,0)
  tip('Novidades desativadas. Cronômetros e Fiscal têm controles próprios.')
 })
 if(Mobile.native)addEventListener('ferro-open',()=>{if(current())syncNative().catch(()=>{})})
 if(Mobile.native)window.Capacitor?.Plugins?.LocalNotifications?.addListener?.('localNotificationActionPerformed',x=>{if([3186,3187].includes(x.notification.id))open()})
 return {manage,init,sync,enabled,local,clearBanners}
})()
