'use strict'
const deviceKey='ferro-install-6'
const deviceID=localStorage.getItem(deviceKey)||uid()
localStorage.setItem(deviceKey,deviceID)
const deviceLabel=/iPhone|iPad/.test(navigator.userAgent)?'iOS':/Android/.test(navigator.userAgent)?'Android':/Windows/.test(navigator.userAgent)?'Windows':/Macintosh/.test(navigator.userAgent)?'Mac':'Navegador'
const continuityKey='ferro-session-tab'
let offlineLaunch=false,checking=false,locked=false
function freezeApp(){
 if(locked)return
 locked=true;const finishExit=Activity.exit().catch(()=>{});ready=false
 clearTimeout(delay)
 sessionStorage.removeItem(continuityKey)
 document.body.classList.add('gate')
 modal.close()
 main.innerHTML='';$('#rest').innerHTML='';$('#tools').innerHTML='';warning('')
 finishExit.finally(()=>location.reload())
}
async function refreshAccount(){
 if(!ready||locked||checking||document.hidden||!navigator.onLine)return
 checking=true
 try{
   let ver=await api('check')
   if(ver.code!==me.code)return freezeApp()
   offlineLaunch=false
   if(ls.getItem(KEY+'dirty'))return push()
   if(ver.rev>revision&&!pushing){
     if(modal.open||document.activeElement?.matches('input,textarea,select'))return warning('Há dados novos. Feche o editor para atualizar.')
     let remote=await api('open')
     if(remote.code!==me.code)return freezeApp()
     if(ls.getItem(KEY+'dirty')||pushing||modal.open)return
     let next=JSON.parse(remote.payload)
     if(!verify(next))return warning('Dados novos incompatíveis. A cópia local foi mantida.')
     db=next;Forge.refresh(null,true);revision=remote.rev
     Alerts.sync().catch(()=>{});restoreCoach()
     ls.setItem(KEY,JSON.stringify(db));ls.setItem(KEY+'rev',revision)
     warning('');render();flash('Atualizado de outro aparelho')
   }
   Forge.poll()
 }catch(x){if(['401','403','423'].includes(x.message))freezeApp()}
 finally{checking=false}
}
function restoreCoach(){
 if(!db.coach)return
 ls.setItem(fiscalKey,JSON.stringify({tone:db.coach.tone,notes:db.coach.notes,since:db.coach.since,alerts:fiscal.alerts,privateText:db.personal?.config?.hide??fiscal.privateText}))
 fiscal=readFiscal()
}
async function sessionsPanel(){
 const rows=await api('devices')
 pop('Aparelhos conectados','<p>A pausa bloqueia o acesso do Ferro ao servidor naquele navegador na próxima conexão. O login com e-mail precisa de nova autenticação após a revogação da sessão. Cópias offline podem permanecer no aparelho.</p>'+rows.map(d=>'<div class="row"><b>'+e(d.label)+(d.device===deviceID?' · aqui':'')+'</b><small>'+e(new Date(d.touched).toLocaleString('pt-BR'))+'</small>'+(d.device===deviceID?'':action('pauseDevice','Pausar',d.device))+'</div>').join('')+action('leave','Sair neste aparelho'))
}
async function notifyUser(text){
 if(!fiscal.alerts||!ready||muted()||quiet(settings())||window.Notification?.permission!=='granted')return
 let opts={body:fiscal.privateText?'Tem uma pendência no Ferro.':text,icon:'/icon192.png',tag:'ferro-'+day(),badge:'/icon192.png'}
 try{
   let sw=await navigator.serviceWorker?.getRegistration()
   if(sw?.showNotification)return await sw.showNotification('FERRO',opts)
   new Notification('FERRO',opts)
 }catch{flash('O aparelho não aceitou o aviso.')}
}
let photos=[],localPhotos=[]
async function photoBox(){
 let local=JSON.parse(ls.getItem(KEY+'pics')||'[]')
 localPhotos=local.map((p,i)=>({id:'local'+i,stamp:p.date,picture:p.src,local:true}))
 photos=[...await api('photos'),...localPhotos].sort((a,b)=>b.stamp.localeCompare(a.stamp))
 let select=slot=>'<label>Foto '+(slot+1)+'<select id="date'+slot+'">'+photos.map((p,i)=>'<option value="'+i+'" '+(slot===i?'selected':'')+'>'+e(stamp(p.stamp,{dateStyle:'short'}))+' · '+(i+1)+(p.local?' local':'')+'</option>').join('')+'</select><img class="shot" alt="Foto selecionada" id="shot'+slot+'"></label>'
 pop('Fotos de evolução','<p>Área privada. Só tua conta acessa as fotos pelo app. A hospedagem e o proprietário têm acesso técnico. Fotos novas são comprimidas, enviadas à conta e excluídas separadamente do backup JSON.</p><label>Data<input id="photoDay" type="date" value="'+day()+'" max="'+day()+'"></label><label>Selecionar foto<input id="picFile" type="file" accept="image/*"></label>'+action('savePic','Enviar foto à conta')+(photos.length?'<h3>Comparar períodos</h3><div class="pair">'+select(0)+(photos.length>1?select(1):'')+'</div>'+action('deletePic','Excluir foto 1'):'')+'<small>Até 48 fotos por perfil.</small>',true)
 for(let i=0;i<Math.min(photos.length,2);i++){
   let dropdown=$('#date'+i),img=$('#shot'+i)
   dropdown.onchange=async()=>{
     let p=photos[+dropdown.value];img.removeAttribute('src')
     try{let row=p.local?p:await api('photo',{id:p.id});if(p===photos[+dropdown.value]&&row.picture.startsWith('data:image/jpeg;base64,'))img.src=row.picture}
     catch{flash('Falha ao carregar a foto')}
   }
   dropdown.onchange()
 }
}
async function uploadPhoto(){
 let file=$('#picFile').files[0],stamp=$('#photoDay').value
 if(!file||!stamp||stamp>day())return err('Confira a data e escolha uma foto.')
 if(file.size>12000000||!['image/jpeg','image/png','image/webp','image/heic','image/heif'].includes(file.type))return err('Escolha uma foto de até 12 MB.')
 let img=await createImageBitmap(file),canvas=document.createElement('canvas'),picture
 for(let size of [1080,800,580]){
   let ratio=Math.min(1,size/Math.max(img.width,img.height));canvas.width=img.width*ratio;canvas.height=img.height*ratio
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
   picture=canvas.toDataURL('image/jpeg',.78)
   if(picture.length<450000)break
 }
 img.close()
 await api('photoAdd',{picture,stamp})
 return photoBox()
}
async function leaveAccount(){
 if(ls.getItem(KEY+'dirty')){
   await push()
   if(ls.getItem(KEY+'dirty'))return err('Alterações pendentes. Sincronize ou exporte um backup antes de sair.')
 }
 await Activity.exit();await api('logout');await Alerts.clearBanners();ls.setItem(signedOutKey,'1');await Mobile.clear()
 sessionStorage.removeItem(continuityKey)
 for(let k of Object.keys(ls))if(k.startsWith(KEY)&&k!==KEY+'migrated'&&k!==KEY+'pics')ls.removeItem(k)
 ls.setItem('ferro-exit-'+me.code,String(Date.now()))
 location.assign(me.independent?'/#entrar':'/signout-with-chatgpt?return_to=%2F');if(me.independent)location.reload()
}
addEventListener('storage',ev=>{if(ready&&(ev.key==='ferro-exit-'+me.code||ev.key===sessionKey&&ev.newValue!==sessionToken))freezeApp()})
