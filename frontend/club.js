'use strict';
let customCycle=false,ready=false,me={},revision=0,pushing=false,delay,undoEx=[],dragIndex,old,peers=[],previewPlans
const link=Mobile.native?Mobile.base:location.origin,ls=localStorage
const action=(k,t,v='')=>btn(k,t,'','secondary',v),choices=(key,list,val)=>'<select name="'+key+'">'+list.map(n=>'<option '+(n===val?'selected':'')+'>'+e(n)+'</option>').join('')+'</select>'
const signin='<a class="primary enter" target="_top" href="/signin-with-chatgpt?return_to=%2F">Entrar ou criar conta com ChatGPT</a>'
const signout='<a class="enter secondary" target="_top" href="/signout-with-chatgpt?return_to=%2F">Sair do ChatGPT</a>'
const privacy='<p>A rota do cardio fica neste aparelho. Fotos de evolução, respostas e registros de recuperação ficam fora da Comunidade. O perfil social é opcional e pode ser excluído separadamente. O resumo da atividade, sem as coordenadas, sincroniza com a conta.</p><p>O Ferro guarda tua ficha, medidas e histórico neste navegador e na conta para sincronizar aparelhos. Ao criar o perfil, autorizo o armazenamento dos registros de treino para personalização e acompanhamento, incluindo as medidas, limitações físicas e fotos que eu escolher incluir. Esses campos são opcionais. A hospedagem e o proprietário têm acesso técnico ao banco. Outros atletas só recebem o que tu compartilhar. Não vendemos dados. Tu pode corrigir, exportar ou excluir a conta no perfil. Cópias já importadas por amigos ficam com eles. Os dados são mantidos até a exclusão da conta. Tu pode retirar o consentimento excluindo a conta. Backups e outros aparelhos precisam ser limpos separadamente. Use um aparelho privado.</p>'
async function api(op,params={}){
 let res=await Mobile.request(op,{method:'POST',headers:{'Content-Type':'application/json',...(sessionToken?{'X-Ferro-Session':sessionToken}:{})},body:JSON.stringify({code:me.code,device:deviceID,label:deviceLabel,...params}),cache:'no-store'})
 if([401,423].includes(res.status)&&!['register','login','reset','bind'].includes(op)){if(sessionToken&&(Mobile.native||ls.getItem(sessionKey)===sessionToken)){ls.setItem(signedOutKey,'1');await Mobile.clear()}if(ready)freezeApp()}
 if(!res.ok)throw Error(String(res.status))
 return res.json()
}
function queueCloud(){
 if(!ready||!me.code)return
 clearTimeout(ownerSyncTimer);if(me.admin)ownerSyncTimer=setTimeout(ownerSignal,1100);ls.setItem(KEY+'dirty','1');clearTimeout(delay);delay=setTimeout(push,450)
}
async function push(){
 if(!ready||!me.code||!navigator.onLine||pushing||!ls.getItem(KEY+'dirty'))return
 pushing=true;let snap=JSON.stringify(db)
 try{
 let r=await api('save',{data:db,rev:revision})
 ls.setItem(KEY+'rev',revision=r.rev)
 if(snap===JSON.stringify(db)&&ls.getItem(KEY)===snap){ls.removeItem(KEY+'dirty');if(me.admin){clearTimeout(ownerSyncTimer);ownerSyncTimer=setTimeout(ownerSignal,300)}}
 else setTimeout(push,500)
 warning('')
 }catch(x){
 Forge.report('sync');warning(x.message==='409'?'Conflito entre aparelhos. Abra Perfil e escolha Comparar cópias.':x.message==='413'?'Limite de sincronização atingido. Exporte um backup.':'Pendente de sincronização. O registro está neste aparelho.')
 }finally{pushing=false}
}
function gate(content){main.innerHTML='<section class="panel entrance"><div class="eyebrow">FERRO / DIÁRIO DE TREINO</div><h1>Tua ficha.<br>Teu ritmo.</h1>'+content+'</section>'}
async function boot(join=false){
 if(inviteHash&&!sessionToken&&!join)return accessForm('register')
 if(Mobile.native&&!sessionToken)return accessForm()
 if(typeof location!=='undefined'&&(location.hash==='#entrar'||ls.getItem(signedOutKey))&&!sessionToken&&!join){if(!inviteHash)history.replaceState(null,'','/');return accessForm(inviteHash?'register':'login')}
 try{me=await api(join==='resume'?'resume':join?'join':'open',join===true?{consent:true}:{})}
 catch(x){
   if(x.message==='401'){sessionStorage.removeItem(continuityKey);return accessForm(inviteHash?'register':'login')}
   if(Mobile.native&&x.message==='423'){accessForm();$('#accessError').textContent='Acesso suspenso ou sessão revogada.';return}
   if(x.message==='423'){sessionStorage.removeItem(continuityKey);return gate('<p>Este aparelho está pausado. Acesso suspenso ou sessão revogada. Se necessário, fale com o responsável.</p>'+action('auth','Login com e-mail','login')+action('resumeHere','Retomar conta anterior')+signout)}
   let recent=Mobile.native?Mobile.offlineOwner():sessionStorage.getItem(continuityKey)
   if((!navigator.onLine||Mobile.native&&!/^\d{3}$/.test(x.message))&&recent&&ls.getItem('ferro5-'+recent)){
     offlineLaunch=true;me={code:recent,rev:Number(ls.getItem('ferro5-'+recent+'rev'))}
     warning('Sem conexão. Os registros serão sincronizados quando a internet voltar.')
   }else return gate('<p>Conecte para confirmar tua identidade.</p>'+action('retry','Tentar novamente'))
 }
 if(inviteHash&&!me.code&&!me.admin)return accessForm('register');if(!me.code){sessionStorage.removeItem(continuityKey);return gate(privacy+btn('join','Concordar e criar meu perfil','','primary full')+signout)}
 if(Mobile.native&&!offlineLaunch)await Mobile.store(sessionToken,me.code)
 sessionStorage.setItem(continuityKey,me.code)
 KEY='ferro5-'+me.code;fiscalKey=KEY+'-fiscal'
 let local=ls.getItem(KEY),remote=me.payload,dirty=ls.getItem(KEY+'dirty')
 if(me.admin&&ls.getItem('ferro-app-v1')&&!ls.getItem(KEY+'migrated')){
 try{old=JSON.parse(ls.getItem('ferro-app-v1'));if(!verify(old))throw Error()}catch{old=null;warning('Cópia anterior preservada, mas não foi possível validar o formato.')}
 }
 revision=dirty?+(ls.getItem(KEY+'rev')||0):me.rev
 let raw=dirty&&local?local:remote||local
 if(raw){db=JSON.parse(raw);if(!verify(db))return gate('<p>Formato incompatível. Cópia preservada.</p>'+signout)}
 else if(old){db=old;ls.setItem(KEY+'migrated','1');ls.setItem(fiscalKey,ls.getItem('ferro-fiscal-v1')||'{}');old=null}
 for(let r of db.body||[]){r.ombros??='';r.panturrilha??=''}
 fiscal=readFiscal();restoreCoach();if(!raw&&ls.getItem(KEY+'migrated'))db.coach={tone:fiscal.tone,since:fiscal.since,notes:fiscal.notes}
 ls.setItem(KEY+'rev',revision);ready=true;const progressed=Forge.refresh(null,true);document.body.classList.remove('gate');render()
 if((!remote&&!offlineLaunch)||dirty||progressed)save();else ls.setItem(KEY,JSON.stringify(db))
 if(['legacy','rotate'].includes(Planner.kind())&&raw&&!old&&!dirty&&!db.active&&!computeDay(day()).trained&&F().current?.date!==day()&&!muted()&&F().planned!==day()&&computeDay(day()).code==='-'){F().planned=day();say('plan',nextPlan().name,series(nextPlan()));render()}
 ownerSignal();Activity.load().catch(()=>warning('Não foi possível restaurar o cardio local.'))
 Alerts.init();Forge.poll()
 if(old)legacy()
 else if(!raw&&!ls.getItem(KEY+'migrated'))Planner.modes(true)
 setInterval(()=>{if(ready&&(!document.hidden||!db.pref?.eco))tick()},800)
 setInterval(()=>{if(ready&&!document.hidden){refreshFiscal();refreshAccount()}},30000)
 addEventListener('online',refreshAccount)
 addEventListener('pagehide',push)
 addEventListener('pageshow',ev=>{if(ev.persisted)location.reload()})
 document.addEventListener('visibilitychange',refreshAccount)
 addEventListener('focus',refreshAccount)

}
function legacy(){pop('Cópia do Ferro anterior','<p>'+old.history.length+' treinos registrados neste navegador. A importação substitui a ficha e o histórico atuais. Faça um backup primeiro.</p>'+action('download','Backup atual')+action('restoreOld','Importar cópia anterior'))}
const splits=routines
const gnames=Object.keys(groups)
function setup(){
 let p={...db.pref,nick:db.name,days:String(db.goal),tone:null},field=(k,t,fallback='',list)=>'<label>'+t+(list?choices(k,list,p[k]||fallback):'<input maxlength="100" name="'+k+'" value="'+e(p[k]??fallback)+'">')+'</label>'
 pop('Montar minha ficha','<form id="build"><p>Os dados físicos são opcionais. Tu pode editar tudo depois.</p><div class="pair">'+field('nick','Apelido',db.name)+field('days','Treinos por semana',String(db.goal),'1234567'.split(''))+field('split','Divisão','Upper/Lower',Object.keys(splits))+field('time','Minutos','45',['20','30','45','60','90'])+field('goal','Objetivo','Hipertrofia',['Hipertrofia','Força','Resistência'])+field('xp','Experiência','Iniciante',['Iniciante','Intermediário','Avançado'])+field('kit','Equipamentos','Academia',['Academia','Peso corporal','Halteres','Barra','Máquinas'])+field('focus','Prioridade','Equilíbrio',['Equilíbrio',...gnames])+field('age','Idade')+field('height','Altura (cm)')+field('weight','Peso (kg)')+field('target','Meta corporal')+field('kind','Cardio favorito','Caminhada',cardioKinds)+field('tone','Fiscal',({heavy:'Inferno',light:'Disciplinado',soft:'Tranquilo',brutal:'Brutal',off:'Desligado'})[fiscal.tone],['Tranquilo','Disciplinado','Brutal','Inferno','Desligado'])+'</div>'+field('fav','Favoritos separados por vírgula')+field('avoid','Excluir exercícios ou grupos por nome')+field('limit','Limitações · anotação para revisar com profissional')+'<small>Use o campo Excluir para filtrar a ficha. Limitações em texto livre não são interpretadas. Para liberar linguagem agressiva em Brutal ou Inferno, abra o sino e autorize o vocabulário.</small>'+['plain','eco'].map((k,i)=>'<label><input type="checkbox" name="'+k+'" '+(p[k]?'checked':'')+'> '+['Ocultar fotos','Economia de bateria'][i]+'</label>').join('')+'<button class="primary">Salvar perfil e revisar sugestão</button></form>',true)
}
document.addEventListener('submit',ev=>{
 if(ev.target.id!=='build')return
 ev.preventDefault()
 let p=Object.fromEntries(new FormData(ev.target));db.pref=p;db.name=p.nick.trim().slice(0,40)||'Atleta';db.goal=+p.days
 fiscal.tone=({Tranquilo:'soft',Disciplinado:'light',Brutal:'brutal',Inferno:'heavy',Desligado:'off'})[p.tone];writeFiscal();save();render()
 if(!splits[p.split]?.length){go('lift');draft={name:'',pic:0,ex:[freshEx()]};customCycle=true;return editor('plan',0)}
 previewPlans=generate(p)
 pop('Revisar ficha','<p>Perfil salvo. Confere os exercícios e intercala dias de descanso conforme tua recuperação. '+e(p.limit)+'</p>'+'<small>Ciclo de '+previewPlans.length+' fichas · meta de '+db.goal+' por semana. A organização dos dias fica em Minha semana.</small>'+previewPlans.map(t=>'<h3>'+e(t.name)+'</h3><p>'+t.ex.map(x=>e(x.name)+' · '+x.n+' × '+x.reps).join('<br>')+'</p>').join('')+(previewPlans.length<db.goal?'<p>Os filtros limitaram a quantidade de fichas. Revise antes de aplicar.</p>':'')+action('setup','Ajustar')+(previewPlans.length?action('apply','Usar ficha e arquivar atual'):''))
})
function clubBar(){
 return '<div class="club">'+[['setup','Montar ficha','edit'],['guide','Exercícios','layers'],['archives','Divisões','lift'],['cardio','Cardio · '+minutes()+' min','pulse'],['report','Desempenho','chart'],['friends','Parceiros','trophy'],[me.admin?'stats':'share',me.admin?'Convidar':'Compartilhar','plus']].map(([a,t,k])=>btn(a,t,k)).join('')+'</div>'+(Iron.pref().noFigures?'':dashboardFigures())
}
function accountBox(){
 pop('Conta e privacidade',accessButtons()+'<p>'+(ls.getItem(KEY+'dirty')?'Sincronização pendente':'Salvo · versão '+revision)+'</p>'+action('download','Backup JSON')+Iron.menu('privateCopy','Exportar dados pessoais')+action('csv','Exportar CSV')+action('pdf','Imprimir / PDF')+action('photos','Fotos de evolução')+action('devices','Aparelhos conectados')+(old?action('legacy','Cópia anterior'):'')+privacy+'<p>A exportação de cardio para Saúde ou Health Connect é opcional no app nativo. Sem app para relógio. A saída encerra a sessão neste aparelho.</p>'+action('refresh','Recarregar dados da nuvem')+action('erase','Excluir conta Ferro')+action('leave','Sair neste aparelho'))
}
function csv(){
 let rows=[['Data','Treino','Exercício','kg','Reps','RIR'],...db.history.flatMap(t=>t.ex.flatMap(x=>x.sets.map(s=>[t.date,t.name,x.name,s.kg,s.rep,s.rir])))]
 let a=document.createElement('a');a.download='ferro.csv';a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(s=>'"'+String(s).replace(/^([\s=+@-])/,"'$1").replaceAll('"','""')+'"').join(';')).join('\r\n')],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function guide(){
 pop('Guia de exercícios','<input id="findMove" placeholder="Buscar por nome"><div class="pair">'+choices('muscle',['Todos',...gnames])+choices('equip',['Equipamento','Acessórios','Máquinas','Barra','Halteres','Peso corporal'])+choices('difficulty',['Nível','Básico','Avançado'])+'</div><div id="movelist"></div>',true)
 function list(){
 let sel=k=>$('[name='+k+']'),filter=(k,v)=>!sel(k).selectedIndex||sel(k).value===v
 $('#movelist').innerHTML=gnames.flatMap((g,i)=>groups[g].filter(n=>filter('muscle',g)&&filter('equip',equip(n))&&filter('difficulty',level(n))&&ascii(n).includes(ascii($('#findMove').value))).map(describeMove)).join('')||'<p>Nenhum resultado</p>'
 }
 $('#findMove').oninput=list;$$('#modal select').forEach(s=>s.onchange=list);list()
}
const groupOf=n=>gnames.find(g=>groups[g].includes(n))||'Outros'
function totals(){
 let streak=0,byWeek=new Map()
 for(let t of db.history){let w=Iron.monday(t.date);byWeek.set(w,(byWeek.get(w)||0)+1)}
 for(let i=(byWeek.get(week(0)[0])||0)>=db.goal?0:-1;i>-520;i--){if((byWeek.get(week(i)[0])||0)<db.goal)break;streak++}
 let pr=0,latestPR='',seen=new Map()
 for(let t of [...db.history].reverse())for(let x of t.ex){
 if(x.sets.every(s=>s.warm))continue;let max=Math.max(...x.sets.filter(s=>!s.warm).map(s=>parse(s.kg)))
 if(seen.has(x.name)&&max>seen.get(x.name)){pr++;latestPR=t.date}
 seen.set(x.name,Math.max(max,seen.get(x.name)||0))
 }
 return {streak,pr,latestPR,n:db.history.filter(t=>week(0).includes(t.date)).length}
}
let proposals=[]
function report(period='7'){
 let all=db.history,h=all.filter(t=>t.date>=byDays(day(),1-Number(period||7))),{streak,pr}=totals()
 let badges=[['Primeiro Sangue',all.length],['Homem de Ferro',all.length>=50],['Centurião',all.length>=100],['Leg Day Survivor',all.some(t=>t.ex.every(x=>groupOf(x.name)==='Pernas'))],['Disciplina de Aço',streak>=4],['Quebra de Limites',pr]]
 let weights=(db.body||[]).filter(r=>r.peso&&week(0).includes(r.date)).map(r=>r.peso)
 proposals=[]
 let coach=db.plans.flatMap(p=>p.ex).filter((x,i,a)=>a.findIndex(y=>x.name===y.name)===i).map(x=>{
 let logs=all.map(t=>t.ex.find(y=>y.name===x.name)).filter(Boolean).map(y=>({...y,sets:y.sets.filter(z=>!z.warm)})).filter(y=>y.sets.length)
 if(!logs.length)return ''
 let max=y=>Math.max(...y.sets.map(s=>parse(s.kg))),kg=max(logs[0]),last=logs[0].sets,prev=logs[1]&&max(logs[1]),top=Math.max(...(x.reps.match(/\d+/g)||[0])),up=kg&&kg<9800&&top&&last.length>=x.n&&last.every(s=>parse(s.kg)===kg&&+s.rep>=top&&s.rir!==''&&+s.rir>=2),down=kg&&last.every(s=>s.rir==='0'&&+s.rep<parseInt(x.reps))
 let sensation=(db.iron?.feedback||[]).some(f=>f.date===day()&&Iron.mapping(x.name).flat().includes(f.i)&&(f.pain>=2&&f.pain<=4||f.tired))
 if(sensation)return '<p>'+escName(x)+' · Confira a recuperação antes de avaliar a carga.</p>'
 if(db.iron?.assist)return Iron.menu('exercise','Ver progressão · '+x.name,x.name)
 let info=up?'Topo da faixa com reserva. Testar +2%.':down?'Abaixo da meta sem reserva. Rever descanso e testar −5%.':kg<prev?'Carga caiu. Confira sono e recuperação antes de ajustar.':logs.length>=3&&logs.slice(0,3).every(y=>max(y)===kg)?'Carga estável em três sessões. Compare as repetições.':'Manter e registrar RIR para avaliar progressão.'
 let id=proposals.push({name:x.name,load:String(+(kg*(up?1.02:.95)).toFixed(2))})-1
 return '<p><b>'+escName(x)+'</b> · '+fmt(kg)+' kg '+(prev!=null?' / antes '+fmt(prev):'')+'<br>'+info+'</p>'+(up||down?action('propose','Usar '+proposals[id].load+' kg nas fichas',id):'')
 }).join('')
 pop('Desempenho','<div class="periods">'+action('report','Semana','7')+action('report','30 dias','30')+action('report','Ano · 365 d','365')+action('calendar','Calendário')+'</div>'+periodSummary(h,Number(period))+'<h3>Mapa muscular</h3>'+muscleMap(h)+'<h3>Regularidade</h3><p>'+streak+' semanas na meta · '+pr+' recordes de carga</p>'+(weights.length?'<p>Média desta semana · '+fmt(weights.reduce((s,n)=>s+n,0)/weights.length)+' kg</p>':'')+(Iron.pref().hide?'':Iron.menu('hall','Ver sala de conquistas'))+'<h3>Treinador</h3>'+checkTrend()+'<small>Séries planejadas por ciclo</small><p>'+planReview()+'</p>'+(coach||'<p>Salve um treino para receber sugestões.</p>'),true)
}
async function friends(){
 let [links,requests]=await Promise.all([api('friends'),Community.call('requests')])
 peers=links
 const pending=requests.list.map(x=>'<section class="fePost"><small>Pedido de parceria</small><h3>'+e(x.handle?'@'+x.handle:'Código iniciado por '+x.short)+'</h3>'+Iron.bar(Iron.b('answer','Aceitar','yes|'+x.item),Iron.b('answer','Recusar','no|'+x.item))+'</section>').join('')
 pop('Parceiros',action('groups','Grupos privados')+pending+'<p>Envie seu código a alguém de confiança ou adicione pelo código. Confirme de quem é o pedido antes de aceitar. Após o aceite, os dois podem enviar uma ficha ou um resumo. Cada envio atualiza só a categoria escolhida. O resumo inclui a contagem de treinos e recordes, sem cargas.</p><input readonly value="'+me.code+'">'+action('copyID','Copiar meu código')+'<hr><input id="peer" placeholder="Código do parceiro">'+action('connect','Adicionar') +peers.map(friendPanel).join(''))
}
document.addEventListener('click',async ev=>{
 let t=ev.target.closest('[data-a]');if(!t)return
 let {a,v}=t.dataset
 try{
 if(a==='share')return pop('Compartilhar o Ferro',(link===Mobile.base?'<img style="display:block;width:210px;max-width:100%;margin:auto" src="./share.svg">':'')+'<input readonly value="'+link+'">'+action('copyID','Copiar link','url'))
 if(a==='copyID'){await navigator.clipboard.writeText(v?link:me.code);return flash('Copiado')}
 if(!ready){if(a==='resumeHere')return await boot('resume');if(a==='join'){t.disabled=true;try{await boot(true)}finally{t.disabled=false}return}if(a==='retry')location.reload();if(a==='close')modal.close();return}
 let peer=peers[+v]?.peer
 switch(a){
 case 'account':return accountBox()
 case 'recovery':return pop('Pausar cobranças','<p>O Fiscal fica em silêncio até a data escolhida, inclusive. Retome a sequência quando estiver recuperado.</p><input type="date" min="'+day()+'" id="until" value="'+e(db.pauseUntil>=day()?db.pauseUntil:day())+'">'+action('pauseUntil','Confirmar pausa')+action('endPause','Encerrar pausa'))
 case 'pauseUntil':if(!$('#until').value||$('#until').value<day())return err('Escolha a data final');F().recover=true;db.pauseUntil=$('#until').value;return persist('Cobranças pausadas')
 case 'endPause':delete db.pauseUntil;return persist('Cobranças retomadas')
 case 'setup':return setup()
 case 'legacy':return legacy()
 case 'restoreOld':db=old;ls.setItem(fiscalKey,ls.getItem('ferro-fiscal-v1')||'{}');fiscal=readFiscal();writeFiscal();old=null;ls.setItem(KEY+'migrated','1');save();return go('home')
 case 'guide':return Atlas.catalog()
 case 'guideLegacy':return guide()
 case 'apply':return Planner.activate(previewPlans)
 case 'undoPlans':if(undoPlans){db.plans=undoPlans;undoPlans=null;chosen=null;return persist('Alteração desfeita')}return
 case 'archives':return Planner.programs()
 case 'undoEx':if(!undoEx.length)return flash('Nada a desfazer');draft.ex=undoEx.pop();return drawList()
 case 'report':return report(v||'7')
 case 'muscles':{let el=$('#mus'+v);el.open=!el.open;return}
 case 'monthBack':calendarOffset--;return calendar()
 case 'monthNext':calendarOffset++;return calendar()
 case 'calendar':calendarOffset=0;return calendar()
 case 'openCardioDay':journalType='cardio';return Activity.open(v)
 case 'propose':{undoPlans=structuredClone(db.plans);let q=proposals[+v];db.plans.flatMap(t=>t.ex).forEach(x=>{if(x.name===q.name)x.load=q.load});return persist('Carga planejada atualizada')}
 case 'csv':return csv()
 case 'pdf':pop('Relatório FERRO','<h3>'+e(db.name)+'</h3>'+db.history.map(t=>'<h3>'+e(t.date)+' · '+escName(t)+'</h3>'+t.ex.map(x=>'<p>'+escName(x)+' · '+x.sets.map(s=>e(s.kg)+' kg × '+e(s.rep)).join(' / ')+'</p>').join('')).join(''));return window.print()
 case 'devices':return await sessionsPanel()
 case 'pauseDevice':await api('revoke',{target:v});return await sessionsPanel()
 case 'leave':return await leaveAccount()
 case 'photos':return await photoBox()
 case 'savePic':t.disabled=true;try{return await uploadPhoto()}finally{t.disabled=false}
 case 'deletePic':return confirmBox('Remover foto?', 'A foto selecionada em Foto 1 será excluída.','deletePicOK','Excluir',true,photos[+$('#date0').value].id)
 case 'deletePicOK':{
   if(v.startsWith('local')){let pics=JSON.parse(ls.getItem(KEY+'pics'));pics.splice(+v.slice(5),1);ls.setItem(KEY+'pics',JSON.stringify(pics))}
   else await api('photoRemove',{id:v})
   return await photoBox()
 }
 case 'rmPhoto':{let pics=JSON.parse(ls.getItem(KEY+'pics'));pics.splice(+v,1);ls.setItem(KEY+'pics',JSON.stringify(pics));return photoBox()}
 case 'friends':return await friends()
 case 'groups':return await circles()
 case 'createGroup':case 'joinGroup':{
 let field=$('#groupField').value.trim();if(!field)return err('Digite o nome ou código.')
 await api(a,{title:field,invite:field,alias:db.name});return await circles()}
 case 'leaveGroup':return confirmBox('Sair do grupo?','Se tu criou o grupo, ele será encerrado para todos.','confirmLeave','Confirmar',true,v)
 case 'confirmLeave':await api('leaveGroup',{invite:v});return await circles()
 case 'shareGroup':case 'hideGroup':await api('shareGroup',{invite:v,summary:a==='hideGroup'?'':day()+' · '+totals().n+' / '+db.goal+' treinos na semana'});return await circles()
 case 'groupCopy':await navigator.clipboard.writeText(v);return flash('Convite copiado')
 case 'connect':await api('connect',{peer:$('#peer').value.trim()});return await friends()
 case 'unlink':await api('remove',{peer});return await friends()
 case 'sendPlans':case 'compare':case 'challenge':case 'react':case 'clearShared':{
 let {n,pr}=totals(),card=a==='clearShared'?{}:JSON.parse(peers[+v].sent||'{}')||{}
 if(a==='challenge')card.challenge=week(0)[0]
 if(a==='react')card.cheer=day()
 if(a==='compare')card.progress={date:day(),n,pr}
 if(a==='sendPlans')card.plans=db.plans.map(({name,pic,ex})=>({name,pic,ex:ex.map(({name,n,reps,wait})=>({name,n,reps,wait}))}))
 await api('send',{peer,card});await friends();return flash(a==='clearShared'?'Envios removidos':'Enviado')}
 case 'importPlans':{
 undoPlans=structuredClone(db.plans);let ps=JSON.parse(peers[+v].received).plans.map(({name,pic,ex})=>({id:uid(),name,pic,ex:ex.map(({name,n,reps,wait})=>({name,n,reps,wait}))}))
 if(!verify({...db,plans:ps}))return err('Formato inválido')
 db.plans.push(...ps);save();return go('lift')}
 case 'stats':return await adminPanel()
 case 'refresh':return confirmBox('Descartar alterações locais?','Exporte antes de continuar.','reloadCloud','Recarregar')
 case 'reloadCloud':if(pushing)return err('Aguarde a sincronização');ls.removeItem(KEY+'dirty');ls.removeItem(KEY);return location.reload()
 case 'erase':return confirmBox('Excluir conta?','Apaga os dados da nuvem e deste perfil neste aparelho. Cópias antigas e backups externos permanecem.','eraseNow','Excluir')
 case 'eraseNow':await api('delete');await Alerts.clearBanners();await Activity.exit(true);await Mobile.clear();sessionStorage.removeItem(continuityKey);ls.setItem('ferro-exit-'+me.code,String(Date.now()));for(let k of Object.keys(ls))if(k.startsWith(KEY))ls.removeItem(k);return location.reload()
 }
 }catch(x){let m=x.message==='404'?'Código não encontrado.':x.message==='413'?'Limite de armazenamento ou envio atingido.':x.message==='403'?'Confirme a conexão nos dois aparelhos.':'Ação indisponível. Confira a conexão e os dados.';if(modal.open)err(m);else flash(m)}
})
function drawList(){$('#workList').innerHTML=draft.ex.map((x,i)=>exerciseLine(x,i,false)).join('')}
document.addEventListener('dragstart',ev=>{let el=ev.target.closest('.exform');if(el){dragIndex=+el.dataset.index;ev.dataTransfer.setData('text/plain','')}})
document.addEventListener('dragover',ev=>{if(ev.target.closest('.exform'))ev.preventDefault()})
document.addEventListener('drop',ev=>{let el=ev.target.closest('.exform');if(el&&dragIndex!=null){ev.preventDefault();readDraft();undoEx.push(structuredClone(draft.ex));draft.ex.splice(+el.dataset.index,0,draft.ex.splice(dragIndex,1)[0]);dragIndex=null;drawList()}})
gate('<p>Abrindo o diário…</p>')
Mobile.init().then(()=>boot()).catch(()=>gate('Erro ao abrir. Os dados foram preservados.'+action('retry','Reabrir')))
if(!Mobile.native&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})

async function circles(){
 let rows=await api('groups')
 pop('Grupos privados','<p>Nome para criar ou código para entrar. Quem tiver o convite pode entrar e ver os apelidos e resumos enviados. Compartilhe só com pessoas de confiança.</p><input id="groupField" maxlength="45" placeholder="Nome ou código">'+action('createGroup','Criar grupo')+action('joinGroup','Entrar por código')+rows.map(g=>'<hr><h3>'+e(g.title)+'</h3>'+g.people.map(p=>'<p>'+e(p.alias)+' · '+e(p.summary||'Privado')+'</p>').join('')+action('groupCopy','Copiar convite',g.invite)+action('shareGroup','Publicar minha frequência',g.invite)+action('hideGroup','Ocultar frequência',g.invite)+action('leaveGroup',g.mine?'Encerrar grupo':'Sair',g.invite)).join(''))
}
