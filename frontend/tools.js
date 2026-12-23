'use strict';
const measures={peso:'Peso',cintura:'Cintura',peito:'Peito',braco:'Braço',coxa:'Coxa',quadril:'Quadril',ombros:'Ombros',panturrilha:'Panturrilha',antebraco:'Antebraço',gordura:'Gordura informada'};
const cardioKinds=['Esteira inclinada','Caminhada','Corrida','Bicicleta','Escada','Elíptico','Remo','Natação','Outro'];
const unit=k=>k==='peso'?'kg':k==='gordura'?'%':'cm';
const newest=(k)=>db.body?.find(r=>r[k]!=null&&r[k]!=='')?.[k];
const minutes=()=>Math.floor((db.cardio||[]).filter(c=>week(0).includes(c.date)).reduce((t,c)=>t+(c.ms??c.min*60000),0)/60000);
let journalType,measure='peso',editKey;
function shortcuts(){
 const items=[['plates','Anilhas','Barra de '+fmt(db.bar??20)+' kg','plate'],['cardio','Cardio',minutes()+' / '+(db.cardioGoal||150)+' min na semana','pulse'],['body','Medidas',newest('peso')?fmt(newest('peso'))+' kg':'Peso e circunferências','scale']];
 return `<div class="shortcuts">${items.map(([a,label,sub,k])=>`<button data-a="${a}" class="flex"><span class="toolIcon">${ic(k,23)}</span><span>${label}<small>${e(sub)}</small></span>${ic('next',17)}</button>`).join('')}</div>`
}
function plates(scale=Iron.pref().lbs?'lb':'kg'){
 const imperial=scale==='lb'
 const u=imperial?'lb':'kg'
 pop('Calculadora de anilhas',`<form id="barForm"><label>Unidade<select name="scale"><option value="kg" ${imperial?'':'selected'}>Quilos</option><option value="lb" ${imperial?'selected':''}>Libras</option></select></label>
 <div class="pair"><label>Carga total (${u})<input name="total" inputmode="decimal" maxlength="7" value="${imperial?135:40}"></label><label>Barra (${u})<input name="bar" inputmode="decimal" maxlength="6" value="${imperial?+( (db.bar??20)*2.20462).toFixed(2):+(db.bar??20).toFixed(2)}"></label></div>
 <div class="field">Anilhas disponíveis (${u})</div>
 <div class="choices">${(imperial?[55,45,35,25,10,5,2.5,1.25,1,.5]:[25,20,15,10,5,2.5,2,1.25,1,.5,.25]).map(w=>`<label><input type="checkbox" name="plate" value="${w}" ${(imperial?[45,35,25,10,5,2.5]:[20,15,10,5,2.5,1.25]).includes(w)?'checked':''}><span>${fmt(w)}</span></label>`).join('')}</div>
 <label>Outras anilhas · múltiplos de 0,25 separados por espaço<input name="morePlates" placeholder="0,75 3 4" maxlength="60"></label><div id="plateResult" aria-live="polite"></div>
 <button class="primary full">Salvar peso da barra</button></form>`);
 $('#barForm select').onchange=ev=>plates(ev.target.value);$('#barForm').oninput=renderPlates;renderPlates()
}
function plateCombo(total,bar,ws){
 let n=Math.floor((total-bar)*2+.0001),table=[[]];
 for(let i=1;i<=n;i++){
 let best=null;
 for(let w of ws){let prev=table[i-4*w];if(prev&&(!best||prev.length+1<best.length))best=[w,...prev]}
 table.push(best)
 }
 while(!table[n]&&n>0)n--;
 return {weights:table[n],real:n/2+bar}
}
function renderPlates(){
 let f=new FormData($('#barForm')),bar=parse(f.get('bar')),tot=parse(f.get('total')),ws=f.getAll('plate').map(Number),out=$('#plateResult');
 let scale=f.get('scale')
 let more=f.get('morePlates').trim()
 if(more){
  let list=more.split(/\s+/).map(x=>parse(x))
  if(list.some(w=>!(w>0&&w<=100&&Number.isInteger(w*4)))){out.textContent='Confira as anilhas extras.';return}
  ws=[...new Set(ws.concat(list))].sort((a,b)=>b-a)
 }
 if(!f.get('bar').trim()||!Number.isFinite(bar)||bar<0||bar>100||!f.get('total').trim()||!Number.isFinite(tot)||tot<bar||tot>1000||!ws.length){out.textContent='Selecione anilhas e informe um total entre o peso da barra e 1.000 '+scale+'.';return}
 let {weights,real}=plateCombo(tot,bar,ws);
 out.innerHTML=`<div class="barbell">${[1,-1].map(dir=>`<div style="flex-direction:${dir===1?'row-reverse':'row'}">${weights.slice(0,7).map(w=>'<i style="height:'+Math.round(22+42*Math.sqrt(w/25))+'px"></i>').join('')}</div>`).join('')}</div>
 <small>Em cada lado · ${fmt((real-bar)/2)} ${scale}</small><h3>${ws.filter(w=>weights.includes(w)).map(w=>weights.filter(n=>n===w).length+' × '+fmt(w)+' '+scale).join(' + ')||'Somente a barra'}</h3><p>${Math.abs(real-tot)>.0001?'Total mais próximo sem ultrapassar a meta':'Total com a barra'} · ${fmt(real)} ${scale}</p>`
}
function compactDate(d){return stamp(d,{day:'2-digit',month:'2-digit',year:'2-digit'})}
function detailsOf(type,r){
 return (type==='cardio'?[r.tracked?Timers.display(r.ms/1000):r.min+' min',r.kcal?'≈ '+fmt(+r.kcal)+' kcal':'',r.bpm?fmt(+r.bpm)+' bpm':'',r.rpe?'RPE '+fmt(+r.rpe):'',r.km!==''?fmt(r.km)+' km':'',r.speed!==''?fmt(r.speed)+' km/h':'',r.incline!==''?fmt(r.incline)+'%':'']:Object.keys(measures).map(k=>r[k]!=null&&r[k]!==''?measures[k]+' '+fmt(r[k])+' '+unit(k):'')).filter(Boolean).join(' · ')
}
function journal(type){
 journalType=type;
 let cardio=type==='cardio',arr=db[type]||[],days=week(0),sum=minutes(),goal=db.cardioGoal||150,weeklyCount=arr.filter(r=>days.includes(r.date)).length;
 let stats=cardio?`<div class="between"><h3>${sum} / ${goal} min</h3>${btn('cardioGoal','Meta semanal','edit','small')}</div><div class="meter"><i style="width:${Math.min(100,sum/goal*100)}%"></i></div><small>${weeklyCount} ${weeklyCount===1?'sessão':'sessões'} nesta semana</small>`:measureChart(arr)+Lab.bodyPanel(arr)+btn('photos','Fotos de evolução','','secondary full');
 pop(cardio?'Cardio':'Medidas corporais',(cardio?Activity.launch():'')+stats+(cardio?'<div class="cgraph">'+[...Array(7)].map((_,i)=>{let v=arr.filter(x=>week(0)[i]===x.date).reduce((s,x)=>s+x.min,0);return '<div>'+v+'<i style="height:'+Math.round(60*v/(sum||1))+'px"></i>'+'STQQSSD'[weekday(week(0)[i])]+'</div>'}).join('')+'</div><small>No registro manual, calorias totais ≈ MET × peso em kg × horas. Preencha MET e peso se souber os dois valores.</small>':'')+btn('logJournal',cardio?'Registrar manualmente':'Registrar medidas','plus','primary full logNew')+`<h3>Histórico</h3>`+(arr.map(r=>`<button class="row planrow" data-a="logJournal" data-v="${r.key}"><span><b>${compactDate(r.date)}${cardio?' · '+e(r.kind):''}</b><small>${e(detailsOf(type,r))}</small>${r.note?'<small>'+e(r.note)+'</small>':''}</span>${ic('edit',17)}</button>`).join('')||'<p>Nenhum registro ainda.</p>'),true)
}
function measureChart(arr){
 if(!arr.length)return '<p>Acompanhe seu peso e suas medidas. Preencha somente o que quiser comparar.</p>';
 let opts=Object.keys(measures).filter(k=>arr.some(r=>r[k]!=null&&r[k]!==''));if(!opts.includes(measure))measure=opts[0];
 let points=arr.filter(r=>r[measure]!=null&&r[measure]!=='').slice(0,12).reverse(),vals=points.map(r=>r[measure]),min=Math.min(...vals),max=Math.max(...vals),delta=vals.at(-1)-vals[0];
 let coords=vals.map((v,i)=>[vals.length===1?150:8+284*i/(vals.length-1),max===min?44:78-(v-min)/(max-min)*68]);
 return `<div class="between"><select id="measureBy" aria-label="Medida">${opts.map(k=>`<option value="${k}" ${k===measure?'selected':''}>${measures[k]}</option>`).join('')}</select><b>${fmt(vals.at(-1))} ${unit(measure)}</b></div>
 <svg viewBox="0 0 300 88" class="trace" aria-label="Evolução de ${measures[measure]}"><path d="M8 10h284M8 44h284M8 78h284" stroke="#ffffff18"/><polyline points="${coords.map(c=>c.join(',')).join(' ')}" fill="none" stroke="currentColor" stroke-width="1.8"/>${coords.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="3" fill="currentColor"><title>${compactDate(points[i].date)} · ${fmt(vals[i])}</title></circle>`).join('')}</svg>
 <small>${points.length===1?'Primeiro registro em '+compactDate(points[0].date):compactDate(points[0].date)+' a '+compactDate(points.at(-1).date)+' · Variação de '+(delta>0?'+':'')+fmt(delta)+' '+unit(measure)}</small>`
}
function logJournal(key){
 editKey=key;let cardio=journalType==='cardio',r=db[journalType]?.find(x=>x.key===key)||{};if(cardio&&r.tracked)return Activity.open(key);
 let field=(k,label)=>`<label>${label}<input name="${k}" inputmode="decimal" maxlength="6" placeholder="—" value="${e(r[k])}"></label>`;
 pop((key?'Editar ':'Registrar ')+(cardio?'cardio':'medidas'),`<form id="journalForm">
 <label>Data<input type="date" name="date" required max="${day()}" value="${r.date||day()}"></label>
 <div class="pair">${cardio?`<label>Atividade<select name="kind">${cardioKinds.map(k=>'<option '+(k===(r.kind&&!cardioKinds.includes(r.kind)?'Outro':r.kind||db.pref?.kind)?'selected':'')+'>'+k+'</option>').join('')}</select></label><label>Tempo (min)<input type="number" min="1" max="1440" required name="min" value="${e(r.min)}"></label>${field('km','Distância (km)')}${field('speed','Velocidade (km/h)')}${field('incline','Inclinação (%)')}${field('bpm','FC média (bpm)')}${field('rpe','Esforço (1–10)')}${field('met','MET opcional')}${field('mass','Peso (kg)')}`:Object.entries(measures).map(([k,t])=>field(k,t+' ('+unit(k)+')')).join('')}</div>
 ${cardio?'<label>Nome da atividade se escolher Outro<input name="custom" maxlength="50" placeholder="Ex. pular corda" value="'+e(r.kind&&!cardioKinds.includes(r.kind)?r.kind:'')+'"></label>':''}<label>Observações<input name="note" maxlength="400" placeholder="Opcional" value="${e(r.note)}"></label>
 <div class="actions">${btn(journalType,'Voltar')}<button class="primary">Salvar</button></div>${key?btn('delJournal','Excluir registro','remove','red full'):''}</form>`)
}
function saveJournal(fd){
 let cardio=journalType==='cardio',record={date:fd.get('date'),key:editKey||uid(),note:fd.get('note')};
 if(record.date.length!==10||record.date>day())return err('Confira a data.');
 if(cardio)Object.assign(record,{kind:fd.get('kind')==='Outro'?fd.get('custom').trim()||'Outro':fd.get('kind'),min:+fd.get('min')});
 let ks=cardio?['km','speed','incline','bpm','rpe','met','mass']:Object.keys(measures);
 for(let k of ks){let v=fd.get(k).trim();if(v&&(!/^\d{1,3}([,.]\d{1,2})?$/.test(v)||parse(v)>999||(!cardio&&parse(v)<=0)))return err('Confira os valores. Use números de até 999, com até duas casas decimais.');record[k]=v?parse(v):''}
 if(!cardio&&record.gordura>100)return err('Confira o percentual informado.');if(!cardio&&ks.every(k=>record[k]===''))return err('Informe pelo menos uma medida.');
 if(cardio&&record.met&&record.mass)record.kcal=Math.round(record.met*record.mass*record.min/60);if(cardio&&record.rpe!==''&&(record.rpe<1||record.rpe>10))return err("Esforço de 1 a 10.");db[journalType]=[record,...(db[journalType]||[]).filter(x=>x.key!==editKey)].sort((a,b)=>b.date.localeCompare(a.date));if(cardio&&!editKey&&record.date===day())say('cardio',record.kind,record.min);if(cardio)Forge.refresh(editKey?null:record);save();render();journal(journalType)
}
function records(){
 let best=new Map();
 for(let a of db.history)for(let x of a.ex)for(let s of x.sets){if(s.warm)continue;
 let id=norm(x.name),v=best.get(id);
 if(!v||parse(s.kg)>v.kg||(parse(s.kg)===v.kg&&+s.rep>v.rep))best.set(id,{name:x.name,kg:parse(s.kg),rep:+s.rep,date:a.date})
 }
 pop('Recordes pessoais',best.size?'<small>Maior carga por exercício. Em caso de empate, vale a série com mais repetições.</small>'+Array.from(best.values()).sort((a,b)=>a.name.localeCompare(b.name,'pt')).map(v=>`<button data-a="goChart" data-v="${e(v.name)}" class="row between full record"><b>${escName(v)}<small>${compactDate(v.date)}</small></b><span>${fmt(v.kg)} kg × ${v.rep}</span></button>`).join(''):'<p>Finalize um treino para ver seus recordes aqui.</p>')
}
function progressHeader(){return `<div class="between"><h1>Progresso</h1>${btn('records','Recordes','trophy','new')}</div>${Forge.shortcuts()}${shortcuts()}`}

