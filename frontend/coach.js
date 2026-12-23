'use strict'
const levels={soft:'I · Tranquilo',light:'II · Disciplinado',brutal:'III · Brutal',heavy:'IV · Inferno',off:'Desligado'}
const topics={repWin:'Melhora de repetições',award:'Nova conquista',fav:'Favoritos',minutes:'Tempo disponível',start:'Início',back:'Retomada',miss:'Falta declarada',delay:'Adiamentos',skip:'Cardio pulado',cardio:'Cardio registrado',over:'Intervalo',omit:'Exercício sem registro',up:'Carga',pr:'Recorde',hard:'Esforço',week:'Meta semanal',well:'Volta da pausa',early:'Sessão parcial',forgot:'Registro atrasado',better:'Frequência',goal:'Conquista',flat:'Carga estável',rest:'Descanso',plan:'Próximo treino'}
const dictionary=['filho da puta','corno','desgraçado','arrombado','vagabundo','miserável','cabeça de rola','animal','zé buceta','pau no cu']
const questions=['O que te fez começar na academia?','Qual foi o momento em que você decidiu que precisava mudar?','O que você sente quando se olha no espelho?','O que mais te incomoda na sua rotina atual?','Quais são suas maiores frustrações?','Já te chamaram de alguma coisa que ficou marcada na sua memória?','De que maneira essas experiências influenciaram sua decisão de treinar?','O que você gostaria de provar para si mesmo?','Qual é a sua maior dificuldade para manter a disciplina?','O que costuma fazer você desistir?','Qual desculpa você mais utiliza para faltar?','Existe alguma conquista que mudaria a maneira como você se enxerga?','Como você gostaria de estar daqui a seis meses?','Existe alguém que te inspira?','O que faria você sentir orgulho de si mesmo?','Como você gostaria que o Fiscal falasse com você?','Quais palavras, apelidos e brincadeiras você aceita?','Existe algum assunto que o Fiscal nunca deve mencionar?','CONTE SUA HISTÓRIA']
const scales=['Humor','Energia','Qualidade do sono','Motivação','Estresse','Cansaço físico','Confiança']
const replies=['Já estou indo','Hoje não consigo','Estou cansado','Tenho pouco tempo','Já treinei, esqueci de registrar','Hoje é descanso','Me cobra mais','Pega mais leve','Essa foi boa','Nunca mais fala isso','Quero conversar','Vou adiar','Concluí minha meta pessoal']
const F=()=>db.personal??=( {config:{},answers:[],journal:[],memory:[],votes:{},avoid:[],postponed:0})
const settings=()=>F().config
const wordsOf=s=>String(s||'').split(/[,\n]/).map(t=>ascii(t)).filter(Boolean)
const themesF=[/cartorio|firma|assinatura|reconhecimento/,/diploma|aula|prova|escola/,/inventario|empresa|licenca|salario|expediente|bater ponto|holerite/,/alugu[ei]|endereco|correspondencia|inquilino/,/capitulo|roteiro|novela|filme|cena/,/vidente|adivinh|telepatia|bola de cristal/,/multa|juros|boleto|divida/,/grafico|linha reta|regua|pista de aeroporto/,/musica|playlist|dj/]
const rawLang=/caralho|cacete|merda|puta que pariu|foder|%|filho da puta|corno|arrombado|desgracad|miseravel|vagabundo|rola\b|buceta|pau no cu|animal\b|porra/
const sensitive=/luto|morreu|morte|perdi|suicid|mat(ar|ei)|depress|desist|panico|trauma|abus|rejei|fora\b|deixou|espelho|insegur|chora|medo|vergonha|exaust|ansiedad|violencia|dor\b|lesao|machuc|doente|cansad|sem energia|nao aguent|mal\b|odio|odeio|esgotad|esgotou|triste|humilh|bullying|sofr|magoa|desanimo|péssim/
function allowedText(s,c=settings()){
 let n=ascii(String(s||''))
 return !wordsOf([c.ban,c.secret,F().answers?.[17]?.text].join(',')).some(w=>n.includes(w))
}
function inputContext(){
 let f=F(),r=f.journal.find(x=>x.date===day()&&x.shared),background=f.answers.filter((a,i)=>a&&i!==17&&a.scope!=='private').map(a=>a.text).join(' ')
 let weary=r&&(r.ratings.some((v,i)=>v&&([4,5].includes(i)?+v>=4:+v<=2))||sensitive.test(ascii(r.note)))
 const care=db.iron?.softFeedback&&db.iron.feedback?.some(x=>x.date===day()&&(x.tired||[2,3,4].includes(x.pain)))
 return {gentle:!!(care||weary||r?.note.trim()||f.calm===day()||f.limited===day()||db.pauseUntil>=day()||sensitive.test(ascii(background))),short:/tempo|turno|corrid|hora/.test(ascii(background)),direct:f.answers.filter((a,i)=>[0,7,11,12,13,14].includes(i)&&a?.scope==='direct'&&a.text.trim()&&a.text.length<=110&&!sensitive.test(ascii(a.text))&&!rawLang.test(ascii(a.text)))}
}
function selectedTone(id,c=settings()){
 if(fiscal.tone==='off')return 'off'
 if(inputContext().gentle||id==='well')return 'soft'
 if(['heavy','brutal'].includes(fiscal.tone)&&(!c.opt||!+c.swear||!+c.sarcasm))return 'light'
 return fiscal.tone
}
function drawLine(id,data={},preview=false,which=null){
 const f=F(),c=settings(),tone=which||selectedTone(id,c)
 if(tone==='off'||!voices[id]||(!preview&&c.disabled?.includes(id)))return
 const nickname=c.nick||db.name
 const recent=f.memory.filter(x=>x.date>byDays(day(),-30))
 const insults=(c.insults||[]).filter(x=>dictionary.includes(x)&&allowedText(x))
 const sample=insults
 let list=[]
 for(let [i,line] of voices[id][tone].entries()){
   const key=tone+'-'+id+'-'+i
   if(!preview&&(f.avoid.includes(key)||recent.some(x=>x.key===key)))continue
   if(line.includes('%')&&!sample.length)continue
   let s=line.replace(/[@#~%]/g,t=>String(({'@':data.name,'#':data.n,'~':data.prev,'%':sample[Math.floor(Math.random()*sample.length)]})[t]??''))
   if(!allowedText(s))continue
   let vulgar=rawLang.test(ascii(line))
   if(vulgar&&(!c.opt||+c.swear<1||(+c.swear<3&&/foder|puta|%/.test(line))))continue
   let tokens=ascii(line).split(/\W+/).filter(x=>x.length>3)
   let theme=themesF.findIndex(rx=>rx.test(ascii(line)))
   let similar=recent.slice(-8).some(x=>(theme>=0&&x.theme===theme)||(tokens.length&&tokens.filter(y=>x.tokens.includes(y)).length/tokens.length>.62))
   if(similar&&!preview)continue
   if(['miss','delay','skip','omit','over','early'].includes(id)&&!preview&&Number(c.pressure??3)<2&&vulgar)continue
   let weight=1+Math.max(0,f.votes[key]||0)*2
   if(vulgar)weight*=.2+Number(c.swear||1)/3
   if(/[?!]/.test(line))weight*=.2+Number(c.sarcasm??2)/2
   list.push({key,theme,tokens,text:s,score:Math.pow(Math.random(),1/weight)})
 }
 let best=list.sort((a,b)=>b.score-a.score)[0]
 if(!best){
  if(!preview&&['start','plan'].includes(id)){
   let plan=db.active||nextPlan(),favs=wordsOf(db.pref?.fav)
   let fav=plan.ex.find(x=>favs.includes(ascii(x.name)))
   if(fav&&!sensitive.test(ascii(fav.name))&&!rawLang.test(ascii(fav.name))){
    let match=drawLine('fav',{name:fav.name});if(match)return match
   }
   if(Number(db.pref?.time)>0)return drawLine('minutes',{name:plan.name,n:Number(db.pref.time)})
  }
  return
 }
 if(preview)return best.text
 const context=inputContext()
 if(!context.gentle&&['start','plan','pr','goal','week','better','back'].includes(id)){
   let refs=context.direct,ref=refs[Math.floor(Math.random()*refs.length)]
   let extra=ref&&['soft','light'].includes(tone)?'Tu escreveu “'+ref.text+'”.':''
   if(c.phrase&&Math.random()<.45)extra=c.phrase
   if(c.joke&&c.optJoke&&Math.random()<(+c.humor||0)/6&&['pr','week','better'].includes(id))extra=c.joke
   if(extra&&allowedText(extra)&&!sensitive.test(ascii(extra))&&!rawLang.test(ascii(extra))&&(!f.quoted||f.quoted<=byDays(day(),-3))){best.text+=' '+extra;f.quoted=day()}
 }
 if(nickname&&nickname!=='Atleta'&&allowedText(nickname)&&!rawLang.test(ascii(nickname))&&!sensitive.test(ascii(nickname))&&!best.text.startsWith('Ô ')&&Math.random()<.32)best.text=nickname+', '+best.text[0].toLowerCase()+best.text.slice(1)
 if(['plan','start'].includes(id)&&db.pref?.time&&(context.short||f.limited===day()))best.text+=' Tua janela habitual é de '+Number(db.pref.time)+' min. Dá pra editar a duração.'
 f.memory=[...recent,{date:day(),key:best.key,tokens:best.tokens,theme:best.theme}]
 return {key:best.key,text:best.text,id,date:day(),tone}
}
function muted(){
 return Planner.reminder(day()).rest||fiscal.tone==='off'||db.pauseUntil>=day()||F().quiet===day()||['rest','later'].includes(fiscal.notes[day()])
}
function say(id,name='',n=0,prev=0){
 if(muted()&&!(id==='rest'&&fiscal.tone!=='off'))return
 let f=F(),c=settings()
 if(+c.pressure===0&&['over','miss','skip','delay','omit','early'].includes(id))return
 let line=drawLine(id,{name,n,prev})
 if(!line){f.current=null;if($('#coachLive'))$('#coachLive').textContent='';save();return}
 f.current=line
 Forge.notice('coach',day()+id,'Recado do Fiscal','fiscal')
 save()
 if($('#coachLive'))$('#coachLive').textContent=line.text
 if(id!=='rest'&&id!=='plan'&&id!=='minutes'&&id!=='fav')sendNotice(id)
 return line.text
}
function fiscalState(){
 if(fiscal.tone==='off')return null
 let info=computeDay(day()),f=F(),s=f.current,active=info.active
 let txt=s?.date===day()&&allowedText(s.text)&&!f.avoid.includes(s.key)&&s.tone===selectedTone(s.id)?s.text:''
 let urgent=['M','S','T','C','R','G','W','K'].includes(info.code)
 if(muted())txt=info.flag==='rest'&&s?.id==='rest'?txt:'Cobranças pausadas.'
 else if(!txt||urgent&&!['M','S'].includes(info.code))txt=({T:'O treino planejado ontem está sem registro. Se fez, confere o histórico.',C:'O cardio planejado ontem está sem registro. Quer conferir?',R:'Sessão aberta. Confere o que já foi registrado antes de fechar.',G:info.pending+' treino(s) até a meta. Confere se ficou algo sem registro.',W:'A semana anterior fechou com '+(db.goal-info.missed)+' registros de treino.',K:'Na semana anterior faltaram '+info.deficit+' min registrados de cardio.',P:'Treino planejado para hoje. Horário livre.',D:'Cardio planejado. Saldo semanal de '+info.left+' min.'})[info.code]||''
 if(s?.date===day()&&(s.id==='miss'&&info.trained||s.id==='skip'&&info.todayMin||s.id==='forgot'&&info.trained))txt=''
 if(!muted()&&(!txt||['P','T'].includes(info.code)))txt=Planner.message(info)||txt
 if(!allowedText(txt))txt=''
 return {info,urgent:urgent&&!muted(),txt,action:'talk',label:'Responder',tag:'Fiscal do Ferro'}
}
function reactStart(a){
 if(a.past)return
 let f=F(),prior=db.history[0],days=prior?Math.round((Date.parse(day())-Date.parse(prior.date))/86400000):0
 let id=f.recover?'well':f.postponed>=2?'delay':days>=4?'back':'start'
 say(id,a.name,id==='delay'?f.postponed:id==='back'?days:series(a))
 f.postponed=0;f.recover=false;f.over=null
}
function reactSet(x,s){
 if(!s.done||s.warm||x.tech==='Aquecimento'||db.active.past)return
 let f=F();f.over=null
 let previous=db.history.map(a=>a.ex.filter(y=>norm(y.name)===norm(x.name)&&y.tech!=='Aquecimento').flatMap(y=>y.sets.filter(z=>z.done&&!z.warm))).filter(sets=>sets.length)
 let arr=previous.map(sets=>Math.max(...sets.map(z=>parse(z.kg))))
 const score=list=>Math.max(0,...list.filter(z=>z.done&&!z.warm&&parse(z.kg)===parse(s.kg)).map(z=>+z.rep))
 const best=score(previous.flat()),priorBest=score(x.sets.filter(z=>z!==s))
 let kg=parse(s.kg),top=Math.max(...arr),sessionTop=Math.max(...x.sets.filter(t=>t.done&&t!==s&&!t.warm).map(t=>parse(t.kg)))
 if(arr.length&&kg>top&&kg>sessionTop)say('pr',x.name,fmt(kg),fmt(top))
 else if(arr.length&&kg>arr[0]&&kg>sessionTop)say('up',x.name,fmt(kg),fmt(arr[0]))
 else if(best&&+s.rep>best&&+s.rep>priorBest)say('repWin',x.name,+s.rep,best)
 else if(s.rir!==''&&s.rir!=null&&+s.rir<=1)say('hard',x.name,s.rir)
 else if(arr.length>=2&&kg===arr[0]&&kg===arr[1]&&score(previous[0])===score(previous[1])&&score(previous[0])===score(x.sets)&&x.sets.every(z=>z.done)&&sessionTop<=kg)say('flat',x.name,fmt(kg))
}
function reactFinish(a,missing){
 if(a.past){F().current=null;return}
 let f=F(),now=week(0),before=week(-1)
 f.over=null
 const count=w=>db.history.filter(t=>w.includes(t.date)).length
 let n=count(now),prev=count(before)
 let omitted=a.ex.filter(x=>!x.sets.some(s=>s.done)).map(x=>x.name)
 f.omitted??={}
 for(let x of a.ex){let k='x'+x.name;f.omitted[k]=omitted.includes(x.name)?(Number(f.omitted[k])||0)+1:0}
 let repeated=omitted.find(x=>f.omitted['x'+x]>=2)
 if(!now.includes(a.date)){f.current=null;return}
 if(n+1===db.goal)say('week',a.name,db.goal)
 else if(repeated)say('omit',repeated,f.omitted['x'+repeated])
 else if(missing)say('early',a.name,done(a).length,series(a))
 else if(prev>0&&n+1===prev+1)say('better',a.name,n+1,prev)
 else if(!['pr','repWin','up','hard','flat'].includes(f.current?.id))f.current=null
}
function onDayFlag(flag){
 let f=F(),p=nextPlan()
 f.current=null
 if(flag==='miss')say('miss',p.name)
 if(flag==='skip')say('skip','',computeDay(day()).left)
 if(flag==='rest')say('rest',p.name)
}
const minuteOf=t=>{let [h,m]=String(t).split(':').map(Number);return h*60+m}
function quiet(c,clock=new Date()){
 let n=clock.getHours()*60+clock.getMinutes(),a=minuteOf(c.from||'22:00'),b=minuteOf(c.to||'08:00')
 return a===b?false:a<b?n>=a&&n<b:n>=a||n<b
}
function noticeVoice(c){
 let target=['heavy','brutal','light','soft'].includes(c.notifyTone)?c.notifyTone:fiscal.tone
 if(inputContext().gentle||target==='soft'||+c.noticeLevel===1)return 'soft'
 if(c.loud&&c.opt&&+c.swear>=3&&+c.sarcasm>0&&+c.noticeLevel>=3&&['brutal','heavy'].includes(target))return target==='heavy'&&+c.noticeLevel>=4?'heavy':'brutal'
 return 'light'
}
function sendNotice(id){
 const c=settings(),f=F(),last=f.lastAlert||{}
 let kind=['skip','cardio','C','K'].includes(id)?'aero':['pr','repWin','up','goal','better','award'].includes(id)?'win':['week','W','G'].includes(id)?'weekly':['T','M','miss','omit'].includes(id)?'absence':'lift'
 if(!fiscal.alerts||+c.noticeLevel===0||!c[kind]||muted()||quiet(c)||window.Notification?.permission!=='granted')return
 let n=last.date===day()?last.n:0
 if(f.alertDays?.[id]===day())return
 if(id==='miss'||id==='skip')id=id==='miss'?'M':'S'
 if(f.alertDays?.[id]===day())return
 if(n>=Number(c.frequency||1)||last.date===day()&&(last.id===id||Date.now()-last.time<3600000))return
 let voice=noticeVoice(c)
 let generic={lift:'Confere tua sessão no Ferro.',aero:'Confere teu registro de cardio.',win:'Nova conquista registrada no Ferro.',weekly:'Teu resumo semanal está disponível.',absence:'Confere o diário de treino.'}[kind]
 let facts={start:'Sessão iniciada.',week:'Meta semanal de treinos registrada.',pr:'Nova marca de carga.',repWin:'Nova marca de repetições.',up:'Carga acima da sessão anterior.',cardio:'Cardio registrado.',R:'Há uma sessão em aberto.',M:'Falta marcada.',S:'Cardio marcado como pulado.',T:'O treino planejado está sem registro.',C:'O cardio planejado está sem registro.',W:'Confere os treinos da última semana.',K:'Confere o cardio da última semana.',G:'Confere a meta de treinos desta semana.'}
 let fact=facts[id]||generic
 let options={
  soft:[fact+' Quer conferir com calma?',fact+' Abre o diário quando der.',fact+' Se precisar, dá pra ajustar o registro.'],
  light:[fact+' Revise o histórico.',fact+' Confira o diário.',fact+' Veja o resumo do dia.'],
  brutal:[fact+' Dá uma olhada na ficha, cacete.',fact+' Confere o registro antes que vire arqueologia, caralho.',fact+' Espia o diário. O bicho não morde.'],
  heavy:[fact+' Confere essa merda de ficha.',fact+' Puta que pariu, olha o diário.',fact+' Abre o registro, caralho. Não precisa pedir alvará.']
 }
 f.notices=(f.notices||[]).filter(x=>x.date>byDays(day(),-30))
 let pool=options[voice].filter(v=>allowedText(v)&&!f.notices.some(x=>x.text===v))
 if(!pool.length)return
 generic=pool[Math.floor(Math.random()*pool.length)]
 f.notices.push({text:generic,date:day()})
 if(!allowedText(generic))return
 f.alertDays??={};f.alertDays[id]=day()
 f.lastAlert={date:day(),n:n+1,time:Date.now(),id};save();notifyUser(generic)
}
let ownerSyncTimer,signalLast=''
async function ownerSignal(){
 if(!ready||!me.admin||!navigator.onLine||pushing||ls.getItem(KEY+'dirty'))return
 const c=settings(),d=day(),clear=!c.external||fiscal.tone==='off'||+c.noticeLevel===0
 let alerts=Array.from({length:14},(_,i)=>{
   let date=byDays(d,i),info=computeDay(date,i?Date.parse(date+'T12:00:00-03:00'):Date.now()),code=info.code
   if(F().quiet===date||db.pauseUntil>=date||info.flag==='rest'||info.flag==='later')return '-'
   if(code==='A'&&i===0)code='R'
   if(code==='R'&&i>1)return '-'
   let k=({M:'absence',S:'aero',T:'absence',C:'aero',G:'weekly',W:'weekly',K:'aero',R:'lift'})[code]
   return k&&c[k]&&F().alertDays?.[code]!==date?code:'-'
 }).join('')
 let payload=clear?{clear:true}:{alerts,day:d,wait:db.active&&!db.active.paused?db.active.start+7200000:0,tone:(c.hide??fiscal.privateText)||c.ban||c.secret||F().answers?.[17]?.text?'quiet':noticeVoice(c),from:minuteOf(c.from||'22:00'),to:minuteOf(c.to||'08:00')}
 let key=JSON.stringify(payload);if(signalLast===key)return
 try{await api('signal',{...payload,rev:revision});signalLast=key}catch{if(c.external)warning('Falha ao atualizar o aviso externo. Confira a conexão.')}
}
function refreshFiscal(){
 let f=F()
 if(f.over&&db.active&&!db.active.paused&&!muted()&&Date.now()-f.over.at>(120000-20000*Number(settings().pressure??3))){let x=f.over;f.over=null;say('over',x.name,Math.floor((Date.now()-x.at)/1000))}
 let state=fiscalState()
 if(state?.urgent)sendNotice(state.info.code)
 if($('#fiscalPanel'))$('#fiscalPanel').innerHTML=fiscalPanel()
 $('.bell')?.classList.toggle('attention',!!state?.urgent)
 ownerSignal()
}
let sampleIndex=0
function coachLive(){
 let state=fiscalState()
 if(!state)return ''
 return '<div class="coachLive" data-tone="'+selectedTone('start')+'">'+mask()+'<span id="coachLive">'+e(state.txt)+'</span>'+action('talk','Responder')+'</div>'
}
function sample(value){
 if(value==='off')return 'Sem comentários ou cobranças.'
 let p=db.active||nextPlan()
 let src=$('#fiscalForm'),draft=src?.elements?new FormData(src):null
 let cfg=settings()
 if(draft)F().config={...cfg,opt:draft.has('opt'),insults:draft.getAll('insults'),swear:draft.get('swear'),ban:draft.get('ban'),secret:draft.get('secret')}
 try{
  if($('#example'))$('#example').setAttribute?.('data-tone',value)
  let data={name:p.name,n:series(p)}
  let msg=drawLine('start',data,true,value)||drawLine('plan',data,true,value)||drawLine('rest',data,true,value)
  return msg||'Essa voz está sem frases liberadas com os filtros atuais.'
 }finally{F().config=cfg}
}
const boxF=(k,label,on,v='1')=>'<label class="checkLine"><input type="checkbox" name="'+k+'" value="'+e(v)+'" '+(on?'checked':'')+'> '+e(label)+'</label>'
const optionsF=(object,value)=>Object.entries(object).map(([id,t])=>'<option value="'+e(id)+'" '+(value===id?'selected':'')+'>'+e(t)+'</option>').join('')
function fiscalOptions(){
 let c=settings()
 const field=(k,t,type='text',fallback='')=>'<label>'+t+'<input name="'+k+'" type="'+type+'" value="'+e(c[k]??fallback)+'" maxlength="160"></label>'
 const slider=(k,t)=>'<label>'+t+' <output>'+Number(c[k]??3)+'</output> / 5<input type="range" min="0" max="5" name="'+k+'" value="'+Number(c[k]??3)+'"></label>'
 const toggle=(k,t,d=false)=>boxF(k,t,c[k]??d)
 const links='<div class="clubActions">'+action('story','Minha história')+action('journalF','Confessionário')+action('talk','Conversar')+(fiscal.tone!=='off'?action('checkFiscal','Planejar ou descansar'):'')+'</div>'
 pop('Configurar meu Fiscal',links+'<form id="fiscalForm" class="coachForm"><label>Personalidade<select name="tone" id="tone">'+optionsF(levels,fiscal.tone)+'</select></label>'+
 '<p>Prévia de treino · não salva nada</p><div class="fiscalQuote">'+mask()+'<span data-tone="'+fiscal.tone+'" id="example">'+e(sample(fiscal.tone))+'</span></div>'+action('sample','Outra prévia')+
 field('nick','Como devo te chamar?')+toggle('opt','Autorizo palavrões e linguagem agressiva em Brutal e Inferno')+
 '<small>Sem autorização ou com palavrão ou sarcasmo em zero, essas vozes passam para Disciplinado. Nenhum xingamento pessoal é liberado por padrão.</small>'+
 slider('swear','Palavrões')+slider('sarcasm','Sarcasmo')+slider('pressure','Cobrança')+slider('humor','Piadas internas')+
 '<details><summary>Vocabulário e limites</summary><p>Quais apelidos o Fiscal pode usar?</p><div class="coachGrid">'+dictionary.map(x=>boxF('insults',x,c.insults?.includes(x),x)).join('')+'</div>'+field('ban','Expressões proibidas, separadas por vírgulas')+field('secret','Assuntos confidenciais, separados por vírgulas')+field('phrase','Minha frase pessoal')+field('joke','Nossa piada recorrente')+toggle('optJoke','Incluir essa piada nas comemorações')+'</details>'+
 '<details><summary>Assuntos e reações</summary><p>Desmarque o que não quer ouvir. Em Minha história, escolha as informações que posso usar.</p><div class="coachGrid">'+Object.entries(topics).map(([k,v])=>boxF('enabled',v,!c.disabled?.includes(k),k)).join('')+'</div></details>'+
 '<details><summary>Avisos e privacidade</summary>'+boxF('alerts','Permitir avisos neste aparelho',fiscal.alerts)+
 '<small>Com o app aberto e permissão do navegador. O temporizador também usa essa permissão. O intervalo de silêncio não define horário de treino.</small>'+
 (me.admin?toggle('external','Receber também a checagem diária do dono no ChatGPT')+'<small>Independente do navegador. Só um sinal resumido por dia, sem diário ou respostas.</small>':'')+
 '<label>Voz dos avisos<select name="notifyTone">'+optionsF({auto:'Seguir meu Fiscal',soft:levels.soft,light:levels.light,brutal:levels.brutal,heavy:levels.heavy},c.notifyTone||'auto')+'</select></label><label>Avisos do Fiscal por dia neste aparelho<select name="frequency">'+optionsF({1:'Até 1',2:'Até 2',3:'Até 3'},String(c.frequency||1))+'</select></label><div class="pair">'+field('from','Silêncio a partir de','time','22:00')+field('to','Até','time','08:00')+'</div>'+
 ['Treino','Cardio','Conquistas','Resumo da semana','Pendências de treino'].map((t,i)=>toggle(['lift','aero','win','weekly','absence'][i],t,true)).join('')+
 boxF('privateText','Ocultar o conteúdo na tela bloqueada',fiscal.privateText)+toggle('loud','Permitir palavrões também nos avisos')+slider('noticeLevel','Intensidade dos avisos')+
 '<small>Zero silencia os avisos do Fiscal. Palavrões a partir do nível 3 com ambas as permissões. Inferno a partir do nível 4. Nenhuma anotação pessoal é enviada.</small></details>'+
 '<button class="primary full">Salvar meu Fiscal</button></form><hr><div class="clubActions">'+action('quietF',F().quiet===day()?'Retomar avisos':'Silenciar até amanhã')+action('resetF','Redefinir preferências')+btn('eraseF','Apagar dados motivacionais','','danger')+'</div>')
}
async function fiscalSubmit(d){
 let f=F(),c=Object.fromEntries(d)
 for(let k of ['opt','optJoke','external','lift','aero','win','weekly','absence','loud'])c[k]=d.has(k)
 c.insults=d.getAll('insults');c.disabled=Object.keys(topics).filter(k=>!d.getAll('enabled').includes(k));delete c.enabled
 let alerts=false
 if(d.has('alerts'))try{alerts=await window.Notification.requestPermission()==='granted'}catch{}
 if(!ready)return
 c.hide=d.has('privateText');fiscal.tone=c.tone;fiscal.alerts=alerts;fiscal.privateText=d.has('privateText')
 f.config=c;f.current=null;writeFiscal()
 persist(d.has('alerts')&&!alerts?'Salvo. O aparelho não liberou notificações.':'Fiscal salvo')
}
function storyF(){
 pop('QUEM É VOCÊ QUANDO NINGUÉM ESTÁ OLHANDO?', '<form id="storyForm" class="coachForm"><p>Responde só o que quiser. Privado fica fora das falas. Contexto ajusta o tom sem citar o texto. Referência permite citar objetivos curtos. Memórias sensíveis nunca viram piada.</p>'+
 questions.map((q,i)=>{
 let a=F().answers[i]||{}
 return '<section><label>'+e(q)+(i===18?'<small>Escreve do teu jeito. Pode falar das tuas dificuldades, das tuas ambições, das coisas que te fizeram começar e daquilo que ainda te impede de continuar. Quanto mais você quiser compartilhar, melhor o Fiscal poderá entender como te acompanhar.</small>':'')+
 '<textarea name="q'+i+'" rows="'+(i===18?9:2)+'">'+e(a.text||'')+'</textarea></label>'+
 (i===17?'<small>Lista de bloqueio. Separe os termos por vírgulas. Nunca será citada.</small>':'<select aria-label="Permissão da resposta '+(i+1)+'" name="scope'+i+'">'+optionsF({private:'Só pra mim',bg:'Só como contexto',direct:'Autorizo referência direta'},a.scope||'private')+'</select>')+'</section>'
 }).join('')+'<button class="primary full">Salvar minha história</button></form>')
}
function journalF(date=day()){
 let f=F(),item=f.journal.find(x=>x.date===date)
 pop('CONFESSIONÁRIO DO FERRO','<form id="diaryForm" class="coachForm"><h3>Como você está de verdade hoje?</h3><p>'+stamp(date,{dateStyle:'long'})+' · tudo opcional. De 1 (baixo) a 5 (alto).</p><input type="hidden" name="date" value="'+e(date)+'"><div class="coachGrid">'+scales.map((t,i)=>'<label>'+e(t)+'<select name="r'+i+'"><option value="">Sem nota</option>'+[1,2,3,4,5].map(v=>'<option '+(+item?.ratings[i]===v?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'</div><label>O que ficou do dia?<textarea rows="6" name="note">'+e(item?.note||'')+'</textarea></label>'+boxF('shared','Permitir que o Fiscal ajuste o tom hoje. O texto não será citado.',item?.shared)+'<small>Privado por padrão. Sincronizado na tua conta, fora do painel administrativo e dos backups de treino.</small><button class="primary full">Salvar este dia</button></form>'+(item?btn('wipeDay','Apagar este dia','','danger',date):'')+'<hr><div class="clubActions">'+action('journalF','Hoje')+f.journal.map(x=>action('journalF',stamp(x.date,{dateStyle:'short'}),x.date)).join('')+action('fiscal','Meu Fiscal')+'</div>')
}
document.addEventListener('input',ev=>{
 let t=ev.target
 if(t.form?.id!=='fiscalForm')return
 if(t.type==='range')t.parentElement.querySelector('output').textContent=t.value
 if(['swear','opt','insults','ban','secret'].includes(t.name))$('#example').textContent=sample($('#tone').value)
})
function saveAnswers(d){
 let f=F()
 f.answers=questions.map((_,i)=>({scope:d.get('scope'+i)||'private',text:d.get('q'+i)||''}))
 f.current=null;persist('História salva')
}
function saveDiary(d){
 let f=F(),date=d.get('date'),note=d.get('note')||'',ratings=scales.map((_,i)=>Number(d.get('r'+i))||0)
 if(!note.trim()&&!ratings.some(Boolean))return err('Escreve algo ou marca uma nota pra salvar.')
 f.journal=[{date,ratings,note,shared:d.has('shared')},...f.journal.filter(x=>x.date!==date)].sort((a,b)=>b.date.localeCompare(a.date))
 if(date===day()&&d.has('shared'))f.current=null
 persist('Dia salvo no Confessionário')
}

function talk(message='',extra='',compose=false){
 let f=F(),state=fiscalState(),p=db.active||nextPlan()
 let text=message||state?.txt||Planner.guidance()||'Quer conferir a ficha de '+p.name+'?'
 pop('Fiscal do Ferro','<div class="fiscalQuote">'+mask()+'<span>'+e(text)+'</span></div>'+extra+
 '<div class="coachReplies">'+replies.map((x,i)=>[8,9].includes(i)&&(!f.current||state?.txt!==f.current.text)?'':action('replyF',x,i)).join('')+'</div>'+
 (compose?'<form id="talkForm"><label>Quer falar de treino, tempo, descanso, carga ou cardio?<textarea name="text" required rows="3"></textarea></label><button class="primary full">Responder</button></form>':'')+
 '<small>Respostas por regras do teu histórico. A conversa livre não fica salva.</small><hr><div class="clubActions">'+action('journalF','Escrever no Confessionário')+(state?action('checkFiscal','Registro de hoje'):'')+action('fiscal','Configurar')+'</div>')
}
function answerF(text){
 let t=ascii(text),p=db.active||nextPlan(),x=p.ex.find(x=>t.includes(ascii(x.name)))||p.ex.find(x=>!x.sets?.every(s=>s.done))||p.ex[0]
 if(sensitive.test(t)||/lesion|febre|gripe|machu|doeu|doendo|doenca/.test(t))return replyF(2)
 if(/descans|pausa/.test(t))return talk('Quer deixar hoje livre de cobrança?',action('replyF','Sim, hoje é descanso',5))
 if(/tempo|minuto|pressa/.test(t))return replyF(3)
 if(/cardio/.test(t))return talk('Até aqui, '+minutes()+' min registrados na semana. A meta é '+(db.cardioGoal||150)+' min.',action('cardio','Ver cardio'))
 if(/meta|semana|frequencia/.test(t))return talk('Na semana, '+computeDay(day()).count+' treino(s) registrado(s) de uma meta de '+db.goal+'.',action('report','Ver desempenho'))
 if(/carga|peso|rep|serie/.test(t)||t.includes(ascii(x.name))){
  let sets=last(x.name).filter(s=>!s.warm)
  return talk(x.name+(sets.length?' · último registro sem aquecimento — '+sets.map(s=>s.kg+' kg × '+s.rep).join(', '):' ainda não tem séries de trabalho no histórico.'))
 }
 if(/treino|ficha|hoje|exercicio/.test(t)&&Planner.guidance())return talk(Planner.guidance(),action('choose','Escolher ficha'))
 if(/treino|ficha|hoje|exercicio/.test(t))return talk(p.name+' · '+series(p)+' séries na ficha. '+(db.active?done(p).length+' registradas até aqui.':'Começa com '+x.name+'.'))
 return talk('Não entendi o pedido. Posso conferir tua última carga, a meta da semana ou o cardio. Se quiser guardar o que escreveu, usa o Confessionário.','',true)
}
function replyF(i){
 let f=F(),c=settings(),s=f.current
 function doneF(text,more=''){save();render();talk(text,more)}
 switch(i){
  case 0:return doneF('Certo. Tu escolhe a hora de começar.',action(db.active?'session':'home','Ver a ficha'))
  case 1:f.quiet=day();return doneF('Sem cobrança até amanhã. Não marquei falta.')
  case 2:f.calm=day();f.current=null;return doneF('Vou pegar leve hoje. Se precisar, dá pra pausar por mais tempo.',action('recovery','Escolher pausa'))
  case 3:f.limited=day();f.current=null;return doneF('Tempo curto. Dá pra registrar só o que couber. A ficha original fica igual.',action(db.active?'session':'home','Ver treino'))
  case 4:return doneF(say('forgot',nextPlan().name)||'Qual dia tu quer registrar?',action('record','Escolher treino e data',day()))
  case 5:return setFlag('rest')
  case 6:c.pressure=Math.min(5,Number(c.pressure??3)+1);delete f.calm;return doneF('Cobrança em '+c.pressure+' de 5. Mantive teus limites de linguagem.')
  case 7:f.calm=day();c.pressure=Math.max(0,Number(c.pressure??3)-1);f.current=null;return doneF('Hoje eu baixo o tom. Cobrança em '+c.pressure+' de 5.')
  case 8:if(s)f.votes[s.key]=(f.votes[s.key]||0)+1;return doneF('Anotei a preferência. Essa ainda fica 30 dias fora de circulação.')
  case 9:if(s)f.avoid.push(s.key);f.current=null;return doneF('Tirei essa fala da tua lista.')
  case 10:return talk('O que tu quer conferir?','',true)
  case 11:f.postponed++;return doneF('Adiamento anotado. O horário continua livre.')
  case 12:return confirmBox('Meta pessoal concluída?', 'Registra a conquista no Fiscal sem mexer nas medidas ou séries.','goalF','Confirmar',false)
 }
}
document.addEventListener('submit',ev=>{
 if(!ready)return
 let id=ev.target.id
 if(id==='storyForm')saveAnswers(new FormData(ev.target))
 if(id==='diaryForm')saveDiary(new FormData(ev.target))
 if(id==='talkForm')answerF(new FormData(ev.target).get('text'))
})
document.addEventListener('click',ev=>{
 let t=ev.target.closest('button[data-a]');if(!ready||!t)return
 let {a,v}=t.dataset
 switch(a){
  case 'talk':return talk()
  case 'replyF':return replyF(+v)
  case 'goalF':F().lastGoal=day();say('goal',nextPlan().name);save();render();return talk(F().current?.id==='goal'?F().current.text:'Conquista anotada.')
  case 'story':return storyF()
  case 'journalF':return journalF(v||day())
  case 'wipeDay':return confirmBox('Apagar este dia?','A nota e as avaliações serão apagadas.','wipeDayOK','Apagar',true,v)
  case 'wipeDayOK':F().journal=F().journal.filter(x=>x.date!==v);save();render();return journalF()
  case 'quietF':F().quiet=F().quiet===day()?'':day();return persist('Silêncio atualizado')
  case 'resetF':return confirmBox('Redefinir preferências?','Apaga os filtros, a voz, as piadas e a memória de falas. Mantém o diário e a história.','clearCoach','Redefinir',true,'reset')
  case 'eraseF':return confirmBox('Excluir dados motivacionais?','Apaga o Confessionário, respostas, preferências e memória do Fiscal. Preserva o histórico de treinos.','clearCoach','Excluir',true,'all')
  case 'clearCoach':{
   let {answers,journal}=F();delete db.personal
   if(v==='reset')Object.assign(F(),{answers,journal})
   else{fiscal.notes={};fiscal.since=day();delete db.pauseUntil}
   fiscal.tone=v==='reset'?'light':'off';fiscal.alerts=false;fiscal.privateText=true
   writeFiscal();return persist('Preferências removidas')
  }
 }
})

