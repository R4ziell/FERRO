'use strict'
const guideFamilies={
 press:['Peitoral','Tríceps e deltoide anterior','Apoie os pés, mantenha as escápulas firmes e empurre com os punhos sobre os cotovelos.','Rebater no fundo ou perder o apoio dos pés.'],
 fly:['Peitoral','Deltoide anterior','Abra e feche os braços em arco, com os cotovelos ligeiramente flexionados.','Transformar o movimento em supino ou forçar a abertura.'],
 push:['Peitoral','Tríceps e abdômen','Firme as mãos, controle a descida do tronco em bloco e empurre o apoio.','Soltar o quadril ou encolher os ombros.'],
 pull:['Dorsais','Bíceps e antebraços','Inicie com a pegada firme. Traga os cotovelos em direção às costelas e volte com controle.','Usar balanço ou puxar atrás da cabeça.'],
 row:['Dorsais','Trapézio e bíceps','Mantenha o tronco estável, conduza os cotovelos para trás e controle a volta.','Encolher os ombros ou girar o tronco.'],
 pullover:['Dorsais','Peitoral e tríceps','Mantenha leve flexão dos cotovelos e leve os braços de cima até as coxas.','Projetar o tronco ou dobrar os cotovelos no fim.'],
 shrug:['Trapézio superior','Antebraços','Com os braços estendidos, eleve os ombros e abaixe devagar.','Rodar os ombros ou inclinar a cabeça.'],
 squat:['Quadríceps','Glúteos e abdômen','Com os pés estáveis, flexione joelhos e quadris. Suba empurrando o chão.','Deixar os calcanhares descolarem ou os joelhos caírem para dentro.'],
 single:['Quadríceps','Glúteos e adutores','Apoie a perna da frente, flexione os dois joelhos e retorne com equilíbrio. Alterne os lados.','Dar passos curtos demais ou perder o equilíbrio na volta.'],
 legpress:['Quadríceps','Glúteos','Apoie o quadril no encosto e controle a plataforma na descida e na subida.','Descolar a lombar ou travar os joelhos bruscamente.'],
 hinge:['Posteriores da coxa','Glúteos e costas','Desloque o quadril para trás com joelhos levemente flexionados e mantenha a carga perto das pernas.','Curvar a lombar para ganhar amplitude.'],
 extension:['Quadríceps','Estabilizadores do quadril','Alinhe o joelho ao eixo da máquina. Estenda as pernas e controle o retorno.','Tirar o quadril do banco ou chutar a carga.'],
 curlleg:['Posteriores da coxa','Panturrilhas','Alinhe o joelho ao eixo e aproxime os calcanhares dos glúteos sem deslocar o quadril.','Arquear a lombar ou soltar o peso na volta.'],
 abduct:['Glúteo médio','Glúteo mínimo','Abra as pernas contra o apoio mantendo a pelve estável.','Usar impulso ou bater os pesos no retorno.'],
 adduct:['Adutores','Estabilizadores do quadril','Aproxime as pernas devagar e retorne até uma amplitude confortável.','Forçar a abertura ou soltar o peso.'],
 hip:['Glúteos','Posteriores da coxa','Estenda o quadril com o abdômen firme. Pare antes de arquear as costas.','Compensar o movimento com a lombar.'],
 dead:['Glúteos','Posteriores e costas','Alinhe a carga próxima ao meio dos pés. Empurre o chão e estenda joelhos e quadril juntos.','Puxar com tranco ou afastar a carga das pernas.'],
 calf:['Panturrilhas','Estabilizadores do tornozelo','Eleve os calcanhares sobre o antepé, pause e desça com controle.','Quicar no final ou virar os tornozelos para fora.'],
 overhead:['Deltoides','Tríceps','Com o tronco firme, leve a carga acima da cabeça e retorne perto dos ombros.','Arquear as costas ou perder o alinhamento dos punhos.'],
 lateral:['Deltoide lateral','Trapézio','Eleve os braços para os lados com os cotovelos levemente flexionados.','Tomar impulso ou encolher os ombros.'],
 front:['Deltoide anterior','Peitoral superior','Eleve os braços à frente até uma altura confortável e desça sem embalo.','Jogar o tronco para trás.'],
 rear:['Deltoide posterior','Romboides e trapézio','Afaste os braços e leve os cotovelos para trás sem projetar o pescoço.','Levantar os ombros ou balançar o tronco.'],
 curl:['Bíceps','Braquial e antebraços','Flexione os cotovelos sem perder o alinhamento dos punhos e controle a descida.','Levar os cotovelos à frente ou embalar a lombar.'],
 tri:['Tríceps','Estabilizadores do ombro','Mantenha os braços estáveis, estenda os cotovelos e volte com controle.','Mover o ombro para ganhar impulso.'],
 crunch:['Reto abdominal','Oblíquos','Aproxime as costelas da pelve ao soltar o ar. Retorne sem relaxar de uma vez.','Puxar a cabeça com as mãos.'],
 raise:['Abdômen','Flexores do quadril','Estabilize o tronco e eleve as pernas controlando a pelve na volta.','Ganhar velocidade com balanço.'],
 roll:['Abdômen','Dorsais e ombros','Leve a roda à frente mantendo a pelve estável e retorne na amplitude que controla.','Deixar a lombar afundar.']
}
const families=[
 'press press press press press press fly fly fly fly push push',
 'pull pull pull row row row row row row pull pull pullover shrug',
 'squat single squat squat squat squat legpress legpress hinge hinge single single extension curlleg curlleg abduct adduct hip hip dead dead calf calf calf',
 'overhead overhead overhead lateral lateral front rear rear rear',
 'curl curl curl curl curl curl curl curl curl tri tri tri tri tri tri',
 'crunch crunch raise raise crunch crunch roll'
]
const equipmentCodes=['BHHMBBHHMMCZ','MMMMBHHMBZM MH'.replace(' ',''),'BCHMMBMMBHCCMMMMMCMBBCMM','HBMHMHHMM','BHBHMMHHBHMBMHM','CMCCMCZ']
const moves=new Map()
Object.entries(groups).forEach(([group,list],i)=>list.forEach((name,j)=>{
 let family=families[i].split(' ')[j],code=equipmentCodes[i][j]
 let kit=({B:'Barra',M:'Máquinas',C:'Peso corporal',H:'Halteres',Z:'Acessórios'})[code]
 let gear=({'Paralelas':'Barras paralelas','Elevação de pernas':'Colchonete','Barra fixa':'Barra fixa','Roda abdominal':'Roda','Agachamento búlgaro':'Banco firme','Elevação pélvica':'Banco firme','Remada com apoio no peito':'Banco inclinado e halteres','Desenvolvimento militar':'Barra','Supino reto com barra':'Banco e barra'})[name]||(/supino|crucifixo inclinado|crucifixo reto|inclinada/i.test(name)&&kit!=='Máquinas'?'Banco e '+kit.toLowerCase():kit)
 let level=/terra|curvada|livre|búlgaro|Barra fixa$|Paralelas|militar|Agachamento frontal|Roda abdominal|Terra sumô/.test(name)?'Avançado':'Básico'
 moves.set(name,{group,family,kit,gear,level})
}))
function addMove(group,name,family,kit='Peso corporal',gear=kit){
 groups[group].push(name);moves.set(name,{group,family,kit,gear,level:'Básico'})
}
addMove('Pernas','Agachamento sem carga','squat')
addMove('Pernas','Ponte de glúteos no solo','hip')
addMove('Pernas','Passada para trás','single')
addMove('Pernas','Elevação de panturrilha unilateral','calf')
addMove('Peito','Flexão com joelhos apoiados','push')
addMove('Peito','Flexão na parede','push')
addMove('Peito','Supino no chão com halteres','press','Halteres')
addMove('Ombros','Elevação em T deitado de bruços','rear')
addMove('Costas','Remada com halteres','row','Halteres')
addMove('Costas','Puxada deitado de bruços sem carga','pull')
addMove('Costas','Remada com elástico','row','Acessórios','Elástico com ancoragem segura')
addMove('Braços','Flexão com mãos próximas','push')
addMove('Braços','Rosca direta com halteres','curl','Halteres')
addMove('Braços','Tríceps na máquina','tri','Máquinas')
const equip=name=>moves.get(name)?.kit,level=name=>moves.get(name)?.level
function describeMove(name){
 let m=moves.get(name),[primary,secondary,how,avoid]=guideFamilies[m.family]
 if(name==='Flexão com mãos próximas'){primary='Tríceps';secondary='Peitoral'}
 if(name==='Rosca 21')how+=' Faça 7 repetições na metade inferior, 7 na superior e 7 completas.'
 if(name==='Face pull')how='Puxe a corda na direção do rosto, separando as mãos com controle.'
 if(name.includes('deitado de bruços sem carga'))how='Com a testa apoiada, estenda os braços acima da cabeça e puxe os cotovelos para junto das costelas sem tirar o peito do chão.'
 let alternatives=[...moves].filter(([n,k])=>n!==name&&k.family===m.family).map(([n])=>n).slice(0,3)
 let labels=[m.gear,m.level].map(e).join(' · ')
 return '<details><summary>'+e(name)+'</summary><small>'+labels+'</small><p><b>'+primary+'</b> · '+secondary+'</p><p>'+how+'</p><small>Evite</small><p>'+avoid+'</p>'+(alternatives.length?'<small>Variações do mesmo movimento</small><p>'+alternatives.map(e).join(' · ')+'</p>':'')+'</details>'
}
const routines={
 'Upper/Lower':[['Upper A',0,'013bt'],['Lower A',1,'QHc5'],['Upper B',2,'103tb'],['Lower B',1,'HQc5']],
 'Push/Pull/Legs':[['Push',0,'03t'],['Pull',2,'1br'],['Legs',1,'QHc5']],
 'Full Body':[['Full Body A',3,'Q01b5'],['Full Body B',3,'H13t5'],['Full Body C',3,'10Q3c']],
 ABC:[['Peito e tríceps',0,'0t'],['Costas e bíceps',2,'1b'],['Pernas e ombros',1,'QH3c5']],
 ABCD:[['Peito e tríceps',0,'0t'],['Costas e bíceps',2,'1b'],['Pernas',1,'QHc'],['Ombros e core',6,'35r']],
 ABCDE:[['Peito',0,'0'],['Costas',2,'1'],['Pernas',1,'QHc'],['Ombros',6,'3r'],['Braços e core',4,'bt5']],
 'Arnold Split':[['Peito e costas',0,'01'],['Ombros e braços',6,'3bt'],['Pernas e core',1,'QHc5']],
 'Torso/Limbs':[['Torso',2,'0135'],['Membros',1,'QHbtc']],
 'Personalizada':[]
}
function generate(p){
 const matches=(s,n)=>ascii(s||'').split(',').some(t=>t.trim()&&ascii(n).includes(t.trim()))
 const dayCount=Number(p.days),workouts=routines[p.split],n=p.xp==='Iniciante'?2:p.xp==='Avançado'&&+p.time>=60?4:3
 const counts={},history={},past=new Set()
 let limit=Math.max(1,Math.min(8,Math.floor((+p.time-2)/((p.goal==='Força'?3.2:2.25)*n+1))))
 let templateCount=workouts.length
 if(p.split==='Upper/Lower'&&dayCount<=2)templateCount=2
 if(p.split==='Full Body')templateCount=Math.min(dayCount,3)
 let slots=Math.max(dayCount,templateCount)
 let frequency=Math.max(1,Math.ceil(dayCount/templateCount))
 let cap=Math.ceil((p.xp==='Iniciante'?10:15)*Math.max(1,slots/dayCount)/n)
 const selectors={b:['curl'],t:['tri'],r:['rear'],Q:['squat','legpress','single','extension'],H:['hinge','curlleg','hip','dead'],c:['calf']}
 return Array.from({length:slots},(_,i)=>{
 let [name,pic,seq]=workouts[i%templateCount],ex=[],familiesUsed=new Set()
 let pools=[...seq].map(key=>{
   let opts=[...moves].filter(([name,m])=>{
     if(selectors[key]?!selectors[key].includes(m.family):m.group!==gnames[+key]||(key==='3'&&m.family==='rear'&&seq.includes('r')))return false
     if(matches(p.avoid,[name,m.group,guideFamilies[m.family][0]].join(' ')))return false
     if(p.kit!=='Academia'&&m.kit!=='Peso corporal'&&p.kit!==m.kit)return false
     if(p.kit==='Peso corporal'&&m.gear==='Banco firme')return false
     if(p.xp==='Iniciante'&&m.level==='Avançado')return false
     return true
   })
   let priority=opts.some(([nm,m])=>m.group===p.focus||matches(p.fav,nm))
   return {key,opts,priority}
 }).sort((a,b)=>Number(b.priority)-Number(a.priority))
 for(let round=0;round<limit;round++)for(let pool of pools){
   if(!pool.opts.length||ex.length>=limit)continue
   const score=([nm,m])=> (matches(p.fav,nm)?-80:0)+(history[nm]||0)*5+(past.has(nm)?4:0)+(familiesUsed.has(m.family)?7:0)+(m.kit==='Peso corporal'&&p.kit!=='Peso corporal'?2:0)
   pool.opts.sort((a,b)=>score(a)-score(b))
   let [nm,m]=pool.opts.shift(),g=m.group
   let key=g==='Braços'?m.family:g
   let budget=cap+(g===p.focus?1:0)
   if((counts[key]||0)>=budget||ex.filter(x=>moves.get(x.name).family===m.family).length>=2)continue
   if(ex.filter(x=>moves.get(x.name).group===g).length>=Math.ceil(budget/(p.split==='Full Body'?dayCount:frequency))+1)continue
   history[nm]=(history[nm]||0)+1;counts[key]=(counts[key]||0)+1
   familiesUsed.add(m.family)
   let heavy=p.goal==='Força'&&['press','squat','row','dead','overhead','pull','legpress'].includes(m.family)
   ex.push({name:nm,n,reps:nm==='Rosca 21'?'21':heavy?'6–8':p.goal==='Resistência'?'12–15':'8–12',wait:heavy?'150':'90',effort:'RIR 2'})
 }
 past.clear();ex.forEach(x=>past.add(x.name))
 let label=/^(Upper |Lower |Full Body )/.test(name)?name:String.fromCharCode(65+i)+' · '+name
 return {id:uid(),name:label,pic,ex}
 }).filter(t=>t.ex.length)
}
let undoPlans=null
function estimateMinutes(p){
 const seconds=p.ex.reduce((s,x)=>s+60+x.n*42+Math.max(0,x.n-1)*Number(x.wait||db.rest),0)
 return Math.max(5,Math.ceil(seconds/300)*5)
}
