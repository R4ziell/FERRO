'use strict'
const Iron=(()=>{
 const actions=new Map(),on=(k,f)=>actions.set(k,f)
 const b=(id,title,v='',cl='secondary')=>btn('fe'+id,title,'',cl,v)
 const bar=(...s)=>'<div class="feBar">'+s.join('')+'</div>'
 const menu=(k,t,v)=>b(k,t,v,'menu full')
 const sel=(k,label,opts,v='')=>`<label>${e(label)}<select id="i${k}">${Object.entries(opts).map(([id,text])=>`<option value="${e(id)}" ${String(v)===id?'selected':''}>${e(text)}</option>`).join('')}</select></label>`
 const field=(k,l,v='',type='text',attrs='')=>`<label>${e(l)}<input id="i${k}" type="${type}" value="${e(v)}" ${attrs}></label>`
 const check=(k,t,y=false)=>`<label class="rail"><input id="i${k}" type="checkbox" ${y?'checked':''}>${e(t)}</label>`
 const val=k=>$('#i'+k)?.value?.trim()||'',yes=k=>!!$('#i'+k)?.checked
 const fig=rows=>'<div class="feFigures">'+rows.map(([n,t])=>'<div><b>'+e(n)+'</b><small>'+e(t)+'</small></div>').join('')+'</div>'
 const detail=(name,content,open=false)=>'<details class="feFold" '+(open?'open':'')+'><summary>'+e(name)+'</summary>'+content+'</details>'
 const pref=()=>db.iron??={},date=d=>pref().iso?d:stamp(d,{dateStyle:'short'}),kg=n=>fmt(Math.round(n*(pref().lbs?2.20462:1)*100)/100)+(pref().lbs?' lb':' kg')
 const work=x=>x.sets.filter(s=>s.done&&!s.warm&&x.tech!=='Aquecimento')
 const sum=(a,f)=>a.reduce((t,x)=>t+f(x),0)
 const types={walk:'Caminhada',run:'Corrida',bike:'Ciclismo'}
 const mode=r=>({treadRun:'run',treadWalk:'walk'})[r.mode]||r.mode||({Caminhada:'walk',Corrida:'run',Bicicleta:'bike'})[r.kind]||'other'
 const monday=weekStart
 const units='Peitoral superior|Peitoral médio|Peitoral inferior|Deltoide anterior|Deltoide lateral|Deltoide posterior|Bíceps|Tríceps|Braquial|Antebraços|Trapézio|Grande dorsal|Romboides|Eretores da coluna|Abdômen|Oblíquos|Glúteos|Quadríceps|Posteriores da coxa|Adutores|Abdutores|Panturrilhas'.split('|')
 const families={press:[[1],[0,2,3,7]],fly:[[1],[0,2,3]],push:[[1],[3,7,14]],pull:[[11],[6,8,9,12]],row:[[11,12],[5,6,9,10]],pullover:[[11],[1,7]],shrug:[[10],[9]],squat:[[17],[14,16,19,13]],single:[[17],[16,19,20]],legpress:[[17],[16]],hinge:[[18],[13,16,9]],extension:[[17],[]],curlleg:[[18],[21]],abduct:[[20],[16]],adduct:[[19],[]],hip:[[16],[18]],dead:[[16],[13,18,17,9]],calf:[[21],[]],overhead:[[3],[4,7]],lateral:[[4],[10]],front:[[3],[0]],rear:[[5],[12,10]],curl:[[6],[8,9]],tri:[[7],[]],crunch:[[14],[15]],raise:[[14],[15]],roll:[[14],[11,3]],oblique:[[15],[14]],wrist:[[9],[]],back:[[13],[16,18]]}
 const extra=[
 ['Peito','Supino inclinado na máquina','press','Máquinas'],['Peito','Crucifixo na polia baixa','fly','Máquinas'],['Peito','Supino declinado com halteres','press','Halteres'],
 ['Costas','Remada sentada com elástico','row','Acessórios'],['Costas','Puxada neutra na máquina','pull','Máquinas'],['Costas','Remada alta com apoio no peito','row','Máquinas'],
 ['Pernas','Afundo com halteres','single','Halteres'],['Pernas','Terra romeno com barra','hinge','Barra'],['Pernas','Flexora unilateral em pé','curlleg','Máquinas'],['Pernas','Elevação pélvica na máquina','hip','Máquinas'],
 ['Ombros','Crucifixo inverso com elástico','rear','Acessórios'],['Ombros','Elevação lateral sentada','lateral','Halteres'],['Braços','Rosca martelo na corda','curl','Máquinas'],['Braços','Tríceps francês na polia','tri','Máquinas'],
 ['Braços','Flexão de punho com halteres','wrist','Halteres'],['Costas','Extensão lombar no banco','back','Peso corporal'],['Abdômen','Abdominal diagonal','oblique','Peso corporal']]
 Object.assign(guideFamilies,{wrist:['Antebraços','Flexores dos dedos','Apoie os antebraços, palmas para cima. Flexione os punhos em amplitude confortável e volte devagar.','Mover os cotovelos ou usar impulso.'],back:['Eretores da coluna','Glúteos e posteriores','Regule o apoio abaixo do quadril. Incline o tronco a partir do quadril e volte até alinhar o corpo.','Hiperestender a coluna.'],oblique:['Oblíquos','Abdômen','Deite de costas e aproxime um ombro do joelho oposto com controle. Alterne os lados.','Puxar o pescoço.']})
 const aliases={'Voador':'Peck deck','Terra romeno com barra':'RDL','Agachamento livre':'Agachamento com barra','Elevação pélvica':'Hip thrust','Supino reto com barra':'Supino reto','Puxada alta':'Puxada alta aberta','Remada baixa':'Remada sentada na polia','Abdominal':'Crunch','Face pull':'Puxada para o rosto'}
 for(let row of extra)addMove(...row)
 const byName=new Map([...moves].flatMap(([n,m])=>[n,aliases[n]].filter(Boolean).map(k=>[ascii(k),m])))
 function mapping(name){
  const n=ascii(name),custom=db.iron?.custom?.find(x=>ascii(x.name)===n)
  if(custom)return [custom.direct,custom.indirect]
  let m=byName.get(n)
  if(!m)return [[],[]]
  if(/supino inclinado|crucifixo inclinado|crucifixo na polia baixa/.test(n))return [[0],[1,3,...(m.family==='press'?[7]:[])]]
  if(/declinado|paralelas/.test(n))return [[2],[1,3,7]]
  if(n.includes('maos proximas'))return [[7],[1,3]]
  if(/martelo|rosca inversa/.test(n))return [[8],[6,9]]
  if(n.includes('obliquo'))return families.oblique
  return families[m.family]||[[],[]]
 }
 function samples(history=db.history){
  let list=[]
  for(let a of history)for(let x of a.ex){
   let sets=work(x);if(!sets.length)continue
   const weights=sets.map(s=>parse(s.kg)),[direct,indirect]=mapping(x.name)
   const max=Math.max(...weights),rep=Math.max(...sets.filter(s=>parse(s.kg)===max).map(s=>+s.rep))
   let est=Math.max(0,...sets.filter(s=>+s.rep<=10&&+s.rep>=2&&parse(s.kg)>0&&s.rir!==''&&s.rir!=null&&+s.rir<=2).map(s=>parse(s.kg)*(1+Number(s.rep)/30)))
   list.push({a,x,date:a.date,norm:norm(x.name),name:x.name,direct,indirect,sets,max,rep,est,reps:sum(sets,s=>+s.rep),volume:sum(sets,s=>+s.rep*parse(s.kg))})
  }
  return list.sort((x,y)=>x.date.localeCompare(y.date)||x.a.start-y.a.start)
 }
 function trend(rows){
  if(rows.length<2)return 'Sem comparação'
  const a=rows.at(-1),p=rows.at(-2)
  if(a.max!==p.max)return a.max>p.max?'Carga maior':'Carga menor'
  return a.rep>p.rep?'Mais repetições':a.rep<p.rep?'Menos repetições':'Estável'
 }
 const sore=['Sem dor','Dor leve','Dor moderada','Dor intensa','Cansaço geral','Recuperação normal']
 function estimate(i,list=samples(),now=Date.now()){
  const all=list.filter(r=>r.direct.includes(i)||r.indirect.includes(i)),last=all.at(-1)
  const status=(db.iron?.feedback||[]).filter(x=>x.i===i&&x.date<=day())
  const checkin=status.findLast(x=>x.date===day())
  if(!last)return {i,all,level:0,checkin}
  const rows=all.filter(r=>r.a===last.a),own=r=>r.direct.includes(i),load=r=>r.sets.length*(own(r)?1:.4)
  const previous=all.filter(r=>r.a!==last.a),similar=all.filter(r=>r.norm===last.norm),prev=similar.at(-2)
  const weekly=all.filter(r=>r.date>=monday(day())&&r.date<=day()),seven=all.filter(r=>r.date>=byDays(last.date,-6)),before=all.filter(r=>r.date<byDays(last.date,-6)&&r.date>=byDays(last.date,-13))
  const logged=rows.flatMap(r=>r.sets).filter(s=>s.rir!=null&&s.rir!=='')
  const direct=sum(rows.filter(own),r=>r.sets.length),indirect=sum(rows.filter(r=>!own(r)),r=>r.sets.length)
  const start=last.a.finishedAt||(!last.a.past&&last.a.start&&day(new Date(last.a.start))===last.date?last.a.start+last.a.duration*1000:0)
  const t=start||new Date(last.date+'T00:00:00').getTime(),h=3600000
  let hours=18+Math.min(30,3*sum(rows,load))
  const effects=[]
  function mod(n,l){if(n){hours+=n;effects.push(l+' '+(n>0?'+':'')+n+' h')}}
  if(wholeLeg(i))mod(4,'Membro inferior')
  if(logged.length)mod(Math.round(10*sum(logged,s=>+s.rir===0?1:+s.rir<=2?.5:0)/logged.length),'Esforço')
  if(rows.some(r=>r.sets.some(s=>+s.rep>=15)))mod(2,'Série longa')
  if(previous.some(r=>r.date>=byDays(last.date,-2)))mod(5,'Estímulos próximos')
  if(before.length&&sum(seven,load)>sum(before,load)*1.3)mod(5,'Aumento de volume')
  if(similar.length<3)mod(4,'Pouco histórico')
  if(prev&&last.max>prev.max&&prev.max>0)mod(3,'Carga maior')
  if(prev&&last.max===prev.max&&last.rep<prev.rep)mod(3,'Queda de repetições')
  if(db.iron?.experience==='0')mod(3,'Início de prática')
  const recent=status.filter(x=>x.date>=last.date&&x.date>=byDays(day(),-1)).at(-1)
  if(recent){
   mod([0,3,8,12,6,0][recent.pain],'Relato recente')
   if(recent.sleep!=null&&recent.sleep<6||recent.quality==='ruim')mod(4,'Sono')
   if(recent.tired&&recent.pain!==4)mod(4,'Cansaço')
  }
  let past=status.filter(x=>x.date<last.date&&x.since>=24&&x.since<=72).slice(-8)
  if(past.length>=3)mod(Math.round(sum(past,x=>[2,3,4].includes(x.pain)?6:x.pain===5?-2:0)/past.length),'Relatos anteriores')
  const enough=logged.length>=2&&similar.length>=3&&!!start
  const low=Math.max(12,Math.floor((hours-6)/6)*6),high=Math.ceil((hours+(enough?12:24))/6)*6
  const end=t+(high+(start?0:24))*h,from=t+low*h
  const elapsed=Math.max(0,(now-t)/h),progress=Math.min(1,elapsed/((end-t)/h))
  return {i,all,last,rows,direct,indirect,weekly,checkin,start,elapsed,level:progress===1?5:progress<.2?1:progress<.45?2:progress<.74?3:4,low,high,end,from,progress,effects,confidence:enough?'Moderada':'Baixa',trend:trend(similar)}
 }
 function wholeLeg(i){return [16,17,18].includes(i)}
 function records(list=samples(),cards=db.cardio||[]){
  let lines=new Map()
  function add(k,name,n,unit,a,smaller=false){
   if(!Number.isFinite(n)||n<=0)return
   let arr=lines.get(k)||[],p=arr.at(-1)
   if(!p||(smaller?n<p.n:n>p.n)){
    const row={k,name,n,unit,a,date:a.date,prev:p?.n,delta:p?Math.abs((n/p.n-1)*100):null}
    if(p?.a.key===a.key){arr.pop();row.prev=p.prev;row.delta=p.prev?Math.abs((n/p.prev-1)*100):null}
    arr.push(row);lines.set(k,arr)
   }
  }
  let volumes=new Map()
  for(let r of list){
   add('kg:'+r.norm,r.name,r.max,'kg',r.a)
   add('est:'+r.norm,r.name+' · 1RM estimada',r.est,'kg',r.a)
   for(let s of r.sets)add('rep:'+r.norm+':'+parse(s.kg),r.name+' · '+kg(parse(s.kg)),+s.rep,'reps',r.a)
   volumes.set(r.a,(volumes.get(r.a)||0)+r.volume)
  }
  for(let [a,v] of volumes)add('volume','Volume em uma sessão',v,'kg',a)
  for(let a of [...cards].sort((x,y)=>x.date.localeCompare(y.date))){
   let k=mode(a),ms=a.ms??a.min*60000
   add('duration','Maior duração de cardio',ms,'ms',a)
   if(!types[k])continue
   add(k,types[k]+' mais longa',+a.km,'km',a)
   if(a.km>0)add(k+':time:'+a.km,types[k]+' · '+fmt(+a.km)+' km',ms,'ms',a,true)
   if(a.splitMs?.length)add(k+':split',types[k]+' · melhor km completo',Math.min(...a.splitMs),'ms',a,true)
  }
  return lines
 }
 const show=r=>r.unit==='kg'?kg(r.n):r.unit==='ms'?Timers.display(r.n/1000):fmt(r.n)+' '+r.unit
 function metrics(d){
  const s=Planner.schedule(d),planned=s.rest?[]:s.rows.filter(x=>x.id!=='rest'&&!['skip','moved'].includes(x.state))
  const lifts=db.history.filter(a=>a.date===d),card=(db.cardio||[]).filter(a=>a.date===d)
  const rot=lifts.filter(a=>a.agMode==='rotate'&&!a.repeatOnly&&a.planned!==false)
  return {d,s,lifts,card,planned:planned.length+rot.length,hit:planned.filter(x=>x.hit).length+rot.length}
 }
 function adherence(start,end){
  let active=0,best=0,total=0,hits=0,days=0,rest=0,weeks=new Set(),perfect=0,counts={}
  for(let d=start;d<=end;d=byDays(d,1)){
   let m=metrics(d)
   if(m.lifts.length||m.card.length){days++;weeks.add(monday(d))}
   if(m.s.rest)rest++
   let w=monday(d);counts[w]??=[0,0]
   hits+=m.hit;total+=m.planned;counts[w][0]+=m.hit;counts[w][1]+=m.planned
   if(!m.planned)continue
   if(m.hit===m.planned){active++;best=Math.max(best,active)}
   else if(d<day())active=0
  }
  for(let [w,[x,y]] of Object.entries(counts))if(w>=start&&byDays(w,6)<=end&&x&&x===y)perfect++
  return {hits,total,days,rest,weeks:weeks.size,perfect,counts,active,best}
 }
 document.addEventListener('click',async ev=>{
  const t=ev.target.closest('button[data-a^="fe"]')
  if(!t||!ready)return
  const f=actions.get(t.dataset.a.slice(2));if(!f)return
  t.disabled=true
  try{await f(t.dataset.v,t)}catch(x){
   const msg=({'403':'Sem permissão para esta ação.','409':'Este item mudou ou já existe. Atualize e tente novamente.','429':'Muitas ações. Aguarde um pouco.','400':'Confira os campos informados.','413':'Arquivo grande demais.'})[x.message]||'Ação não confirmada. Confira a conexão e tente de novo.'
   if(modal.open&&$('.error'))err(msg);else flash(msg)
  }finally{t.disabled=false}
 })
 return {b,bar,menu,sel,field,check,val,yes,fig,detail,pref,date,kg,on,work,sum,types,mode,monday,units,mapping,samples,trend,sore,estimate,records,show,metrics,adherence,aliases}
})()
