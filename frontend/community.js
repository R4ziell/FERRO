'use strict'
const Community=(()=>{
 const {on,b,bar,menu,sel,field,check,val,yes,fig,detail,pref,date,kg,work,sum}=Iron
 const call=(action,params={})=>api('community',{action,...params})
 const ta=(k,n,v='',max=500)=>`<label>${n}<textarea rows="4" id="i${k}" maxlength="${max}">${e(v)}</textarea></label>`
 const upload=(k,n)=>`<label>${n}<input type="file" id="i${k}" accept="image/jpeg,image/png,image/webp"></label>`
 const img=(src,cl='fePhoto')=>src&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(src)?`<img class="${cl}" alt="Imagem do perfil ou da publicação" loading="lazy" src="${src}">`:''
 const time=n=>new Date(n).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})
 const modes={private:'Só eu',friends:'Amigos mútuos',followers:'Seguidores',public:'Comunidade'}
 const nav=()=>bar(b('Community','Comunidade'),b('people','Pessoas'),b('contests','Desafios'),b('inbox','Avisos'))
 function register(keys){
  let s=pref().social??={};for(let k of keys)s[k]??=day()
  Forge.refresh();save()
 }
 async function jpg(k,max=1200,bytes=330000){
  const file=$('#i'+k)?.files[0];if(!file)return
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12000000)throw Error('413')
  const im=await createImageBitmap(file),can=document.createElement('canvas')
  try{
   for(let scale=Math.min(1,max/Math.max(im.width,im.height));scale>.004;scale*=.75){
    can.width=Math.max(1,Math.round(im.width*scale));can.height=Math.max(1,Math.round(im.height*scale))
    can.getContext('2d').drawImage(im,0,0,can.width,can.height)
    let data=can.toDataURL('image/jpeg',.8)
    if(data.length<bytes)return data
   }
   throw Error('413')
  }finally{im.close()}
 }
 function pins(a){
  if(pref().hide)return ''
  return '<div class="fePins">'+(a||[]).map(id=>Honor.items.find(t=>t.id===id)).filter(Boolean).map(t=>'<span>'+Honor.badge(t.id,t.rank)+'<small>'+e(t.title)+'</small></span>').join('')+'</div>'
 }
 const socialStats=()=>({title:Honor.progress().title+' · nível '+Honor.progress().level+' · '+Honor.progress().xp+' XP',stats:db.history.length+' treinos concluídos',calendar:db.history.slice(0,12).map(a=>date(a.date)).join(' · '),records:[...Iron.records().values()].filter(l=>l.length).slice(0,3).map(l=>l.at(-1).name+' '+Iron.show(l.at(-1))).join(' · ').slice(0,180)})
 async function setup(){
  let {actor}=await call('home'),p=actor?await call('profile'):{},d=JSON.parse(p.bio||'{}'),stats=socialStats()
  pop('Meu perfil social','<p>Opcional e separado da tua conta de treino. O @ pode ser encontrado por busca exata. No perfil privado, só amigos e seguidores aprovados veem os detalhes. Ao tornar público, as publicações para a Comunidade também ficam visíveis aos participantes.</p>'+field('handle','@ único · letras minúsculas, números e _',p.handle)+field('display','Nome de exibição',d.name)+ta('bio','Biografia',d.bio,180)+field('goals','Objetivo opcional',d.goals)+field('experience','Experiência',d.experience)+field('favorites','Exercícios favoritos',d.favorites)+upload('ava','Imagem de perfil')+check('dropAvatar','Remover foto atual')+upload('banner','Capa')+check('dropBanner','Remover capa atual')+check('private','Perfil privado',p.private!==0)+detail('Escolher o que exibir','<p>Uma cópia dos valores abaixo será salva no perfil. Para atualizar, salve novamente.</p>'+Object.entries({title:'Título e nível',stats:'Treinos',calendar:'Últimas datas de treino',records:'Marcas'}).map(([k,t])=>(k==='title'&&pref().hide||!stats[k])?'':check(k,t+' · '+stats[k],!!d[k])).join('')+(!pref().hide?check('pins','Insígnias equipadas',d.pins?.length)+pins(pref().pins):''))+check('adult','Tenho 18 anos ou mais')+check('consent','Autorizo exibir os dados selecionados conforme a visibilidade acima. Posso retirar o perfil quando quiser.')+b('setProfile','Salvar perfil','','primary full')+(actor?bar(b('preview','Prévia para desconhecidos'),b('export','Exportar dados sociais'),b('withdraw','Excluir perfil social')):''))
 }
 on('setup',setup)
 on('setProfile',async()=>{
  if(!yes('adult')||!yes('consent'))return err('A Comunidade exige maioridade e consentimento.')
  const handle=val('handle').toLowerCase().replace(/^@/,'')
  if(!/^[a-z0-9_]{3,24}$/.test(handle)||!val('display'))return err('Preencha o nome e um @ com 3 a 24 caracteres.')
  let data={name:val('display'),handle,adult:true,consent:true,private:yes('private'),dropAvatar:yes('dropAvatar'),dropBanner:yes('dropBanner'),avatar:await jpg('ava',180,31000),banner:await jpg('banner',880,146000),pins:yes('pins')?pref().pins:[]}
  for(let k of ['bio','goals','experience','favorites'])data[k]=val(k)
  for(let [k,s] of Object.entries(socialStats()))if(yes(k))data[k]=s
  await call('setup',data);register(['profile']);await profile('')
 })
 on('export',async()=>{let data=await call('download'),a=document.createElement('a');a.download='comunidade-ferro.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
 on('withdraw',async()=>{
  if(!confirm('Excluir perfil social, posts, comentários, bloqueios e participações sociais? Ficha e treinos serão mantidos.'))return
  await call('eraseProfile');await home()
 })
 const relation=(kind,t,h)=>b('relation',t,kind+'|'+h)
 async function profile(handle,preview=false){
  const p=await call('profile',{handle,preview}),d=JSON.parse(p.bio||'{}'),h=p.handle
  let controls=preview?bar(b('preview','Visitante','visitor'),b('preview','Seguidor','follower'),b('preview','Amigo','friend'),menu('setup','Voltar à edição')):p.mine?bar(b('setup','Editar perfil'),b('preview','Prévia pública')):bar(p.following||p.pending?relation('unfollow',p.pending?'Cancelar pedido':'Deixar de seguir',h):relation('follow',p.private?'Pedir para seguir':'Seguir',h),p.muted?relation('unmute','Reativar',h):relation('mute','Silenciar',h),relation('block','Bloquear',h),b('flag','Denunciar','profile|'+h))
  pop(preview?'Prévia · '+(preview==='friend'?'amigo sem seguir':preview==='follower'?'seguidor':'visitante'):'@'+h,(p.locked?'<p>@'+e(h)+' · Perfil privado</p>':img(p.banner,'feCover')+img(p.avatar,'feFace')+'<h2>'+e(d.name)+'</h2><small>@'+e(h)+' · '+(p.private?'Privado':'Público')+'</small>'+pins(d.pins)+fig([[p.fans,'Seguidores'],[p.follows,'Seguindo']])+['title','bio','favorites','experience','goals','stats','calendar','records'].map(k=>d[k]?'<p>'+e(d[k])+'</p>':'').join('')+(p.featured||[]).map(a=>preview?'<p>'+e(a.kind+' · '+a.caption)+'</p>':menu('thread','Fixado · '+a.kind+' '+a.caption.slice(0,40),a.id)).join('')+(preview?'':menu('author','Publicações',h)))+controls+nav())
 }
 on('profile',v=>profile(v));on('preview',v=>profile('',v||'visitor'))
 async function people(handle=''){
  if(!(await call('home')).actor)return home()
  const {list,blocks}=await call('people',{handle})
  pop('Pessoas',nav()+field('find','Buscar pelo @ exato',handle)+b('find','Buscar')+'<h3>Pedidos, conexões e sugestões</h3>'+list.map(x=>'<section class="fePost">'+bar(b('profile','@'+x.handle,x.handle),x.request?relation('approve','Aprovar',x.handle)+relation('deny','Recusar',x.handle):'',x.fan?relation('remove','Remover seguidor',x.handle):'')+'<small>'+[x.friend?'Amigo':'',x.following?'Seguindo':'',x.muted?'Silenciado':'',x.private?'Privado':'Público'].filter(Boolean).join(' · ')+'</small></section>').join('')+(!list.length?'<p>Sem perfis disponíveis. Confere o @ com teu amigo.</p>':'')+detail('Bloqueados',blocks.map(x=>relation('unblock','Desbloquear @'+x.handle,x.handle)).join('')||'Lista vazia.'))
 }
 on('people',()=>people());on('find',()=>people(val('find').toLowerCase().replace(/^@/,'')))
 on('relation',async v=>{
  let [kind,handle]=v.split('|')
  if(kind==='block'&&!confirm('Bloquear @'+handle+' e desfazer a amizade e os compartilhamentos diretos?'))return
  let r=await call('relation',{kind,handle})
  if(kind==='follow'&&!r.pending)register(['follow'])
  await people();flash(r.pending?'Pedido enviado':'Atualizado')
 })
 const tabs={discover:'Descobrir',following:'Seguindo',friends:'Amigos',saved:'Salvos',mine:'Meus'}
 let tab='discover',author='',cursor,view=0
 async function home(){
  const {actor,settings}=await call('home')
  if(!actor)return pop('Comunidade','<div class="feIntro"><small>FERRO / 03</small><h2>Treino é teu.<br>Compartilhar é escolha.</h2></div><p>Para maiores de 18 anos. A ficha, as medidas, o diário e a rota ficam fora do feed. Dá pra continuar treinando sem perfil social.</p>'+menu('setup','Criar perfil social')+menu('contests','Desafios pessoais')+action('friends','Amigos do Ferro')+'<p>'+e(settings.announcement||'')+'</p>')
  return feed('discover','',false,settings)
 }
 on('Community',home)
 const repr=p=>'<div class="feBy">'+img(p.avatar,'feAvatar')+'<div>'+b('profile','@'+p.handle,p.handle,'small')+'<small>'+e(p.kind+' · '+time(p.created)+' · '+modes[p.visibility])+'</small></div></div>'
 function publication(p,thread=false){
  let d=JSON.parse(p.bio),act=k=>p.id+'|'+(p[k]?'1':'0')
  return '<article class="fePost" id="post'+p.id+'">'+repr(p)+(!pref().hide?'<small>'+e(d.title||'')+'</small>'+pins(d.pins?.slice(0,1)):'')+'<h3>'+e(p.caption)+'</h3><p class="feText">'+e(p.body)+'</p>'+(p.photo?'<div>'+img(p.thumbnail,'feThumb')+b('photo','Ver imagem',p.id)+'</div>':'')+(thread?bar(p.mine?b('edit','Editar',p.id)+b('pinPost',p.pinned?'Desafixar':'Fixar no perfil',p.id)+b('delPost','Excluir',p.id):b('report','Denunciar',p.id),p.visibility==='public'?b('sharePost','Compartilhar texto',p.id):''):bar(b('like',(p.liked?'Descurtir':'Curtir')+' · '+p.likes,act('liked')),b('savePost',p.saved?'Retirar dos salvos':'Salvar',act('saved')),b('thread',p.comments?'Comentários':'Abrir',p.id)))+'</article>'
 }
 async function feed(k,h='',more=false,settings={}){
  let num=++view,res=await call('feed',{tab:k,handle:h,cursor:more?cursor:undefined})
  if(view!==num||!ready)return
  tab=k;author=h;let last=res.list.at(-1);cursor=last?[last.created,last.id]:null
  let out=res.list.map(x=>publication(x)).join('')+(res.more?menu('more','Carregar mais'):'')
  if(more){$('[data-a="femore"]')?.remove();$('#feFeed')?.insertAdjacentHTML('beforeend',out);return}
  pop('Comunidade',(settings.announcement?'<p>'+e(settings.announcement)+'</p>':'')+bar(b('compose','Publicar','','primary'),b('profile','Meu perfil'),b('people','Pessoas'),b('contests','Desafios'),b('inbox','Avisos'))+bar(...Object.entries(tabs).map(([t,n])=>b('feed',n,t,t===k?'primary':'secondary')))+(h?'<h3>@'+e(h)+'</h3>':'')+'<div id="feFeed">'+(out||'<p>Nada por aqui ainda. Procure um amigo em Pessoas ou compartilhe a primeira atividade.</p>')+'</div>',true)
 }
 on('feed',k=>feed(k));on('more',()=>feed(tab,author,true));on('author',h=>feed('author',h))
 on('photo',async(id,t)=>{let {picture}=await call('media',{post:id});if(picture)t.parentElement.innerHTML=img(picture)})
 for(let [key,op] of [['like','like'],['savePost','save']])on(key,async v=>{
  let [post,remove]=v.split('|'),y=modal.scrollTop
  await call(op,{post,remove:remove==='1'})
  if(op==='like'&&remove==='0')register(['react'])
  let el=$('#post'+post),button=el?.querySelector('[data-a="fe'+key+'"]')
  if(button){button.dataset.v=post+'|'+(remove==='1'?'0':'1');button.textContent=op==='like'?(remove==='1'?'Curtir':'Descurtir')+' · '+(+button.textContent.split(' · ')[1]+(remove==='1'?-1:1)):remove==='1'?'Salvar':'Retirar dos salvos'}
  if(tab==='saved'&&remove==='1'&&op==='save')el?.remove();modal.scrollTop=y
 })
 on('partners',()=>friends())
 on('answer',async v=>{
  const [choice,id]=v.split('|')
  if(choice==='yes'&&!confirm('Confirmar a parceria? Os dois poderão ver publicações para amigos e trocar fichas.'))return
  await call('answer',{id,accept:choice==='yes'});await friends()
 })
 let replies=[],replyPost,loadId=0
 on('earlier',v=>thread(v,true))
 async function thread(post,more=false){
  const older=more&&post===replyPost?replies[0]:null,sequence=++loadId
  let {p,comments:page,more:hasMore}=await call('thread',{post,cursor:older?[older.created,older.id]:undefined})
  if(sequence!==loadId)return
  const comments=replies=older?[...page,...replies]:page;replyPost=post
  pop('Publicação',publication(p,true)+(hasMore?menu('earlier','Comentários anteriores',post):'')+comments.map(r=>'<div class="fePost">'+b('profile','@'+r.handle,r.handle,'small')+'<small>'+e(time(r.created))+'</small><p>'+e((r.parent?'↳ @'+(comments.find(x=>x.id===r.parent)?.handle||'…')+' · ':'')+r.body)+'</p>'+bar(...[['reply','Responder',p.comments],['rewrite','Editar',r.mine&&p.comments],['dropReply','Apagar',r.mine||p.mine],['report','Denunciar',!r.mine]].map(([op,n,ok])=>ok?b(op,n,post+'|'+r.id):'').filter(Boolean))+'</div>').join('')+(p.comments?b('reply','Comentar',post,'primary full'):'<p>Comentários fechados.</p>')+b('feed','Voltar ao feed',tab==='author'?'discover':tab))
 }
 on('thread',v=>thread(v))
 for(let op of ['report','reply','rewrite','dropReply','delete','pin','sharePost'])on(({delete:'delPost',pin:'pinPost'})[op]||op,async v=>{
  let [post,id]=v.split('|'),body
  if(op==='sharePost'){
   let {p}=await call('thread',{post});if(p.visibility!=='public'||!confirm('Compartilhar este texto fora do Ferro?'))return
   const text=[p.caption,p.body].join('\n')
   if(navigator.share)return navigator.share({text})
   await navigator.clipboard.writeText(text);flash('Texto copiado');return
  }
  if(['delete','dropReply'].includes(op)&&!confirm('Excluir junto com as respostas?'))return
  if(['reply','rewrite','report'].includes(op)){
   let original=op==='rewrite'?(await call('thread',{post})).comments.find(r=>r.id===id)?.body:''
   body=prompt(op==='report'?'Descreva o motivo. A moderação receberá a publicação e o comentário denunciado.':'Escreva teu comentário',original)?.trim()
   if(!body)return
  }
  await call(op,{post,id,body})
  if(op==='reply')register(['comment'])
  if(op==='report')return flash('Denúncia enviada')
  if(op==='delete')return feed('mine')
  return thread(post)
 })

 const types=['Texto','Treino','Cardio','Recorde','Conquista','Evolução','Foto','Ficha']
 function sources(kind){
  if(kind==='Treino')return db.history.map(a=>[date(a.date)+' · '+a.name,a.name+' · '+clock(a.duration||0)+'\n'+a.ex.map(x=>x.name+' · '+work(x).map(s=>kg(parse(s.kg))+' × '+s.rep).join(', ')).join('\n'),a.key])
  if(kind==='Cardio')return (db.cardio||[]).map(a=>[date(a.date)+' · '+a.kind,a.kind+' · '+fmt(a.min)+' min'+(a.km?' · '+fmt(a.km)+' km':''),a.key])
  if(kind==='Recorde')return [...Iron.records().values()].flatMap(h=>h.map(r=>[r.name+' · '+date(r.date),r.name+' · '+Iron.show(r),r.a.key+'|'+r.k]))
  if(kind==='Conquista')return Honor.items.filter(x=>pref().awards?.[x.id]).map(x=>[x.title,x.title+' · '+x.req,x.id])
  if(kind==='Ficha')return db.plans.map(a=>[a.name,a.name+'\n'+a.ex.map(x=>x.name+' · '+x.n+' × '+x.reps).join('\n'),a.id])
  return []
 }
 let draftID
 async function compose(kind='Texto',key='',p){
  if(!(await call('home')).actor)return home()
  draftID=p?.id||uid()
  pop(p?'Editar publicação':'Nova publicação',(p?'':sel('kind','Formato',Object.fromEntries(types.filter(t=>t!=='Conquista'||!pref().hide).map(t=>[t,t])),kind)+'<div id="feSource"></div>')+ta('caption','Legenda',p?.caption,800)+ta('body','Conteúdo visível · personalize antes de publicar',p?.body,2400)+(p?'':upload('picture','Imagem opcional · até 12 MB'))+sel('scope','Visibilidade',modes,p?.visibility||'private')+check('comments','Permitir comentários',p?.comments)+'<p>Confere o texto e o fundo da foto. Não inclua dados privados. A imagem é reprocessada antes do envio. O conteúdo denunciado pode ser visto pela moderação.</p>'+b('submit','Salvar publicação',p?.id,'primary full')+nav())
  if(p)return
  function choose(){
   let rows=sources(val('kind')),idx=rows.findIndex(r=>r[2]===key)
   $('#feSource').innerHTML=rows.length?sel('source','Incluir resumo',{'-1':'Sem resumo',...rows.map(r=>r[0])},idx):''
   $('#ibody').value=rows[idx]?.[1]?.slice(0,2400)||''
   if(rows.length)$('#isource').onchange=()=>{$('#ibody').value=rows[+val('source')]?.[1]?.slice(0,2400)||''}
  }
  $('#ikind').onchange=choose;choose()
 }
 on('compose',()=>compose());on('publishBadge',id=>compose('Conquista',id));on('publish',id=>compose('Treino',id))
 on('edit',async post=>{const {p}=await call('thread',{post});return compose(p.kind,'',p)})
 on('submit',async post=>{
  let params={body:val('body'),caption:val('caption'),comments:yes('comments'),visibility:val('scope')},kind=val('kind'),id=draftID
  if(params.visibility!=='private'&&!confirm('Enviar para '+modes[params.visibility]+'?'))return
  if(post)await call('edit',{...params,post})
  else{
   const picture=await jpg('picture')
   if(kind==='Foto'&&!picture)return err('Escolha a foto primeiro.')
   let thumbnail
   if(picture)try{thumbnail=await jpg('picture',300,30000)}catch{}
   await call('post',{...params,id,kind,picture,thumbnail})
   register(kind==='Ficha'?['post','routine']:['post'])
  }
  flash('Publicação salva');return thread(id)
 })
 const kinds={sessions:'Sessões de musculação',strength:'Dias de musculação',planned:'Dias com treino planejado concluído',walk:'Caminhada em km',run:'Corrida em km',bike:'Ciclismo em km',cardio:'Dias de cardio',active:'Dias ativos',exercise:'Dias com mais repetições na mesma carga',program:'Completar o programa atual',team:'Minutos de cardio do grupo'}
 const scopes={me:'Individual',group:'Grupo privado',friends:'Amigos mútuos',public:'Comunidade'}
 const exercises=()=>[...new Set(db.plans.flatMap(p=>p.ex.map(x=>x.name)))]
 const chooseExercise=()=>sel('challengeEx','Teu exercício · visível só pra ti',Object.fromEntries(exercises().map(n=>[n,n])))+'<p>A primeira marca na janela vira tua referência. Conta um dia a cada melhora de repetições em uma carga já usada. As cargas e o nome do exercício ficam privados.</p>'
 const teamConsent=()=>check('shareTotal','Aceito incluir meus minutos de cardio do período na soma do grupo. Em grupos pequenos os outros podem deduzir minha contribuição.')
 const programHint=()=>'<p>Ficam valendo as '+db.plans.length+' fichas do teu programa atual. Complete cada uma no período, em qualquer ordem. Só o percentual pode entrar no ranking.</p>'
 let nextPage,pool=[]
 function markWins(list){
  let changed=false
  for(let x of list)if(x.ranked!==null&&x.progress>=x.goal&&(x.kind!=='team'||x.personal>0)&&!(pref().won||[]).includes(x.id)){
   ;(pref().won??=[]).push(x.id);(pref().winWeeks??={})[x.id]=byDays(day(),-weekday(day()));Forge.notice('win',x.id,'Desafio concluído · '+x.name,'contests');changed=true
  }
  if(changed)register(['won'])
 }
 function tile(x,active){
  let joined=x.ranked!==null,other=x.scope!=='me',team=x.kind==='team',won=joined&&x.progress>=x.goal
  let desc=x.kind==='program'?(x.size?' · '+x.size+' fichas':''):x.kind==='exercise'&&x.choice?' · '+e(x.choice):''
  let goal=x.kind==='program'?'100%':fmt(x.goal)
  return '<div class="fePost"><small>'+scopes[x.scope]+' · '+date(x.start)+' a '+date(x.finish)+'</small><h3>'+e(x.name)+'</h3><p>'+kinds[x.kind]+desc+' · '+(joined?fmt(x.progress)+' / ':'')+goal+'</p>'+(joined?'<progress max="'+x.goal+'" value="'+x.progress+'"></progress>'+(team?'<small>'+x.members+' no grupo · tua contribuição até a meta, '+fmt(x.personal)+' min.</small>':'')+(won?'<b>Meta atingida</b>':day()>x.finish?'<small>Período encerrado</small>':''):'')+bar(joined?b('contestOp','Sair','leave|'+x.id):active?b('contestOp','Entrar','join|'+x.id):'',joined&&other&&active&&!team?b('contestOp',x.ranked?'Ocultar no ranking':'Exibir @ no ranking',(x.ranked?'enter':'rank')+'|'+x.id):'',other&&!team?b('contestOp','Ranking','ranking|'+x.id):'',x.mine&&other?b('contestOp','Convidar amigo','invite|'+x.id):'',x.mine||me.admin?b('contestOp','Encerrar','endContest|'+x.id):'',!x.mine&&other?b('flag','Denunciar','contest|'+x.id):'')+'</div>'
 }
 async function contests(more=false){
  if(!more)await push()
  const {list,active,next}=await call('contestList',{cursor:more?nextPage:undefined})
  nextPage=next;pool=more?[...pool,...list]:list;markWins(list)
  const y=more?modal.scrollTop:0
  pop('Desafios',bar(active?b('newChallenge','Criar desafio','','primary'):'Inscrições pausadas',b('Community','Comunidade'),action('groups','Grupos'),b('contests','Atualizar'))+(ls.getItem(KEY+'dirty')?'<p>Há registros pendentes de sincronização.</p>':'')+detail('Como funciona','<p>Valem os registros sincronizados no período, inclusive os anteriores à inscrição. Cada ficha conta até uma vez por dia. O ranking é opcional e mostra apenas o @ e o percentual da meta. A soma de grupo é atualizada conforme cada participante sincroniza e consulta o desafio. Só quem contribuiu recebe o crédito.</p>')+(!pool.length?'<p>Nenhum desafio disponível. Crie uma meta só tua.</p>':'')+pool.map(x=>tile(x,active)).join('')+(next?menu('moreChallenges','Mais desafios'):''))
  modal.scrollTop=y
 }
 on('contests',()=>contests());on('moreChallenges',()=>contests(true))
 on('newChallenge',async()=>{
  let {actor}=await call('home')
  let choices={...kinds};if(!actor)delete choices.team
  pop('Novo desafio',field('name','Nome')+sel('challenge','Indicador',choices)+field('goal','Meta inteira','','number','min="1" max="5000"')+'<div id="rules"></div>'+field('start','Início',day(),'date')+field('end','Fim',byDays(day(),29),'date')+sel('audience','Quem pode entrar',actor?scopes:{me:'Individual'})+(actor?field('room','Código do grupo privado'):'<p>Para convidar amigos, crie um perfil na Comunidade.</p>')+b('make','Criar e participar',uid(),'primary full'))
  function update(){
   let k=val('challenge'),team=k==='team'
   $('#igoal').parentElement.hidden=k==='program'
   $('#rules').innerHTML=k==='program'?programHint():k==='exercise'?chooseExercise():team?teamConsent():''
   if(team)$('#iaudience').value='group'
   $('#iaudience').disabled=team
   if(actor)$('#iroom').parentElement.hidden=val('audience')!=='group'
  }
  $('#ichallenge').onchange=update;$('#iaudience').onchange=update;update()
 })
 on('make',async id=>{
  await push()
  if(['program','exercise'].includes(val('challenge'))&&ls.getItem(KEY+'dirty'))return err('Sincronize as fichas antes de criar esse desafio.')
  if(val('challenge')==='team'&&!yes('shareTotal'))return err('Confirme a inclusão dos minutos no grupo.')
  await call('contest',{id,name:val('name'),kind:val('challenge'),goal:+val('goal'),start:val('start'),finish:val('end'),scope:val('audience'),room:val('room'),exercise:val('challengeEx'),shareTotal:yes('shareTotal')})
  register(['challenge']);return contests()
 })
 on('contestOp',async v=>{
  let [op,id]=v.split('|'),handle,x=pool.find(x=>x.id===id)
  if(op==='ranking'){
   let {list}=await call(op,{id})
   return pop('Progresso relativo',(list.map(x=>'<p>@'+e(x.handle)+' · '+x.pct+'%</p>').join('')||'<p>Sem participações públicas.</p>')+menu('contests','Voltar aos desafios'))
  }
  if(op==='join')return pop(x.name,(x.kind==='exercise'?chooseExercise():x.kind==='program'?programHint():x.kind==='team'?teamConsent():'<p>O ranking vem desligado. Os registros sincronizados dentro do período já contam.</p>')+b('contestOp','Confirmar entrada','accept|'+id,'primary full')+menu('contests','Voltar'))
  if(op==='accept'&&x.kind==='team'&&!yes('shareTotal'))return err('Confirme a participação na soma do grupo.')
  if(op==='endContest'&&!confirm('Excluir este desafio para todos os participantes?'))return
  if(op==='leave'&&!confirm('Sair e remover tua participação neste desafio?'))return
  if(op==='invite'){handle=prompt('Qual o @ do amigo?')?.trim().replace(/^@/,'');if(!handle)return}
  if(op==='rank'&&!confirm('Mostrar teu @ e progresso aos participantes, inclusive se teu perfil for privado?'))return
  await call(['rank','accept'].includes(op)?'enter':op,{id,ranked:op==='rank',handle,exercise:val('challengeEx'),shareTotal:yes('shareTotal')})
  if(op==='accept')register(['challenge'])
  if(op==='invite')return flash('Convite enviado')
  return contests()
 })
 on('flag',async v=>{
  let [category,subject]=v.split('|'),body=prompt('Qual é o motivo da denúncia? Não inclua informações de saúde.')?.trim()
  if(!body)return
  await call('flag',{category,subject,body});flash('Denúncia recebida')
 })
 async function review(){
  let {queue,usage:u,counts,flags,log,errors,settings:s}=await call('review')
  const reports=flags.map(x=>'<div class="fePost"><b>'+e(x.category==='profile'?'Perfil':'Desafio')+' · '+e(x.label||'Indisponível')+'</b><p>'+e(x.reason)+'</p>'+bar(b('moderate','Arquivar','flagClose|'+x.id),x.category==='contest'&&x.label?b('moderate','Encerrar desafio','flagRemove|'+x.id):'')+'</div>').join('')
  pop('Operação · Ferro 3.0.2',fig([[u.total,'Contas'],[u.active||0,'Ativas em 7 dias'],[u.fresh||0,'Cadastros em 30 dias'],[u.retained||0,'Contas de 30+ dias ativas em 7 dias'],[u.workouts||0,'Treinos'],[fmt(u.bytes/1024),'KiB de perfis de treino'],[counts.posts,'Publicações'],[counts.shared,'Desafios compartilhados'],[fmt(counts.media/1048576),'MiB de imagens codificadas']])+'<h3>Denúncias abertas</h3>'+(reports+queue.map(x=>'<div class="fePost"><b>'+e(x.reason)+'</b><p>'+e(x.caption)+' · '+e(x.body)+'</p>'+(x.hasImage?b('reviewMedia','Ver imagem denunciada',x.id):'')+(x.reply?'<p>Comentário · '+e(x.comment||'indisponível')+'</p>':'')+bar(b('moderate','Arquivar','dismiss|'+x.id),b('moderate',x.reply?'Remover comentário':'Remover post','remove|'+x.id))+'</div>').join('')||'<p>Fila vazia.</p>')+ta('announcement','Aviso para a comunidade',s.announcement,300)+check('pause','Pausar novas publicações e comentários',s.pause==='1')+check('stop','Pausar novos desafios e inscrições',s.challenges==='0')+menu('moderate','Aplicar ajustes','settings|')+detail('Auditoria',log.map(x=>'<p>'+time(x.created)+' · '+e(x.action)+'</p>').join(''))+detail('Falhas comunicadas',errors.map(x=>'<p>'+e(x.day)+' · '+e(({sync:'Sincronização',cardio:'Cardio',interface:'Interface'})[x.category])+' · '+x.n+'</p>').join('')||'Sem ocorrências comunicadas.'))
 }
 on('review',review)
 on('reviewMedia',async(id,t)=>{const r=await call('reviewMedia',{id:String(id)});if(r.picture)t.outerHTML=img(r.picture)})
 on('moderate',async v=>{let [task,id]=v.split('|');if(['remove','flagRemove'].includes(task)&&!confirm('Remover o conteúdo denunciado?'))return;await call('manage',{task,id,pause:yes('pause'),stop:yes('stop'),body:val('announcement')});return review()})
 return {call,jpg,upload,compose,home,markWins}
})()
