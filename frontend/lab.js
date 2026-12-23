'use strict'
// Painéis derivados. O nome da variação é o identificador de comparação da ficha.
const Lab=(()=>{
 const {on,b,bar,sel,field,detail,fig,val,pref,date,kg,sum,units,mapping,samples,sore}=Iron
 function timeline(i,r){
  if(!r.last)return ''
  const h=3600000,span=r.end-(r.start||new Date(r.last.date+'T00:00:00').getTime())
  const since=Math.max(0,100*(1-(r.end-r.from)/span))
  const rows=r.all.filter(x=>x.date>=byDays(day(),-27)),days=new Set(rows.map(x=>x.date)),direct=r.weekly.filter(x=>x.direct.includes(i)),aux=r.weekly.filter(x=>!x.direct.includes(i))
  const reports=(pref().feedback||[]).filter(x=>x.i===i).slice(-8).reverse()
  let last=[...new Set(r.all.map(x=>x.a))].slice(-6).reverse()
  const weight=x=>x.sets.length*(x.direct.includes(i)?1:.4)
  return `<section class="feWindow"><small>PROGRESSO ESTIMADO DA JANELA</small><strong>${Math.floor(r.progress*100)}%</strong><div class="feTrack" aria-hidden="true"><span style="left:${since}%"></span><b style="left:${100*r.progress}%"></b></div><div class="between"><small>Estímulo</small><small>Faixa estimada · ${r.low}–${r.high} h</small></div><p>${r.start?(r.progress===1?'A janela estimada terminou.':'Até o fim da faixa, cerca de '+Math.ceil((r.end-Date.now())/h)+' h.'):'Registro sem hora. O limite superior inclui um dia de margem.'} 100% indica o tempo do modelo, sem garantir recuperação completa.</p></section>`+
    detail('Distribuição da semana',fig([[sum(direct,x=>x.sets.length),'Séries diretas'],[sum(aux,x=>x.sets.length),'Séries auxiliares'],[kg(sum(direct,x=>x.volume)),'Volume direto'],[kg(sum(aux,x=>x.volume)),'Volume auxiliar']])+'<p>'+fmt(sum(r.weekly,weight))+' séries ponderadas. Cada série auxiliar conta 0,4 no modelo. O volume mostrado usa a carga registrada.</p>')+
    detail('Histórico · '+days.size+' dias com estímulo nos últimos 28 dias',last.map(a=>b('sessionLog',date(a.date)+' · '+a.name,a.key,'menu full')).join('')+reports.map(x=>'<p>'+date(x.date)+' · '+e(sore[x.pain])+(x.since!=null?' · '+x.since+' h depois':'')+'</p>').join(''))
 }
 on('sessionLog',id=>{let a=db.history.find(x=>x.key===id);if(a)entry(a)})
 function variant(name){
  const x=pref().custom?.find(t=>t.name===name)||moves.get(name)
  const options={}
  for(let a of db.plans)a.ex.forEach((v,j)=>{if(norm(v.name)===norm(name))options[a.id+'|'+j]=a.name+' · exercício '+(j+1)})
  if(!x||!Object.keys(options).length)return ''
  return detail('Separar outra máquina ou convenção de carga','<p>Crie uma variação para os próximos treinos. Escolha um identificador, como “máquina B” ou “por lado”. O histórico anterior fica com o nome original. A carga e as metas individuais desta posição ficam em branco.</p>'+sel('varPlan','Aplicar na ficha',options)+field('varName','Identificador','','text','maxlength="36"')+b('variant','Criar variação na ficha',name))
 }
 on('variant',name=>{
  const [pid,j]=val('varPlan').split('|'),p=db.plans.find(x=>x.id===pid),ex=p?.ex[j],label=val('varName')
  if(!ex||norm(ex.name)!==norm(name)||!label)return err('Confira a ficha e o identificador.')
  if(db.active?.id===pid)return err('Termine o treino atual antes de trocar a variação.')
  const newName=name+' · '+label,arr=pref().custom||[],m=arr.find(x=>x.name===name)||moves.get(name)
  if(!m||newName.length>100||[...moves.keys(),...arr.map(x=>x.name),...db.history.flatMap(x=>x.ex.map(y=>y.name))].some(n=>ascii(n)===ascii(newName)))return err('Use um identificador mais curto e ainda não utilizado.')
  if(!confirm('Usar “'+newName+'” em '+p.name+' nas próximas sessões e separar os recordes?'))return
  const [direct,indirect]=mapping(name)
  pref().custom=[...arr,{name:newName,kit:m.kit,family:m.family,direct,indirect,level:'Pessoal',notes:'Variação de '+name,alias:''}]
  ex.name=newName;ex.load='';delete ex.nextLoad;delete ex.repGoal
  save();modal.close();render();flash('Variação criada. Os registros anteriores foram mantidos.')
 })
 function analysis(k,rows,cardio){
  const values=new Map(),factor=pref().lbs?2.20462:1
  const tag=d=>k==='volume'?Iron.monday(d):d.slice(0,7)
  const inc=(d,v)=>{if(v!=null&&v!==''&&Number.isFinite(+v))values.set(tag(d),(values.get(tag(d))||0)+Number(v))}
  if(k==='volume')for(let r of rows)inc(r.date,r.volume*factor)
  if(k==='records'){
   const current=new Set(rows.map(x=>x.a))
   for(let [key,marks] of Iron.records(samples(),[]))if(key.startsWith('kg:'))for(let x of marks)if(current.has(x.a)&&x.prev)inc(x.date,1)
  }
  if(['km','steps','minutes','energy'].includes(k))for(let a of cardio)inc(a.date,k==='minutes'?(a.ms??a.min*60000)/60000:k==='energy'?(a.tracked?a.kcal:null):a[k])
  return [...values].sort().map(([d,v])=>[d,Math.round(v*100)/100])
 }
 function bodyPanel(arr){
  if(arr.length<2)return ''
  const labels=Object.fromEntries(arr.map((x,i)=>[i,date(x.date)+' · registro '+(arr.length-i)]))
  return detail('Comparar dois registros','<div class="pair">'+sel('baseline','Anterior',labels,arr.length-1)+sel('compare','Mais recente',labels,0)+'</div>'+b('bodyCompare','Ver diferenças')+'<div id="feDifference" aria-live="polite"></div>')
 }
 on('bodyCompare',()=>{
  const a=db.body[+val('baseline')],b=db.body[+val('compare')],el=$('#feDifference')
  if(!a||!b||a===b||a.date>b.date)return el.textContent='Selecione dois registros em ordem cronológica.'
  const rows=Object.entries(measures).filter(([k])=>[a[k],b[k]].every(t=>t!=null&&t!==''&&Number.isFinite(+t)))
  el.innerHTML=rows.map(([k,n])=>{let d=Math.round((b[k]-a[k])*100)/100;return '<div class="feDiff"><b>'+e(n)+'</b><span>'+fmt(+a[k])+' → '+fmt(+b[k])+'</span><strong>'+(d>0?'+':'')+fmt(d)+' '+e(unit(k))+'</strong></div>'}).join('')||'<p>Sem medidas em comum.</p>'
 })
 return {timeline,variant,analysis,bodyPanel}
})()
