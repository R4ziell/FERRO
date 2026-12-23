'use strict'
const Planner=(()=>{
 const labels={weekly:'Semanal',rotate:'Rotativo',free:'Livre'},descriptions={weekly:'Organize seus treinos de acordo com os dias da semana. Ideal para quem prefere uma rotina definida.',rotate:'Siga uma sequência de treinos independentemente do dia da semana. Ideal para quem possui uma rotina variável.',free:'Escolha o que treinar sempre que chegar à academia. Sem sequência obrigatória ou dias definidos.'}
 const days=['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'],icons=['◆','▲','●','✦','✚','⚡','★','■'],colors=['#eb5861','#ffab61','#f6cf63','#73cbb2','#91bafa','#cba4ff','#d1d4dc']
 const blank=()=>({dates:{},rules:{},pauses:{}}),kind=()=>db.agenda?.mode||'legacy'
 const key=(ps=db.plans)=>'p'+(ps.find(p=>p.program)?.program||ps[0].id)
 const book=(ps=db.plans)=>db.agenda?.books[key(ps)]||blank()
 const get=id=>db.plans.find(p=>p.id===id)
 const name=(ps=db.plans)=>book(ps).name||ps.map(p=>p.name).join(' / ')
 const stampShort=d=>stamp(d,{day:'numeric',month:'short'})
 const title=d=>firstCap(stamp(d,{weekday:'short',day:'numeric',month:'short'}))
 const monday=weekStart
 const range=(d,n)=>Array.from({length:n},(_,i)=>byDays(d,i))
 const valid=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&byDays(d,0)===d
 const click=(k,t,v='',cls='secondary')=>btn('ag'+k,t,'',cls,v)
 const wrap=s=>'<div class="clubActions agActions">'+s+'</div>'
 const field=(d,id='dest')=>'<label>Data<input type="date" id="'+id+'" value="'+d+'" required></label>'
 const when=(d,b)=>b.rules[weekday(d)]?.findLast(x=>x.from<=d)?.list||[]
 const openSlot=x=>!x.state&&x.id!=='rest'
 const listing=(d,b)=>b.dates[d]??when(d,b)
 const setsOf=p=>{let m={};for(let x of p?.ex||[]){let g=moves.get(x.name)?.group;if(g)m[g]=(m[g]||0)+x.n}return m}
 const info=p=>[Object.keys(setsOf(p)).join(', ')||'Grupo não informado','~'+estimateMinutes(p)+' min',exs(p.ex.length),sets(series(p))].join(' · ')
 const cardName=x=>x.id==='rest'?'Descanso':x.id==='aero'?'Cardio':get(x.id)?.name||x.label||'Ficha indisponível'
 const make=id=>({id,label:get(id)?.name||''})
 const theme=p=>colors.includes(p?.color)?p.color:colors[0]
 const symbol=p=>icons.includes(p?.symbol)?p.symbol:'◆'
 let focus='',pending=null,drag=null
 function validate(a){
  let obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
  let id=v=>typeof v==='string'&&/^[a-z0-9-]{1,65}$/i.test(v)
  let list=items=>Array.isArray(items)&&items.every(x=>obj(x)&&id(x.id)&&(!x.state||['skip','miss','moved'].includes(x.state))&&(x.state!=='moved'||valid(x.to))&&(!x.label||typeof x.label==='string'))
  if(!obj(a)||!obj(a.books)||!obj(a.timeline)||a.mode!=null&&!Object.hasOwn(labels,a.mode))return false
  if(a.images&&(!obj(a.images)||!Object.entries(a.images).every(([k,v])=>id(k)&&typeof v==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(v))))return false
  return Object.entries(a.timeline).every(([d,t])=>valid(d)&&obj(t)&&id(t.key)&&(t.mode==='legacy'||Object.hasOwn(labels,t.mode)))&&Object.entries(a.books).every(([k,b])=>id(k)&&obj(b)&&obj(b.rules)&&obj(b.dates)&&obj(b.pauses)&&(!b.gap||Number.isInteger(b.gap)&&b.gap>0&&b.gap<=7)&&(!b.until||valid(b.until))&&(!b.name||typeof b.name==='string')&&Object.entries(b.dates).every(([d,x])=>valid(d)&&list(x))&&Object.entries(b.rules).every(([i,x])=>/^[0-6]$/.test(i)&&Array.isArray(x)&&x.every(r=>valid(r.from)&&list(r.list))))
 }
 function writable(ps=db.plans){
  db.agenda??={books:{},timeline:{}}
  let k=key(ps)
  for(const p of ps)p.program=k.slice(1)
  return db.agenda.books[k]??=blank()
 }
 function remember(){
  writable()
  db.agenda.timeline[day()]={mode:kind(),key:key()}
 }
 function savePlan(){
  chosen=null
  if(db.personal&&['plan','fav','minutes','miss','skip','rest'].includes(db.personal.current?.id))db.personal.current=null
  save();render()
 }
 function changeMode(k){
  if(!Object.hasOwn(labels,k))return
  let b=writable()
  if(k==='rotate'&&!get(b.cursor))b.cursor=legacyNext().id
  db.agenda.mode=k;remember();savePlan()
 }
 function at(d){
  if(d>=day()||!db.agenda)return [kind(),book()]
  let t=db.agenda.timeline,prev=Object.keys(t).filter(k=>k<=d).sort().at(-1)
  return prev?[t[prev].mode,db.agenda.books[t[prev].key]||blank()]:['legacy',blank()]
 }
 function schedule(d){
  let [k,b]=at(d)
  let list=k==='weekly'?listing(d,b):k==='rotate'&&b.pauses[d]?[make('rest')]:[]
  let logged=[...db.history.filter(x=>x.date===d).map(x=>x.id),...(db.cardio||[]).filter(x=>x.date===d).map(()=>'aero')]
  let rows=list.map((x,i)=>{
   let j=logged.indexOf(x.id),hit=j!==-1&&!['moved','skip'].includes(x.state)
   if(hit)logged.splice(j,1)
   return {...x,i,hit,pending:!hit&&openSlot(x)}
  })
  let flag=fiscal.notes[d],rest=flag==='rest'||rows.some(x=>x.id==='rest')&&!['plan','aero','double','miss','skip','both'].includes(flag)
  let todo=rest?[]:rows.filter(x=>x.pending)
  return {k,rows,rest,todo,lift:todo.find(x=>get(x.id)),aero:todo.some(x=>x.id==='aero'),miss:!rest&&(rows.some(x=>x.id!=='aero'&&x.state==='miss'&&!x.hit)||['miss','both'].includes(flag)&&!db.history.some(a=>a.date===d))}
 }
 function status(x,d){
  if(x.hit)return 'Concluído'
  if(x.id==='rest')return 'Recuperação'
  if(x.id==='aero'&&x.state==='miss')return 'Cardio pulado'
  return ({miss:'Falta marcada',skip:'Pulado',moved:'Adiado → '+(x.to?stampShort(x.to):'')})[x.state]||(d<day()?'Sem registro':'Planejado')
 }
 function rotation(){return get(book().cursor)||db.plans[0]}
 function advance(id,skip=false){
  if(kind()!=='rotate'||rotation().id!==id)return
  let b=writable()
  b.cursor=db.plans[(db.plans.findIndex(p=>p.id===id)+1)%db.plans.length].id
  delete b.until
  if(!skip)for(let i=1;i<=(b.gap||0);i++)b.pauses[byDays(day(),i)]=true
 }
 function finish(a){
  if(!a.past&&!a.repeatOnly&&a.agMode==='rotate'&&a.agProgram===key())advance(a.id)
 }
 function suggest(){
  let last=p=>db.history.find(h=>h.id===p.id)?.date||''
  return [...db.plans].sort((a,b)=>last(a).localeCompare(last(b)))[0]
 }
 function next(){
  if(kind()==='weekly')return get(schedule(day()).lift?.id)||db.plans[0]
  if(kind()==='rotate')return rotation()
  if(kind()==='free')return book().suggest?suggest():db.plans.find(p=>p.favorite)||db.plans[0]
  return legacyNext()
 }
 function hero(p){
  let k=kind(),s=schedule(day())
  if(db.active||chosen&&get(chosen)||k==='legacy')return null
  if(k==='weekly'&&!s.lift||k==='free'&&!book().suggest||k==='rotate'&&(s.rest||book().until>day())){
   let headline=s.rest?'Descanso':s.aero?'Cardio':k==='free'?'Treino livre':book().until>day()&&k==='rotate'?'Treino adiado':s.rows.some(x=>x.hit)?'Dia registrado':'Dia livre'
   return '<section class="hero panel" '+background(p)+'><div class="eyebrow">'+labels[k]+'</div><h2 class="long">'+headline+'</h2><div class="details">'+(k==='free'?'Escolhe uma ficha ou monta uma sessão na hora.':s.aero?'Cardio planejado para hoje.':'Sem obrigação de horário.')+'</div><div class="heroBtns flex">'+btn('choose','Iniciar treino','play','primary')+(s.aero?btn('fastCardio','Cardio','pulse','secondary',day()):ib('choose','Escolher ficha','swap','','switch',21))+'</div></section>'
  }
  return null
 }
 function headline(){
  if(chosen&&get(chosen))return 'Treino escolhido'
  return ({weekly:'Na agenda de hoje',rotate:'Rotação · '+(db.plans.indexOf(rotation())+1)+' de '+db.plans.length,free:'Sugestão · há mais tempo sem registro'})[kind()]||'Próximo treino'
 }
 function ahead(d,n=3){
  let matches=[]
  for(let i=1;i<=42&&matches.length<n;i++){
   let date=byDays(d,i),s=schedule(date)
   if(s.todo.length)matches.push(click('Day',title(date)+' · '+s.todo.map(cardName).join(' + '),date))
  }
  return matches.join('')
 }
 function strip(){
  let k=kind(),b=book(),extra='',s=schedule(day())
  if(k==='weekly'){
   let prev=byDays(day(),-1),y=schedule(prev)
   extra=(y.todo.length?click('Day','Ontem · conferir '+y.todo.length+' sem registro',prev):'')+(s.todo.length?click('Day','Hoje · '+s.todo.map(cardName).join(' + '),day()):'')+ahead(day())
  }
  if(k==='rotate')extra='<small>Anterior · '+e(db.history[0]?.name||'sem registro')+' · Próximo · '+e(rotation().name)+(b.until>day()?' · adiado até '+title(b.until):'')+'</small>'+click('Rotate','Gerenciar sequência')
  if(k==='free'){
   let rec=[...new Set(db.history.map(x=>x.id))].map(get).filter(Boolean).slice(0,3)
   extra=click('Now','Sessão avulsa')+click('Suggest',b.suggest?'Ocultar sugestão':'Sugerir pelo histórico')+db.plans.filter(p=>p.favorite).map(p=>action('start','★ '+p.name,p.id)).join('')+rec.map(p=>action('start','Recente · '+p.name,p.id)).join('')
  }
  return '<section class="agStrip panel"><div class="between">'+btn('agWeek','Minha semana','cal','agMain',day())+click('Mode',labels[k]||'Organizar treinos')+'</div>'+(extra?wrap(extra):'')+'</section>'
 }
 function modes(first=false){
  pop('Organização dos treinos','<p>Sem horários obrigatórios. Tu pode mudar depois sem perder as fichas ou o histórico.</p>'+Object.keys(labels).map(k=>'<button type="button" class="agMode" data-a="agSet" data-v="'+k+(first?':first':'')+'"><strong>'+labels[k].toUpperCase()+(kind()===k?' · atual':'')+'</strong><span>'+descriptions[k]+'</span></button>').join('')+(first?action('setup','Escolher mais tarde'):''))
 }
 function progress(ds){
  let rows=ds.flatMap(d=>schedule(d).rows).filter(x=>x.id!=='rest'&&x.state!=='moved')
  let count=rows.length?rows.filter(x=>x.hit).length:db.history.filter(x=>ds.includes(x.date)).length,total=rows.length||db.goal
  let pct=Math.min(100,Math.round(count*100/total))
  return '<div class="agProgress"><strong>'+pct+'%</strong> '+count+' de '+total+(rows.length?(total===1?' atividade prevista':' atividades previstas'):(total===1?' treino da meta':' treinos da meta'))+'<progress value="'+pct+'" max="100"></progress></div>'
 }
 function weekPanel(date=day()){
  focus=monday(date)
  let ds=range(focus,7),full=!!db.agenda?.expanded
  let html='<div class="between">'+click('Week','‹ Anterior',byDays(focus,-7))+'<b>'+stampShort(focus)+' – '+stampShort(ds[6])+'</b>'+click('Week','Próxima ›',byDays(focus,7))+'</div>'+progress(ds)+wrap(click('Mode',labels[kind()]||'Escolher modo')+click('Expand',full?'Compactar':'Expandir')+click('Month','Calendário',date)+click('Week','Hoje',day()))
  if(kind()==='weekly')html+='<small>Arraste pelo símbolo ⠿ para mover nesta semana ou toque no dia para editar.</small>'
  html+=ds.map(d=>{
   let s=schedule(d),lifts=db.history.filter(x=>x.date===d),aero=(db.cardio||[]).filter(x=>x.date===d)
   let parts=s.rows.map(x=>{
    let p=get(x.id)
    return '<div class="agItem" style="--ag:'+theme(p)+'">'+(kind()==='weekly'&&d>=day()&&x.pending?'<span class="agHandle" data-src="'+d+':'+x.i+'" aria-hidden="true">⠿</span>':'')+'<button data-a="agDay" data-v="'+d+'"><b>'+e((p?symbol(p)+' ':'')+cardName(x))+'</b><small>'+e(status(x,d))+(p&&full?' · '+e(info(p)):'')+'</small></button></div>'
   }).join('')
   let text=[s.k==='rotate'&&book().until===d?'Retomar sequência':'',s.rest&&!s.rows.some(x=>x.id==='rest')?'Descanso':'',s.miss?'Falta marcada':'',...lifts.map(x=>'✓ '+x.name),...aero.map(x=>'✓ '+x.kind+' '+x.min+' min')].filter(Boolean).join(' · ')
   return '<section class="agDay '+(d===day()?'agToday':'')+'" data-date="'+d+'"><button data-a="agDay" data-v="'+d+'">'+days[weekday(d)]+'<strong>'+d.slice(-2)+'</strong></button><div>'+parts+(text||!parts?'<button class="agEmpty" data-a="agDay" data-v="'+d+'">'+e(text||'＋ Sem atividade definida')+'</button>':'')+'</div></section>'
  }).join('')
  html+=wrap((kind()==='weekly'?click('CopyWeek','Duplicar semana',focus)+click('Swap','Trocar dois dias',focus):kind()==='rotate'?click('Rotate','Sequência'):click('Mode','Ativar agenda semanal'))+click('Programs','Programas')+action('goal','Meta semanal'))
  pop('Minha semana','<div class="agPanel">'+html+'</div>',true)
 }

 function recordsOn(d){
  let old={},now={}
  for(let a of db.history.filter(x=>x.date<=d))for(let x of a.ex){
   let k='x'+norm(x.name),map=a.date===d?now:old
   for(let s of x.sets)if(!s.warm)map[k]=Math.max(map[k]||0,parse(s.kg))
  }
  return Object.keys(now).filter(k=>old[k]!=null&&now[k]>old[k]).map(k=>'<small>★ Recorde · '+e(k.slice(1))+' · '+fmt(now[k])+' kg</small>').join('')
 }
 function month(){
  let date=new Date();date.setDate(1);date.setMonth(date.getMonth()+calendarOffset)
  let start=day(date),ds=range(start,new Date(date.getFullYear(),date.getMonth()+1,0).getDate()),att=0,miss=0,hit=0,n=0
  let grid=ds.map(d=>{
   let s=schedule(d),m=db.history.some(a=>a.date===d),c=db.cardio?.some(a=>a.date===d)
   if(m||c)att++
   if(!s.rest&&s.miss)miss++
   if(d<=day()&&!s.rest)for(let x of s.rows)if(x.id!=='rest'&&x.state!=='moved'){n++;if(x.hit)hit++}
   let marks=[m?'M':'',c?'C':'',s.rest?'D':s.miss?'F':'',s.lift?'m':'',s.aero?'c':'',s.rows.some(x=>x.state==='moved')?'→':'',recordsOn(d)?'★':''].join('')
   return '<button class="'+(d===day()?'isToday ':'')+(m?'liftDay':'')+'" data-a="agDay" data-v="'+d+'" aria-label="'+title(d)+' '+marks+'">'+Number(d.slice(-2))+'<small>'+marks+'</small></button>'
  }).join('')
  let weeks=new Set(ds.filter(d=>db.history.some(a=>a.date===d)).map(monday)).size
  pop('Calendário','<div class="between">'+ib('monthBack','Mês anterior','prev')+'<b>'+firstCap(stamp(start,{month:'long',year:'numeric'}))+'</b>'+ib('monthNext','Próximo mês','next')+'</div><div class="calgrid agMonth">'+(db.iron?.sunday?[days[6],...days.slice(0,6)]:days).map(t=>'<small>'+t+'</small>').join('')+'<span></span>'.repeat(weekIndex(start))+grid+'</div><small>M musculação · C cardio · m e c planejados sem registro · D descanso · F falta marcada · → adiado · ★ recorde de carga</small><p>'+att+' dias com atividade · '+weeks+' semanas com musculação · '+miss+' dias com falta marcada'+(n?' · '+hit+' de '+n+' atividades previstas até hoje':'')+'</p>'+wrap(click('Week','Minha semana',calendarOffset?start:day())+action('calendar','Mês atual')+(kind()==='weekly'?ahead(day(),2):'')))
 }
 function openDay(d){
  let s=schedule(d),past=d<day(),editable=kind()==='weekly'&&(!past||at(d)[1]===book()),html=''
  if(s.rest)html+='<p>Descanso · sem cobranças.</p>'
  if(s.miss)html+='<p>Falta marcada</p>'
  for(let x of s.rows){
   let p=get(x.id),v=d+':'+x.i,actions=''
   if(p&&!db.active&&!x.hit)actions+=action('start',d===day()?'Iniciar treino':'Treinar hoje',p.id)
   if(p)actions+=action('edit','Editar ficha original',p.id)
   if(d<=day()&&!x.hit&&x.id!=='rest')actions+=x.id==='aero'?action('fastCardio','Registrar cardio',d):p&&!db.active?click('Log','Já treinei',v):''
   if(editable&&!x.hit){
    if(!past)actions+=(p?click('Variant','Editar só esta data',v):'')+click('Replace','Substituir',v)+(p?click('Duplicate','Duplicar',v):'')
    if(x.id!=='rest'&&x.state!=='moved')actions+=click('Move','Reagendar',v)+(x.state?click('Clear','Desfazer marcação',v):click('Skip','Pular',v)+(d<=day()?click('Miss',x.id==='aero'?'Pulei o cardio':'Marcar falta',v):''))
    if(x.state==='moved')actions+=click('Day','Ver destino',x.to)
    actions+=click('Remove','Retirar',v)
   }
   html+='<section class="agSession"><strong>'+e(cardName(x))+'</strong><small>'+e(status(x,d))+'</small>'+(p?'<small>'+e(info(p))+'</small>':'')+wrap(actions)+'</section>'
  }
  if(!past){
   if(kind()==='weekly')html+=wrap(click('Add','＋ Atribuir treino',d)+click('New','Criar e agendar',d)+click('Aero','Agendar cardio',d)+click('Rest','Descanso',d)+click('ClearDay','Deixar livre',d)+(Object.hasOwn(book().dates,d)?click('Revert','Usar regra semanal',d):''))
   else html+=wrap(click('Mode','Definir dias no modo semanal')+action('new','Criar treino')+(kind()==='rotate'?click('Pause',s.rest?'Liberar dia':'Descanso',d):''))
  }
  html+=recordsOn(d)+historyRows(db.history.filter(a=>a.date===d))+logList(d)
  html+=wrap((!db.active?action('choose','Iniciar treino hoje'):'')+(d<=day()?(!db.active?action('record','Registrar treino',d):'')+action('fastCardio','Registrar cardio',d):'')+click('Week','Ver semana',d)+click('Month','Ver mês',d))
  pop(firstCap(stamp(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})),html)
 }
 function warnings(changes,b){
  let notes=new Set(),list=d=>changes[d]||listing(d,b)
  for(let d of Object.keys(changes)){
   let groupCount={}
   for(let z of [byDays(d,-1),d,byDays(d,1)]){
    let plans=list(z).filter(openSlot).map(x=>get(x.id)).filter(Boolean)
    for(let h of db.history.filter(h=>h.date===z&&!plans.some(p=>p.id===h.id)))plans.push(h)
    for(let p of plans)for(let [g,n] of Object.entries(setsOf(p)))if(n>=3){
     let v=groupCount[g]??={count:0,on:false};v.count++;if(z===d)v.on=true
    }
   }
   for(let [g,v] of Object.entries(groupCount))if(v.on&&v.count>1)notes.add(g)
  }
  return notes.size?'Atenção à recuperação de '+[...notes].join(', ')+'. Há blocos de pelo menos 3 séries no mesmo dia ou em dias seguidos. Tu decide se mantém.':''
 }
 function applyChanges(b,changes,repeat){
  for(let [d,items] of Object.entries(changes)){
   if(!repeat){b.dates[d]=structuredClone(items);continue}
   let i=weekday(d)
   b.rules[i]=[...(b.rules[i]||[]).filter(x=>x.from<d),{from:d,list:items.filter(x=>!x.state).map(x=>make(x.id))}]
   delete b.dates[d]
  }
 }
 function propose(changes,repeat=true,summary=''){
  let keys=Object.keys(changes),warn=warnings(changes,book())
  if(keys.some(d=>!valid(d)))return err('Confere as datas.')
  let can=repeat&&keys.every(d=>d>=day())&&new Set(keys.map(weekday)).size===keys.length
  pending={changes,can,book:JSON.stringify(book()),id:key()}
  pop('Confirmar agenda','<p>'+e(summary||'Confira como vai ficar antes de salvar.')+'</p>'+keys.map(d=>'<div class="row"><b>'+title(d)+'</b><small>'+e(changes[d].map(x=>cardName(x)+(x.state?' · '+status(x,d):'')).join(' + ')||'Livre')+'</small></div>').join('')+(warn?'<p class="agWarn">'+e(warn)+'</p>':'')+(keys.some(d=>fiscal.notes[d]==='rest')?'<p>O descanso do check-in tem prioridade. Desfaça a marcação para receber cobranças.</p>':'')+wrap(click('Commit',keys.length===1?'Só nesta data':'Só nestas datas','','primary')+(can?click('Commit','Repetir toda semana','weekly'):'')+click('Week','Cancelar',keys[0]))+(can?'<small>Repetir substitui a regra desses dias a partir das datas acima, sem alterar o passado. Exceções futuras já salvas continuam valendo.</small>':''))
 }
 function commit(repeat){
  if(!pending||repeat&&!pending.can||kind()!=='weekly'||pending.id!==key()||pending.book!==JSON.stringify(book()))return err('Agenda atualizada. Abra a semana novamente.')
  let {changes}=pending;pending=null
  applyChanges(writable(),changes,repeat)
  savePlan();weekPanel(Object.keys(changes).at(-1))
 }
 function change(d,i,x,op){
  let list=listing(d,book()).slice()
  if(op==='remove')list.splice(i,1)
  else if(op==='empty')list=[]
  else if(op==='flag')list[i]=x
  else if(x.id==='rest')list=[x]
  else if(i!=null)list[i]=x
  else list=[...list.filter(x=>x.id!=='rest'),x]
  propose({[d]:list},op!=='flag'&&d>=day())
 }
 function move(d,i,to,permanent=false,copy=false){
  if(!valid(to)||to<day()||d===to)return err('Escolha outra data, a partir de hoje.')
  let b=book(),src=listing(d,b).slice(),dest=listing(to,b),x=src[i]
  if(!x||!get(x.id)&&x.id!=='aero')return err('Ficha indisponível.')
  let changed={}
  if(!copy){
   src[i]={...x,state:'moved',to}
   changed[d]=src
  }
  changed[to]=[...dest.filter(y=>y.id!=='rest'),make(x.id)]
  propose(changed,permanent, (copy?'Copiar ':'Mover ')+cardName(x)+' para '+title(to)+(dest.some(y=>y.id==='rest')?' substituindo o descanso.':''))
 }
 function reschedule(d,i){
  let start=byDays(day(),1),next=range(start,90).find(z=>z!==d&&!listing(z,book()).length&&!fiscal.notes[z]&&!(db.pauseUntil>=z))
  let v=d+':'+i
  pop('Reagendar sessão',field(start)+wrap(click('To','Mover para a data',v,'primary')+click('ToCopy','Copiar para a data',v)+(d!==start?click('To','Amanhã',v+':'+start):'')+(next?click('To','Próximo dia livre · '+title(next),v+':'+next):'')+click('Week','Reorganizar semana',day())+click('Skip','Pular sessão',v)+(d<=day()?(listing(d,book())[i]?.id==='aero'?action('fastCardio','Já fiz cardio',d):action('record','Já treinei',d)):'')+(d>=day()?click('ToRule','Mover e ajustar repetição',v):''))+'<small>Dia livre procura até 90 dias sem sessão ou descanso marcado. Na semana, arraste pelo símbolo ⠿.</small>')
 }
 function pick(d,i){
  pop('Ficha de '+title(d),db.plans.map(p=>'<button class="row planrow" data-a="agAssign" data-v="'+d+':'+(i??'')+':'+p.id+'"><img src="'+cover(p)+'" alt=""><span><b>'+escName(p)+'</b><small>'+e(info(p))+'</small></span></button>').join('')+click('New','Criar outra ficha',d))
 }

 function rotPanel(){
  let p=rotation(),b=book(),last=db.history.map(a=>get(a.id)).find(Boolean)
  pop('Rotação','<p>Próximo · '+escName(p)+' · '+(db.plans.indexOf(p)+1)+' de '+db.plans.length+'</p><small>Só concluir a ficha da vez ou pular avança a fila. A repetição avulsa não avança.</small>'+wrap(action('start','Iniciar',p.id)+click('SkipRot','Pular vez',p.id)+(last?click('Repeat','Repetir '+last.name,last.id):'')+click('Postpone','Adiar',p.id))+'<label>Dias de descanso após cada treino da sequência<select id="gap">'+Array.from({length:8},(_,i)=>'<option '+(Number(b.gap||0)===i?'selected':'')+'>'+i+'</option>').join('')+'</select></label>'+click('Gap','Salvar intervalo')+'<h3>Ordem das fichas</h3>'+db.plans.map((r,i)=>'<div class="between row"><strong>'+(r.id===p.id?'▶ ':'')+escName(r)+'</strong>'+wrap((i?click('Order','↑',i+':-1'):'')+(i<db.plans.length-1?click('Order','↓',i+':1'):''))+'</div>').join(''))
 }
 function programs(){
  pop('Programas de treino','<small>ATIVO</small><h3>'+e(name())+'</h3>'+wrap(click('Rename','Renomear')+click('Clone','Duplicar programa')+click('Create','Novo programa')+action('setup','Montar divisão')+click('Preset','Modelo Upper/Lower'))+'<p>Ao trocar de programa, o atual fica arquivado com suas fichas e agenda. O histórico e a meta seguem na conta.</p><h3>Arquivados</h3>'+((db.archive||[]).map((ps,i)=>'<div class="row"><b>'+e(name(ps))+'</b><small>'+ps.length+' fichas · '+e(ps.map(x=>x.name).join(', '))+'</small>'+wrap(click('Restore','Ativar',i)+click('Rename','Renomear',i))+'</div>').join('')||'<small>Nenhum programa arquivado.</small>'))
 }
 function activate(ps,index){
  if(db.active)return err('Encerre a sessão atual antes de trocar de programa.')
  if(!verify({...db,plans:ps}))return err('Confira a divisão.')
  writable()
  db.archive??=[]
  if(index==null)db.archive.unshift(db.plans)
  else db.archive[index]=db.plans
  db.plans=ps;undoPlans=null;chosen=null;remember();savePlan();go('home')
 }
 function clone(){
  let b=structuredClone(book()),map=new Map(),plans=structuredClone(db.plans)
  for(let p of plans){let id=uid();map.set(p.id,id);p.id=id;delete p.program}
  for(let list of [...Object.values(b.dates),...Object.values(b.rules).flat().map(x=>x.list)])for(let x of list)x.id=map.get(x.id)||x.id
  b.cursor=map.get(b.cursor);b.name=name().slice(0,64)+' · cópia'
  writable();db.agenda.books[key(plans)]=b
  activate(plans)
 }
 function look(p){
  pop('Aparência da ficha','<div class="banner"><img src="'+cover(p)+'" alt=""></div><label>Cor<select id="agColor">'+optionsF(Object.fromEntries(colors.map((c,i)=>[c,['Vermelho','Laranja','Ouro','Verde','Azul','Lilás','Prata'][i]])),theme(p))+'</select></label><label>Ícone<select id="agIcon">'+optionsF(Object.fromEntries(icons.map(i=>[i,i])),symbol(p))+'</select></label><label>Foto de capa<input id="agImage" type="file" accept="image/*"></label><label class="checkLine"><input type="checkbox" id="agRemoveImage"> Remover foto e usar capa do Ferro</label><small>A foto é compactada e sincronizada com tua conta. Para trocar a capa padrão, abra Editar treino.</small>'+wrap(click('SaveLook','Salvar aparência',p.id,'primary')+action('edit','Editar treino',p.id)))
 }
 function cover(p){
  let src=db.agenda?.images?.['p'+p.id]
  return typeof src==='string'&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(src)?src:art(p.pic)
 }
 function background(p){return 'style="--cover:url('+cover(p)+')"'}
 async function saveLook(p){
  let file=$('#agImage').files[0],icon=$('#agIcon').value,color=$('#agColor').value,remove=$('#agRemoveImage').checked
  let src='',token=$('#agImage')
  if(file){
   try{
    let bitmap=await createImageBitmap(file),canvas=document.createElement('canvas')
    for(let width of [720,520,380,280]){
     let scale=Math.min(1,width/Math.max(bitmap.width,bitmap.height))
     canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale))
     canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
     src=canvas.toDataURL('image/jpeg',.68)
     if(src.length<55000)break
    }
    bitmap.close()
   }catch{return err('Não consegui abrir a foto. Escolha outra imagem.')}
   if(token!==$('#agImage')||!modal.open||!ready||get(p.id)!==p)return
   if(new Blob([JSON.stringify(db),src]).size>1600000)return err('Não há espaço para essa imagem na sincronização. Remova outra capa ou use uma do Ferro.')
  }
  writable();let images=db.agenda.images??={}
  if(src)images['p'+p.id]=src
  else if(remove)delete images['p'+p.id]
  p.color=color;p.symbol=icon;persist('Aparência salva')
 }
 function newDraft(tag){
  customCycle=false;draft={name:'',pic:0,ex:[freshEx()],agendaDraft:tag};editor('plan',0)
 }
 function draftDone(p){
  let tag=p.agendaDraft;delete p.agendaDraft
  if(!tag)return false
  p.id=uid()
  if(tag==='now'){p.spontaneous=true;begin(p);return true}
  if(tag==='program'){activate([p]);return true}
  let [date,index]=tag.split(':')
  writable();p.program=key().slice(1);db.plans.push(p);savePlan()
  if(index===undefined)change(date,null,make(p.id))
  else{
   let list=listing(date,book()).slice();list[Number(index)]=make(p.id)
   propose({[date]:list},false,'A nova ficha foi salva. Usá-la só nesta data? A original continua igual.')
  }
  return true
 }
 function menu(p){return btn('agFav',p.favorite?'Remover dos favoritos':'Salvar nos favoritos','plus','menu',p.id)+btn('agLook','Cor, ícone e capa','edit','menu',p.id)}
 function daySwap(a,b){
  if(!valid(a)||!valid(b)||a===b||a<day()||b<day())return err('Escolha duas datas diferentes a partir de hoje.')
  let ag=book()
  propose({[a]:listing(b,ag),[b]:listing(a,ag)},true,'Trocar a programação dos dois dias. Os registros concluídos não mudam de data.')
 }
 function copyWeek(src,dest){
  if(!valid(dest)||monday(dest)<day()||src===monday(dest))return err('Escolha outra semana completa no futuro.')
  let changes={}
  range(src,7).forEach((d,i)=>{changes[byDays(monday(dest),i)]=listing(d,book()).filter(x=>x.state!=='moved').map(x=>make(x.id))})
  propose(changes,false,'Substituir a programação desta semana, sem copiar registros ou faltas.')
 }
 function markMode(a,d){
  if(!a.past&&kind()==='rotate'){a.agMode='rotate';a.agProgram=key();a.repeatOnly=!!d}
 }
 function reminder(d){
  let s=schedule(d),y=schedule(byDays(d,-1))
  return {rest:s.rest||s.k==='rotate'&&book().until>d,scheduled:s.k==='weekly',lift:s.lift,aero:s.aero,prev:s.k==='weekly'&&y.k==='weekly'?y:null,free:s.k==='free',miss:s.miss,skip:s.rows.some(x=>x.id==='aero'&&x.state==='miss'&&!x.hit)}
 }
 function guidance(){
  if(db.active)return ''
  let s=schedule(day())
  if(s.rest)return 'Descanso marcado. Nenhuma sessão pendente hoje.'
  if(kind()==='free')return 'Hoje tu escolhe a ficha. Quer ver os treinos disponíveis?'
  if(kind()==='weekly'&&!s.lift)return s.aero?'Só tem cardio pendente hoje.':'Nenhuma ficha pendente hoje.'
  if(kind()==='rotate'&&book().until>day())return 'Sequência adiada até '+title(book().until)+'.'
  return ''
 }
 function message(i){
  let s=schedule(day()),tone=selectedTone('plan')
  if(i.code==='P'&&s.lift){
   let p=get(s.lift.id)
   return ({soft:p.name+' entrou na agenda. Quer rever as '+series(p)+' séries?',light:p.name+' · '+series(p)+' séries previstas. Horário livre.',brutal:p.name+' na agenda. O relógio não é teu chefe.',heavy:p.name+' tá na lista. Até o cronômetro espera tu dar a largada.'})[tone]
  }
  if(i.code==='T'&&schedule(i.origin).lift)return 'Ontem ficou uma sessão de '+cardName(schedule(i.origin).lift)+' sem registro. Confere ou reagenda.'
  if(i.code==='M')return 'Falta marcada. Dá pra escolher outra data em Minha semana.'
  if(i.code==='S')return 'Cardio marcado como pulado. Confere a agenda.'
  return ''
 }
 document.addEventListener('click',ev=>{
  let t=ev.target.closest('button[data-a]');if(!t||!ready||!t.dataset.a.startsWith('ag'))return
  let a=t.dataset.a.slice(2),v=t.dataset.v||'',[d,j,z]=v.split(':'),i=j===''?null:Number(j),b=book(),p=get(v)
  switch(a){
   case 'Week':return weekPanel(v||day())
   case 'Day':return openDay(v)
   case 'Mode':return modes()
   case 'Set':changeMode(d);return j==='first'?setup():d==='rotate'?rotPanel():d==='weekly'?weekPanel():go('home')
   case 'Expand':writable();db.agenda.expanded=!db.agenda.expanded;save();return weekPanel(focus)
   case 'Month':calendarOffset=(+v.slice(0,4)-new Date().getFullYear())*12+Number(v.slice(5,7))-new Date().getMonth()-1;return month()
   case 'Add':return pick(d)
   case 'Replace':return pick(d,i)
   case 'Assign':return change(d,i,make(z))
   case 'Duplicate':return change(d,null,make(listing(d,b)[i].id))
   case 'Aero':return change(d,null,make('aero'))
   case 'Rest':return change(d,null,make('rest'))
   case 'ClearDay':return change(d,null,null,'empty')
   case 'Revert':return confirmBox('Retomar a regra semanal?', 'A exceção desta data será removida.','agRevertOK','Retomar',false,v)
   case 'RevertOK':delete writable().dates[d];savePlan();return openDay(d)
   case 'Remove':return change(d,i,null,'remove')
   case 'Commit':return commit(v==='weekly')
   case 'Miss':case 'Skip':case 'Clear':return change(d,i,{...make(listing(d,b)[i].id),state:({Miss:'miss',Skip:'skip'})[a]||''},'flag')
   case 'Log':return begin(get(listing(d,b)[i].id),d)
   case 'Move':return reschedule(d,i)
   case 'To':case 'ToRule':case 'ToCopy':return move(d,i,z||$('#dest').value,a==='ToRule',a==='ToCopy')
   case 'CopyWeek':return pop('Duplicar semana',field(byDays(v<week(0)[0]?week(0)[0]:v,7))+'<small>Escolha qualquer dia da semana de destino.</small>'+click('Paste','Revisar semana',v))
   case 'Paste':return copyWeek(v,$('#dest').value)
   case 'Swap':{let from=v<day()?day():v;return pop('Trocar dias',field(from,'orig')+field(byDays(from,1))+click('Exchange','Conferir troca'))}
   case 'Exchange':return daySwap($('#orig').value,$('#dest').value)
   case 'Rotate':return rotPanel()
   case 'Repeat':return begin(p,undefined,true)
   case 'SkipRot':return confirmBox('Pular '+p.name+'?', 'A sequência vai avançar uma posição sem registrar treino.','agAdvance','Pular',false,v)
   case 'Advance':advance(v,true);savePlan();return rotPanel()
   case 'Postpone':return pop('Adiar sem avançar',field(byDays(day(),1))+click('Until','Adiar até a data')+click('Resume','Retomar hoje'))
   case 'Until':if(!valid($('#dest').value)||$('#dest').value<=day())return err('Escolha uma data futura.');writable().until=$('#dest').value;savePlan();return rotPanel()
   case 'Resume':delete writable().until;savePlan();return rotPanel()
   case 'Gap':writable().gap=Number($('#gap').value);return persist('Intervalo salvo')
   case 'Pause':if(b.pauses[d])delete writable().pauses[d];else writable().pauses[d]=true;savePlan();return openDay(d)
   case 'Order':{let w=writable();w.cursor=rotation().id;db.plans.splice(+d+i,0,db.plans.splice(+d,1)[0]);savePlan();return rotPanel()}
   case 'Suggest':writable().suggest=!b.suggest;return persist('Sugestão atualizada')
   case 'Now':if(db.active)return go('session');return newDraft('now')
   case 'New':return newDraft(v)
   case 'Variant':{
    let ref=get(listing(d,b)[i].id)
    if(!ref)return err('Esta ficha não está disponível.')
    customCycle=false;draft=structuredClone(ref);delete draft.id
    draft.name=draft.name.slice(0,62)+' · '+d.slice(8)+'/'+d.slice(5,7)
    draft.agendaDraft=v
    return editor()
   }
   case 'Programs':return programs()
   case 'Rename':return pop('Nome do programa','<label>Nome<input id="programName" maxlength="70" value="'+e(name(v?db.archive[+v]:db.plans).slice(0,70))+'"></label>'+click('Named','Salvar',v))
   case 'Named':if(!$('#programName').value.trim())return err('Informe o nome.');writable(v?db.archive[+v]:db.plans).name=$('#programName').value.trim();savePlan();return programs()
   case 'Clone':case 'Create':case 'Preset':case 'Restore':
    if(db.active)return err('Encerre a sessão atual antes de trocar de programa.')
    return confirmBox('Arquivar o programa ativo?', 'A divisão atual continuará disponível em Programas. Nenhum treino registrado será apagado.','agSwitch','Continuar',false,a+':'+v)
   case 'Switch':return d==='Clone'?clone():d==='Create'?newDraft('program'):d==='Preset'?activate(initial().plans):activate(db.archive[i],i)
   case 'Fav':p.favorite=!p.favorite;return persist(p.favorite?'Favorito salvo':'Favorito removido')
   case 'Look':return look(p)
   case 'SaveLook':return saveLook(p)
  }
 })
 document.addEventListener('pointerdown',ev=>{
  let h=ev.target.closest('.agHandle');if(!h||!ready)return
  drag={h,src:h.dataset.src};h.setPointerCapture(ev.pointerId);h.classList.add('agMoving')
 })
 document.addEventListener('pointermove',ev=>{
  if(!drag)return
  drag.target?.classList.remove('agDrop')
  drag.target=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.agDay')
  drag.target?.classList.add('agDrop')
  let box=modal.getBoundingClientRect()
  if(ev.clientY>box.bottom-40)modal.scrollTop+=15
  if(ev.clientY<box.top+50)modal.scrollTop-=15
 })
 function drop(ev){
  if(!drag)return
  let {h,src,target}=drag;drag=null;h.classList.remove('agMoving');target?.classList.remove('agDrop')
  let [d,i]=src.split(':'),dest=target?.dataset.date
  if(ev.type==='pointerup'&&dest&&dest!==d)move(d,+i,dest,true)
 }
 document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop)
 return {validate,guidance,cover,background,kind,next,hero,headline,strip,modes,openDay,month,weekPanel,programs,activate,draftDone,markMode,finish,menu,theme,symbol,reminder,message,writable,remember,changeMode,advance,schedule,rotation,progress,change,commit,daySwap,move,copyWeek,book,applyChanges,recordsOn}
})()
