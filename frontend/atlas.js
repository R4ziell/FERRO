'use strict'
const Atlas=(()=>{
 const {b,bar,menu,sel,field,check,val,yes,fig,detail,pref,date,kg,on,work,sum,types,mode,monday,units,mapping,samples,trend,sore,estimate,records,show,metrics,adherence,aliases}=Iron
 const colors=['#616570','#891f31','#eb4447','#e77e2d','#dec453','#51b58a'],states=['Dados insuficientes','Estímulo recente','Fadiga estimada alta','Em recuperação','Janela avançada','Janela decorrida']
 const outline='M119 9 Q102 8 101 22L102 36Q97 32 101 46L105 49 104 59Q94 68 75 71Q56 75 54 98L49 128 43 147Q35 156 29 184L20 204 11 213 5 231 9 231 14 222 10 242 13 244 17 230 16 246 19 246 23 231 22 244 26 241 31 224 30 209 46 180 57 158Q74 139 77 118L85 151 86 172 77 206Q67 233 76 271L83 305 80 327Q70 349 84 389L87 415 75 434 73 444Q80 449 99 444L103 431 101 409 110 362 109 328 111 306 117 261 120 240'
 const common=[
 [9,'M43 149Q34 157 25 199L30 205Q47 180 55 157L52 152Q40 172 35 184L46 151Z'],
 [4,'M71 73Q53 77 54 112L62 103Q62 85 77 73Z'],
 [21,'M83 326Q72 351 86 385L91 395L91 365 95 345 97 365 101 395Q112 352 106 330L96 319 90 337Z']]
 const front=[
 [10,'M105 57L81 70 111 74Z'],[3,'M78 73Q61 82 63 107L77 100 91 76Z'],
 [0,'M118 81L95 76 80 99Q97 89 118 94Z'],[1,'M118 96Q99 91 78 102Q87 118 118 111Z'],[2,'M118 113Q97 119 80 108L92 122 114 122Z'],
 [6,'M64 108Q49 123 53 146Q69 142 75 105Z'],[8,'M57 149Q68 139 74 120L69 141 61 153Z'],
 [11,'M78 112L83 141 90 127Z'],[15,'M84 137L94 125 100 135 102 175 109 200 88 177 87 154 96 166 86 149Z'],
 ...[124,142,160].map((y,i)=>[14,'M118 '+y+'q-20 -3 -17 12l17 4Z']),[14,'M103 176L118 178 118 215 107 194Z'],
 [20,'M84 183L75 222 92 199Z'],[19,'M96 205L117 224 110 272 107 244Z'],
 [17,'M92 201Q75 229 86 269L96 290 100 247Z M80 219Q67 251 86 294L92 296Q74 258 80 219Z M103 244Q93 281 106 298L110 283Z']]
 const back=[
 [10,'M106 54L81 73 99 90 118 127 118 67Z'],[5,'M81 74Q60 87 64 106L80 100 95 86Z'],
 [12,'M96 89L82 105 111 121Z'],[11,'M78 108Q81 137 91 143L109 171 110 125Z'],
 [13,'M112 119L106 176 118 198 118 131Z'],[15,'M87 145L89 179 104 186 103 166Z'],
 [7,'M61 110Q51 127 52 146L60 137 62 149Q75 131 76 104Z'],[20,'M88 180L77 210 97 193 109 195Z'],
 [16,'M80 213Q92 184 117 203L118 235Q92 247 78 230Z'],[19,'M103 240L117 237 109 276Z'],
 [18,'M77 233Q73 265 88 303L95 255 89 241Z M93 243L101 242 109 285 104 303 97 279Z']]
 let rear=false,chosen=1,zoom=1
 function anatomy(info){
  const paths=common.concat(rear?back:front)
  let body=[0,1].map(j=>`<g transform="${j?'translate(240 0) scale(-1 1)':''}"><path d="${outline}L120 9Z" stroke="#656974" fill="#292b33"/>
  <path d="M102 30Q103 11 120 12L120 59 109 54Z M89 307L105 305 103 318 94 326 86 313Z M87 389L95 406 101 387 97 420 90 420Z" fill="#41454c"/>
  ${paths.map(([i,d])=>`<path data-muscle="${i}" stroke="${i===chosen?'white':'#17191f'}" stroke-width="${i===chosen?1.6:1}" d="${d}" fill="${colors[info[i].level]}"><title>${units[i]} · ${states[info[i].level]}</title></path>`).join('')}
  <path d="${outline}L120 9Z" fill="url(#ribs)" pointer-events="none"/><path d="M110 62L117 78M83 106L111 103M96 210L102 257M52 117L57 137M83 351L89 372" fill="none" stroke="#fff" opacity=".16" pointer-events="none"/></g>`).join('')
  return `<svg viewBox="0 0 240 454" role="img" aria-label="Regiões musculares, ${rear?'costas':'frente'}" style="height:${zoom*350}px"><defs><linearGradient id="ribs"><stop stop-color="white" stop-opacity=".02"/><stop offset=".55" stop-color="white" stop-opacity=".16"/><stop offset=".73" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".37"/></linearGradient></defs>${body}</svg>`
 }
 const range=r=>!r.last?'Sem base':r.low+'–'+r.high+' h'
 function recovery(v){
  let list=samples(),info=units.map((_,i)=>estimate(i,list))
  if(v!==''&&v!=null)chosen=+v
  const i=chosen,r=info[i],q=r.checkin,t=day(),end=h=>new Date(h).toLocaleString('pt-BR',{day:'numeric',month:'short',...(r.start?{hour:'2-digit',minute:'2-digit'}:{})})
  pop('Recuperação muscular',bar(b('turn','Frente','0',!rear?'primary':'secondary'),b('turn','Costas','1',rear?'primary':'secondary'),b('zoom',zoom===1?'Ampliar':'Reduzir'))+
   `<div class="feAnatomy"><div class="feHuman">${anatomy(info)}</div><div class="feParts">${info.map((x,j)=>`<button data-a="femuscle" data-v="${j}" aria-pressed="${j===i}" aria-label="${units[j]}, ${states[x.level]}"><i style="background:${colors[x.level]}">${x.level||'–'}</i>${units[j]}</button>`).join('')}</div></div><h2>${units[i]}</h2><p>${r.level||'–'} · ${states[r.level]} · ${range(r)}</p>`+
   (r.last?`${Lab.timeline(i,r)}<p>Último estímulo em ${date(r.last.date)} · ${r.start?Math.floor(r.elapsed)+' h atrás':'horário desconhecido'}<br>${r.rows.map(x=>e(x.name)).join(' · ')}</p>${fig([[r.direct,'Séries diretas'],[r.indirect,'Indiretas'],[sum(r.weekly,x=>x.sets.length),'Séries na semana'],[kg(sum(r.weekly,x=>x.volume)),'Carga × reps na semana'],[new Set(r.all.map(x=>x.date)).size,'Dias com estímulo'],[r.trend,r.last.name]])}<p>Fim estimado entre ${end(r.from)} e ${end(r.end)}. Confiança ${r.confidence.toLowerCase()}.</p>`:'<p>Sem séries de trabalho identificadas para esta região. Vincule exercícios próprios no catálogo.</p>')+
   '<small>Mapa esquemático. Inclui camadas profundas em projeção. O fim da janela não comprova recuperação biológica.</small>'+
   (q?.pain>=2&&q.pain<=3?'<p class="red">Respeite a dor. Evite forçar a região e procure avaliação se a dor for intensa ou persistir.</p>':'')+
   detail('Como está hoje?'+(q?' · '+sore[q.pain]:''),sel('pain','Sensação',{'':'Selecione',...sore},q?.pain??'')+field('sleep','Horas de sono, se souber',q?.sleep,'number','step=".5" min="0" max="24"')+sel('quality','Sono',{'':'Não informar',ruim:'Ruim',normal:'Regular',boa:'Bom'},q?.quality)+check('tired','Cansaço geral',q?.tired)+b('sense','Salvar relato',i,'primary full')+(q?b('forgetSense','Apagar relato de hoje',i):''))+
   detail('Como calculamos',`<p>Hipótese do FERRO, sem validação clínica. Base de 18 h + 3 h por série direta e 1,2 h por indireta, até 30 h adicionais. Aquecimentos identificados ficam fora. A janela abre cerca de 6 h antes e termina de 12 a 24 h depois, arredondada em blocos de 6 h. Registro sem hora amplia a margem em um dia.</p><p>${r.effects?.join(' · ')||'Sem ajustes'}</p><p>Após três relatos entre 24 e 72 h, os últimos oito podem ajustar a próxima janela em −2 a +6 h. RPE é convertido para RIR. O mapa mostra cinco etapas pelo tempo transcorrido.</p><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/38689583/">Revisão sobre recuperação</a> · <a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/35708888/">Sono e desempenho</a>`)+menu('catalog','Catálogo e mapeamento'),true)
  $('.feHuman').onclick=ev=>{let id=ev.target.closest('[data-muscle]')?.dataset.muscle;if(id!=null)recovery(id)}
  let parts=$('.feParts'),el=parts.querySelector('[aria-pressed=true]');parts.scrollTop=el.offsetTop-parts.offsetTop-110
 }
 on('muscle',v=>{if(v!==''){if(!common.some(x=>x[0]===+v))rear=back.some(x=>x[0]===+v)&&!front.some(x=>x[0]===+v)}recovery(v)})
 on('turn',v=>{rear=v==='1';chosen=rear?11:1;recovery()})
 on('zoom',()=>{zoom=zoom===1?1.65:1;recovery()})
 const forget=i=>pref().feedback=(pref().feedback||[]).filter(x=>x.i!==+i||x.date!==day())
 on('forgetSense',i=>{forget(i);save();recovery(i)})
 on('sense',i=>{
  let sleep=val('sleep')===''?null:+val('sleep')
  if(val('pain')===''||sleep>24||sleep<0)return err('Selecione a sensação e confira as horas de sono.')
  let r=estimate(+i);forget(i);pref().feedback.push({i:+i,date:day(),pain:+val('pain'),quality:val('quality'),sleep,tired:yes('tired'),since:r.start?Math.floor(r.elapsed):null});Forge.refresh();save();recovery(i)
 })
 const patterns='press:Supino|fly:Adução horizontal|push:Flexão|pull:Puxada|row:Remada|pullover:Extensão do ombro|shrug:Elevação escapular|squat:Agachamento|single:Unilateral|legpress:Leg press|hinge:Dobradiça de quadril|extension:Extensão do joelho|curlleg:Flexão do joelho|abduct:Abdução|adduct:Adução|hip:Extensão do quadril|dead:Levantamento|calf:Flexão plantar|overhead:Desenvolvimento|lateral:Elevação lateral|front:Elevação frontal|rear:Abdução horizontal|curl:Flexão do cotovelo|tri:Extensão do cotovelo|crunch:Flexão de tronco|raise:Elevação de pernas|roll:Antiextensão|oblique:Rotação|wrist:Flexão do punho|back:Extensão lombar'.split('|').map(x=>x.split(':'))
 const names=a=>Object.fromEntries(a.map(x=>[x,x]))
 function catalog(){
  const list=[...moves].map(([name,m])=>({name,...m})).concat(pref().custom||[]),sets=samples(),kits=Object.keys(names(list.map(x=>x.kit)))
  pop('Catálogo de exercícios',field('query','Nome ou apelido','','search')+'<div class="pair">'+sel('mus','Região',{'':'Todas',...units})+sel('kit','Equipamento',{'':'Todos',...names(kits)})+sel('difficulty','Dificuldade',{'':'Todas',...names(['Básico','Avançado','Pessoal'])})+sel('pattern','Movimento',{'':'Todos',...Object.fromEntries(patterns)})+'</div>'+check('fav','Só favoritos')+bar(b('custom','Criar exercício'),btn('guideLegacy','Guia por grupo'))+'<div id="feLib"></div>',true)
  function refresh(){
   let fav=pref().fav||[]
   $('#feLib').innerHTML=list.filter(m=>(!yes('fav')||fav.includes(m.name))&&ascii(m.name+' '+(aliases[m.name]||m.alias||'')).includes(ascii(val('query')))&&(!val('kit')||val('kit')===m.kit)&&(!val('difficulty')||m.level===val('difficulty'))&&(!val('pattern')||m.family===val('pattern'))&&(val('mus')===''||mapping(m.name).flat().includes(+val('mus')))).map(m=>{
    let [x,y]=mapping(m.name),hist=sets.filter(r=>r.norm===norm(m.name)),alt=list.filter(n=>n.name!==m.name&&n.family===m.family&&n.kit!==m.kit).slice(0,4)
    return detail(m.name,`<small>${e([aliases[m.name]||m.alias,m.gear||m.kit,m.level].filter(Boolean).join(' · '))}</small><p>Direto · ${x.map(i=>units[i]).join(', ')}<br>Indireto · ${y.map(i=>units[i]).join(', ')||'—'}</p>`+(m.direct?'<p>'+e(m.notes)+'</p>':describeMove(m.name).replace(/^<details>.*?<\/summary>|<\/details>$/g,''))+'<p>Use uma amplitude confortável e pare se sentir dor.</p><small>Alternativas em outros equipamentos</small>'+alt.map(m=>e(m.name)).join(' · ')+bar(b('fav',fav.includes(m.name)?'Desfavoritar':'Favoritar',m.name),hist.length?b('exercise','Histórico · '+hist.length,m.name):'',m.direct?b('custom','Editar',m.name):''))
   }).join('')||'<p>Não há exercícios com esses filtros.</p>'
  }
  $$('#modal input,#modal select').forEach(x=>x.oninput=refresh);refresh()
 }
 on('catalog',catalog)
 on('fav',(v,t)=>{let p=pref();p.fav=(p.fav||[]).includes(v)?p.fav.filter(x=>x!==v):[...p.fav||[],v];save();t.textContent=p.fav.includes(v)?'Desfavoritar':'Favoritar'})
 on('custom',v=>{
  const x=pref().custom?.find(z=>z.name===v)||{}
  pop('Exercício pessoal',field('move','Nome igual ao da ficha',v,'text','maxlength="100"')+field('alias','Outro nome',x.alias)+sel('kit','Equipamento',names(['Peso corporal','Barra','Máquinas','Halteres','Acessórios']),x.kit)+sel('family','Movimento',Object.fromEntries(patterns),x.family)+field('notes','Execução e cuidados',x.notes,'text','maxlength="500"')+units.map((u,i)=>sel('m'+i,u,{0:'Sem participação',1:'Direta',2:'Indireta'},x.direct?.includes(i)?1:x.indirect?.includes(i)?2:0)).join('')+b('storeMove','Salvar exercício',v,'primary full'))
 })
 on('storeMove',v=>{
  let name=val('move'),arr=(pref().custom||[]).filter(x=>x.name!==v),ids=n=>units.map((x,i)=>i).filter(i=>+val('m'+i)===n)
  if(!name||byDuplicate(name,arr)||!ids(1).length)return err('Escolha um nome novo e pelo menos um músculo principal.')
  pref().custom=[...arr,{name,kit:val('kit'),alias:val('alias'),notes:val('notes'),level:'Pessoal',family:val('family'),direct:ids(1),indirect:ids(2)}];save();catalog()
 })
 function byDuplicate(name,a){return [...moves.keys(),...Object.values(aliases),...a.map(x=>x.name)].some(n=>ascii(n)===ascii(name))}
 function advise(rows,x){
  const r=rows.at(-1),p=rows.at(-2),step=+(pref().increments?.['x'+r?.norm]||pref().step||0)
  if(!r)return ['Sem histórico','Registre a primeira sessão.']
  const reports=r.direct.concat(r.indirect).map(i=>(pref().feedback||[]).filter(f=>f.i===i&&f.date<=day()).sort((a,b)=>a.date.localeCompare(b.date)).at(-1)).filter(f=>f&&(f.date===day()||f.pain===3&&f.date>=byDays(day(),-2)))
  const pause=reports.some(q=>[2,3].includes(q.pain))
  if(pause)return ['Reavalie antes de treinar','Há relato de dor. Evite forçar a região e procure avaliação se necessário.',null,'stop']
  if(reports.some(q=>q.tired||q.pain===4))return ['Reavaliar o volume','Tu relatou cansaço. Revise a recuperação antes de ajustar a ficha.',null,'stop']
  const reps=String(x?.reps||'').match(/^\s*(\d+)(?:\s*[-–—a]\s*(\d+))?\s*$/i)
  const min=+reps?.[1],max=+reps?.[2]||min,need=({'0':4,'1':3,'2':2})[pref().experience]
  if(!min||max<min||!need||!p||rows.length<need)return ['Manter a carga atual','Informe experiência e uma meta como 8–12. Para esse perfil, são necessários '+(need||'alguns')+' treinos comparáveis.']
  const recent=rows.slice(-need)
  if(r.date<byDays(day(),-28))return ['Revalidar a carga atual','O último registro tem mais de 28 dias. Registre uma sessão recente antes de progredir.']
  if(new Set(recent.map(z=>z.date)).size<need)return ['Manter a carga atual','Use treinos de datas diferentes para confirmar a tendência.']
  if(recent.some(z=>String(z.x.tech||'')!==String(r.x.tech||'')))return ['Manter a carga atual','A técnica registrada mudou. Separe a variação para comparar com segurança.']
  if(new Set(recent.map(z=>z.a.key)).size<need||recent.some(z=>z.sets.length!==x.n||z.max!==r.max||z.sets.some(s=>parse(s.kg)!==r.max)))return ['Manter a carga atual','A comparação exige '+need+' treinos distintos, com as séries previstas e mesma carga de trabalho.']
  if(recent.some(z=>!['','normal','tradicional','convencional','séries normais'].includes(String(z.x.tech||'').trim().toLowerCase())))return ['Manter a carga atual','Técnicas especiais exigem uma comparação específica. Não proponho mudança automática.']
  const pair=recent.slice(-2)
  if(pair.some(z=>z.sets.some(s=>s.rir===''||s.rir==null)))return ['Manter a carga atual','Falta o RIR ou RPE de alguma série nos dois últimos treinos.']
  let repeated=pair.every(z=>z.sets.filter(s=>+s.rep<min&&+s.rir<=1).length>=Math.ceil(z.sets.length/2))
  if(repeated&&step>0&&step<=r.max*.1)return ['Considerar reduzir a carga por uma sessão','Em dois treinos, pelo menos metade das séries ficou abaixo de '+min+' repetições com até 1 RIR. Confira a técnica e reavalie depois.',+(r.max-step).toFixed(2),'lower']
  if(repeated||r.reps/r.sets.length<p.reps/p.sets.length-1)return ['Reavaliar o volume','Houve queda de rendimento ou séries abaixo da faixa com pouca reserva. Confira a recuperação antes de mudar a carga.',null,'stop']
  if(pair.some(z=>z.sets.some(s=>+s.rir<2)))return ['Manter a carga atual','Houve série com menos de 2 repetições em reserva.']
  let idx=r.sets.slice(0,x.n).findIndex(s=>+s.rep<max)
  if(idx>=0)return ['Tentar mais uma repetição','Na série de trabalho '+(idx+1)+', foram '+r.sets[idx].rep+' repetições. Se estiver confortável, tente '+(+r.sets[idx].rep+1)+' com a mesma carga.',r.max,'rep',idx]
  if(p.sets.some(s=>+s.rep<max))return ['Manter a carga atual','O topo da faixa apareceu só no treino mais recente.']
  if(!step||step>r.max*.05||!r.max)return ['Manter a carga atual','Falta um incremento disponível de até 5% da carga registrada.']
  return ['Considerar '+kg(r.max+step),'Dois treinos no topo da faixa, com pelo menos 2 RIR em cada série. Confira a técnica e o equipamento.',+(r.max+step).toFixed(2),'raise']
 }
 function matching(name){
  return db.plans.flatMap(p=>p.ex.map((x,j)=>({x,p,j,key:p.id+'|'+j}))).filter(z=>norm(z.x.name)===norm(name))
 }
 function exercise(name,selected=''){
  let rows=samples().filter(x=>x.norm===norm(name)),r=rows.at(-1);if(!r)return flash('Sem séries de trabalho.')
  let targets=matching(name),choice=targets.find(t=>t.key===selected)||targets.find(t=>t.p.id===r.a.id)||targets[0]
  let box=''
  if(pref().assist&&choice){
   const {x,p,key}=choice
   const [headline,reason,next,kind,idx]=advise(rows,x),id=r.a.key+'|'+key+'|'+name
   let step=pref().increments?.['x'+r.norm]??pref().step??''
   const plan=sel('target','Ficha e exercício',Object.fromEntries(targets.map(o=>[o.key,o.p.name+' · nº '+(o.j+1)+' · '+o.x.n+' × '+o.x.reps])),key)
   const config=bar(field('increment','Passo do equipamento em kg',step||'','number','step="0.01" min="0.01" max="100"'),b('increment','Recalcular',name))
   const change=kind==='stop'?'':(kind==='rep'?field('repTarget','Meta da série '+(idx+1),+r.sets[idx].rep+1,'number','min="1" max="999"')+check('keepRep','Mostrar essa meta só na próxima sessão',true):field('suggest','Carga alvo em kg',next??r.max,'number','step=".01" min="0" max="9999"')+check('temp','Usar só na próxima sessão',kind==='lower'))+b('accept','Confirmar em '+p.name,name,'primary full')
   box=plan+config+(pref().dismiss?.includes(id)?b('undoDismiss','Ver de novo a sugestão',id):detail('Progressão · '+headline,'<p>'+e(reason)+'</p>'+change+b('dismiss','Dispensar esta sugestão',id),true))
  }
  const prev=rows.at(-2)
  pop(name,fig([[kg(Math.max(...rows.map(x=>x.max))),'Carga máxima'],[Math.max(...rows.map(x=>x.reps)),'Mais repetições na sessão'],[trend(rows),'Última comparação'],[r.rep+' × '+kg(r.max),'Último treino · melhor série'],[prev?prev.rep+' × '+kg(prev.max):'—','Treino anterior'],[r.est?kg(r.est):'—','Última 1RM estimada']])+
   Mentor.exerciseEvidence(rows)+Lab.variant(name)+box+
   graph(rows.map(x=>[date(x.date),Math.round(x.volume*(pref().lbs?2.20462:1)*100)/100]),pref().lbs?'Volume em lb':'Volume em kg')+rows.slice().reverse().map(x=>btn('entry',date(x.date)+' · '+kg(x.max)+' × '+x.rep+' · '+kg(x.volume),'','menu full',x.a.key)).join('')+menu('prefs','Configurar progressão'))
  if($('#itarget'))$('#itarget').onchange=()=>exercise(name,val('target'))
 }
 on('exercise',name=>exercise(name))
 on('increment',name=>{
  const k='x'+norm(name),a=pref().increments??={}
  if(!val('increment'))delete a[k]
  else if($('#iincrement').checkValidity())a[k]=+val('increment')
  else return err('Confira o incremento.')
  save();exercise(name,val('target'))
 })
 on('accept',name=>{
  const target=matching(name).find(t=>t.key===val('target'));if(!target)return err('Escolha a ficha de destino.')
  const {x}=target,rows=samples().filter(r=>r.norm===norm(name)),r=rows.at(-1),[, , ,kind,idx]=advise(rows,x)
  if(kind==='stop')return err('Revise a recuperação antes de ajustar a carga.')
  if(kind==='rep'){
   let n=+val('repTarget'),limit=Math.max(...x.reps.match(/\d+/g).map(Number))
   if(!Number.isInteger(n)||n<1||n>limit||idx>=x.n)return err('Confira a série e a faixa de repetições da ficha.')
   x.repGoal={n,idx,once:yes('keepRep')}
  }else{
   let load=val('suggest')
   if(!load||!validSet({kg:load,rep:'1'})||!$('#isuggest').checkValidity())return err('Confira a carga.')
   if(yes('temp'))x.nextLoad=load
   else{x.load=load;delete x.nextLoad}
  }
  save();render();modal.close();flash('Ajuste salvo em '+target.p.name)
 })
 on('undoDismiss',id=>{pref().dismiss=pref().dismiss.filter(k=>k!==id);save();modal.close();flash('Sugestão reativada no histórico.')})
 on('dismiss',id=>{(pref().dismiss??=[]).push(id);save();modal.close()})
 function graph(rows,title){
  let max=Math.max(1,...rows.map(t=>t[1]))
  return '<h3>'+e(title)+'</h3><div class="feGraph">'+rows.map(([l,n])=>`<span><small>${fmt(n)}</small><i style="height:${n/max*90}px"></i><small>${e(l)}</small></span>`).join('')+'</div>'
 }
 function dashboard(v='30'){
  let today=day(),d=new Date(today+'T12:00:00'),start=v==='all'?[...db.history,...db.cardio||[]].map(a=>a.date).sort()[0]||today:byDays(today,1-(+v||30))
  if(v==='6m'){d.setMonth(d.getMonth()-6);start=day(d)}
  if(v==='1y'){d.setFullYear(d.getFullYear()-1);start=day(d)}
  pop('Análise do treino',bar(...['7','30','90','6m','1y','all'].map((k,i)=>b('analytics',['7 d','30 d','90 d','6 meses','1 ano','Tudo'][i],k,k===v?'primary':'small')))+'<div class="pair">'+field('from','De',start,'date')+field('to','Até',today,'date')+'</div>'+sel('chart','Gráfico',{'sets':'Séries por região','week':'Treinos por semana','month':'Treinos por mês','rep':'Repetições por mês',volume:'Volume semanal em '+(pref().lbs?'lb':'kg'),records:'Recordes de carga por mês',minutes:'Cardio por mês em minutos',km:'Distância por mês em km',steps:'Passos por mês',energy:'Energia ativa estimada por mês em kcal'})+'<section id="feStats"></section>',true)
  function update(){
   let l=val('from'),u=val('to'),k=val('chart'),dest=$('#feStats')
   if(!l||!u||u>today||u<l||l<'1900-01-01')return dest.textContent='Confira as datas.'
   let filter=a=>a.date>=l&&a.date<=u,h=db.history.filter(filter),c=(db.cardio||[]).filter(filter),s=samples(h),seconds=sum(h,a=>a.duration),days=new Set(h.map(x=>x.date)),counts=new Map(),ex=new Map()
   for(let a of h){let w=k==='week'?monday(a.date):a.date.slice(0,7);counts.set(w,(counts.get(w)||0)+(k==='rep'?sum(a.ex,x=>sum(work(x),z=>+z.rep)):1))}
   for(let r of s)ex.set(r.name,(ex.get(r.name)||0)+1)
   let data=k==='sets'?units.map((u,i)=>[u,sum(s.filter(x=>x.direct.includes(i)),r=>r.sets.length)]).filter(x=>x[1]):['week','month','rep'].includes(k)?[...counts].sort():Lab.analysis(k,s,c)
   let measured=key=>c.some(x=>x[key]!=null&&x[key]!=='')?fmt(sum(c,r=>+r[key]||0)):'—'
   dest.innerHTML=fig([[h.length,'Treinos'],[clock(seconds),'Tempo registrado'],[days.size,'Dias de musculação'],[h.length?clock(Math.round(seconds/h.length)):'—','Tempo médio'],[sum(s,r=>r.sets.length),'Séries de trabalho'],[sum(s,r=>r.reps),'Repetições'],[kg(sum(s,r=>r.volume)),'Volume'],[clock(Math.round(sum(c,r=>r.ms??60000*r.min)/1000)),'Cardio'],[measured('km'),'Distância (km)'],[measured('steps'),'Passos'],[c.some(x=>x.tracked&&x.kcal!=null)?fmt(sum(c,r=>r.tracked?r.kcal||0:0)):'—','kcal ativas estimadas']])+bar(b('annual','Frequência anual'),b('records','Recordes pessoais'))+(data.length?graph(data,$('#ichart').selectedOptions[0].textContent):'<p>Sem dados para este gráfico.</p>')+'<h3>Exercícios no período</h3>'+[...ex].map(([n,a])=>menu('exercise',n+' · '+a,n)).join('')
  }
  $$('#modal input,#modal select').forEach(x=>x.onchange=update);update()
 }
 on('analytics',v=>dashboard(v||'30'))
 function annual(v){
  let year=+v||+day().slice(0,4),start=year+'-01-01',end=year+'-12-31',to=end<day()?end:day(),stats=adherence(start,to),cells='<i></i>'.repeat((weekday(start)+(pref().sunday?1:0))%7),months=Array(12).fill(0)
  for(let d=start;d<=end;d=byDays(d,1)){
   let m=metrics(d),n=m.lifts.length+m.card.length,t=m.lifts.length&&m.card.length?'M+C':m.lifts.length?'M':m.card.length?'C':m.s.rest?'D':m.s.miss?'F':m.planned?d<day()?'?':'P':'·'
   if(n)months[Number(d.slice(5,7))-1]++
   cells+=`<button class="heat${Math.min(n,3)}" data-a="feinspect" data-v="${d}" aria-label="${date(d)} · ${t}">${t}</button>`
  }
  pop('Frequência anual',bar(b('annual','‹',year-1),'<b>'+year+'</b>',year<Number(day().slice(0,4))?b('annual','›',year+1):'')+fig([[stats.days,'Dias ativos'],[stats.hits+' / '+stats.total,'Compromissos cumpridos'],[stats.active,'Sequência planejada'],[stats.best,'Melhor sequência']])+'<p>M musculação · C cardio · D descanso · F falta declarada · ? sem registro · P planejado · ponto livre</p><div class="feHeat">'+cells+'</div><small>'+(pref().sunday?'Domingo a sábado':'Segunda a domingo')+' em cada coluna. Arraste para ver o ano. No rotativo, só as sessões com sequência registrada entram como compromisso.</small>'+graph(months.map((n,i)=>[i+1,n]),'Dias ativos por mês')+detail('Adesão por semana',Object.entries(stats.counts).filter(([d,[a,n]])=>n).map(([d,[a,n]])=>'<p>'+date(d)+' · '+a+'/'+n+' · '+Math.round(100*a/n)+'%</p>').join('')||'Sem compromissos registrados.'),true)
 }
 on('annual',annual);on('inspect',d=>Planner.openDay(d))
 function recordPage(){
  let html=[...records().values()].sort((x,y)=>y.at(-1).date.localeCompare(x.at(-1).date)).map(a=>{
   let r=a.at(-1)
   return detail(r.name+' · '+show(r),a.slice().reverse().map(q=>btn(q.a.tracked||q.a.kind?'openCardioDay':'entry',date(q.date)+' · '+show(q)+(q.delta!=null?' · +'+fmt(q.delta)+'%':''),'','menu full',q.a.key)).join('')+menu('card','Criar cartão',r.a.key+'|'+r.k))
  }).join('')
  pop('Recordes pessoais','<p>As séries de trabalho formam a base. A estimativa de 1RM usa Epley em séries de 2 a 10 repetições com até 2 RIR. Não é um teste de força máxima. Toque no registro para corrigir a origem.</p>'+menu('legacy','Painel de cargas')+(html||'<p>Nenhum recorde registrado.</p>'))
 }
 on('records',recordPage);on('legacy',()=>window.records())
 return {catalog,recovery,exercise,advise,dashboard,annual,recordPage}
})()
