const utf=s=>new TextEncoder().encode(s)
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')
const random=(n=32)=>hex(crypto.getRandomValues(new Uint8Array(n)))
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',utf(s)))
const mailOf=s=>typeof s==='string'&&s.trim().length<=254&&/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(s.trim())?s.trim().toLowerCase():''
async function verifyKey(input,salt){
 const material=await crypto.subtle.importKey('raw',utf(input),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:utf(salt),iterations:100000},material,256))
}
const equalText=(a,b)=>{if(!a||!b||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
function removeAthlete(sql,src){
 return [sql('DELETE FROM members WHERE athlete=?',src),sql('DELETE FROM circles WHERE captain=?',src),sql('DELETE FROM links WHERE src=? OR dst=?',src,src),sql('DELETE FROM tickets WHERE mail=(SELECT mail FROM identities WHERE athlete=?)',src),sql('DELETE FROM fiscal_alerts WHERE owner_id=(SELECT owner FROM athletes WHERE code=?)',src),sql('DELETE FROM athletes WHERE code=?',src)]
}
async function identity(req,env,b,op,sql,now){
 const okay=x=>json(200,x),bad=(code=403)=>json(code,{}),batch=xs=>env.DB.batch(xs)
 const adminEmail=mailOf(env.FERRO_ADMIN)
 const legacy=req.headers.get('oai-authenticated-user-id'),email=mailOf(req.headers.get('oai-authenticated-user-email'))
 const boss=Boolean(legacy&&adminEmail&&email===adminEmail)
 let who=legacy,token=req.headers.get('x-ferro-session'),me,member,admin=false
 const mail=mailOf(b.mail),device=b.device
 const label=String(b.label||'Navegador').slice(0,40)
 async function allow(subject,cap){
   let bucket=await digest(subject)
   let rate=await sql('INSERT INTO throttle VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN until_ms<=? THEN 1 ELSE attempts+1 END, until_ms=CASE WHEN until_ms<=? THEN excluded.until_ms ELSE until_ms END RETURNING attempts',bucket,now+900000,now,now).first()
   return rate.attempts<=cap
 }
 async function issue(athlete,rescue){
   let secret=random()
   await batch([
     sql('DELETE FROM logins WHERE expires<? OR (athlete=? AND device=?)',now,athlete,device),
     sql('INSERT INTO logins SELECT ?,athlete,?,? FROM identities WHERE athlete=? AND suspended=0',await digest(secret),device,now+2592000000,athlete),
     sql('INSERT INTO installs(athlete,device,label,touched) VALUES(?,?,?,?) ON CONFLICT(athlete,device) DO UPDATE SET touched=excluded.touched,revoked=0,label=excluded.label',athlete,device,label,now),
     sql('DELETE FROM throttle WHERE until_ms<?',now)
   ])
   return okay({session:secret,rescue})
 }
 if(['register','login','reset','bind'].includes(op)){
   if(!mail||typeof b.key!=='string'||!/^[a-f0-9]{64}$/.test(b.key))return bad(400)
   if(!await allow('ip'+(req.headers.get('cf-connecting-ip')||'shared'),100)||!await allow(op+mail,10))return bad(429)
   let found=await sql('SELECT athlete,suspended,salt,verifier,rescue FROM identities WHERE mail=?',mail).first()
   if(op==='login'){
     const value=await verifyKey(b.key,found?.salt||random(16))
     if(!equalText(value,found?.verifier))return bad(401)
     if(found.suspended)return bad(423)
     return issue(found.athlete)
   }
   let salt=random(16),rescue=random(24),hash=await digest(rescue)
   if(op==='reset'){
     const old=await digest(String(b.rescue||'').trim())
     if(!equalText(old,found?.rescue)||found.suspended)return bad(401)
     const updated=await sql('UPDATE identities SET salt=?,verifier=?,rescue=? WHERE athlete=? AND rescue=? AND suspended=0',salt,await verifyKey(b.key,salt),hash,found.athlete,old).run()
     if(!updated.meta.changes)return bad(401)
     await batch([sql('DELETE FROM push_devices WHERE athlete=?',found.athlete),sql('DELETE FROM logins WHERE athlete=?',found.athlete),sql('UPDATE installs SET revoked=1 WHERE athlete=?',found.athlete)])
     return issue(found.athlete,rescue)
   }
   if(op==='register'){
     if(b.consent!==true||mail===adminEmail||found)return bad(403)
     let proof=await digest(String(b.ticket||'').trim().toLowerCase()),pin=await digest(String(b.pin||'').trim().toLowerCase())
     let ticket=await sql('SELECT id FROM tickets WHERE mail=? AND proof=? AND pin=? AND canceled=0 AND used IS NULL AND deadline>?',mail,proof,pin,now).first()
     if(!ticket)return bad()
     let id='ferro:'+random(),code=crypto.randomUUID(),value=await verifyKey(b.key,salt)
     try{
       await batch([
         sql('INSERT INTO athletes(owner,code) SELECT ?,? FROM tickets WHERE id=? AND canceled=0 AND used IS NULL AND deadline>?',id,code,ticket.id,Date.now()),
         sql('INSERT INTO identities(athlete,mail,salt,verifier,rescue,seen) VALUES(?,?,?,?,?,?)',code,mail,salt,value,hash,now),
         sql('INSERT INTO consent_log VALUES(?,?,?)',code,now,'2.1'),
         sql('UPDATE tickets SET used=? WHERE id=?',now,ticket.id)])
     }catch{return bad()}
     return issue(code,rescue)
   }
 }
 if(token){
   let row=await sql('SELECT owner FROM athletes JOIN logins ON athlete=code WHERE secret=? AND device=? AND expires>?',await digest(token),device,now).first()
   if(!row)return bad(401)
   who=row.owner
 }
 if(!who)return bad(401)
 me=await sql('SELECT code,rev FROM athletes WHERE owner=?',who).first()
 if(!me&&boss&&!token&&op==='join'&&b.consent===true){
   await batch([sql('INSERT OR IGNORE INTO athletes(owner,code) VALUES(?,?)',who,crypto.randomUUID()),sql('INSERT OR IGNORE INTO consent_log SELECT code,?,? FROM athletes WHERE owner=?',now,'2.1',who)])
   me=await sql('SELECT code,rev FROM athletes WHERE owner=?',who).first()
 }
 if(!me)return boss&&!token&&op==='open'?okay({admin:true}):bad(401)
 const src=me.code
 member=await sql('SELECT mail,principal,suspended,seen,verifier IS NOT NULL AS linked FROM identities WHERE athlete=?',src).first()
 if(!member){
   if(token)return bad()
   await batch([
     sql('INSERT OR IGNORE INTO preservation21 SELECT code,rev,payload FROM athletes WHERE code=?',src),
     sql('INSERT OR IGNORE INTO identities(athlete,mail,principal,seen) VALUES(?,?,?,?)',src,email||null,boss?1:0,now),
     sql('INSERT OR IGNORE INTO identities(athlete,seen) VALUES(?,?)',src,now)
   ])
   member=await sql('SELECT mail,principal,suspended,seen,0 AS linked FROM identities WHERE athlete=?',src).first()
 }
 if(member.suspended)return bad(423)
 admin=token?Boolean(member.principal&&adminEmail&&member.mail===adminEmail):boss
 if(!token&&email&&!member.mail){
   await sql('UPDATE OR IGNORE identities SET mail=?,principal=? WHERE athlete=? AND mail IS NULL',email,boss?1:0,src).run()
   member.mail=(await sql('SELECT mail FROM identities WHERE athlete=?',src).first()).mail
 }
 if(op==='bind'){
   if(!await sql('SELECT 1 FROM installs WHERE athlete=? AND device=? AND revoked=0',src,device).first())return bad(423)
   if(token||!email||mail!==email||mail!==member.mail||b.code!==src||member.linked)return bad()
   let salt=random(16),rescue=random(24)
   const result=await sql('UPDATE identities SET salt=?,verifier=?,rescue=?,principal=? WHERE athlete=? AND verifier IS NULL AND suspended=0',salt,await verifyKey(b.key,salt),await digest(rescue),admin?1:0,src).run()
   if(!result.meta.changes)return bad()
   return issue(src,rescue)
 }
 if(now-member.seen>300000)await sql('UPDATE identities SET seen=? WHERE athlete=?',now,src).run()
 if(op==='logout'){
   await batch([sql('DELETE FROM push_devices WHERE athlete=? AND device=?',src,device),sql('DELETE FROM logins WHERE athlete=? AND device=?',src,device),sql('UPDATE installs SET revoked=1 WHERE athlete=? AND device=?',src,device)])
   return okay({})
 }
 if(op.startsWith('admin')){
   if(!admin||src!==b.code)return bad()
   if(!await sql('SELECT 1 FROM installs WHERE athlete=? AND device=? AND revoked=0',src,device).first())return bad()
   const operation={adminInvite:'Convite',adminCancel:'Cancelamento',adminSuspend:'Suspensão',adminEnable:'Reativação',adminRevoke:'Revogação',adminRemove:'Exclusão'}[op]
   if(operation)await sql('INSERT INTO admin_history(actor,action,created) VALUES(?,?,?)',src,'Solicitação · '+operation,now).run()
   if(op==='adminList'){
     let users=(await sql('SELECT code,mail,seen,suspended,verifier IS NOT NULL AS linked FROM athletes LEFT JOIN identities ON code=athlete WHERE rev>=? ORDER BY seen DESC',0).all()).results
     let tickets=(await sql('SELECT id,mail,deadline,used,canceled FROM tickets WHERE deadline>? ORDER BY rowid DESC',0).all()).results
     return okay({users,tickets})
   }
   if(op==='adminInvite'){
     if(!mail||mail===adminEmail||!Number.isInteger(b.days)||b.days<1||b.days>90)return bad(400)
     if(await sql('SELECT 1 FROM identities WHERE mail=?',mail).first())return bad(409)
     let ticket=random(16),pin=random(8)
     await batch([sql('UPDATE tickets SET canceled=1 WHERE mail=? AND used IS NULL',mail),sql('INSERT INTO tickets(id,mail,proof,pin,deadline) VALUES(?,?,?,?,?)',crypto.randomUUID(),mail,await digest(ticket),await digest(pin),now+b.days*86400000)])
     return okay({ticket,pin})
   }
   if(op==='adminCancel'){await sql('UPDATE tickets SET canceled=1 WHERE id=? AND used IS NULL',b.target).run();return okay({})}
   let target=b.target
   if(!target||target===src||!await sql('SELECT 1 FROM athletes WHERE code=?',target).first())return bad()
   if(op==='adminRemove'&&b.confirm===target){await batch(removeAthlete(sql,target));return okay({})}
   if(!['adminSuspend','adminEnable','adminRevoke'].includes(op))return bad()
   let actions=[sql('DELETE FROM push_devices WHERE athlete=?',target),sql('DELETE FROM logins WHERE athlete=?',target),sql('UPDATE installs SET revoked=1 WHERE athlete=?',target)]
   if(op!=='adminRevoke')actions.push(sql('INSERT INTO identities(athlete,suspended) VALUES(?,?) ON CONFLICT(athlete) DO UPDATE SET suspended=excluded.suspended',target,op==='adminSuspend'?1:0))
   await batch(actions);return okay({})
 }
 return {who,admin,me,src,member,independent:!!token}
}
