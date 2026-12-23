'use strict';
const athletes=['Peito','Pernas','Costas','Corpo inteiro','Bíceps','Estética','Ombros','Tríceps','Costas','Agachamento','Supino','Terra'];
const muscles=['Peito','Pernas','Costas','Corpo inteiro','Bíceps','Abdômen','Ombros','Tríceps','Clássico','Clássico','Clássico','Clássico'];
const art=i=>i>=8?'./lift'+(i-8)+'.webp':'./art'+i+'.webp';
const coverStyle=i=>'style="--cover:url('+art(i)+')"';
const ascii=s=>norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const groups={
 Peito:['Supino reto com barra','Supino inclinado com halteres','Supino com halteres','Supino na máquina','Supino declinado','Supino inclinado com barra','Crucifixo inclinado','Crucifixo reto','Crossover','Voador','Flexão de braços','Paralelas'],
 Costas:['Puxada alta','Puxada alta com triângulo','Puxada supinada','Remada baixa','Remada curvada','Remada com apoio no peito','Remada unilateral','Remada na máquina','Remada cavalinho','Barra fixa','Barra fixa assistida','Pullover na polia','Encolhimento'],
 Pernas:['Agachamento livre','Agachamento búlgaro','Agachamento sumô','Agachamento no smith','Agachamento hack','Agachamento frontal','Leg press','Leg press 45°','Stiff com barra','Stiff com halteres','Afundo','Passada','Cadeira extensora','Mesa flexora','Cadeira flexora','Cadeira abdutora','Cadeira adutora','Elevação pélvica','Coice na polia','Levantamento terra','Terra sumô','Panturrilha em pé','Panturrilha sentado','Panturrilha no leg press'],
 Ombros:['Desenvolvimento com halteres','Desenvolvimento militar','Desenvolvimento na máquina','Elevação lateral','Elevação lateral na polia','Elevação frontal','Crucifixo inverso','Voador inverso','Face pull'],
 Braços:['Rosca direta','Rosca martelo','Rosca 21','Rosca alternada','Rosca Scott','Rosca na polia','Rosca inclinada','Rosca concentrada','Rosca inversa','Tríceps francês','Tríceps corda','Tríceps testa','Tríceps na barra','Tríceps coice','Tríceps unilateral'],
 Abdômen:['Abdominal','Abdominal na polia','Abdominal infra','Elevação de pernas','Abdominal na máquina','Abdominal oblíquo','Roda abdominal']
};
function library(){let built=Object.values(groups).flat(),custom=[...new Set([...db.plans,...db.history].flatMap(p=>p.ex.map(x=>x.name)).concat((db.iron?.custom||[]).map(x=>x.name)))].filter(n=>!built.includes(n));return custom.length?{...groups,Outros:custom}:groups}
function suggestions(){return '<datalist id="names">'+Object.values(library()).flat().map(x=>'<option value="'+e(x)+'"></option>').join('')+'</datalist>'}
function choosePic(name){
 let s=ascii(name);
 return /perna|lower|quadriceps|gluteo|posterior|panturrilha|inferior/.test(s)?1:/costas|pull|dorsal/.test(s)?2:/biceps|braco/.test(s)?4:/abdom|core/.test(s)?5:/ombro|deltoide/.test(s)?6:/triceps/.test(s)?7:0
}
const freshEx=()=>({name:'',n:3,reps:'10',cue:'',wait:'',load:''});
const template=x=>({tech:x.tech||"",effort:x.effort||"",name:x.name,n:x.n,reps:x.reps,cue:x.cue||'',wait:x.wait||'',load:x.load||''});
const picGrid=pic=>athletes.map((name,i)=>`<label><input type="radio" name="pic" aria-label="${name}, ${muscles[i]}, capa ${i+1}" value="${i}" ${pic===i?'checked':''}><img src="${art(i)}" alt=""><span>${name}</span></label>`).join('');
let mode,manualPic=false,focusRow,libIndex,libGroup='';
function editor(which='plan',i=null){
 undoEx=[];mode=which;if(draft.id||mode!=='plan')customCycle=false;manualPic=!!draft.id;focusRow=i;
 let existing=!!draft.id,hist=mode==='history',act=mode==='active';
 pop(hist?'Editar registro':act?'Editar sessão':existing?'Editar treino':'Novo treino',`
 <form id="editor" novalidate>${draft.agendaDraft==='now'?'<p>Sessão avulsa. Ao salvar, o treino começa sem adicionar uma ficha fixa.</p>':draft.agendaDraft==='program'?'<p>Primeira ficha do novo programa. O atual será arquivado ao salvar.</p>':draft.agendaDraft?'<p>Salve como nova ficha e confirme a data na próxima etapa.</p>':''}${customCycle?'<p>Primeiro treino da nova divisão. A divisão atual será arquivada ao salvar. Depois, use Novo treino para adicionar os próximos.</p>':''}
 <label>Nome do treino<input name="plan" value="${escName(draft)}" maxlength="80" required placeholder="Ex.: Pernas"></label>
 ${hist?`<div class="pair"><label>Data<input type="date" name="date" required value="${draft.date}" max="${day()}"></label><label>Duração (min)<input type="number" name="duration" min="0" max="999999" step="1" value="${Math.round(draft.duration/60)}"></label></div>`:''}
 <details class="pickArt"><summary class="flex"><img src="${art(draft.pic)}" alt=""><span>Capa do treino<small>${athletes[draft.pic]}</small></span>${ic('down',17)}</summary>
 <div class="pics">${picGrid(draft.pic)}</div><small>Capas originais geradas por IA.</small></details>
 ${suggestions()}<div class="between"><h3>Exercícios</h3>${btn('catalog','Biblioteca','layers','small','add')}</div>
 <datalist id="methods"><option>Aquecimento</option><option>Drop-set</option><option>Rest-pause</option><option>Supersérie</option></datalist>${btn('undoEx','Desfazer mudança na lista','','small')}<div id="workList">${draft.ex.map((x,j)=>exerciseLine(x,j,j===i||(!existing&&!j))).join('')}</div>
 ${btn('addEx','Adicionar exercício','plus','secondary full')}
 ${mode==='plan'?(db.active&&db.active.id===draft.id?'<p>As edições da ficha valem para os próximos treinos. Para editar a sessão de hoje, use o lápis dentro dela.</p>':''):`<label>Notas do treino<textarea name="notes" maxlength="2000">${e(draft.note)}</textarea></label>`}
 ${act&&db.plans.some(p=>p.id===draft.id)?'<label class="checkLine"><input type="checkbox" id="syncPlan"><span>Atualizar também a ficha original<small>Substitui os exercícios, metas, ordem e capa da ficha pela versão desta sessão.</small></span></label>':''}
 <div class="stickyActions"><div role="alert" id="formError"></div><div class="actions">${btn('cancelEditor','Cancelar')}<button class="primary">${act?'Salvar sessão':hist?'Salvar registro':'Salvar treino'}</button></div></div>
 </form><div id="catalog" hidden></div>`,true);
 if(i!==null&&existing)focusExercise(i)
}
function focusExercise(i){
 let el=$$('.exform')[i];if(!el)return;el.open=true;el.scrollIntoView({block:'start'});
}
function exerciseLine(x,i,open){
 let live=mode!=='plan';
 return `<details draggable="true" class="exform" data-index="${i}" ${open?'open':''}>
 <summary class="flex"><span class="order">${i+1}</span><span class="exTitle"><b>${escName(x)||'Novo exercício'}</b><small>${x.n} × ${e(x.reps)}</small></span>${ic('edit',16)}${ic('down',17)}</summary>
 <div class="fields">
 <div class="between"><div class="flex">${i?ib('moveUp','Subir exercício','up',i):''}${i<draft.ex.length-1?ib('moveDown','Descer exercício','down',i):''}${ib('duplicateEx','Duplicar exercício','copy',i)}${draft.ex.length>1?ib('drop','Remover exercício','remove',i):''}</div>${btn('catalog','Trocar','swap','small',i)}</div>
 <label>Exercício<input name="exercise" required list="names" maxlength="100" value="${escName(x)}" placeholder="Escolha ou digite um nome"></label>
 <div class="pair">${live?'':`<label>Séries<input name="count" type="number" min="1" max="50" value="${e(x.n)}" required></label>`}
 <label>Repetições alvo<input name="reps" required maxlength="40" value="${e(x.reps)}" placeholder="8–12"></label>
 ${live?waitField(x):''}</div>
 <div class="pair">${live?'':waitField(x)}<label>Carga alvo (kg)<input name="load" inputmode="decimal" maxlength="7" placeholder="Opcional" value="${e(x.load)}"></label>
 ${live?'<small class="middle">A meta não altera as cargas registradas.</small>':''}</div>
 <div class="pair"><label>Técnica<input name="tech" list="methods" maxlength="50" value="${e(x.tech)}"></label><label>RIR / RPE alvo<input name="effort" maxlength="30" placeholder="RIR 2" value="${e(x.effort)}"></label></div><details class="hint"><summary>Como a técnica altera o descanso?</summary><small>Drop-set retira o intervalo entre séries. Rest-pause limita a pausa a 20 s. Supersérie leva ao próximo exercício. Aquecimento marca todas as séries da ficha como A.</small></details><label>Observação<input name="cue" maxlength="400" value="${e(x.cue)}" placeholder="Ex.: banco no ajuste 3"></label>
 ${live?editSets(x,i):''}</div></details>`
}
function waitField(x){return `<label>Descanso (s ou hh:mm:ss)<input name="wait" placeholder="Padrão · ${db.rest}" value="${e(x.wait)}"></label>`}
function editSets(x,i){
 return `<section class="editSets"><h4>Séries</h4><div class="setEdit"><span></span><span>Kg</span><span>Reps</span><span>RIR</span><span>${mode==='active'?'Feita':''}</span></div>
 ${x.sets.map((s,j)=>`<div class="setEdit editRow"><b>${j+1}</b>${['kg','rep','rir'].map((k,m)=>`<input name="${k}" aria-label="${['Kg','Reps','RIR'][m]} da série ${j+1}" maxlength="${[7,3,2][m]}" inputmode="${m?'numeric':'decimal'}" value="${e(s[k])}">`).join('')}
 ${mode==='active'?`<input type="checkbox" name="checkedSet" aria-label="Série ${j+1} feita" ${s.done?'checked':''}>`:'<span></span>'}${x.n>1?ib('dropSet','Remover série '+(j+1),'x',i+':'+j):''}</div>`).join('')}
 ${x.n<50?btn('draftSet','Adicionar série','plus','extra full',i):''}</section>`
}
function readDraft(){
 const f=$('#editor');if(!f)return;draft.name=f.elements.plan.value.trim();draft.pic=+f.elements.pic.value;
 if(mode==='history'){draft.date=f.elements.date.value;let min=+f.elements.duration.value;if(Math.round(draft.duration/60)!==min)draft.duration=min*60}
 if(mode!=='plan')draft.note=f.elements.notes.value;
 $$('.exform').forEach((l,i)=>{
 const get=(k,r=l)=>r.querySelector('[name="'+k+'"]').value.trim(),x=draft.ex[i];
 x.name=get('exercise');for(const k of ['reps','load','wait','cue','tech','effort'])x[k]=get(k);if(x.wait?.includes(":")&&Timers.valid(Timers.parseTime(x.wait)))x.wait=String(Timers.parseTime(x.wait));
 if(mode==='plan')x.n=+get('count');
 else{x.sets=Array.from(l.querySelectorAll('.editRow'),(r,j)=>({warm:!!x.sets[j]?.warm,kg:get('kg',r),rep:get('rep',r),rir:get('rir',r),done:mode==='history'||r.querySelector('[name="checkedSet"]').checked}));x.n=x.sets.length}
 l.querySelector('.exTitle b').textContent=x.name||'Novo exercício';
 l.querySelector('.exTitle small').textContent=x.n+' × '+x.reps
 })
}
function draftFail(msg,i){if(i!==undefined)focusExercise(i);$('#formError').textContent=msg}
function changeList(a,v,arg){
 readDraft();undoEx.push(structuredClone(draft.ex));let xs=draft.ex,[i,j]=String(v).split(':').map(Number),sel=i;
 let keep=new Set($$('.exform').flatMap((el,k)=>el.open?[xs[k]]:[]));
 if(a==='addEx'||a==='fromLib'&&v==='add'){
 let x={...freshEx(),name:arg||''};xs.push(mode==='active'?liveEx(x,draft.date):mode==='history'?{...x,n:1,sets:[blank()]}:x);sel=xs.length-1
 }else if(a==='fromLib'){
   if(mode==='active'&&xs[i].name!==arg){
     let previous=xs[i],completed=previous.sets.filter(s=>s.done)
     let next=liveEx({...freshEx(),name:arg,n:Math.max(1,previous.n-completed.length),reps:previous.reps},draft.date)
     if(completed.length){previous.sets=completed;previous.n=completed.length;xs.splice(i+1,0,next);sel=i+1}
     else xs[i]=next
   }else xs[i].name=arg
 }
 else if(a==='drop'){xs.splice(i,1);sel=-1}
 else if(a==='duplicateEx'){let x=structuredClone(xs[i]);if(mode==='active')x.sets.forEach(s=>s.done=false);xs.splice(i+1,0,x);sel=i+1}
 else if(a==='draftSet'||a==='dropSet'){let x=xs[i];if(a==='dropSet')x.sets.splice(j,1);else x.sets.push({...blank(),kg:x.sets.at(-1).kg});x.n=x.sets.length}
 else{sel=i+(a==='moveUp'?-1:1);[xs[i],xs[sel]]=[xs[sel],xs[i]]}
 $('#workList').innerHTML=xs.map((x,k)=>exerciseLine(x,k,k===sel||keep.has(x))).join('');
 if(sel>=0&&a!=='draftSet'&&a!=='dropSet')focusExercise(sel);
 if(a==='draftSet')$$('.exform')[sel].querySelector('.editRow:last-of-type').scrollIntoView({block:'center'})
}
function saveDraft(){
 readDraft();$('#formError').textContent='';
 if(!draft.name){$('[name=plan]').focus();return draftFail('Dê um nome ao treino.')}
 if(mode==='history'&&(!draft.date||draft.date>day()||draft.date.length!==10||!$('#editor').elements.duration.checkValidity()))return draftFail('Confira a data e a duração.');
 for(let [i,x] of draft.ex.entries()){
 if(x.wait.length>13)return draftFail('Confira o descanso.',i);
 if(!x.name||!x.reps||!Number.isInteger(x.n)||x.n<1||x.n>50)return draftFail('Preencha nome, repetições e 1 a 50 séries.',i);
 if(x.wait&&!Timers.valid(+x.wait))return draftFail('Use segundos ou hh:mm:ss.',i);
 if(x.load&&!validSet({kg:x.load,rep:'1'}))return draftFail('Use uma carga em kg com até 2 casas decimais.',i);
 if(mode!=='plan'&&x.sets.some(s=>s.done&&!validSet(s)))return draftFail('Confira as séries concluídas de '+x.name+'. Informe kg (0 para peso corporal), reps e RIR opcional de 0 a 10.',i)
 }
 if(mode==='history'){
 if(db.history.find(a=>a.key===draft.key).date!==draft.date){delete draft.finishedAt;draft.planned=false}
 db.history[db.history.findIndex(a=>a.key===draft.key)]=draft;sorted();Forge.refresh(null,true);monthFilter='';return persist('Registro corrigido')
 }
 if(mode==='active'){
 db.active=draft;
 if($('#syncPlan')?.checked){let p=db.plans.find(p=>p.id===draft.id);Object.assign(p,{name:draft.name,pic:draft.pic,ex:draft.ex.map(template)})}
 persist('Sessão atualizada');if(focusRow!==null)$('#ex-'+Math.min(draft.ex.length-1,focusRow))?.scrollIntoView({block:'center'});return
 }
 if(Planner.draftDone(draft))return
 if(customCycle&&!draft.id){customCycle=false;draft.id=uid();return Planner.activate([draft])}
 undoPlans=structuredClone(db.plans);if(draft.id)db.plans[db.plans.findIndex(p=>p.id===draft.id)]=draft;
 else{draft.id=uid();if(db.agenda){Planner.writable();draft.program=db.plans[0].program}db.plans.push(draft)}
 persist('Treino salvo')
}
function sessionEditor(i){
 draft=structuredClone(db.active);
 if(i===null){draft.ex.push(liveEx(freshEx(),draft.date));i=draft.ex.length-1}
 editor('active',i)
}
function catalog(v){
 readDraft();libIndex=v==='add'&&draft.ex.length===1&&!draft.ex[0].name?'0':v;libGroup='';$('#editor').hidden=true;$('#catalog').hidden=false;
 $('#catalog').innerHTML=`<div class="between"><h3>Biblioteca</h3>${btn('returnEdit','Voltar','','small')}</div><input placeholder="Buscar exercício" type="search" id="findEx" aria-label="Buscar na biblioteca"><div class="filterTags"></div><div id="catalogList"></div>`;catalogList();modal.scrollTop=0
}
function catalogList(){
 let q=ascii($('#findEx').value),items=library();$('.filterTags').innerHTML=['',...Object.keys(items)].map(k=>btn('libGroup',k||'Todos','',k===libGroup?'small activeTag':'small',k)).join('');
 $('#catalogList').innerHTML=Object.entries(items).filter(([g])=>!libGroup||g===libGroup).flatMap(([g,xs])=>xs.filter(n=>ascii(n).includes(q)).map(n=>btn('selectEx',n,'plus','menu',n))).join('')||'<p>Não encontrou? Volte ao editor para digitar qualquer nome.</p>'
}
function backToEditor(){ $('#catalog').hidden=true;$('#editor').hidden=false;if(libIndex!=='add')focusExercise(+libIndex);else modal.scrollTop=0 }
function refreshPic(i){$('.pickArt summary img').src=art(i);$('.pickArt summary small').textContent=athletes[i];}
document.addEventListener('input',event=>{
 const t=event.target;
 if(t.id==='findEx')return catalogList();
 if(!t.closest('#editor'))return;
 if(t.name==='pic'){manualPic=true;refreshPic(+t.value);$('.pickArt').open=false}
 if(t.name==='plan'&&!manualPic){let i=choosePic(t.value);$('#editor').elements.pic.value=i;refreshPic(i)}
 if(t.closest('.exform'))readDraft()
});
