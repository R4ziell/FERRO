'use strict'
const sessionKey='ferro.session.21',signedOutKey='ferro.signedout.21'
const inviteHash=typeof location==='undefined'?'':new URLSearchParams(location.hash.slice(1)).get('convite')||''
let sessionToken=Mobile.native?'':localStorage.getItem(sessionKey)||''
function accessForm(mode='login'){
 const bind=mode==='bind',join=mode==='register',reset=mode==='reset'
 const title=bind?'Ativar acesso por e-mail':join?'Usar meu convite':reset?'Recuperar senha':'Entrar no Ferro'
 let content='<form id="credentials" data-mode="'+mode+'"><label>E-mail<input type="email" autocomplete="username" name="mail" required maxlength="254" '+(bind?'readonly value="'+e(me.mail)+'"':'')+'></label>'+
 (join?'<label>Código do convite<input name="ticket" value="'+e(inviteHash)+'" required maxlength="40"></label><label>Verificação recebida por e-mail<input name="pin" autocomplete="one-time-code" required maxlength="22"></label><small>Peça ao dono que envie o código separado para o e-mail convidado.</small>':'')+
 (reset?'<label>Chave pessoal de recuperação<input name="rescue" required maxlength="56" autocomplete="off"></label>':'')+
 '<label>'+(mode==='login'?'Senha':'Nova senha')+'<input type="password" name="pass" autocomplete="'+(mode==='login'?'current':'new')+'-password" minlength="12" maxlength="128" placeholder="12 a 128 caracteres" required></label>'+
 '<label class="checkLine"><input type="checkbox" id="seePass"> Mostrar senha</label>'+
 (join?'<details><summary>Privacidade e armazenamento</summary>'+privacy+'</details><label class="checkLine"><input type="checkbox" name="consent" required> Concordo com o armazenamento dos meus dados de treino.</label>':'')+
 '<div role="alert" id="accessError"></div><button class="primary full">'+title+'</button></form>'
 if(bind)return pop(title,'<p>Mantenha teu histórico, tuas fichas e permissões. A conta atual já confirmou este e-mail pelo ChatGPT.</p>'+content)
 gate('<div class="access">'+content+'<div class="authLinks">'+(join||reset?action('auth','Voltar ao login','login'):action('auth','Tenho convite','register')+action('auth','Esqueci a senha','reset'))+'</div>'+(Mobile.native?'<a target="_blank" rel="noopener" href="'+Mobile.base+'">Conta ChatGPT? Ative o login por e-mail em Perfil no site e volte ao app.</a>':'<a href="/signin-with-chatgpt?return_to=%2F" id="legacyLogin" target="_top">Já usava o Ferro? Entrar com ChatGPT</a>')+'<small>O cadastro novo exige convite. Não precisa de assinatura.</small>'+action('share','Compartilhar o Ferro')+'</div>')
}
async function passwordProof(password,mail){
 if(!crypto.subtle&&Mobile.platform==='ios')return (await Mobile.call('passwordProof',{password,mail})).key
 let bytes=new TextEncoder()
 let key=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveBits'])
 let raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes.encode('ferro-2.1:'+mail),hash:'SHA-256',iterations:600000},key,256)
 return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')
}
function reloadAccess(){history.replaceState(null,'','/');location.reload()}
function finishAccess(key){
 if(!key)return reloadAccess()
 let panel='<p>Guarde esta chave fora do app. Ela só aparece agora e permite trocar a senha sem e-mail. Não envie nem ao administrador.</p><textarea readonly id="rescue">'+e(key)+'</textarea>'+action('copyField','Copiar chave','rescue')+btn('finishAccess','Guardei a chave, continuar','','primary full')
 if(!ready)gate('<h2>Chave de recuperação</h2>'+panel)
 else pop('Chave de recuperação',panel)
}
document.addEventListener('change',ev=>{if(ev.target.id==='seePass')$('#credentials').elements.pass.type=ev.target.checked?'text':'password'})
document.addEventListener('submit',async ev=>{
 let f=ev.target
 if(!['credentials','inviting'].includes(f.id))return
 ev.preventDefault()
 let p=Object.fromEntries(new FormData(f)),mail=p.mail.trim().toLowerCase(),submit=f.querySelector('button.primary')
 submit.disabled=true
 try{
  if(f.id==='inviting'){
   let result=await api('adminInvite',{mail,days:+p.days})
   const url=link+'/#convite='+result.ticket,body='Código de verificação do Ferro para '+mail+'\n\n'+result.pin+'\n\nUse junto com o convite. Não encaminhe este e-mail.'
   pop('Convite criado','<p>Para '+e(mail)+' · válido por '+Number(p.days)+' dias. Guarde os códigos antes de sair. Só aparecem uma vez.</p><h3>1. Envie o convite</h3><input readonly id="inviteLink" value="'+url+'">'+action('copyField','Copiar link','inviteLink')+'<input readonly id="inviteCode" value="'+result.ticket+'">'+action('copyField','Copiar código','inviteCode')+'<a class="enter secondary" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text='+encodeURIComponent('Teu convite pessoal do FERRO — '+url)+'">Compartilhar no WhatsApp</a><h3>2. Confirme o e-mail</h3><p>Envie o segundo código exclusivamente ao e-mail acima. O envio é manual. Nunca mande este código pelo WhatsApp.</p><a class="enter primary" href="mailto:'+encodeURIComponent(mail)+'?subject=FERRO%20%E2%80%94%20verifica%C3%A7%C3%A3o&body='+encodeURIComponent(body)+'">Preparar e-mail de verificação</a><details><summary>Prefiro enviar pelo webmail</summary><input readonly id="mailPin" value="'+result.pin+'">'+action('copyField','Copiar verificação','mailPin')+'</details>'+action('stats','Voltar à administração'))
   return
  }
  let mode=f.dataset.mode
  if(p.pass.trim().length<12)throw Error('weak')
  let result=await api(mode,{mail,key:await passwordProof(p.pass,mail),ticket:p.ticket,pin:p.pin,rescue:p.rescue,consent:!!p.consent})
  await Mobile.store(result.session);sessionToken=result.session;localStorage.removeItem(signedOutKey)
  if(result.rescue){me.linked=true;me.independent=true}
  f.reset()
  finishAccess(result.rescue)
 }catch(x){
   let m=({weak:'Use pelo menos 12 caracteres.',400:'Confira o e-mail e os campos.',401:'Confira o e-mail, a senha ou a chave de recuperação.',403:'Convite, verificação ou e-mail inválido, vencido ou já utilizado.',409:'Já existe um perfil para esse e-mail.',423:'Acesso suspenso. Fale com o responsável pelo Ferro.',429:'Muitas tentativas. Aguarde 15 minutos.'})[x.message]||'Não foi possível concluir. Confira a conexão.'
   if(f.id==='credentials')$('#accessError').textContent=m;else err(m)
 }finally{submit.disabled=false}
})
async function adminPanel(){
 const {users,tickets}=await api('adminList')
 const person=u=>u.mail||'Perfil anterior · '+u.code.slice(0,6),active=users.filter(u=>u.seen>Date.now()-604800000&&!u.suspended)
 pop('Administração',Iron.menu('review','Comunidade, uso e moderação')+'<p>'+users.length+(users.length===1?' perfil':' perfis')+' · '+active.length+(active.length===1?' ativo':' ativos')+' nos últimos 7 dias</p><form id="inviting"><label>E-mail do convidado<input type="email" name="mail" required></label><label>Validade em dias<input type="number" min="1" max="90" value="7" name="days" required></label><button class="primary full">Criar convite</button></form><h3>Convites</h3>'+tickets.map(t=>{
  let state=t.used?'Aceito':t.canceled?'Revogado':t.deadline<Date.now()?'Expirado':'Pendente'
  return '<div class="row"><b>'+e(t.mail)+'</b><small>'+state+' · '+new Date(t.used||t.deadline).toLocaleString('pt-BR')+'</small>'+(state==='Pendente'?action('manage','Revogar convite','Cancel:'+t.id):'')+'</div>'
 }).join('')+'<h3>Atletas</h3>'+users.map(u=>'<div class="row"><b>'+e(person(u))+'</b><small>'+(u.suspended?'Suspenso':u.linked?'E-mail ativo':'Acesso anterior')+'</small>'+(u.code===me.code?'Proprietário':'<div class="clubActions">'+action('manage',u.suspended?'Reativar':'Suspender',(u.suspended?'Enable:':'Suspend:')+u.code)+action('manage','Revogar sessões','Revoke:'+u.code)+action('askRemove','Excluir perfil',u.code)+'</div>')+'</div>').join(''),true)
}
document.addEventListener('click',async ev=>{
 if(ev.target.closest('#legacyLogin'))localStorage.removeItem(signedOutKey)
 let t=ev.target.closest('button[data-a]');if(!t)return
 let {a,v}=t.dataset
 try{
  if(a==='auth')return accessForm(v)
  if(a==='finishAccess')return reloadAccess()
  if(a==='copyField'){let input=$('#'+v);input.select();await navigator.clipboard.writeText(input.value);t.textContent='Copiado';return}
  if(!ready||!me.admin)return
  if(a==='askRemove')return confirmBox('Excluir conta?', 'Todos os dados deste perfil serão apagados, inclusive treinos, fotos e diário. Não há como desfazer.','manage','Excluir definitivamente',true,'Remove:'+v)
  if(a==='manage'){
    let [cmd,target]=v.split(':')
    await api('admin'+cmd,{target,confirm:cmd==='Remove'?target:undefined})
    return await adminPanel()
  }
 }catch{flash('Não foi possível concluir a ação.')}
})
function accessButtons(){return (!me.linked&&me.mail?btn('auth','Ativar login por e-mail','','primary full','bind'):'')+(me.admin?action('stats','Administração'):'')}
