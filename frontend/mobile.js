'use strict'
// Apenas a ponte instalada pelo Capacitor. A versão web conserva o login hospedado.
const Mobile=(()=>{
 // O contêiner de desenvolvimento carrega a PWA local sem o plugin Ferro original.
 const localWeb=location.protocol==='http:'&&location.hostname==='127.0.0.1'
 const cap=window.Capacitor,native=!localWeb&&!!cap?.isNativePlatform?.(),platform=native?cap.getPlatform():'web'
 const call=(method,opts={},plugin='Ferro')=>cap.nativePromise(plugin,method,opts)
 const base='https://ferro-treino-rz.danieljuniorsap.chatgpt.site'
 let vault={},audio
 async function init(){
  if(!native)return
  document.body.classList.add('isApp')
  localStorage.removeItem(sessionKey)
  vault=JSON.parse((await call('loadSecret')).value||'{}')
  sessionToken=vault.token||''
  if(!sessionToken||vault.device!==deviceID||Date.now()>=vault.until)await clear()
 }
 async function store(token,owner){
  if(!native){ls.setItem(sessionKey,token);return}
  let next={token,device:deviceID,owner,until:vault.token===token?vault.until:Date.now()+30*86400000}
  await call('saveSecret',{value:JSON.stringify(next)});vault=next
 }
 async function clear(){
  sessionToken='';ls.removeItem(sessionKey)
  vault={}
  if(native){await call('saveSecret',{value:''});await tasks;await call('cancel',{notifications:[3186,3187,4101,4102].map(id=>({id}))},'LocalNotifications').catch(()=>{})}
 }
 async function request(op,opts){
  if(!native)return fetch('/api/'+op,opts)
  if(!/^[a-zA-Z]+$/.test(op))throw Error('403')
  const {status,data}=await call('request',{url:base+'/api/mobile/'+op,method:'POST',headers:{...opts.headers,Origin:platform==='ios'?'capacitor://localhost':'https://localhost'},data:JSON.parse(opts.body),disableRedirects:true,connectTimeout:12000,readTimeout:25000,responseType:'json'},'CapacitorHttp')
  if(!data||typeof data!=='object')throw Error('unexpected')
  return {ok:status===200,status,json:()=>data}
 }
 function soundReady(){
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}
 }
 function feedback(){
  if(!db.iron?.noHaptic){if(native)call('notification',{type:'SUCCESS'},'Haptics').catch(()=>{})
  else navigator.vibrate?.([140,80,140])}
  try{if(db.iron?.mute||!audio||audio.state!=='running')return
   let o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination)
   o.frequency.value=790;g.gain.setValueAtTime(.15,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.45);o.start();o.stop(audio.currentTime+.48)
  }catch{}
 }
 async function alerts(){
  if(!native)return
  let p=await call('requestPermissions',{},'LocalNotifications')
  if(p.display!=='granted')flash('Avisos desativados. Libere nas configurações do aparelho.')
 }
 let tasks=Promise.resolve()
 function alarm(id,at){
  if(!native)return
  tasks=tasks.then(async()=>{
   await call('cancel',{notifications:[{id}]},'LocalNotifications')
   if(at>Date.now()+300&&Forge.timerAllowed(at)&&(await call('checkPermissions',{},'LocalNotifications')).display==='granted')
    await call('schedule',{notifications:[{id,title:'FERRO',body:'Tempo concluído.',schedule:{at:new Date(at).toISOString(),allowWhileIdle:true}}]},'LocalNotifications')
  }).catch(()=>{})
 }
 async function share(canvas){
  if(native){
   const path='ferro-'+Date.now()+'.png'
   const file=await call('writeFile',{path,directory:'CACHE',data:canvas.toDataURL().split(',')[1]},'Filesystem')
   try{await call('share',{files:[file.uri],dialogTitle:'Compartilhar atividade'},'Share')}finally{setTimeout(()=>call('deleteFile',{path,directory:'CACHE'},'Filesystem').catch(()=>{}),90000)}
  }else{
   let blob=await new Promise(r=>canvas.toBlob(r)),file=new File([blob],'ferro.png',{type:'image/png'})
   if(navigator.canShare?.({files:[file]}))return navigator.share({files:[file]})
   let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
  }
 }
 return {native,platform,request,init,store,clear,call,base,offlineOwner:()=>vault.token===sessionToken&&vault.until>Date.now()?vault.owner:null,feedback,soundReady,alarm,alerts,share}
})()
