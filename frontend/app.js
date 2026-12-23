'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 feCommunity:'<path d="M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2m1-8q5 1 5 7M16 3a4 4 0 0 1 0 8"/><circle cx="9" cy="7" r="4"/>',
 bell:'<path d="M5 10a7 7 0 0 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7M10 21q2 2 4 0M12 2v1"/>',
 pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
 scale:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 9q5-4 10 0M12 12l2-3"/>',
 plate:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/><path d="M7 8q-3 4 0 8m10-8q3 4 0 8"/>',
 trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0zM6 5H2v3a5 5 0 0 0 5 5m11-8h4v3a5 5 0 0 1-5 5m-5 2v6m-4 0h8"/>',
 home:'<path d="M3 9.5 12 2l9 7.5v10a1.5 1.5 0 0 1-1.5 1.5H15v-7H9v7H4.5A1.5 1.5 0 0 1 3 19.5Z"/>',
 
 history:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1.6 7M12 7v5l3.5 2.2"/>',
 chart:'<path d="M4 20V12m8 8V4m8 16v-9" stroke-width="2.8"/>',
 timer:'<circle cx="12" cy="14" r="8.4"/><path d="M10 2h4m-2 0v3m6 3 2-2m-8 8 3-4"/>',
 time:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
 play:'<path d="M6 4.8Q6 2.8 8 4l12 7q1.5 1 0 2L8 20q-2 1.2-2-.8z" stroke="none" fill="currentColor"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M7 3v4m10-4v4"/>',
 bolt:'<path d="M14 1 3 14h8l-1 9L21 9h-8z" fill="currentColor" stroke-width="1.2"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 target:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.6"/>',
 prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
 edit:'<path d="m14 5 5 5M3 21l5-1L21 7q1-1 0-2l-2-2q-1-1-2 0L4 16z"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',x:'<path d="M6 6l12 12m0-12L6 18"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="2.5"/>',
 more:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></g>',
 remove:'<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
 swap:'<path d="M3 8h17l-4-4m5 12H4l4 4"/>',
 up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
 download:'<path d="M12 2v13l-5-5m5 5 5-5M3 15v6h18v-6"/>',
 upload:'<path d="M12 15V2l-5 5m5-5 5 5M3 15v6h18v-6"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-9v.5"/>',
};
icons.lift='<g transform="rotate(-45 12 12)"><path d="M7 12h10M1 12h2m18 0h2M3 8v8m18-8v8"/><rect x="4" y="5" width="3" height="14" rx="1"/><rect x="17" y="5" width="3" height="14" rx="1"/></g>';
const ic=(k,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';
const e=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const btn=(a,label,icon='',cl='secondary',v='')=>`<button type="button" class="${cl}" data-a="${a}" data-v="${e(v)}">${icon?ic(icon,19):''}${e(label)}</button>`;
const ib=(a,label,k,v='',cl='',n=20)=>`<button type="button" class="ib ${cl}" data-a="${a}" data-v="${e(v)}" aria-label="${e(label)}" title="${e(label)}">${ic(k,n)}</button>`;
const escName=p=>e(p.name),exs=n=>n+' exercício'+(n===1?'':'s'),sets=n=>n+' série'+(n===1?'':'s');
const line=p=>exs(p.ex.length)+' <b class="mid">·</b> '+sets(series(p));
const main=$('main'),modal=$('#modal');
let page='home',wk=0, draft, metric='kg',focusName='',notice,restoreDB,chosen=null,monthFilter='';
function flash(text){
 clearTimeout(notice)
 const box=$('#toast');box.textContent=text
 if(modal.open&&modal.append)modal.append(box);else if(document.body.append)document.body.append(box)
 FerroFX.toast(box);notice=setTimeout(()=>{box.textContent='';if(document.body.append)document.body.append(box)},3200)
}
function pop(title,body,wide=false){const wasOpen=modal.open;if(modal.querySelector?.('#toast'))document.body.append($('#toast'));modal.className=wide?'wide':'';modal.innerHTML=`<div class="between dialogTop"><h2 id="heading">${e(title)}</h2>${ib('close','Fechar','x')}</div><div class="inside">${body}<div class="error" role="alert"></div></div>`;if(!modal.open)modal.showModal();modal.scrollTop=0;FerroFX.dialog(title,wasOpen)}
function err(msg){$('.error').textContent=msg;$('.error').scrollIntoView({block:'nearest'})}
function confirmBox(title,txt,yes,label,red=true,v=''){pop(title,`<p>${e(txt)}</p><div class="actions">${btn('close','Cancelar')}${btn(yes,label,'',red?'danger':'primary',v)}</div>`)}
function go(p){modal.close();page=p;wk=0;render();window.scrollTo(0,0)}
function render(){
 if(!ready)return; Forge.paint();document.body.classList.toggle("plain",!!db.pref?.plain);
 if(page==='session'&&!db.active)page='home';
 $('nav').innerHTML=[['home','Início'],['lift','Treinos'],['feCommunity','Comunidade'],['history','Histórico'],['chart','Progresso']].map(([k,v])=>btn(k,v,k,(page===k||(page==='session'&&k==='lift'))?'selected':'')).join('');
 $('#tools').innerHTML=ib('fiscal','Fiscal do Ferro e notificações','bell','','bell'+(fiscalState()?.urgent?' attention':'')+(fiscal.error?' syncError':''),22)+ib('timer','Temporizador','timer','','',23)+`<i></i><button class="avatar" aria-label="Perfil e configurações" data-a="profile">${e(db.name[0]?.toUpperCase()||'F')}</button>`;
 main.innerHTML=Activity.banner()+(db.active&&!['session','home'].includes(page)?`<button class="resume between" data-a="session">${ic('play')} Continuar ${escName(db.active)} <span class="elapsed"></span></button>`:'')+({home,lift,history:historyView,chart,session:activeView})[page]();
 paintTimer();tick();FerroFX.pageChanged(page)
}
function home(){
 let p=db.active||db.plans.find(x=>x.id===chosen)||nextPlan(),a=db.active;
 let greet=new Date().getHours();greet=greet<5?'Boa noite':greet<12?'Bom dia':greet<18?'Boa tarde':'Boa noite';
 return `<div class="welcome between"><h1>${greet}, ${e(db.name)}<span class="accent">!</span></h1><span class="today flex">${ic('cal',18)} ${firstCap(stamp(day(),{weekday:'long',day:'numeric',month:'long'}))}</span></div>
 <div class="topgrid">
 ${Planner.hero(p)||`<section class="hero panel" ${Planner.background(p)}><span class="signature">${p.pic<8?athletes[p.pic]:""}</span><div class="eyebrow flex">${ic('bolt',17)}${a?(a.past?'Registro em andamento':a.paused?'Treino pausado':'Treino em andamento'):Planner.headline()}</div>
 <h2 class="${p.name.length>10?'long':''}">${escName(p)}</h2>
 <div class="details flex"><span>${ic('lift')}${exs(p.ex.length)}</span><span>${ic('layers',18)}${a?done(a).length+'/':''}${sets(series(p))}</span><span>${ic('time',18)}${a?'<b class="elapsed"></b>':'~'+estimateMinutes(p)+' min'}</span></div>
 <div class="heroBtns flex">${btn(a?'session':'start',a?'Continuar treino':'Iniciar treino','play','primary',p.id)}${a?'':ib('choose','Trocar treino','swap','','switch',21)}</div></section>`}
 <section id="week" class="panel">${weekView()}</section></div>${Planner.strip()}<div id="fiscalPanel" ${Iron.pref().noCoach?'hidden':''} aria-live="polite">${fiscalPanel()}</div>${Forge.strip()}${clubBar()}${Iron.pref().noPlans?'':cards()}${Iron.pref().noShort?'':shortcuts()}`
}
function weekView(){
 const days=week(wk),count=db.history.filter(a=>days.includes(a.date)).length;
 return `<div class="between"><h2>${wk===0?'Esta semana':stamp(days[0],{day:'numeric',month:'short'}).replace('.','')+' – '+stamp(days[6],{day:'numeric',month:'short'}).replace('.','')}</h2><div class="flex">${ib('week','Semana anterior','prev',-1)}${ib('week','Próxima semana','next',1)}</div></div>
 <div class="days">${days.map((d,i)=>{let doneDay=db.history.some(a=>a.date===d);return `<button data-a="agDay" data-v="${d}" class="${d===day()?'current ':''}${doneDay?'checked':''}" aria-label="${stamp(d)}${doneDay?', treino registrado':''}"><span>${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'][weekday(d)]}</span><strong>${+d.slice(8)}</strong></button>`}).join('')}</div>
 <div class="goal">
 <div class="between"><button class="flex" data-a="goal" aria-label="Alterar meta semanal">${ic('target',20)}Meta semanal ${ic('edit',14)}</button><div><b>${count}</b> / ${db.goal} ${db.goal===1?'treino':'treinos'}</div></div>
 <div class="chunks" role="progressbar" aria-label="Meta semanal" aria-valuemin="0" aria-valuemax="${db.goal}" aria-valuenow="${Math.min(count,db.goal)}">${Array.from({length:db.goal},(_,i)=>'<i class="'+(i<count?'filled':'')+'"></i>').join('')}</div></div>`
}
function cards(big=false){return `<section class="plans"><div class="between">${big?'<h1>Meus treinos</h1>':'<h2>Meus treinos</h2>'}${btn('new','Novo treino','plus','new')}</div>
 <div class="grid">${db.plans.map(p=>`<article class="card panel" style="border-top:3px solid ${Planner.theme(p)}">
 <button class="cover" data-a="detail" data-v="${p.id}"><img alt="" src="${Planner.cover(p)}"><span class="cardText"><strong>${p.favorite?"★ ":p.symbol?Planner.symbol(p)+" ":""}${escName(p)}</strong><span>${line(p)}</span></span></button>
 <div class="cardActions">${ib('edit','Editar '+p.name,'edit',p.id,'opts',16)}${ib('options','Opções de '+p.name,'more',p.id,'opts',20)}</div>
 </article>`).join('')}</div></section>`}
function lift(){return '<div class="clubActions">'+action('agWeek','Minha semana')+action('agPrograms','Programas')+action('agMode','Modo de treino')+'</div>'+(undoPlans?action('undoPlans','Desfazer última edição de ficha'):'')+cards(true)+`<section class="panel list exercises"><div class="between"><h2>Exercícios dos treinos</h2></div><input aria-label="Buscar exercício" id="search" placeholder="Buscar exercício" type="search"><div id="matches">${matches('')}</div></section>`}
function matches(q){let all={};for(let p of db.plans)for(let x of p.ex){if(!ascii(x.name).includes(ascii(q)))continue;(all['#'+x.name]??=[]).push(p)}
 return Object.entries(all).map(([k,ps])=>`<div class="row between"><b>${e(k.slice(1))}</b><div class="flex">${ps.map(p=>btn('editAt',p.name,'edit','small',p.id+':'+p.ex.findIndex(x=>x.name===k.slice(1)))).join('')}</div></div>`).join('')||'<p>Nenhum exercício encontrado.</p>'}
function choose(date=''){pop(date?'Registrar treino':'Escolher treino',(date?`<label>Data do treino<input id="past" type="date" value="${date}" max="${day()}"></label>`:'')+db.plans.map(p=>`<button class="row planrow" data-a="${date?'log':'pick'}" data-v="${p.id}"><img src="${Planner.cover(p)}" alt=""><span><b>${escName(p)}</b><small>${line(p)}</small></span>${ic('next')}</button>`).join(''))}
function detail(p){pop(p.name,`<div class="banner"><img src="${Planner.cover(p)}" alt=""><span>${athletes[p.pic]} · ${line(p)}</span></div>
 ${p.ex.map((x,i)=>`<button class="row planrow" data-a="editAt" data-v="${p.id}:${i}"><span><b>${escName(x)}</b>${x.cue?'<small>'+e(x.cue)+'</small>':''}</span><strong>${x.n} × ${e(x.reps)}</strong>${ic('edit',16)}</button>`).join('')}
 <div class="actions">${btn('edit','Editar','edit','secondary',p.id)}${btn('start','Iniciar treino','play','primary',p.id)}</div>`)}
function options(p){pop(p.name,Planner.menu(p)+btn('detail','Ver treino','lift','menu',p.id)+btn('edit','Editar treino','edit','menu',p.id)+btn('copy','Duplicar treino','copy','menu',p.id)+(db.plans.indexOf(p)>0?btn('earlier','Mover para antes','up','menu',p.id):'')+(db.plans.indexOf(p)<db.plans.length-1?btn('later','Mover para depois','down','menu',p.id):'')+(db.plans.length>1?btn('delete','Excluir treino','remove','menu red',p.id):''))}
function openGoal(){pop('Meta semanal',`<form id="goalForm"><label>Treinos por semana<input type="number" name="goal" value="${db.goal}" min="1" max="7" required></label><button class="primary full">Salvar meta</button></form>`)}
function profile(){
 pop('Perfil e ajustes',`${Forge.panel()}${accessButtons()}${btn("setup","Personalizar ficha")}${btn("account","Conta e privacidade")}<form id="profileForm">
 <label>Nome<input name="username" maxlength="40" value="${e(db.name)}" required></label>
 <div class="pair"><label>Meta semanal<input type="number" name="goal" value="${db.goal}" min="1" max="7" required></label><label>Descanso (s)<input type="number" name="rest" value="${db.rest}" min="0"  required></label></div>
 <small>Use 0 para desativar o descanso automático.</small>
 <button class="primary full">Salvar ajustes</button></form>
 <hr>${btn('fiscal','Fiscal do Ferro e notificações','bell','menu')}<h3>Seus dados</h3><p>A conta sincroniza os registros e mantém cópia local neste navegador. O backup de treino não inclui o Confessionário nem a personalização do Fiscal.</p>
 ${btn('download','Exportar backup','download','menu')}${btn('upload','Importar backup','upload','menu')}<input type="file" id="backup" accept=".json,application/json" hidden>`)
}
function backupObj(){let data=structuredClone(db);if(data.active&&!data.active.paused&&!data.active.past)data.active.paused=Date.now();delete data.personal;if(data.iron){delete data.iron.feedback;delete data.iron.events}data.timer=null;return data}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(backupObj())],{type:'application/json'}));a.download='ferro-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
async function restore(file){try{const parsed=JSON.parse(await file.text());if(!verify(parsed))throw Error();restoreDB=parsed;confirmBox('Importar backup?',`Os dados atuais da conta e deste aparelho serão substituídos por ${parsed.plans.length} treino(s) e ${parsed.history.length} registro(s) do backup.`,'restore','Substituir dados')}catch{err('Arquivo inválido. Escolha um backup JSON do Ferro.')}}

function persist(msg){save();modal.close();render();if(msg)flash(msg)}
function begin(p,date,repeat=false){
 if(db.active){pop('Treino em andamento',`<p>Finalize ou descarte o registro de ${escName(db.active)} antes de começar outro treino.</p>${btn('session','Voltar ao treino','play','primary full')}`);return}
 db.active=session(p,date);Planner.markMode(db.active,repeat);db.active.planned=!repeat&&(Planner.kind()==='weekly'?Planner.schedule(db.active.date).rows.some(x=>x.pending&&x.id===p.id):!date&&Planner.kind()==='rotate'&&Planner.rotation()?.id===p.id&&!Planner.schedule(day()).rest);reactStart(db.active);chosen=null;save();go('session')
}
function activeView(){
 const a=db.active;
 return `<div class="between sessionTitle panel" ${Planner.background(a)}><div><small class="eyebrow">${a.pic<8?athletes[a.pic]:'Sessão'}</small><h1>${escName(a)}</h1></div><div class="flex">${ib('editSession','Editar sessão','edit','','secondary')}${ib('sessionOptions','Opções da sessão','more','','secondary')}</div></div>
 <div class="sessionBar panel between">
 <div class="flex">${a.past?`<span>${stamp(a.date)}</span>`:`${ib('pause',a.paused?'Retomar cronômetro':'Pausar cronômetro',a.paused?'play':'pause','','accent')}<strong class="elapsed"></strong>`}<span class="counter">${done(a).length}/${series(a)} séries</span></div>${btn('finish','Finalizar','check','primary')}</div>
 ${coachLive()}<div class="loggrid"><div class="stack">${a.ex.map(exBlock).join('')}
 ${btn('sessionAdd','Adicionar exercício','plus','secondary full')}
 <label>Notas do treino<textarea maxlength="2000" id="note" placeholder="Como foi o treino?">${e(a.note)}</textarea></label></div>
 <aside class="panel summary"><h2>Resumo</h2><div class="between row"><span>Volume total</span><b id="vol">${Iron.kg(volume(a))}</b></div>
 ${a.past?'':`<button data-a="timer" class="row between full"><span>Descanso</span><b class="flex">${db.rest?clock(db.rest):'Desativado'} ${ic('edit',15)}</b></button>`}
 ${btn('plates','Calcular anilhas','plate','secondary full')}<p>Informe a carga total em kg, incluindo a barra. Para exercícios sem carga externa, use 0. Marque ✓ para confirmar cada série.</p>
 <p>RIR indica repetições em reserva. Toque no título RIR para estimar o esforço em RPE (10 − RIR). É opcional. Toque no número de uma série para marcá-la como aquecimento (A).</p>${btn('finish','Finalizar treino','check','primary full')}${btn('discard','Descartar treino','','red full')}</aside></div>`
}
function exBlock(x,i){
 let prev=last(x.name,db.active.date).filter(s=>!s.warm);
 return `<article class="panel block" id="ex-${i}">
 <div class="between"><h3>${escName(x)}</h3>${ib('editLive','Editar '+x.name,'edit',i)}</div>
 <div class="meta">${e(x.tech)} ${e(x.effort)} Meta de ${e(x.reps)} reps${x.load?' · '+e(x.load)+' kg'+(Iron.pref().lbs?' ('+Iron.kg(parse(x.load))+')':''):''}${x.wait?' · '+clock(+x.wait)+' de descanso':''}</div>${!db.active.past&&x.repGoal?'<p class="cue">Meta escolhida · série '+(Number(x.repGoal.idx)+1)+' com '+Number(x.repGoal.n)+' repetições.</p>':''}${x.cue?'<p class="cue">'+e(x.cue)+'</p>':''}
 <div class="setrow labels"><span>Série</span><span>Anterior</span><span>Kg</span><span>Reps</span><button class="effortToggle" data-a="effortScale" aria-label="Alternar entre RIR e RPE">${db.rpe?'RPE':'RIR'}</button><span>${ic('check',16)}</span></div>
 ${x.sets.map((s,j)=>`<div class="setrow ${s.done?'ok':''}" data-i="${i}" data-j="${j}"><button class="warm" data-a="warm" aria-label="Alternar aquecimento da série ${j+1}" aria-pressed="${!!s.warm}">${s.warm?'A':j+1}</button>
 <span class="prev">${prev[j]?fmt(parse(prev[j].kg))+' × '+e(prev[j].rep):'—'}</span>
 ${['kg','rep','rir'].map((field,k)=>`<input type="text" inputmode="${k?'numeric':'decimal'}" maxlength="${[7,3,2][k]}" aria-label="${['Carga em kg','Repetições',db.rpe?'RPE':'RIR'][k]} série ${j+1} de ${escName(x)}" placeholder="–" data-field="${field}" value="${e(field==="rir"&&db.rpe&&s.rir!==""&&Number(s.rir)<=10?10-Number(s.rir):s[field])}" ${s.done?'disabled':''}>`).join('')}
 <button class="mark" data-a="mark" aria-label="${s.done?'Desmarcar':'Concluir'} série ${j+1}" aria-pressed="${s.done}">${ic('check',18)}</button></div>`).join('')}
 ${Forge.quick(i,x)}${x.n<50?btn('extra','Adicionar série','plus','extra full',i):''}</article>`
}
function mark(row){
 let a=db.active,x=a.ex[row.dataset.i],s=x.sets[row.dataset.j];
 if(!s.done&&!validSet(s)){let bad=!/^\d{1,4}([.,]\d{1,2})?$/.test(s.kg)?0:!/^\d{1,3}$/.test(s.rep)||!+s.rep?1:2;row.querySelectorAll('input')[bad].focus();return flash(['Informe a carga em kg. Use 0 se for peso corporal.','Informe entre 1 e 999 repetições.','Use um RIR de 0 a 10 ou deixe em branco.'][bad])}
 s.done=!s.done;if(!s.done){F().current=null;if($('#coachLive'))$('#coachLive').textContent=''}else reactSet(x,s);row.classList.toggle('ok',s.done);row.querySelectorAll('input').forEach(f=>f.disabled=s.done);
 let mark=row.querySelector('.mark');mark.setAttribute('aria-pressed',s.done);mark.setAttribute('aria-label',(s.done?'Desmarcar':'Concluir')+' série '+(+row.dataset.j+1));
 $('.counter').textContent=done(a).length+'/'+series(a)+' séries';$('#vol').textContent=Iron.kg(volume(a));FerroFX.series(row,s.done,done(a).length===series(a));
 let rest=x.wait?+x.wait:db.rest
 let tech=ascii(x.tech||'')
 if(s.done&&x.sets.some(z=>!z.done)){
   if(tech==='drop-set')rest=0
   if(tech==='rest-pause')rest=Math.min(20,rest)
 }
 if(s.done&&tech==='superserie'&&a.ex[+row.dataset.i+1]){
   rest=0;$('#ex-'+(+row.dataset.i+1))?.scrollIntoView({behavior:'smooth',block:'center'})
 }
 if(!a.past&&s.done&&rest&&!a.paused&&done(a).length<series(a))startTimer(rest);else if(!rest)stopTimer();
 if(done(a).length===series(a)||!s.done)stopTimer();save()
}
function finish(){
 let a=db.active,n=done(a).length,missing=series(a)-n;
 if(!n){pop('Nenhuma série concluída','<p>Informe kg e repetições e marque ✓ em pelo menos uma série para salvar o treino.</p>'+btn('close','Voltar ao treino','','primary full'));return}
 pop('Finalizar treino?',`<form id="finishForm"><p>${escName(a)} · ${sets(n)} · ${Iron.kg(volume(a))}</p>${missing?'<p>Somente as séries marcadas com ✓ serão salvas. Faltam '+sets(missing)+'.</p>':''}
 ${a.past?'<label>Duração em minutos (opcional)<input name="minutes" type="number" min="0" max="1440" value="'+(a.duration/60||'')+'"></label>':'<p>Duração <span class="elapsed">'+clock(elapsed(a))+'</span></p>'}
 <div class="actions">${btn('close','Voltar')}<button class="primary">Salvar treino</button></div></form>`)
}
function finalize(min){
 let a=db.active;
 reactFinish(a,series(a)-done(a).length);a.duration=a.past?min*60:elapsed(a);a.key=uid();
 usedTargets(a);a.ex=a.ex.map(x=>({...x,sets:x.sets.filter(s=>s.done)})).filter(x=>x.sets.length);a.ex.forEach(x=>x.n=x.sets.length);
 if(!a.past)a.finishedAt=Date.now();Planner.finish(a);db.history.push(a);sorted();db.active=null;Forge.refresh(a);monthFilter='';stopTimer();save();go('history');entry(a,!a.past);if(!a.past)FerroFX.complete();flash('Treino salvo no histórico!')
}
function historyRows(arr){return arr.map(a=>`<button class="row planrow" data-a="entry" data-v="${a.key}"><img src="${art(a.pic)}" alt=""><span><b>${escName(a)}</b><small>${stamp(a.date,{dateStyle:'short'})} · ${sets(done(a).length)}${a.duration?' · '+clock(a.duration):''}</small></span><strong>${Iron.kg(volume(a))}</strong>${ic('next')}</button>`).join('')}
function empty(icon,title,info){return `<div class="empty">${ic(icon,38)}<h2>${title}</h2><p>${info}</p>${btn(db.active?'session':'lift',db.active?'Continuar treino':'Ver treinos','lift','primary')}</div>`}
function historyView(){
 let months=[...new Set(db.history.map(a=>a.date.slice(0,7)))],arr=db.history.filter(a=>a.date.startsWith(monthFilter));
 return `<div class="between"><h1>Histórico</h1>${ib("calendar","Calendário","cal")}${!db.active?btn('record','Registrar treino','plus','new',day()):''}</div>
 <section class="panel list">${db.history.length?`<div class="between"><h2>${arr.length} treino${arr.length===1?'':'s'}</h2><select id="month" aria-label="Filtrar mês"><option value="">Todos os meses</option>${months.map(m=>`<option value="${m}" ${m===monthFilter?'selected':''}>${firstCap(stamp(m+'-01',{month:'long',year:'numeric'}))}</option>`).join('')}</select></div>${historyRows(arr)}`:empty('history','Seu histórico começa aqui','Finalize uma sessão ou registre um treino anterior.')}</section>`
}
function entry(a,finished=false){
 pop(a.name,`${finished?coachLive():''}${Forge.summary(a,finished)}<div class="banner"><img src="${art(a.pic)}" alt=""><span>${athletes[a.pic]}</span></div>${btn('editEntry','Editar registro','edit','secondary full logNew',a.key)}<p>${stamp(a.date,{dateStyle:'long'})}${a.duration?' · '+clock(a.duration):''} · ${Iron.kg(volume(a))}</p>${a.ex.map(x=>`<div class="row"><b>${escName(x)}</b>${x.sets.map((s,j)=>`<small>${s.warm?'Aquecimento':j+1}. ${fmt(parse(s.kg))} kg × ${e(s.rep)} reps ${s.rir?' · RIR '+e(s.rir):''}</small>`).join('')}</div>`).join('')}${a.note?'<p class="notes">'+e(a.note)+'</p>':''}${btn('deleteEntry','Excluir registro','remove','red full',a.key)}`)
}
function chart(){
 let all=db.history,items=[...new Set(all.flatMap(a=>a.ex.map(x=>norm(x.name))))];
 if(!items.length)return progressHeader()+'<section class="panel list">'+empty('chart','Acompanhe sua evolução','O primeiro treino salvo libera os gráficos de carga e volume por exercício.')+'</section>';
 if(!items.includes(focusName))focusName=items[0];
 const title=k=>all.flatMap(a=>a.ex).find(x=>norm(x.name)===k).name;
 let data=all.map(a=>({a,ss:a.ex.filter(x=>norm(x.name)===focusName).flatMap(x=>x.sets)})).filter(p=>p.ss.length);
 data.forEach(p=>{p.y=metric==='kg'?Math.max(...p.ss.map(s=>parse(s.kg))):p.ss.reduce((n,s)=>n+parse(s.kg)*parse(s.rep),0)});
 let short=data.slice(0,10).reverse(),max=Math.max(...data.map(p=>p.y));
 return progressHeader()+`<section class="panel list"><div class="between filters"><select id="exercise" aria-label="Exercício">${items.map(k=>`<option value="${e(k)}" ${k===focusName?'selected':''}>${e(title(k))}</option>`).join('')}</select>
 <div class="flex">${btn('metric','Carga máxima','',metric==='kg'?'primary':'secondary','kg')}${btn('metric','Volume','',metric==='vol'?'primary':'secondary','vol')}</div></div>
 <div class="stats">${[['Último treino',fmt(data[0].y)+' kg'],['Recorde',fmt(max)+' kg'],['Sessões',data.length]].map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <div class="graph">${short.map(p=>`<button data-a="entry" data-v="${p.a.key}"><strong>${fmt(p.y)}</strong><i style="height:${Math.max(1,p.y/(max||1)*74)}%"></i><small>${stamp(p.a.date,{day:'2-digit',month:'2-digit'})}</small></button>`).join('')}</div>
 <p>${metric==='kg'?'Maior carga usada em uma série':'Soma de carga × repetições de todas as séries'} por sessão (kg). Exibindo ${short.length} de ${data.length}.</p></section>
 <section class="panel list"><h2>${e(title(focusName))}</h2>${data.map(p=>`<button class="row between full" data-a="entry" data-v="${p.a.key}"><span>${stamp(p.a.date,{dateStyle:'short'})}</span><b>${sets(p.ss.length)} · ${fmt(p.y)} kg</b>${ic('next')}</button>`).join('')}</section>`
}
document.addEventListener('submit',ev=>{
 ev.preventDefault();let f=ev.target,d=new FormData(f),num=k=>Number(d.get(k));
 switch(f.id){
 case 'fiscalForm':return fiscalSubmit(d);
 case 'editor':return saveDraft();
 case 'barForm':if(!d.get('bar').trim()||!Number.isFinite(parse(d.get('bar')))||parse(d.get('bar'))<0||parse(d.get('bar'))>100)return err('Confira o peso da barra.');db.bar=parse(d.get('bar'))/(d.get('scale')==='lb'?2.20462:1);return persist('Peso da barra salvo');
 case 'journalForm':return saveJournal(d);
 case 'cardioForm':db.cardioGoal=num('goal');save();render();return journal('cardio');
 case 'goalForm':db.goal=num('goal');return persist('Meta atualizada');
 case 'profileForm':if(!d.get('username').trim())return err('Informe um nome.');db.name=d.get('username').trim();db.goal=num('goal');if(!Timers.valid(num('rest')))return err('Confira o descanso.');db.rest=num('rest');Timers.prefs('work').last=db.rest;return persist('Ajustes salvos');
 case 'finishForm':return finalize(num('minutes'))
 }
});
document.addEventListener('input',ev=>{
 let t=ev.target;
 if(t.id==='search'){$('#matches').innerHTML=matches(t.value);return}
 if(t.id==='note'){db.active.note=t.value;save()}
 if(t.dataset.field){let {i,j}=t.closest('.setrow').dataset;let val=t.value.trim();db.active.ex[i].sets[j][t.dataset.field]=t.dataset.field==="rir"&&db.rpe&&/^(10|[0-9])$/.test(val)?String(10-Number(val)):val;save()}
});
document.addEventListener('change',ev=>{
 let t=ev.target;
 if(t.id==='tone')$('#example').textContent=sample(t.value);
 if(t.id==='measureBy'){measure=t.value;journal('body')}
 if(t.id==='backup'&&t.files.length)restore(t.files[0]);
 if(t.id==='month'){monthFilter=t.value;render()}
 if(t.id==='exercise'){focusName=t.value;render()}
});
modal.addEventListener('click',ev=>{if(ev.target===modal&&!$('#editor')){let r=modal.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)modal.close()}});
document.addEventListener('click',ev=>{
 const t=ev.target.closest('button[data-a]');if(!t||!ready)return;
 const {a,v}=t.dataset,i=Number(v),p=db.plans.find(o=>o.id===v),s=db.active,x=s?.ex[i];
 switch(a){
 case 'home':case 'session':case 'history':case 'chart':case 'lift':return go(a);
 case 'fiscal':return fiscalOptions();
 case 'sample':sampleIndex++;$('#example').textContent=sample($('#tone').value);return;
 case 'checkFiscal':return checkFiscal();
 case 'flag':return setFlag(v);
 case 'fastCardio':journalType='cardio';logJournal('');if(v)$('#journalForm').elements.date.value=v;return;
 case 'close':return modal.close();
 case 'week':wk+=i;$('#week').innerHTML=weekView();return;
 case 'day':return Planner.openDay(v);
 case 'goal':return openGoal();
 case 'profile':return profile();
 case 'download':return download();
 case 'upload':return $('#backup').click();
 case 'restore':undoPlans=null;restoreDB.personal=db.personal;db=restoreDB;restoreCoach();Forge.refresh(null,true);held=false;warning('');sorted();chosen=null;monthFilter='';save();go('home');return flash('Backup importado');
 case 'choose':return choose();
 case 'pick':if(Planner.kind()==='free')return begin(p);chosen=v;return go('home');
 case 'detail':return detail(p);
 case 'options':return options(p);
 case 'earlier':case 'later':{Planner.writable();let n=db.plans.indexOf(p),to=n+(a==='later'?1:-1);if(to>=0&&to<db.plans.length){db.plans.splice(n,1);db.plans.splice(to,0,p)}return persist('Ordem dos treinos atualizada')}
 case 'edit':draft=structuredClone(p);return editor();
 case 'new':customCycle=false;draft={name:'',pic:0,ex:[freshEx()]};return editor('plan',0);
 case 'copy':customCycle=false;draft=structuredClone(p);draft.name=(p.name.slice(0,72)+' (cópia)');delete draft.id;return editor();
 case 'addEx':case 'drop':case 'moveUp':case 'moveDown':case 'dropSet':case 'draftSet':case 'duplicateEx':return changeList(a,v);
 case 'editAt':{const [id,index]=v.split(':');draft=structuredClone(db.plans.find(o=>o.id===id));return editor('plan',+index)}
 case 'editSession':draft=structuredClone(s);return editor('active');
 case 'editLive':return sessionEditor(i);
 case 'editEntry':draft=structuredClone(db.history.find(h=>h.key===v));return editor('history');
 case 'catalog':return catalog(v);
 case 'libGroup':libGroup=v;return catalogList();
 case 'selectEx':backToEditor();return changeList('fromLib',libIndex,v);
 case 'returnEdit':return backToEditor();
 case 'cancelEditor':return modal.close();
 case 'plates':return plates();
 case 'records':return Atlas.recordPage();
 case 'goChart':focusName=norm(v);metric='kg';return go('chart');
 case 'cardio':case 'body':return journal(a);
 case 'cardioGoal':return pop('Meta de cardio',`<form id="cardioForm"><label>Minutos por semana<input type="number" min="1" max="10080" name="goal" value="${db.cardioGoal||150}" required></label><button class="primary full">Salvar meta</button></form>`);
 case 'logJournal':return logJournal(v);
 case 'delJournal':return confirmBox('Excluir registro?','Os dados deste registro serão removidos.','confirmDel','Excluir');
 case 'confirmDel':F().current=null;db[journalType]=db[journalType].filter(x=>x.key!==editKey);save();render();return journal(journalType);
 case 'delete':return confirmBox('Excluir '+p.name+'?','O histórico será mantido.','deleteOK','Excluir',true,v);
 case 'deleteOK':Planner.writable();undoPlans=structuredClone(db.plans);if(db.plans.length>1)db.plans=db.plans.filter(o=>o.id!==v);return persist('Treino excluído');
 case 'start':return begin(p);
 case 'record':return choose(v);
 case 'log':{let date=$('#past');if(!date.value||date.value>day()||date.value.length!==10)return err('Escolha uma data válida até hoje.');return begin(p,date.value)}
 case 'effortScale':db.rpe=!db.rpe;return persist(db.rpe?'Esforço em RPE':'Repetições em reserva');
 case 'warm':{let r=t.closest('.setrow').dataset,z=db.active.ex[r.i].sets[r.j];z.warm=!z.warm;save();render();return flash(z.warm?'Aquecimento':'Série de trabalho')}
 case 'mark':return mark(t.closest('.setrow'));
 case 'pause':if(s.paused){s.start+=Date.now()-s.paused;s.paused=0}else{s.paused=Date.now();stopTimer()}return persist(s.paused?'Cronômetro pausado':'Cronômetro retomado');
 case 'sessionAdd':return sessionEditor(null);
 case 'extra':if(x.n<50){x.n++;x.sets.push({...blank(),kg:x.sets.at(-1).kg})}return persist();
 case 'sessionOptions':return pop('Opções da sessão',btn('editSession','Editar sessão','edit','menu')+btn('plates','Calcular anilhas','plate','menu')+btn('timer','Ajustar descanso','timer','menu')+btn('sessionAdd','Adicionar exercício','plus','menu')+btn('home','Voltar ao início','home','menu')+btn('discard','Descartar treino','remove','menu red'));
 case 'discard':return confirmBox('Descartar treino?','O registro em andamento será perdido. A ficha não será alterada.','discardOK','Descartar');
 case 'discardOK':F().current=null;F().over=null;db.active=null;stopTimer();return go('home');
 case 'finish':return finish();
 case 'entry':return entry(db.history.find(a=>a.key===v));
 case 'deleteEntry':return confirmBox('Excluir registro?','Esta sessão será removida do histórico e dos gráficos.','deleteEntryOK','Excluir',true,v);
 case 'deleteEntryOK':F().current=null;db.history=db.history.filter(a=>a.key!==v);monthFilter='';return persist('Registro excluído');
 case 'metric':metric=v;return render();
 case 'timer':return timerBox();
 case 'minus':case 'more':return Timers.modify(a);
 case 'skip':return stopTimer();
 }
});
window.addEventListener('storage',ev=>{if(!ready)return;if(ev.key===fiscalKey){fiscal=readFiscal();render()}if(ev.key===KEY+'rev'){revision=Number(ev.newValue);return}if(ev.key===KEY&&ev.newValue){try{let o=JSON.parse(ev.newValue);if(verify(o)){db=o;modal.close();monthFilter='';render();flash('Atualizado em outra aba')}}catch{}}});
let currentDay=day();
document.addEventListener('visibilitychange',()=>{if(ready&&!document.hidden){tick();if(page==='home'&&currentDay!==day()){currentDay=day();render()}}});