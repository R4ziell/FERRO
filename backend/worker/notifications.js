// Web Push da própria instalação. Dados do perfil nunca entram na mensagem.
const kindOfNotice={request:'follow',approved:'follow',follow:'follow',reply:'reply',like:'like',invite:'invite',friend:'friend',connected:'friend',shared:'friend'}
const pushDelay={each:60000,hour:3600000,day:86400000}
function pushPrefs(v){
 const hour=(s,d)=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?+s.slice(0,2)*60+Number(s.slice(3)):d
 return JSON.stringify({from:hour(v?.from,1320),to:hour(v?.to,480),delay:v?.device===true&&Object.hasOwn(pushDelay,v?.freq)?pushDelay[v.freq]:0,types:['like','follow','friend','invite','reply'].filter(k=>v?.[k]!==false)})
}
function pushQuiet(p,zone,now){
 const time=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now)
 const m=Number(time.slice(0,2))*60+Number(time.slice(-2)),a=p.from,b=p.to
 return a===b?false:a<b?m>=a&&m<b:m>=a||m<b
}
function pushConfig(env){
 try{
  const keys=JSON.parse(env.FERRO_WEB_PUSH)
  if(!keys.privateKey||!keys.publicKey)return
  return {...keys,subject:'https://ferro-treino-rz.danieljuniorsap.chatgpt.site/'}
 }catch{}
}
// Destinos oficiais fechados. Sem parâmetros, credenciais, portas ou redirecionamentos.
function pushTarget(url){
 if(typeof url!=='string'||url.length>2048||!/^https:\/\/[a-z0-9.-]+\/[A-Za-z0-9:_=.%/-]+$/.test(url)||url.includes('%')||url.includes('..'))return false
 const u=new URL(url)
 if(u.href!==url)return false
 const patterns={
  'web.push.apple.com':/^\/[\w-]{16,}$/,
  'fcm.googleapis.com':/^\/fcm\/send\/[\w:-]{16,}$/,
  'updates.push.services.mozilla.com':/^\/wpush\/v[12]\/[\w=-]{16,}$/,
  'wns2-pn1p.notify.windows.com':/^\/w[0-9]\/[\w=-]{16,}$/
 }
 return Object.hasOwn(patterns,u.hostname)&&patterns[u.hostname].test(u.pathname)
}
async function pushSubscription(s){
 try{
  if(!s||!pushTarget(s.endpoint)||!s.keys)return null
  const {p256dh,auth}=s.keys
  if(typeof p256dh!=='string'||typeof auth!=='string'||!/^B[\w-]{86}$/.test(p256dh)||!/^[-\w]{22}$/.test(auth))return null
  const raw=Uint8Array.from(atob(p256dh.replaceAll('-','+').replaceAll('_','/')),x=>x.charCodeAt(0))
  await crypto.subtle.importKey('raw',raw,{name:'ECDH',namedCurve:'P-256'},false,[])
  return {endpoint:s.endpoint,keys_json:JSON.stringify({p256dh,auth})}
 }catch{return null}
}
async function pushSend(row,config,msg,ttl=90){
 try{
  if(!pushTarget(row.endpoint))return 400
  const data=await FerroTransport.buildPushPayload({data:msg,options:{ttl,urgency:'normal',topic:msg.test?'ferro-teste':'ferro-central'}},{endpoint:row.endpoint,keys:JSON.parse(row.keys_json),expirationTime:null},config)
  delete data.headers['content-length']
  const r=await fetch(row.endpoint,{...data,redirect:'manual',signal:AbortSignal.timeout(8500)})
  await r.body?.cancel().catch(()=>{})
  return r.status
 }catch{return 503}
}
async function pushReceipt(b,sql,now){
 if(typeof b.receipt!=='string'||!/^[-a-f0-9]{36}$/.test(b.receipt))return json(400,{})
 await sql('UPDATE push_devices SET proof=NULL, verified=? WHERE proof=? AND tested>=? AND deadline>?',now,await digest(b.receipt),now-600000,now).run()
 return json(200,{})
}
async function managePush({env,sql,src,b,independent,now}){
 const config=pushConfig(env),device=b.device
 const ok=data=>json(200,data)
 if(b.action==='disable'){
  await sql('DELETE FROM push_devices WHERE athlete=? AND device=?',src,device).run()
  return ok({active:false})
 }
 if(!config)return json(503,{})
 const current=await sql('SELECT * FROM push_devices WHERE athlete=? AND device=? AND deadline>?',src,device,now).first()
 if(b.action==='status')return ok({key:config.publicKey,active:!!current?.verified,pending:!!current?.proof,stale:!!current?.proof&&current.tested<now-600000,matched:!!current&&current.endpoint===b.endpoint,failed:!!current?.last_fail})
 if(!['enable','test','renew'].includes(b.action))return json(400,{})
 const zone=b.zone
 try{if(typeof zone!=='string'||zone.length>80)throw Error();pushQuiet({from:0,to:1},zone,now)}catch{return json(400,{})}
 const prefs=pushPrefs(b.prefs)
 if(b.action==='renew'){
  if(!current||current.endpoint!==b.endpoint)return json(404,{})
  await sql('UPDATE push_devices SET zone=?,deadline=?,prefs=? WHERE athlete=? AND device=? AND endpoint=?',zone,now+2592e6,prefs,src,device,b.endpoint).run()
  return ok({active:!!current.verified})
 }
 const attempts=await sql('INSERT INTO throttle VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN until_ms<=? THEN 1 ELSE attempts+1 END,until_ms=CASE WHEN until_ms<=? THEN excluded.until_ms ELSE until_ms END RETURNING attempts','push:'+src,now+60000,now,now).first()
 if(attempts.attempts>4)return json(429,{})
 let sub=b.action==='test'?current:await pushSubscription(b.subscription)
 if(!sub||!JSON.parse(prefs).delay||b.action==='test'&&current.endpoint!==b.endpoint)return json(400,{})
 if(current&&now-current.tested<8000)return json(429,{})
 await sql('DELETE FROM push_devices WHERE deadline<? OR (verified=0 AND tested<?)',now,now-86400000).run()
 if(await sql('SELECT 1 occupied FROM push_devices WHERE endpoint=? AND (athlete<>? OR device<>?)',sub.endpoint,src,device).first())return json(409,{})
 if(!current&&(await sql('SELECT count(*) AS n FROM push_devices WHERE athlete=?',src).first()).n>=8)return json(409,{})
 const receipt=crypto.randomUUID()
 await sql(`INSERT INTO push_devices(athlete,device,endpoint,keys_json,zone,prefs,independent,deadline,proof,tested) VALUES(?,?,?,?,?,?,?,?,?,?)
 ON CONFLICT(athlete,device) DO UPDATE SET endpoint=excluded.endpoint,keys_json=excluded.keys_json,zone=excluded.zone,prefs=excluded.prefs,independent=excluded.independent,deadline=excluded.deadline,proof=excluded.proof,tested=excluded.tested,
 verified=CASE WHEN push_devices.endpoint=excluded.endpoint AND push_devices.keys_json=excluded.keys_json THEN push_devices.verified ELSE 0 END`,src,device,sub.endpoint,sub.keys_json,zone,prefs,independent?1:0,now+2592e6,await digest(receipt),now).run()
 const status=await pushSend(sub,config,{test:true,receipt},300)
 if(status===404||status===410)await sql('DELETE FROM push_devices WHERE athlete=? AND device=? AND tested=?',src,device,now).run()
 else if(status<200||status>=300)await sql('UPDATE push_devices SET proof=NULL,last_fail=? WHERE athlete=? AND device=? AND tested=?',now,src,device,now).run()
 else await sql('UPDATE push_devices SET last_fail=0 WHERE athlete=? AND device=? AND tested=?',src,device,now).run()
 return ok({accepted:status>=200&&status<300,expired:status===404||status===410})
}
async function deliverPush(env,sql,src,now){
 const config=pushConfig(env);if(!config)return
 const targets=await sql(`SELECT d.*,e.kind FROM events e JOIN push_devices d ON d.athlete=e.recipient
  JOIN installs i ON i.athlete=d.athlete AND i.device=d.device AND i.revoked=0
  JOIN identities a ON a.athlete=e.recipient AND a.suspended=0
  WHERE e.actor=? AND e.created=? AND e.recipient<>e.actor AND d.verified>0 AND d.deadline>?
  AND (d.independent=0 OR EXISTS(SELECT 1 FROM logins l WHERE l.athlete=d.athlete AND l.device=d.device AND l.expires>?))
  AND NOT EXISTS(SELECT 1 FROM relations r WHERE (r.src=e.recipient AND r.dst=e.actor AND r.kind IN ('block','mute')) OR (r.src=e.actor AND r.dst=e.recipient AND r.kind='block'))
  LIMIT 8`,src,now,now,now).all()
 await Promise.allSettled(targets.results.map(async row=>{
  const p=JSON.parse(row.prefs),type=kindOfNotice[row.kind]
  if(!p.delay||!p.types.includes(type)||pushQuiet(p,row.zone,now)||now-row.last_sent<p.delay)return
  const locked=await sql('UPDATE push_devices SET last_sent=? WHERE athlete=? AND device=? AND endpoint=? AND last_sent=? AND verified>0 AND prefs=?',now,row.athlete,row.device,row.endpoint,row.last_sent,row.prefs).run()
  if(!locked.meta.changes)return
  const ttl=pushQuiet(p,row.zone,now+90000)?1:90
  const status=await pushSend(row,config,{inbox:true},ttl)
  if([404,410].includes(status))await sql('DELETE FROM push_devices WHERE athlete=? AND device=? AND endpoint=?',row.athlete,row.device,row.endpoint).run()
  else await sql('UPDATE push_devices SET last_fail=? WHERE athlete=? AND device=? AND endpoint=?',status>=200&&status<300?0:now,row.athlete,row.device,row.endpoint).run()
 }))
}
async function notifyAfter(result,env,sql,src,now,ctx){
 if(result?.ok&&env.FERRO_WEB_PUSH){
  const sent=deliverPush(env,sql,src,now).catch(()=>{})
  if(ctx?.waitUntil)ctx.waitUntil(sent);else await sent
 }
 return result
}
