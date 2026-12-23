const json=(code,data)=>Response.json(data,{status:code,headers:{'cache-control':'private, no-store'}});
async function fiscalAPI(req,env){
 const user=req.headers.get('oai-authenticated-user-id');
 if(!user)return json(401,{error:'login'});
 if(req.method!=='POST')return json(405,{error:'method'});
 const origin=req.headers.get('Origin');
 if(!origin||origin!==new URL(req.url).origin||!/^application\/json\b/.test(req.headers.get('Content-Type')||''))return json(403,{error:'origin'});
 const body=await req.text();if(body.length>650)return json(413,{error:'length'});
 let packet;try{packet=JSON.parse(body)}catch{}
 const {device,action,alerts,day,tone,wait}=packet||{};
 if(typeof device!=='string'||!/^[0-9a-f-]{36}$/.test(device))return json(400,{error:'device'});
 if(action==='remove'){
  await env.DB.prepare('DELETE FROM fiscal_alerts WHERE owner_id=? AND device=?').bind(user,device).run();
  return json(200,{ok:true});
 }
 if(!['enable','sync'].includes(action)||typeof alerts!=='string'||!/^[-RMSCTGWK]{14}$/.test(alerts)||typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||!['light','heavy','quiet'].includes(tone)||!Number.isSafeInteger(wait)||wait<0||wait>1e13)return json(400,{error:'invalid'});
 let res;
 if(action==='enable'){
  res=await env.DB.prepare('INSERT INTO fiscal_alerts (owner_id,device,start_day,alerts,tone,wait_until) VALUES (?,?,?,?,?,?) ON CONFLICT(owner_id) DO UPDATE SET device=excluded.device,start_day=excluded.start_day,alerts=excluded.alerts,tone=excluded.tone,wait_until=excluded.wait_until').bind(user,device,day,alerts,tone,wait).run();
 }else{
  res=await env.DB.prepare('UPDATE fiscal_alerts SET start_day=?,alerts=?,tone=?,wait_until=? WHERE owner_id=? AND device=?').bind(day,alerts,tone,wait,user,device).run();
 }
 return res.meta.changes?json(200,{ok:true}):json(409,{error:'device_changed'});
}
export default {
 async fetch(req,env,ctx){
  const url=new URL(req.url);
  if(url.pathname.startsWith('/api/'))return account(req,env,url,ctx).catch(()=>json(500,{}));
  if(!['HEAD','GET'].includes(req.method))return new Response('Method not allowed',{status:405});
  let path=url.pathname==='/'?'/index.html':url.pathname;
  if(!Object.hasOwn(assets,path))return new Response('Not found',{status:404});
  let [mime,encoded]=assets[path],bytes=null;
  if(req.method==='GET'){let raw=atob(encoded);bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)}
  return new Response(bytes,{headers:{'Content-Type':mime,'Cache-Control':/\.(webp|ttf|png|svg)$/.test(path)?'private,max-age=604800':'private,no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','Content-Security-Policy':"default-src 'self'; script-src 'self'; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data: https://tile.openstreetmap.org; object-src 'none'; base-uri 'none'; form-action 'self'" }});
 }
}
async function account(req,env,url,ctx){
 const mobile=url.pathname.startsWith('/api/mobile/'),op=url.pathname.slice(mobile?12:5),sql=(q,...p)=>env.DB.prepare(q).bind(...p),ok=x=>json(200,x),deny=()=>json(403,{})
 if(mobile&&(!['https://localhost','capacitor://localhost'].includes(req.headers.get('origin'))||['bind','join','resume','fiscal'].includes(op)||req.headers.has('oai-authenticated-user-id')||req.headers.has('oai-authenticated-user-email')))return deny()
 if(op==='fiscal'&&!req.headers.get('oai-authenticated-user-id'))return json(401,{})
 if(op==='fiscal'&&env.FERRO_ADMIN&&req.headers.get('oai-authenticated-user-email')?.toLowerCase()===env.FERRO_ADMIN)return fiscalAPI(req,env)
 if(req.method!=='POST'||(!mobile&&req.headers.get('origin')!==url.origin)||req.headers.get('content-type')!=='application/json')return deny()
 if(Number(req.headers.get('content-length'))>1800000)return json(413,{})
 let raw=await req.text()
 if(new TextEncoder().encode(raw).length>1800000)return json(413,{})
 let b
 try{b=JSON.parse(raw)}catch{return json(400,{error:'invalid_json'})}
 if(!b||typeof b!=='object'||Array.isArray(b))return json(400,{error:'invalid_body'})
 if(op==='pushReceipt'&&!mobile&&raw.length<140)return pushReceipt(b,sql,Date.now())
 const device=b.device
 if(typeof device!=='string'||!/^[0-9a-f-]{36}$/.test(device))return deny()
 const now=Date.now()
 const result=await identity(req,env,b,op,sql,now)
 if(result instanceof Response)return result
 const {who,admin,me,src,member,independent}=result
 if(op==='open'||op==='join'||op==='resume'){
   let label=String(b.label||'Navegador').slice(0,40)
   await sql('INSERT OR IGNORE INTO installs(athlete,device,label,touched) VALUES(?,?,?,?)',src,device,label,now).run()
   if(op==='resume'&&!independent)await sql('UPDATE installs SET revoked=0 WHERE athlete=? AND device=?',src,device).run()
 }
 let active=await sql('SELECT touched FROM installs WHERE athlete=? AND device=? AND revoked=0',src,device).first()
 if(!active)return json(423,{})
 if(now-active.touched>300000)await sql('UPDATE installs SET touched=? WHERE athlete=? AND device=?',now,src,device).run()
 if(['open','join','resume'].includes(op)){
   return ok({admin,mail:member.mail,linked:!!member.linked,independent,...await sql('SELECT code,rev,payload FROM athletes WHERE owner=? AND code=?',who,src).first()})
 }
 if(me.code!==b.code)return deny()
 if(op==='push'&&!mobile&&raw.length<=5400)return managePush({env,sql,src,b,independent,now})
 if(op==='community'){
  const result=await community({sql,env,b,src,admin,now})
  return ['relation','reply','like','invite','answer'].includes(b.action)?notifyAfter(result,env,sql,src,now,ctx):result
 }
 if(op==='check')return ok(me)
 if(op==='devices')return ok((await sql('SELECT device,label,touched FROM installs WHERE athlete=? AND revoked=0 ORDER BY touched DESC LIMIT 100',src).all()).results)
 if(op==='revoke'){
   await env.DB.batch([sql('DELETE FROM push_devices WHERE athlete=? AND device=?',src,b.target),sql('DELETE FROM logins WHERE athlete=? AND device=?',src,b.target),sql('UPDATE installs SET revoked=1 WHERE athlete=? AND device=?',src,b.target)])
   return ok({})
 }
 if(op==='photos')return ok((await sql('SELECT id,stamp FROM snapshots WHERE athlete=? ORDER BY stamp DESC,rowid DESC',src).all()).results)
 if(op==='photoAdd'){
   if(typeof b.picture!=='string'||b.picture.length>450000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(b.picture)||!/^\d{4}-\d\d-\d\d$/.test(b.stamp))return json(400,{})
   try{b.picture=cleanPhoto(b.picture,450000)}catch{return json(400,{})}
   let id=crypto.randomUUID()
   let result=await sql('INSERT INTO snapshots SELECT ?,?,?,? WHERE (SELECT count(*) FROM snapshots WHERE athlete=?)<48',src,id,b.stamp,b.picture,src).run()
   return result.meta.changes?ok({id}):json(413,{})
 }
 if(op==='photo'){
   let pic=await sql('SELECT picture FROM snapshots WHERE athlete=? AND id=?',src,b.id).first()
   return pic?ok(pic):json(404,{})
 }
 if(op==='photoRemove'){
   await sql('DELETE FROM snapshots WHERE athlete=? AND id=?',src,b.id).run()
   return ok({})
 }
 if(op==='save'){
 const plans=b.data?.plans
 if(!Array.isArray(plans)||!plans.length||!Array.isArray(b.data.history)||
    !plans.every(p=>typeof p?.id==='string'&&p.id&&Array.isArray(p.ex)&&p.ex.length)||
    !Number.isSafeInteger(b.rev)||b.rev<0)return json(400,{error:'invalid_save'})
 let r=await sql('UPDATE athletes SET payload=?, rev=rev+1 WHERE owner=? AND code=? AND rev=?',JSON.stringify(b.data),who,src,b.rev).run()
 if(r.meta.changes&&b.data.iron?.notifications)await sql('UPDATE push_devices SET prefs=? WHERE athlete=? AND EXISTS(SELECT 1 FROM athletes WHERE code=? AND rev=?)',pushPrefs(b.data.iron.notifications),src,src,Number(b.rev)+1).run().catch(()=>{})
 return r.meta.changes?ok({rev:Number(b.rev)+1}):json(409,{})
 }
 if(op==='stats'&&admin)return ok(await sql('SELECT count(*) AS n, count(payload) AS saved FROM athletes WHERE rev>=?',0).first())
 if(op==='delete'){
   let actions=removeAthlete(sql,src)
   if(admin)actions.push(sql('DELETE FROM owner_signal WHERE slot=?',1))
   await env.DB.batch(actions)
   return ok({})
 }
 if(op==='signal'&&admin){
   if(b.rev!==me.rev)return json(409,{})
   if(b.clear){await sql('DELETE FROM owner_signal WHERE slot=?',1).run();return ok({})}
   if(!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(b.day)||!/^[-RTSCMGWK]{14}$/.test(b.alerts)||!Number.isSafeInteger(b.wait)||!['quiet','light','brutal','heavy','soft'].includes(b.tone)||![b.from,b.to].every(n=>Number.isInteger(n)&&n>=0&&n<1440))return deny()
   await sql('INSERT OR REPLACE INTO owner_signal VALUES(1,?,?,?,?,?,?)',b.day,b.alerts,b.wait,b.tone,b.from,b.to).run()
   return ok({})
 }
 if(op==='groups'){
 let list=await sql('SELECT c.invite,c.title,c.captain=? AS mine FROM circles c JOIN members m ON m.invite=c.invite WHERE m.athlete=? LIMIT 30',src,src).all()
 for(let g of list.results)g.people=(await sql("SELECT alias,summary FROM members m WHERE invite=? AND NOT EXISTS(SELECT 1 FROM relations WHERE kind='block' AND ((src=? AND dst=m.athlete) OR (dst=? AND src=m.athlete))) LIMIT 60",g.invite,src,src).all()).results
 return ok(list.results)
 }
 if(['createGroup','joinGroup','leaveGroup','shareGroup'].includes(op)){
 let invite=op==='createGroup'?crypto.randomUUID():b.invite
 if(typeof invite!=='string'||!/^[-a-f0-9]{36}$/.test(invite))return deny()
 if(op==='leaveGroup'){
 await env.DB.batch([sql('DELETE FROM members WHERE invite=? AND athlete=?',invite,src),sql('DELETE FROM circles WHERE invite=? AND captain=?',invite,src)])
 return ok({})
 }
 if(op==='shareGroup'){
 await sql('UPDATE members SET summary=? WHERE invite=? AND athlete=?',String(b.summary||'').slice(0,100),invite,src).run()
 return ok({})
 }
 let alias=String(b.alias||'Atleta').slice(0,40)
 if(op==='createGroup')await sql('INSERT INTO circles VALUES(?,?,?)',invite,src,String(b.title||'Grupo').slice(0,45)).run()
 await sql('INSERT OR IGNORE INTO members(invite,athlete,alias) SELECT invite,?,? FROM circles WHERE invite=?',src,alias,invite).run()
 return ok({})
 }
 if(op==='friends')return ok((await sql('SELECT a.dst AS peer,a.card AS sent,b.card AS received,b.src IS NOT NULL AS mutual FROM links a LEFT JOIN links b ON b.src=a.dst AND b.dst=a.src WHERE a.src=? LIMIT 100',src).all()).results)
 const dst=b.peer
 if(typeof dst!=='string'||dst===src||!/^[-a-f0-9]{36}$/.test(dst))return deny()
 if(await sql("SELECT 1 ok FROM relations WHERE kind='block' AND ((src=? AND dst=?) OR (src=? AND dst=?))",src,dst,dst,src).first())return deny()
 if(op==='connect'){
 if(!(await sql('SELECT 1 AS present FROM athletes WHERE code=?',dst).first()))return json(404,{})
 const cap=await sql("SELECT count(*) n FROM events WHERE actor=? AND created>? AND kind IN ('friend','connected')",src,now-3600000).first()
 if(cap.n>=12)return json(429,{})
 const change=await sql('INSERT OR IGNORE INTO links(src,dst) SELECT ?,code FROM athletes WHERE code=?',src,dst).run()
 if(!change.meta.changes)return ok({})
 const accepted=!!await sql('SELECT 1 yes FROM links WHERE src=? AND dst=?',dst,src).first()
 await sql("INSERT INTO events VALUES(?,?,?,?,?)",dst,src,accepted?'connected':'friend',crypto.randomUUID(),now).run()
 return notifyAfter(ok({}),env,sql,src,now,ctx)
 }
 if(op==='remove'){
 await env.DB.batch([sql('DELETE FROM links WHERE (src=? AND dst=?) OR (src=? AND dst=?)',src,dst,dst,src),sql("DELETE FROM events WHERE kind IN ('friend','connected','shared') AND ((recipient=? AND actor=?) OR (recipient=? AND actor=?))",src,dst,dst,src)])
 return ok({})
 }
 if(op==='send'&&raw.length<80000&&typeof b.card==='object'){
 let r=await sql('UPDATE links SET card=? WHERE src=? AND dst=? AND EXISTS(SELECT 1 FROM links WHERE src=? AND dst=?)',JSON.stringify(b.card),src,dst,dst,src).run()
 if(!r.meta.changes)return deny()
 await sql("INSERT INTO events VALUES(?,?,?,'',?) ON CONFLICT(recipient,actor,kind,item) DO UPDATE SET created=excluded.created WHERE created<=?",dst,src,'shared',now,now-60000).run()
 return notifyAfter(ok({}),env,sql,src,now,ctx)
 }
 return deny()
}
