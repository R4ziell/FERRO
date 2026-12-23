'use strict'
const Routes=(()=>{
 const tiles=new Map(),number=(n,k=2)=>n==null||n===''||!Number.isFinite(n)?'—':n.toFixed(k).replace('.',',')
 const pace=v=>v>0?Timers.display(Math.round(3600/v)).replace(/^00:/,''):'—'
 function redact(points){
  let result=[],cut=true
  for(let p of points){
   if(Motion.distance(p,points[0])<200||Motion.distance(p,points.at(-1))<200||p[4]<200||points.at(-1)[4]-p[4]<200){cut=true;continue}
   let row=p.slice();if(cut)row[5]=1;result.push(row);cut=false
  }
  return result
 }
 function tile(z,x,y){
  let url='https://tile.openstreetmap.org/'+z+'/'+x+'/'+y+'.png'
  if(!tiles.has(url)){
   let img=new Image();img.crossOrigin='anonymous';img.referrerPolicy='origin'
   tiles.set(url,new Promise(resolve=>{
    let timer=setTimeout(()=>resolve(null),7500)
    img.onload=()=>{clearTimeout(timer);resolve(img)}
    img.onerror=()=>{clearTimeout(timer);resolve(null)}
    img.src=url
   }))
   if(tiles.size>100)tiles.delete(tiles.keys().next().value)
  }
  return tiles.get(url)
 }
 const project=([a,b])=>[(180+b)/360,.5-Math.asinh(Math.tan(Math.max(-85,Math.min(85,a))*Math.PI/180))/(Math.PI*2)]
 async function draw(canvas,points,{zoom=0,follow=false,map=false,splits=[],live=false,card=false}={}){
  const w=canvas.width,h=canvas.height,c=canvas.getContext('2d'),revision=canvas.rev=(canvas.rev||0)+1
  c.clearRect(0,0,w,h)
  if(!points.length)return false
  let x0=1,y0=1,x1=0,y1=0
  for(let p of points){let [x,y]=project(p);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const [cx,cy]=follow?project(points.at(-1)):[(x0+x1)/2,(y0+y1)/2]
  const scale=Math.min(w/(x1-x0||1e-8),h/(y1-y0||1e-8))*.76
  const z=Math.max(1,Math.min(18,Math.floor(Math.log2(scale/256))+zoom)),n=2**z
  const size=map?n*256:Math.min(256*2**20,scale*2**zoom)
  const left=Math.round(cx*size-w/2),top=Math.round(cy*size-h/2)
  const xy=p=>{let [x,y]=project(p);return [x*size-left,y*size-top]}
  function trace(){
   c.lineCap='round';c.lineJoin='round';c.beginPath()
   points.forEach((p,i)=>{let [x,y]=xy(p);if(!i||p[5])c.moveTo(x,y);else c.lineTo(x,y)})
   c.strokeStyle='#150a0c';c.lineWidth=card?23:15;c.stroke()
   c.strokeStyle='#ff3f46';c.lineWidth=card?13:8;c.stroke()
   if(card)return
   function pin(p,fill,r=12,label=''){
    const [x,y]=xy(p);c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();c.lineWidth=4;c.strokeStyle='#fff';c.stroke()
    if(label){c.fillStyle='#fff';c.font='bold 20px Inter';c.textAlign='center';c.fillText(label,x,y+7)}
   }
   splits.forEach((s,i)=>pin([s.lat,s.lng],'#15171a',18,String(i+1)))
   pin(points[0],'#1aab84',16);pin(points.at(-1),live?'#245bdb':'#cb202a',11)
  }
  trace()
  if(!map||!navigator.onLine)return false
  let parts=[]
  for(let i=Math.floor(left/256);i*256<left+w;i++)for(let j=Math.floor(top/256);j*256<top+h;j++){
   if(j>=0&&j<n)parts.push(tile(z,(i%n+n)%n,j).then(img=>[img,i*256-left,j*256-top]))
  }
  let images=await Promise.all(parts)
  if(canvas.rev!==revision||!images.length||images.some(x=>!x[0]))return false
  images.forEach(([img,x,y])=>c.drawImage(img,x,y))
  c.fillStyle='rgba(6,8,11,.56)';c.fillRect(0,0,w,h);trace()
  c.font='20px Inter';c.textAlign='right';c.fillStyle='#fff';c.fillText('© OpenStreetMap contributors',w-14,h-14)
  return true
 }
 function section(){
  return `<div class="geo"><canvas width="720" height="420" id="geoCanvas" aria-label="Trajeto"></canvas><div class="mapControls">${btn('runZoom','−','','small','-1')}${btn('runFit','Enquadrar','','small')}${btn('runCenter','Centralizar','','small')}${btn('runZoom','+','','small',1)}</div><small id="geoInfo"></small><label class="rail"><input id="geoMap" type="checkbox">Ver mapa do OpenStreetMap</label><small>O mapa consulta a área aproximada pela internet. O traçado funciona offline.</small></div>`
 }
 async function card(r,ps,{story,theme,hide,trim,route,privateStats,hideDate}){
  const el=document.createElement('canvas'),w=el.width=1080,h=el.height=story?1920:1080,c=el.getContext('2d')
  let pts=!route?[]:trim?redact(ps):ps
  if(theme!=='clear'){
   let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#232327');g.addColorStop(.54,'#111114');g.addColorStop(1,'#09090a');c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  const label=(str,x,y,size,red=false,italic=false)=>{
   c.font=italic?'italic 700 '+size+'px Barlow':'700 '+size+'px Inter'
   c.fillStyle=red?'#ff5058':'#fafafa';c.fillText(str,x,y,948)
  }
  if(pts.length<2&&theme!=='clear'){
   const photo=new Image()
   photo.src='./lift3.webp'
   try{
    await photo.decode()
    let scale=Math.max(w/photo.naturalWidth,h/photo.naturalHeight)
    c.drawImage(photo,(w-photo.naturalWidth*scale)/2,(h-photo.naturalHeight*scale)/2,photo.naturalWidth*scale,photo.naturalHeight*scale)
    let shade=c.createLinearGradient(0,0,0,h)
    shade.addColorStop(0,'#09090af7');shade.addColorStop(.4,'#0c0c0f66');shade.addColorStop(.72,'#130609cc');shade.addColorStop(1,'#07070aff')
    c.fillStyle=shade;c.fillRect(0,0,w,h)
   }catch{}
  }
  let t=story?205:95,b=h-(story?250:90)
  c.shadowBlur=12;c.shadowColor='#0009'
  label('FERRO',68,t,86,true,true);if(!hideDate)label(stamp(r.date,{dateStyle:'medium'}),700,t-5,29)
  label(r.kind.toUpperCase(),70,t+71,48,false,true)
  let path=document.createElement('canvas');path.width=1080;path.height=b-t-255
  if(pts.length>1){
   const used=await draw(path,pts,{map:theme==='map',card:true})
   c.drawImage(path,0,t+99)
   if(theme==='map'&&!used)flash('Mapa indisponível. Usando o traçado.')
  }else{
   let y=(b+t)*.5+100
   if(!privateStats)label('TEMPO ATIVO',70,y-194,34,true)
   label(privateStats?'FERRO':Timers.display(r.ms/1000),61,y,254,false,true)
   if(route&&trim)flash('O trajeto ficou oculto para proteger as pontas.')
  }
  c.fillStyle='#d42836';c.fillRect(70,b-133,940,5)
  let metrics=[]
  if(r.km!==''&&r.km!=null)metrics.push(['DISTÂNCIA',number(r.km)+' km'])
  if(pts.length>1)metrics.push(['TEMPO',Timers.display(r.ms/1000)])
  else if(r.speed>0)metrics.push(['MÉDIA',number(r.speed,1)+' km/h'])
  if(r.speed>0)metrics.push(['RITMO / KM',pace(r.speed)])
  if(privateStats)metrics=[]
  if(!hide&&r.steps!=null)metrics.push(['PASSOS',String(r.steps)])
  if(!hide&&r.kcal!=null)metrics.push(['KCAL EST.',String(r.kcal)])
  if(!metrics.length)label('CARDIO   /   FERRO',70,b-27,48,false,true)
  metrics.forEach(([k,v],i)=>{let width=960/metrics.length,x=70+i*width
   c.save();c.translate(x,0);label(k,0,b-72,Math.min(32,width/8),true)
   let size=Math.min(74,width/(Math.max(6,v.length)*.5));label(v,0,b,size,false,true);c.restore()})
  return el
 }
 window.addEventListener('online',()=>tiles.clear())
 return {section,draw,number,pace,redact,card}
})()
