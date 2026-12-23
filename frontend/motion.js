'use strict'
// Todas as durações internas são em milissegundos. As coordenadas não entram no perfil sincronizado.
const Motion=(()=>{
 const names={walk:'Caminhada ao ar livre',run:'Corrida ao ar livre',treadWalk:'Caminhada na esteira',treadRun:'Corrida na esteira',bike:'Ciclismo ao ar livre',free:'Cardio livre'}
 const rad=Math.PI/180
 function distance(a,b){
  const h=Math.sin((b[0]-a[0])*rad/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2
  return 12742000*Math.asin(Math.sqrt(Math.min(1,h)))
 }
 function fresh(opts,now){
  return {...opts,name:names[opts.type],gps:['walk','run','bike'].includes(opts.type),start:now,since:now,acc:0,paused:false,checkpoint:now,steps:null,stepStamp:0,offset:0,pauses:[],points:[],splits:[],meters:0,lastSplit:0,cut:true,speed:0,speedAt:0}
 }
 const duration=(a,t)=>a.acc+(a.paused?0:Math.max(0,t-a.since))
 function pause(a,t){
  if(a.paused)return
  a.acc=duration(a,t);a.paused=true;a.pausedAt=t;a.checkpoint=t;a.cut=true;a.speed=0
 }
 function resume(a,t){
  if(!a.paused)return
  a.pauses.push([a.pausedAt,t]);a.since=t;a.checkpoint=t;a.paused=false;a.cut=true;a.lastGPS=null;a.fix=0;a.stepStamp=0;a.base=null;a.total=0;a.off=0;a.speedAt=0;a.noGPS=false
 }
 function point(a,t,lat,lng,accuracy,received,sensorSpeed=-1){
  if(!a.gps||a.paused||![t,lat,lng,accuracy,received].every(Number.isFinite)||t<a.since||t<=(a.fix||0)||Math.abs(lat)>90||Math.abs(lng)>180||accuracy<=0||accuracy>25||received-t>12000||t>received+2000)return false
  let prev=a.points.at(-1),p=[lat,lng,t,accuracy,a.meters,0,duration(a,t)]
  let diff=prev?(t-prev[2])/1000:0
  if(!prev||a.cut||!a.fix||t-a.fix>20000){
   p[5]=1;a.cut=false;a.speed=0;a.fix=t;a.noGPS=false;a.points.push(p);return true
  }
  if(diff<.75)return false
  let m=distance(prev,p),v=m/diff
  if(v>(a.type==='walk'?4.8:a.type==='bike'?28:12.5))return false
  a.fix=t
  if(m<Math.max(3,(accuracy+prev[3])*.52)||sensorSpeed>=0&&sensorSpeed<.45||v<.38){
   if(v<.38||sensorSpeed>=0&&sensorSpeed<.45){a.speed=0;a.cut=m>Math.max(7,accuracy)}
   return false
  }
  // Não unir o começo de um trecho a uma posição antiga depois de ficar parado.
  if(diff>35){p[5]=1;a.speed=0;a.points.push(p);return true}
  const from=a.meters
  a.meters+=m;p[4]=a.meters
  while(a.meters>=(a.splits.length+1)*1000){
   const ratio=((a.splits.length+1)*1000-from)/m
   let at=prev[6]+ratio*(p[6]-prev[6])
   a.splits.push({ms:Math.round(at-a.lastSplit),lat:prev[0]+(lat-prev[0])*ratio,lng:prev[1]+(lng-prev[1])*ratio})
   a.lastSplit=at
  }
  a.speed=v*3.6;a.speedAt=t;a.points.push(p);return true
 }
 function ingest(a,row){
  const [what,t,n]=row
  if(a.paused||!Number.isFinite(t)||t<a.since||a.off)return
  if(what==='gps')return point(a,...row.slice(1))
  if(what==='noSteps'){a.noSteps=true;return}
  if(what==='off'){a.off=t;return}
  if(what==='noGPS'){a.noGPS=true;return}
  if(a.type==='bike'||!['step','count','total'].includes(what)||!Number.isSafeInteger(n)||n<0||t<a.stepStamp||t===a.stepStamp&&what!=='total')return
  let plus=0
  if(what==='step')plus=1
  if(what==='count'){if(a.base!=null&&n>=a.base)plus=n-a.base;a.base=n}
  if(what==='total'){plus=Math.max(0,n-(a.total||0));a.total=Math.max(a.total||0,n)}
  a.steps=(a.steps||0)+plus;a.stepStamp=t
 }
 function energy(type,kg,ms,speed,grade,met){
  if(!(kg>0&&ms>0))return null
  if(type==='free'||type==='bike')return met>0?Math.max(0,met-1)*3.5*kg*ms/12000000:null
  if(!(speed>0))return null
  let running=['run','treadRun'].includes(type),v=speed*1000/60
  let incline=type.startsWith('tread')?(grade||0)/100:0
  // ACSM: custo líquido acima do repouso, m/min e inclinação fracionária.
  let oxygen=v*((running ? .2 : .1)+(running ? .9 : 1.8)*incline)
  return oxygen*kg*ms/12000000
 }
 function stats(a,t){
  let ms=duration(a,t),hours=ms/3600000
  const km=a.finalKm??(a.gps?(a.points.length?a.meters/1000:null):a.belt>0?a.belt*hours:null)
  const avg=hours&&km!=null?km/hours:null
  const current=a.paused?0:a.gps?(a.points.length&&t-a.fix<20000?(t-a.speedAt<10000?a.speed:0):null):a.belt||null
  const kcal=energy(a.type,a.kg,ms,avg,a.grade,a.met)
  return {ms,km,avg,current,kcal,steps:a.steps,pausedMs:Math.max(0,t-a.start-ms)}
 }
 function progress(a,s){
  if(!a.goal||!(a.target>0))return 0
  return Math.max(0,({time:s.ms/1000,km:s.km,steps:s.steps,kcal:s.kcal}[a.goal]||0)/a.target)
 }
 function recover(a,running,t){
  if(!a.paused&&(!running||a.off)){
   const end=Math.min(t,Math.max(a.since,a.off||Math.max(a.checkpoint,a.points.at(-1)?.[2]||0,a.stepStamp||0)))
   pause(a,end)
  }
  return a
 }
 function summary(a){
  let s=stats(a,a.pausedAt)
  return {key:a.id,date:a.date,kind:a.name,mode:a.type,ms:s.ms,start:a.start,end:a.pausedAt,pausedMs:s.pausedMs,pauses:a.pauses,min:Math.round(s.ms/60000),steps:s.steps,km:s.km??'',speed:s.avg??'',kcal:s.kcal==null?null:Math.round(s.kcal),incline:a.grade??'',note:'',tracked:true,splitMs:a.belt&&s.km?Array.from({length:Math.floor(s.km)},()=>Math.round(3600000/a.belt)):a.splits.map(x=>x.ms)}
 }
 return {names,distance,fresh,point,duration,pause,resume,ingest,stats,energy,progress,recover,summary}
})()
