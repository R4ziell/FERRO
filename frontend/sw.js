'use strict'
const current='ferro-shell-35a'
const files=['/forge.css?v=35','/ferrofx.css?v=35','/ferrofx.js?v=35','/alerts.js?v=35','/forge.js?v=35','/community.js?v=35','/iron.js?v=35','/lab.js?v=35','/atlas.js?v=35','/mentor.js?v=35','/honor.js?v=35','/mobile.js?v=35','/activity.css?v=35','/timers.js?v=35','/motion.js?v=35','/routes.js?v=35','/activity.js?v=35','/planner.js?v=35','/access.js?v=35','/voices.js?v=35','/coach.js?v=35','/upgrade.css?v=35','/','/style.css?v=35','/model.js?v=35','/editor.js?v=35','/tools.js?v=35','/fiscal.js?v=35','/app.js?v=35','/account.js?v=35','/club.js?v=35','/training.js?v=35','/insights.js?v=35','/mark.svg','/icon192.png','/icon512.png','/share.svg','/manifest.webmanifest','/fonts/Inter_400Regular.ttf','/fonts/Inter_700Bold.ttf','/fonts/BarlowCondensed_700Bold_Italic.ttf',...Array.from({length:8},(_,i)=>'/art'+i+'.webp'),...Array.from({length:4},(_,i)=>'/lift'+i+'.webp')]
self.addEventListener('install',ev=>ev.waitUntil((async()=>{
 const cache=await caches.open(current)
 await Promise.all(files.map(async f=>{
   let r=await fetch(f,{cache:'reload'})
   if(r.ok&&!r.redirected&&(f==='/'||!r.headers.get('Content-Type')?.includes('text/html')))await cache.put(f,r)
 }))
 await self.skipWaiting()
})()))
self.addEventListener('activate',ev=>ev.waitUntil((async()=>{
 for(let c of await caches.keys())if(c.startsWith('ferro-shell-')&&c!==current)await caches.delete(c)
 await clients.claim()
})()))
self.addEventListener('fetch',ev=>{
 let u=new URL(ev.request.url)
 if(ev.request.method!=='GET'||u.origin!==location.origin||!files.includes(u.pathname+u.search))return
 ev.respondWith((async()=>{
 const cache=await caches.open(current)
 const fromCache=await cache.match(ev.request)
 if(fromCache&&u.pathname!=='/')return fromCache
 try{return await fetch(ev.request)}catch{return fromCache||Response.error()}
 })())
})
self.addEventListener('push',ev=>{
 let packet={}
 try{packet=ev.data?.json()||{}}catch{}
 const test=packet.test===true
 ev.waitUntil((async()=>{
  await self.registration.showNotification('FERRO',{
   body:test?'Teste de avisos do Ferro.':'Há novidades na tua central.',
   icon:'/icon192.png',badge:'/icon192.png',lang:'pt-BR',tag:test?'ferro-teste':'ferro-central',data:{central:true}
  })
  if(test&&typeof packet.receipt==='string'&&/^[-a-f0-9]{36}$/.test(packet.receipt)){
   try{await fetch('/api/pushReceipt',{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({receipt:packet.receipt})})}catch{}
  }
  for(let win of await clients.matchAll({type:'window',includeUncontrolled:true}))win.postMessage({type:'ferro-received',test})
 })())
})
self.addEventListener('notificationclick',ev=>{
 ev.notification.close()
 ev.waitUntil((async()=>{
  const win=(await clients.matchAll({type:'window',includeUncontrolled:true})).find(w=>new URL(w.url).origin===location.origin&&new URL(w.url).pathname==='/')
  if(!win)return clients.openWindow(ev.notification.data?.central?'/#avisos':'/')
  await win.focus()
  if(ev.notification.data?.central)win.postMessage({type:'ferro-open'})
 })())
})
