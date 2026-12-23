'use strict'
let calendarOffset=0
function calendar(){return Planner.month()}
const regions={
 Peito:'M-1 52Q-11 45-26 53L-32 66Q-19 79-3 72Z',
 Costas:'M-1 40L-24 51L-30 73L-17 111L-3 117Z',
 Ombros:'M-24 49Q-47 43-49 73L-34 67Z',
 Braços:'M-34 70L-49 76L-52 98L-60 126L-52 131L-39 108L-33 89Z',
 'Abdômen':'M-1 76L-20 78L-16 116L-2 126Z',
 Pernas:'M-17 116L-26 132L-29 160L-22 187L-26 210L-20 242L-13 242L-11 208L-14 186L-2 154L-1 130Z'
}
function muscleMap(sessions){
 const parts=[...gnames,'Outros'].map(group=>{
   let exercises=sessions.flatMap(t=>t.ex.filter(x=>groupOf(x.name)===group))
   let logs=exercises.flatMap(x=>x.sets.filter(s=>!s.warm)),kg=logs.reduce((n,s)=>n+parse(s.kg)*parse(s.rep),0)
   return {group,exercises,count:logs.length,kg}
 })
 let peak=Math.max(1,...parts.map(x=>x.count))
 let man=(x,visible)=>'<g transform="translate('+x+' 0)"><path fill="#53555a" d="M-8 35Q-19 26-13 8Q0 -1 13 8Q19 26 8 35L13 46H-13Z M-59 130L-62 143L-54 146L-51 135Z M59 130L62 143L54 146L51 135Z M-20 243L-28 251H-11L-13 243Z M20 243L28 251H11L13 243Z"/>'+visible.map(i=>{
   let p=parts[i],col=p.count?'rgb('+Math.round(113+137*p.count/peak)+',49,59)':'#46484e'
   return '<g tabindex="0" role="button" data-a="muscles" data-v="'+i+'" aria-label="'+p.group+', '+p.count+' séries" fill="'+col+'"><title>'+p.group+' · '+sets(p.count)+'</title><path d="'+regions[p.group]+'"/><path transform="scale(-1 1)" d="'+regions[p.group]+'"/></g>'
 }).join('')+'</g>'
 let rows=parts.map((p,i)=>!p.count&&i===6?'':'<details id="mus'+i+'"><summary><span>'+p.group+'</span><b>'+p.count+' séries</b></summary><small>'+fmt(p.kg)+' kg</small><p>'+([...new Set(p.exercises.map(escName))].join(', ')||'Sem registros nesse período.')+'</p></details>').join('')
 return '<div class="distribution"><svg viewBox="0 0 270 260" aria-label="Distribuição de séries por músculo">'+man(65,[0,2,3,4,5])+man(205,[1,2,3,4])+'</svg><div>'+rows+'</div></div><small>Toque em uma região. O vermelho mais forte indica mais séries de trabalho no período. Cada série conta no grupo principal.</small>'
}
function hallOfFame(badges){
 return '<div class="hall">'+badges.map(([name,earned],i)=>'<div class="'+(earned?'won':'')+'"><span>'+ic('trophy',20)+'</span><b>'+name+'</b><small>'+(earned?'Conquistada':['Primeiro treino','50 treinos','100 treinos','Sessão de pernas','4 semanas na meta','Supere uma carga'][i])+'</small></div>').join('')+'</div>'
}
function planReview(){
 let ex=db.plans.flatMap(p=>p.ex)
 return gnames.map(g=>[g,ex.filter(x=>groupOf(x.name)===g).reduce((s,x)=>s+x.n,0)]).filter(([,n])=>n).map(([g,n])=>g+' '+n).join(' · ')
}
function checkTrend(){
 let sessions=db.history.filter(x=>!x.past||x.ex.length).slice(0,3)
 if(sessions.length<2)return ''
 let stressed=sessions.filter(x=>{let sets=done(x).filter(y=>!y.warm&&y.rir!=='');return sets.length>=3&&sets.filter(y=>y.rir==='0').length/sets.length>=.5})
 if(stressed.length<2)return ''
 return '<div class="noticeBox">Em '+stressed.length+' das últimas '+sessions.length+' sessões, pelo menos metade das séries com esforço informado chegou a RIR zero. Antes de aumentar a carga, reveja os intervalos, o descanso e a recuperação.</div>'
}
function periodSummary(h,period){
 let cutoff=byDays(day(),1-period),prev=db.history.filter(x=>x.date<cutoff&&x.date>=byDays(cutoff,-period)),kg=arr=>arr.reduce((s,x)=>s+volume(x),0),time=arr=>arr.reduce((t,x)=>t+x.min,0)
 let now=(db.cardio||[]).filter(t=>t.date>=cutoff),past=(db.cardio||[]).filter(t=>t.date<cutoff&&t.date>=byDays(cutoff,-period))
 let pairs=[['Treinos',h.length,prev.length],['Volume (kg)',kg(h),kg(prev)],['Cardio (min)',time(now),time(past)]]
 return '<div class="trend">'+pairs.map(([name,n,before])=>'<div><small>'+name+'</small><b>'+fmt(n)+'</b><small>antes '+fmt(before)+'</small></div>').join('')+'</div><small>Últimos '+period+' dias e os '+period+' anteriores</small>'
}
function dashboardFigures(){
 let {streak,pr,latestPR}=totals(),h=db.history
 if(!h.length)return ''
 return '<div class="figures">'+[
 ['entry','Último treino',h[0].name,Iron.date(h[0].date),h[0].key],
 ['calendar','Consistência',streak+' sem.', 'na meta'],
 ['records','Recordes',pr,latestPR?Iron.date(latestPR):'de carga'],
 ['report','Volume total',Iron.kg(h.reduce((s,t)=>s+volume(t),0)),'ver evolução']
 ].map(([cmd,title,number,detail,v])=>'<button data-a="'+cmd+'" data-v="'+e(v)+'"><small>'+title+'</small><b>'+e(number)+'</b><small>'+e(detail)+'</small></button>').join('')+'</div>'
}
function logList(dayKey){
 let cardio=(db.cardio||[]).filter(x=>x.date===dayKey)
 return cardio.map(x=>'<button class="row menu" data-a="openCardioDay" data-v="'+e(x.key)+'">'+e(x.kind)+' · '+(x.tracked?Timers.display(x.ms/1000):x.min+' min')+'</button>').join('')
}
function friendPanel(row,index){
 if(!row.mutual)return '<div class="contact"><b>'+e(row.peer.slice(0,8))+'</b><p>Aguardando o outro atleta adicionar teu código.</p>'+action('unlink','Cancelar',index)+'</div>'
 let card=JSON.parse(row.received||'{}')||{},sent=JSON.parse(row.sent||'{}')||{},when=week(0)[0],challenge=card.challenge===when||sent.challenge===when
 let stats=card.progress,opts='',current=totals()
 if(stats)opts+='<p>Em '+e(stats.date)+' · '+e(stats.n)+' treinos na semana e '+e(stats.pr)+' recordes no total. Tu tem '+current.n+' e '+current.pr+', respectivamente.</p>'+action('react','Aplaudir recorde',index)
 if(card.cheer)opts+='<p>👏 Recorde aplaudido em '+e(card.cheer)+'</p>'
 if(card.plans?.length)opts+='<p>Ficha recebida · '+e(card.plans.length)+' treinos</p>'+action('importPlans','Importar cópia editável',index)
 if(challenge)opts+='<p>Desafio da semana · cumprir a própria meta. '+(card.challenge===when&&sent.challenge===when?'Ambos aceitaram.':card.challenge===when?'Convite recebido.':'Convite enviado.')+' Teu placar é '+current.n+' de '+db.goal+'.</p>'
 let cmd=sent.challenge===when?'':action('challenge',challenge?'Aceitar desafio':'Desafiar nesta semana',index)
 return '<div class="contact"><b>'+e(row.peer.slice(0,8))+' · Conectado</b>'+opts+'<div class="clubActions">'+action('sendPlans','Enviar divisão sem cargas',index)+action('compare','Enviar frequência e recordes',index)+cmd+action('clearShared','Remover meus envios',index)+action('unlink','Desfazer vínculo',index)+'</div></div>'
}
document.addEventListener('keydown',ev=>{
 if(ev.target?.dataset?.a==='muscles'&&['Enter',' '].includes(ev.key)){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
})

// On small touch screens, dragging is limited to the order handle.
let touchSort=null
document.addEventListener('pointerdown',ev=>{
 if(ev.pointerType==='mouse'||!ev.target.closest('.order'))return
 let row=ev.target.closest('.exform');if(!row)return
 touchSort={start:ev.clientY,row,handle:ev.target}
 ev.target.setPointerCapture(ev.pointerId)
})
document.addEventListener('pointermove',ev=>{
 if(!touchSort||Math.abs(ev.clientY-touchSort.start)<6)return
 touchSort.row.classList.add('dragging')
 let next=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.exform')
 touchSort.over?.classList.remove('target')
 touchSort.over=next
 next?.classList.add('target')
 let box=modal.getBoundingClientRect()
 if(ev.clientY>box.bottom-50)modal.scrollTop+=12
 else if(ev.clientY<box.top+55)modal.scrollTop-=12
})
function endSort(ev){
 if(!touchSort)return
 let {row,over}=touchSort;touchSort=null
 row.classList.remove('dragging');over?.classList.remove('target')
 if(ev.type==='pointerup'&&over&&row!==over){
  readDraft();undoEx.push(structuredClone(draft.ex));draft.ex.splice(+over.dataset.index,0,draft.ex.splice(+row.dataset.index,1)[0]);drawList()
 }
}
document.addEventListener('pointerup',endSort)
document.addEventListener('pointercancel',endSort)
