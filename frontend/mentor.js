'use strict'
// FERRO: interprets logged training data; never changes a plan without a user action.
const Mentor=(()=>{
 const {on,b,bar,menu,fig,field,sel,val,detail,pref,date,kg,work,sum,samples}=Iron
 const finiteRir=s=>s.rir!==''&&s.rir!=null&&Number.isFinite(+s.rir)&&+s.rir>=0&&+s.rir<=10
 const technique=x=>String(x?.tech||'').trim().toLowerCase()
 const standard=x=>!technique(x)||['normal','tradicional','convencional','séries normais'].includes(technique(x))
 const valid=s=>Number.isFinite(parse(s.kg))&&parse(s.kg)>=0&&Number.isInteger(+s.rep)&&+s.rep>0&&+s.rep<=999
 const previous=(row,all)=>{
  const prior=all.findLast(q=>q.norm===row.norm&&q.a!==row.a&&q.date<row.date&&q.date<=day())
  // Duplicate exercise rows in the previous session cannot be paired reliably.
  return prior&&all.filter(q=>q.norm===row.norm&&q.a===prior.a).length===1?prior:null
 }
 function compare(row,prior,duplicate=false){
  if(duplicate)return {state:'insufficient',label:'Registros repetidos',note:'O mesmo exercício aparece mais de uma vez nesta sessão. Não dá para parear as séries com segurança.'}
  if(!prior)return {state:'baseline',label:'Ponto de partida',note:'Ainda não há sessão anterior de outro dia para este exercício.'}
  const a=row.sets,b=prior.sets
  const base={prior,load:row.max-prior.max,rep:row.reps-prior.reps,volume:row.volume-prior.volume,count:a.length-b.length}
  if(!standard(row.x)||!standard(prior.x)||a.some(x=>!valid(x))||b.some(x=>!valid(x)))return {...base,state:'mixed',label:'Sessão não equivalente',note:'Técnica especial ou dados incompletos: compare as anotações, não apenas os números.'}
  if(a.length!==b.length||a.some((x,i)=>parse(x.kg)!==parse(b[i].kg))){
   return {...base,state:'mixed',label:'Séries ou carga diferentes',note:'O número de séries ou a carga mudou. Isso não prova ganho nem perda de força.'}
  }
  const effort=a.every(finiteRir)&&b.every(finiteRir),dr=effort?sum(a,x=>+x.rir)/a.length-sum(b,x=>+x.rir)/b.length:null
  const delta=a.reduce((t,x,i)=>t+(+x.rep-+b[i].rep),0)
  const down=a.some((x,i)=>+x.rep<+b[i].rep),up=a.some((x,i)=>+x.rep>+b[i].rep)
  const evidence={...base,rep:delta,rir:dr,comparable:true}
  if(down&&up)return {...evidence,state:'mixed',label:'Resultados mistos',note:'Algumas séries ganharam repetições e outras perderam. Confira descanso e ordem do exercício.'}
  if(delta>0&&dr!==null&&dr>=-.01)return {...evidence,state:'up',label:'Evolução registrada',note:'Mais repetições nas mesmas cargas, sem redução na reserva média informada.'}
  if(delta>0)return {...evidence,state:'mixed',label:'Mais repetições',note:effort?'A reserva média caiu; o esforço foi maior. Não é prova isolada de ganho de força.':'Sem RIR completo, não é possível comparar o esforço.'}
  if(delta<0&&dr!==null&&dr<=.01)return {...evidence,state:'down',label:'Rendimento menor',note:'Menos repetições com reserva média igual ou menor. Uma sessão não define regressão.'}
  if(delta<0)return {...evidence,state:'mixed',label:'Menos repetições',note:effort?'A reserva informada aumentou; pode ter sido proposital.':'O esforço não está totalmente registrado.'}
  if(dr!==null&&dr>.01)return {...evidence,state:'up',label:'Mais reserva',note:'Mesmas séries, cargas e repetições, com mais repetições em reserva informadas.'}
  if(dr!==null&&dr<-.01)return {...evidence,state:'mixed',label:'Maior esforço informado',note:'Mesmas séries, cargas e repetições, mas com menos reserva.'}
  return {...evidence,state:'steady',label:'Marca mantida',note:effort?'Séries, carga, repetições e reserva média mantidas.':'Carga e repetições mantidas; falta RIR para comparar esforço.'}
 }
 function results(a,all=samples()){
  const current=all.filter(x=>x.a===a)
  return current.map(row=>({row,...compare(row,previous(row,all),current.filter(q=>q.norm===row.norm).length>1)}))
 }
 const signed=n=>(n>0?'+':'')+fmt(n)
 const badge=x=>'<span class="feMentorTag '+x.state+'">'+e(x.label)+'</span>'
 function evidence(x){
  if(!x.prior)return ''
  const p=x.prior,row=x.row
  return '<div class="feMentorEvidence"><div><small>'+date(p.date)+'</small><b>'+p.sets.length+' séries · '+p.reps+' reps</b><span>Máx. '+kg(p.max)+'</span></div><div><small>'+date(row.date)+'</small><b>'+row.sets.length+' séries · '+row.reps+' reps</b><span>Máx. '+kg(row.max)+'</span></div></div><div class="feMentorDelta">'+(x.comparable?'Δ reps: '+signed(x.rep)+(x.rir===null?' · RIR incompleto':' · Δ RIR médio: '+signed(x.rir)):'Δ séries: '+signed(x.count)+' · Δ reps: '+signed(x.rep))+'</div>'
 }
 function recap(a){
  const r=results(a)
  if(!r.length)return ''
  const count=k=>r.filter(x=>x.state===k).length
  const headline=count('up')?'Evolução registrada em '+count('up')+' de '+r.length+' exercício(s)':count('steady')?'Marcas mantidas em '+count('steady')+' exercício(s)':count('baseline')===r.length?'O histórico começa aqui':'Sessão com resultados diferentes'
  return '<section class="feMentorReport"><small>ANÁLISE DO TREINO</small><h3>'+e(headline)+'</h3><p>Comparação com o último registro do mesmo exercício em outro dia. Use a mesma máquina, técnica e convenção de carga; se mudar, crie uma variação no histórico.</p>'+fig([[count('up'),'Evolução'],[count('steady'),'Mantidos'],[count('down'),'Rendimento menor'],[count('mixed')+count('baseline')+count('insufficient'),'Sem conclusão']])+r.map(x=>detail(x.row.name+' · '+x.label,badge(x)+evidence(x)+'<p>'+e(x.note)+'</p>'+menu('exercise','Abrir histórico',x.row.name),true)).join('')+'</section>'
 }
 function exerciseEvidence(rows){
  const row=rows.at(-1)
  if(!row)return ''
  const x={row,...compare(row,previous(row,rows),rows.filter(q=>q.a===row.a).length>1)}
  return '<div class="feMentorReport"><small>LEITURA DA ÚLTIMA SESSÃO</small>'+badge(x)+evidence(x)+'<p>'+e(x.note)+'</p></div>'
 }
 function plannedCycle(){
  const c=pref().mentorCycle
  if(c&&Number.isInteger(c.goal)&&c.goal>=1&&c.goal<=7&&/^\d{4}-\d\d-\d\d$/.test(c.start)&&c.start<=day()&&['regular','strength','quality'].includes(c.focus))return c
  return {start:day(),goal:db.goal,focus:'regular'}
 }
 function review(){
  const c=plannedCycle(),end=byDays(c.start,27),to=end<day()?end:day(),all=samples(),entries=db.history.filter(a=>a.date>=c.start&&a.date<=to&&a.ex.some(x=>work(x).length))
  const cards=Array.from({length:4},(_,i)=>{
   const from=byDays(c.start,i*7),last=byDays(from,6),n=new Set(entries.filter(x=>x.date>=from&&x.date<=last).map(x=>x.date)).size
   return '<div class="feCycleWeek"><div class="between"><b>Semana '+(i+1)+'</b><small>'+date(from)+' · '+date(last)+'</small></div><div class="feMedalMeter" style="--badge-color:var(--acid)"><i style="width:'+Math.min(100,n/c.goal*100)+'%"></i></div><small>'+n+' / '+c.goal+' dias de musculação'+(from>day()?' · futura':'')+'</small></div>'
  }).join('')
  const rr=entries.flatMap(a=>results(a,all)),up=rr.filter(x=>x.state==='up'),quality=all.filter(x=>x.date>=c.start&&x.date<=to),sets=sum(quality,x=>x.sets.length),withRir=sum(quality,x=>x.sets.filter(finiteRir).length)
  const actions=db.plans.flatMap(p=>p.ex.map((x,i)=>({x,p,i}))).filter(({x})=>all.some(r=>r.norm===norm(x.name)))
  // Each planned exercise appears once, avoiding duplicate suggestions.
  const seen=new Set(),items=[]
  // Match the default destination in the existing exercise history screen.
  actions.sort((a,b)=>Number(all.findLast(r=>r.norm===norm(b.x.name))?.a.id===b.p.id)-Number(all.findLast(r=>r.norm===norm(a.x.name))?.a.id===a.p.id))
  for(let {x,p,i} of actions){const name=norm(x.name);if(seen.has(name))continue;seen.add(name)
   const rows=all.filter(r=>r.norm===name&&r.date<=day()),[title,why,,kind]=Atlas.advise(rows,x)
   items.push({name:x.name,plan:p.name,title,why,kind})
  }
  const priority={stop:0,lower:1,raise:2,rep:3}
  items.sort((a,b)=>(priority[a.kind]??4)-(priority[b.kind]??4))
  const focus={regular:'Cumprir a meta que tu escolheu sem exigir dias fixos.',strength:'Priorizar comparações equivalentes e decidir mudanças de carga no histórico.',quality:'Registrar RIR e usar a mesma convenção de carga para melhorar a qualidade das comparações.'}
  pop('Plano de evolução','<p>Ciclo pessoal de quatro semanas. Configure e salve o início e a meta para acompanhar o ciclo; ele não muda a agenda nem a ficha por conta própria.</p><section class="feMentorReport"><small>CICLO ATUAL</small><h3>'+date(c.start)+' a '+date(end)+'</h3><p>'+focus[c.focus]+'</p>'+fig([[new Set(entries.map(x=>x.date)).size,'Dias treinados'],[up.length,'Comparações com evolução'],[sets?Math.round(withRir/sets*100)+'%':'—','Séries com RIR']])+cards+bar(b('cycleEdit','Configurar ciclo'))+'</section><h3>Próximos ajustes</h3><p>Leia a evidência, confira técnica e equipamento e confirme a mudança somente se fizer sentido. Nenhuma ficha é alterada automaticamente.</p>'+(items.length?items.map(x=>detail(x.name+' · '+x.title,'<small>'+e(x.plan)+'</small><p>'+e(x.why)+'</p>'+menu('exercise','Abrir histórico',x.name))).join(''):'<p>Registre treinos para receber sugestões pessoais.</p>'),true)
 }
 on('mentor',review)
 on('cycleEdit',()=>{let c=plannedCycle();pop('Configurar ciclo',field('cycleStart','Início do ciclo',c.start,'date','max="'+day()+'"')+field('cycleGoal','Dias de musculação por semana',c.goal,'number','min="1" max="7"')+sel('cycleFocus','Prioridade',{regular:'Regularidade',strength:'Progressão',quality:'Qualidade dos registros'},c.focus)+b('cycleSave','Salvar ciclo','','primary full'))})
 on('cycleSave',()=>{let start=val('cycleStart'),goal=+val('cycleGoal'),focus=val('cycleFocus');if(!start||byDays(start,0)!==start||start>day()||!Number.isInteger(goal)||goal<1||goal>7||!['regular','strength','quality'].includes(focus))return err('Confira o início e a meta do ciclo.');pref().mentorCycle={start,goal,focus};save();review()})
 return {compare,results,recap,exerciseEvidence,review}
})()
