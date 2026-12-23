// Só recebe o titular já validado por identity e pelo controle de dispositivo.
// O feed nunca seleciona o payload de treino. Publicações são cópias explícitas.
function cleanPhoto(input,max){
 if(!input)return null
 const prefix='data:image/jpeg;base64,'
 if(typeof input!=='string'||input.length>max||!input.startsWith(prefix))throw Error()
 const s=atob(input.slice(prefix.length)),u=i=>s.charCodeAt(i),word=i=>256*u(i)+u(i+1)
 if(word(0)!==65496||word(s.length-2)!==65497)throw Error()
 let i=2,result=s.slice(0,2),dim=false
 while(i<s.length-2){
  if(u(i)!==255)throw Error()
  let tag=u(i+1),n=word(i+2)
  if(!(n>=2&&i+2+n<s.length))throw Error()
  if(tag===192){if(word(i+5)>1600||word(i+7)>1600||!word(i+5)||!word(i+7))throw Error();dim=true}
  if(tag===218&&dim){
   const scan=s.slice(i+2+n,-2)
   if(/\xff[^\x00\xd0-\xd7]/.test(scan))throw Error()
   return prefix+btoa(result+s.slice(i))
  }
  if([192,196,219,221].includes(tag))result+=s.slice(i,i+2+n)
  else if(!(tag>=224&&tag<=239||tag===254))throw Error()
  i+=n+2
 }
 throw Error()
}
async function community({sql,env,b,src,admin,now}){
 const first=(q,...p)=>sql(q,...p).first(),rows=async(q,...p)=>(await sql(q,...p).all()).results,run=(q,...p)=>sql(q,...p).run(),batch=arr=>env.DB.batch(arr)
 const ok=(v={})=>json(200,v),no=(n=403)=>json(n,{}),op=b.action,id=b.id||'',body=b.body,post=b.post||'',handle=b.handle||''
 const text=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u0008]/.test(s),uuid=()=>crypto.randomUUID()
 if(!text(op,32)||!text(id,64)||!text(post,64)||!text(handle,24))return no(400)
 const read=['feed','people','profile','thread','inbox','requests','pull','contestList','ranking','home','review','reviewMedia','download','media'].includes(op)
 let rate=await first('INSERT INTO throttle VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET attempts=CASE WHEN until_ms<=? THEN 1 ELSE attempts+1 END,until_ms=CASE WHEN until_ms<=? THEN excluded.until_ms ELSE until_ms END RETURNING attempts','v3'+src+(read?'read':'write'),now+60000,now,now)
 if(rate.attempts>(read?120:24))return no(429)
 const edge=(a,c,k)=>`EXISTS(SELECT 1 FROM relations re WHERE re.src=${a} AND re.dst=${c} AND re.kind='${k}')`
 const blocked=a=>`(${edge('z.me',a,'block')} OR ${edge(a,'z.me','block')})`
 const friends=a=>`EXISTS(SELECT 1 FROM links l JOIN links r ON l.src=r.dst AND l.dst=r.src WHERE l.src=z.me AND l.dst=${a})`
 const allowed=a=>`(${a}=z.me OR (NOT ${blocked(a)} AND NOT EXISTS(SELECT 1 FROM identities i WHERE i.athlete=${a} AND i.suspended=1)))`
 const who=' CROSS JOIN (SELECT ? AS me) z '
 const actor=await first('SELECT handle,private FROM community_profile WHERE owner=?',src)
 const settings=Object.fromEntries((await rows('SELECT name,value FROM settings3 WHERE name!=?', 'reserved')).map(x=>[x.name,x.value]))
 const notify=(to,k,v)=>sql('INSERT INTO events VALUES(?,?,?,?,?) ON CONFLICT(recipient,actor,kind,item) DO UPDATE SET created=excluded.created WHERE excluded.kind=?',to,src,k,v,now,'reply')
 const audit=k=>sql('INSERT INTO admin_history(actor,action,created) VALUES(?,?,?)',src,k,now)
 const context=` FROM posts p JOIN community_profile u ON u.owner=p.author ${who} WHERE ${allowed('p.author')} AND
 (p.author=z.me OR (u.private=0 OR ${edge('z.me','p.author','follow')} OR ${friends('p.author')}) AND
 (p.visibility='public' OR p.visibility='followers' AND ${edge('z.me','p.author','follow')} OR p.visibility='friends' AND ${friends('p.author')})) `
 const basics='p.id,p.created,p.kind,p.body,p.caption,p.visibility,p.comments,p.pinned,p.picture IS NOT NULL AS photo,u.handle,u.bio,u.avatar,p.author=z.me AS mine'
 if(op==='error'){
  if(!['cardio','sync','interface'].includes(b.type))return no(400)
  await run('INSERT INTO app_errors VALUES(?,?,1) ON CONFLICT(day,category) DO UPDATE SET n=n+1',new Date(now).toISOString().slice(0,10),b.type);return ok()
 }
 if(op==='home')return ok({actor,settings})
 if(op==='download'){
  let data={}
  for(let [key,q] of Object.entries({profile:'community_profile WHERE owner',posts:'posts WHERE author',comments:'replies WHERE author',reactions:'interactions WHERE author',relations:'relations WHERE src',challenges:'entries WHERE athlete',created:'contests WHERE owner',reports:'moderation WHERE reporter'})){
   data[key]=(await rows('SELECT * FROM '+q+'=?',src)).map(row=>Object.fromEntries(Object.entries(row).filter(([k])=>!['owner','author','src','dst','athlete','reporter','room'].includes(k))))
  }
  return ok(data)
 }
 if(op==='flag'){
  if(!actor||!text(b.subject,64)||!text(body,300)||!body.trim())return no(400)
  let target
  if(b.category==='profile')target=await first(`SELECT u.owner subject FROM community_profile u ${who} WHERE u.handle=? AND u.owner<>z.me AND ${allowed('u.owner')}`,src,b.subject)
  else if(b.category==='contest')target=await first(`SELECT c.id subject FROM contests c ${who} WHERE c.id=? AND c.owner<>z.me AND ${allowed('c.owner')} AND (c.scope='public' OR c.scope='friends' AND ${friends('c.owner')} OR c.scope='group' AND EXISTS(SELECT 1 FROM members WHERE invite=c.room AND athlete=z.me))`,src,b.subject)
  else return no(400)
  if(!target)return no()
  await run('INSERT INTO club_flags(reporter,category,subject,reason,created) VALUES(?,?,?,?,?) ON CONFLICT(reporter,category,subject) DO UPDATE SET closed=0,reason=excluded.reason,created=excluded.created WHERE closed=1',src,b.category,target.subject,body,now)
  return ok()
 }
 if(op==='reviewMedia'){
  if(!admin)return no()
  const media=await first("SELECT p.picture FROM moderation m JOIN posts p ON m.post=p.id WHERE m.id=? AND m.closed=0 AND p.visibility!='private'",id)
  return media?ok(media):no(404)
 }
 if(op==='review'){
  if(!admin)return no()
  return ok({settings,
   flags:await rows(`SELECT f.id,f.category,f.reason,coalesce(u.handle,c.name) label FROM club_flags f LEFT JOIN community_profile u ON f.category='profile' AND f.subject=u.owner LEFT JOIN contests c ON f.category='contest' AND f.subject=c.id AND c.scope<>'me' WHERE f.closed=? ORDER BY f.created LIMIT 12`,0),
   counts:await first('SELECT (SELECT count(*) FROM posts) posts,(SELECT count(*) FROM contests WHERE scope!=?) shared,coalesce((SELECT sum(length(picture)) FROM posts),0)+coalesce((SELECT sum(length(thumbnail)) FROM small_pictures),0)+coalesce((SELECT sum(length(picture)) FROM snapshots),0)+coalesce((SELECT sum(coalesce(length(avatar),0)+coalesce(length(banner),0)) FROM community_profile),0) media','me'),
   queue:await rows('SELECT m.id,m.reason,p.caption,p.body,p.picture IS NOT NULL AS hasImage,r.body AS comment,m.reply FROM moderation m JOIN posts p ON p.id=m.post LEFT JOIN replies r ON r.id=m.reply WHERE closed=? AND p.visibility!=? ORDER BY m.created LIMIT 8',0,'private'),
   usage:await first("SELECT count(*) AS total,coalesce(sum(length(CAST(a.payload AS BLOB))),0) bytes,sum(CASE WHEN json_valid(a.payload) THEN json_array_length(a.payload,'$.history') ELSE 0 END) workouts,sum(i.seen>?) active,sum(c.accepted>?) fresh,sum(c.accepted<=? AND i.seen>?) retained FROM athletes a LEFT JOIN identities i ON i.athlete=a.code LEFT JOIN consent_log c ON c.athlete=a.code",now-6048e5,now-2592e6,now-2592e6,now-6048e5),
   log:await rows('SELECT action,created FROM admin_history WHERE created<=? ORDER BY id DESC LIMIT 25',now),errors:await rows('SELECT * FROM app_errors WHERE n>? ORDER BY day DESC LIMIT 12',0)})
 }
 if(op==='manage'){
  if(!admin||!['dismiss','remove','settings','flagClose','flagRemove'].includes(b.task))return no()
  if(['flagClose','flagRemove'].includes(b.task)){
   const f=await first('SELECT category,subject FROM club_flags WHERE id=? AND closed=0',id)
   if(!f)return no(404)
   const remove=b.task==='flagRemove'
   if(remove&&f.category!=='contest')return no()
   await batch([sql('UPDATE club_flags SET closed=1 WHERE id=?',id),...(remove?[sql("DELETE FROM contests WHERE id=? AND scope!='me'",f.subject),sql("DELETE FROM events WHERE kind='invite' AND item=?",f.subject)]:[]),audit((remove?'Encerramento do desafio':'Arquivamento')+' · denúncia '+id)])
  }else if(b.task==='settings'){
   if(!text(body,300))return no(400)
   await batch([sql('INSERT OR REPLACE INTO settings3 VALUES(?,?)','announcement',body),sql('INSERT OR REPLACE INTO settings3 VALUES(?,?)','pause',b.pause?'1':'0'),sql('INSERT OR REPLACE INTO settings3 VALUES(?,?)','challenges',b.stop?'0':'1'),audit('Ajustes da comunidade')])
  }else{
   let r=await first('SELECT * FROM moderation WHERE id=? AND closed=0',id);if(!r)return no(404)
   await batch([sql('UPDATE moderation SET closed=1 WHERE id=?',id),...(b.task==='remove'?[r.reply?sql('DELETE FROM replies WHERE id=? AND post=?',r.reply,r.post):sql('DELETE FROM posts WHERE id=?',r.post)]:[]),audit((b.task==='remove'?'Remoção':'Arquivamento')+' do relato '+r.id)])
  }
  return ok()
 }
 const pending=` FROM events a ${who} WHERE a.recipient=z.me AND a.kind='friend' AND ${allowed('a.actor')} AND NOT ${edge('z.me','a.actor','mute')}
   AND EXISTS(SELECT 1 FROM links WHERE src=a.actor AND dst=z.me)
   AND NOT EXISTS(SELECT 1 FROM links WHERE src=z.me AND dst=a.actor)`
 if(op==='requests')return ok({list:await rows(`SELECT a.item,substr(a.actor,1,8) short,(SELECT handle FROM community_profile WHERE owner=a.actor AND private=0) handle ${pending} ORDER BY a.created DESC LIMIT 30`,src)})
 if(op==='answer'){
  const event=await first('SELECT a.actor'+pending+' AND a.item=?',src,id)
  if(!event||typeof b.accept!=='boolean')return no()
  const dst=event.actor
  await batch([sql("DELETE FROM events WHERE kind='friend' AND recipient=? AND actor=?",src,dst),...(b.accept?[sql('INSERT OR IGNORE INTO links(src,dst) SELECT ?,? WHERE EXISTS(SELECT 1 FROM links WHERE src=? AND dst=?)',src,dst,dst,src),notify(dst,'connected',id)]:[sql('DELETE FROM links WHERE src=? AND dst=?',dst,src)])])
  return ok()
 }
 if(op==='inbox'||op==='pull'){
  const items=await rows(`SELECT kind,item,created FROM events a ${who} WHERE recipient=z.me AND ${allowed('a.actor')} AND NOT ${edge('z.me','a.actor','mute')}
   AND (a.kind!='friend' OR (EXISTS(SELECT 1 FROM links WHERE src=a.actor AND dst=z.me) AND NOT ${friends('a.actor')}))
   AND (a.kind NOT IN ('connected','shared') OR ${friends('a.actor')})
   AND (a.kind!='request' OR ${edge('a.actor','z.me','request')})
   AND (a.kind!='follow' OR ${edge('a.actor','z.me','follow')})
   AND (a.kind!='approved' OR ${edge('z.me','a.actor','follow')})
   AND (a.kind!='invite' OR EXISTS(SELECT 1 FROM contests c WHERE c.id=a.item AND NOT EXISTS(SELECT 1 FROM entries e WHERE e.contest=c.id AND e.athlete=z.me)))
   AND (a.kind NOT IN ('reply','like') OR EXISTS(SELECT 1 ${context} AND p.id=a.item))
   AND (a.kind!='reply' OR EXISTS(SELECT 1 FROM replies r WHERE r.post=a.item AND r.author=a.actor AND r.created=a.created))
   AND (a.kind!='like' OR EXISTS(SELECT 1 FROM interactions i WHERE i.post=a.item AND i.kind='like' AND i.author=a.actor))
   ORDER BY created DESC LIMIT 40`,src,src)
  if(op==='pull'){
   if(!Number.isSafeInteger(b.after)||!Number.isSafeInteger(b.last)||b.after<0||b.last<0||typeof b.zone!=='string'||b.zone.length>80)return no(400)
   const r=await first("SELECT json_extract(payload,'$.iron.notifications') cfg,json_extract(payload,'$.iron.readThrough') seen FROM athletes WHERE code=?",src)
   try{
    const p=JSON.parse(pushPrefs(JSON.parse(r?.cfg||'null')))
    const cutoff=Math.max(b.after,r?.seen||0,now-10800000)
    const alert=!!p.delay&&now-b.last>=p.delay&&!pushQuiet(p,b.zone,now)&&items.some(x=>x.created>cutoff&&p.types.includes(kindOfNotice[x.kind])&&!pushQuiet(p,b.zone,x.created))
    return ok({alert,cursor:now})
   }catch{return no(400)}
  }
  return ok({items,settings,participating:!!await first('SELECT 1 yes FROM entries WHERE athlete=? LIMIT 1',src)})
 }
 if(op==='eraseProfile'){await run("DELETE FROM club_flags WHERE category='profile' AND subject=?",src);await run("DELETE FROM contests WHERE owner=? AND scope!='me'",src);await run('DELETE FROM entries WHERE athlete=? AND contest IN (SELECT id FROM contests WHERE scope!=?)',src,'me');await run('DELETE FROM community_profile WHERE owner=?',src);await run('DELETE FROM events WHERE actor=? OR recipient=?',src,src);return ok()}
 if(op==='setup'){
  if(b.adult!==true||b.consent!==true||!/^[a-z0-9_]{3,24}$/.test(handle)||!text(b.name,40)||!b.name.trim())return no(400)
  if(await first('SELECT 1 ok FROM community_profile WHERE handle=? AND owner<>?',handle,src))return no(409)
  const profile={name:b.name}
  for(let k of ['bio','goals','experience','favorites','title','stats','calendar','records']){
   if(b[k]){if(!text(b[k],k==='calendar'?480:180))return no(400);profile[k]=b[k]}
  }
  profile.pins=Array.isArray(b.pins)?b.pins.filter(x=>typeof x==='string'&&/^m\d{1,4}$/.test(x)).slice(0,6):[]
  let avatar,banner
  try{avatar=cleanPhoto(b.avatar,32000);banner=cleanPhoto(b.banner,150000)}catch{return no(400)}
  await run('INSERT INTO community_profile VALUES(?,?,?,?,?,?,?) ON CONFLICT(owner) DO UPDATE SET handle=excluded.handle,private=excluded.private,bio=excluded.bio,avatar=CASE WHEN ? THEN NULL ELSE coalesce(excluded.avatar,avatar) END,banner=CASE WHEN ? THEN NULL ELSE coalesce(excluded.banner,banner) END',src,handle,b.private===false?0:1,JSON.stringify(profile),avatar,banner,now,b.dropAvatar?1:0,b.dropBanner?1:0)
  return ok()
 }
 if(op==='profile'){
  if(!actor)return no()
  let p=await first(`SELECT u.*,u.owner=z.me AS mine,${friends('u.owner')} AS friend,${edge('z.me','u.owner','follow')} AS following,${edge('z.me','u.owner','request')} AS pending,${edge('z.me','u.owner','mute')} AS muted,
   (SELECT count(*) FROM relations WHERE kind='follow' AND dst=u.owner) fans,(SELECT count(*) FROM relations WHERE kind='follow' AND src=u.owner) follows FROM community_profile u ${who} WHERE u.handle=? AND ${allowed('u.owner')}`,src,handle||actor?.handle||'')
  if(!p)return no(404)
  delete p.owner
  const preview=p.mine&&b.preview,publicView=preview&&!['friend','follower'].includes(preview)
  if(p.private&&(p.mine?publicView:!p.friend&&!p.following))return ok({handle:p.handle,private:1,locked:true,pending:p.pending})
  p.featured=await rows('SELECT p.id,p.kind,p.caption'+context+' AND u.handle=? AND p.pinned=1'+(preview==="friend"?" AND p.visibility IN ('public','friends')":preview==="follower"?" AND p.visibility IN ('public','followers')":publicView?" AND p.visibility='public'":'')+' ORDER BY p.created DESC LIMIT 6',src,p.handle)
  return ok(p)
 }
 if(op==='people'){
  if(!actor)return no()
  let list=await rows(`SELECT handle,u.private,${edge('z.me','u.owner','follow')} following,${edge('u.owner','z.me','follow')} fan,${edge('u.owner','z.me','request')} request,${edge('z.me','u.owner','mute')} muted,${friends('u.owner')} friend FROM community_profile u ${who} WHERE u.owner!=z.me AND ${allowed('u.owner')} AND (private=0 OR handle=? OR ${friends('u.owner')} OR EXISTS(SELECT 1 FROM relations WHERE (src=u.owner AND dst=z.me) OR (dst=u.owner AND src=z.me))) ORDER BY request DESC,handle=? DESC,friend DESC,handle LIMIT 80`,src,handle,handle)
  return ok({list,blocks:await rows("SELECT handle FROM relations JOIN community_profile ON owner=dst WHERE src=? AND kind='block'",src)})
 }
 if(op==='relation'){
  const t=await first('SELECT owner,private FROM community_profile WHERE handle=?',handle),k=b.kind
  if(!actor||!t||t.owner===src)return no()
  const dst=t.owner,del=(a,c,kind)=>sql('DELETE FROM relations WHERE src=? AND dst=? AND kind=?',a,c,kind),put=(a,c,j)=>sql('INSERT OR IGNORE INTO relations VALUES(?,?,?,?)',a,c,j,now)
  if(k==='block'){await batch([sql("DELETE FROM relations WHERE ((src=? AND dst=?) OR (src=? AND dst=?)) AND kind!='block'",src,dst,dst,src),put(src,dst,'block'),sql("DELETE FROM events WHERE kind IN ('friend','connected','shared','invite','follow','approved','request') AND ((actor=? AND recipient=?) OR (actor=? AND recipient=?))",src,dst,dst,src),sql('DELETE FROM links WHERE (src=? AND dst=?) OR (src=? AND dst=?)',src,dst,dst,src)]);return ok()}
  if(['unblock','unmute'].includes(k)){await del(src,dst,k.slice(2)).run();return ok()}
  if(await first("SELECT 1 ok FROM relations WHERE kind='block' AND ((src=? AND dst=?) OR (dst=? AND src=?))",src,dst,src,dst))return no()
  if(k==='follow'){
   let type=t.private?'request':'follow'
   if(!await first("SELECT 1 ok FROM relations WHERE src=? AND dst=? AND kind='follow'",src,dst))await batch([put(src,dst,type),notify(dst,type,'')])
   return ok({pending:!!t.private})
  }
  if(k==='approve'||k==='deny'){
   const pending=await first("SELECT 1 ok FROM relations WHERE src=? AND dst=? AND kind='request'",dst,src)
   if(!pending)return no()
   await batch([del(dst,src,'request'),...(k==='approve'?[put(dst,src,'follow'),notify(dst,'approved','')]:[])])
  }else if(k==='mute')await put(src,dst,'mute').run()
  else if(k==='unfollow')await batch([del(src,dst,'follow'),del(src,dst,'request')])
  else if(k==='remove')await del(dst,src,'follow').run()
  else return no(400)
  return ok()
 }
 if(['contest','contestList','enter','ranking','invite','leave','endContest'].includes(op))return contests({src,admin,actor,sql,rows,first,run,notify,ok,no,now,b,id,who,allowed,friends,settings,text,batch})
 if(!actor)return no()
 if(op==='feed'){
  const rules={friends:friends('p.author'),following:edge('z.me','p.author','follow'),discover:"p.visibility='public' AND u.private=0",saved:"EXISTS(SELECT 1 FROM interactions WHERE author=z.me AND post=p.id AND kind='save')",mine:'p.author=z.me',author:'u.handle=?'}
  if(!Object.hasOwn(rules,b.tab))return no(400)
  let cursor=b.cursor||[now+1,''];if(!Array.isArray(cursor)||!Number.isSafeInteger(cursor[0])||!text(cursor[1],64))return no(400)
  let list=await rows(`SELECT ${basics},(SELECT thumbnail FROM small_pictures WHERE post=p.id) thumbnail,(SELECT count(*) FROM interactions WHERE post=p.id AND kind='like') AS likes,
   EXISTS(SELECT 1 FROM interactions WHERE post=p.id AND author=z.me AND kind='like') liked,EXISTS(SELECT 1 FROM interactions WHERE post=p.id AND author=z.me AND kind='save') saved
   ${context} AND NOT ${edge('z.me','p.author','mute')} AND (${rules[b.tab]}) AND (p.created,p.id)<(?,?) ORDER BY p.created DESC,p.id DESC LIMIT 9`,src,...(b.tab==='author'?[handle]:[]),...cursor)
  return ok({list:list.slice(0,8),more:list.length>8})
 }
 const vis=['private','friends','followers','public']
 if(op==='post'){
  if(settings.pause==='1'||!vis.includes(b.visibility)||!['Treino','Cardio','Recorde','Conquista','Evolução','Foto','Texto','Ficha'].includes(b.kind)||!text(b.caption,800)||!text(body,2400)||!(body.trim()||b.caption.trim()||b.picture)||!/^[-a-f0-9]{36}$/.test(id))return no(400)
  let photo,thumb;try{photo=cleanPhoto(b.picture,340000);if(photo)thumb=cleanPhoto(b.thumbnail,32000)}catch{return no(400)}
  let result=await run('INSERT OR IGNORE INTO posts(id,author,kind,caption,body,picture,visibility,comments,created) VALUES(?,?,?,?,?,?,?,?,?)',id,src,b.kind,b.caption,body,photo,b.visibility,b.comments===true?1:0,now)
  if(!result.meta.changes)return no(409)
  if(thumb)await run('INSERT INTO small_pictures SELECT id,? FROM posts WHERE id=? AND author=?',thumb,id,src)
  return ok({id})
 }
 let p=await first('SELECT '+basics+',p.author'+context+' AND p.id=?',src,post)
 if(!p)return no()
 if(op==='media')return ok(await first('SELECT p.picture'+context+' AND p.id=?',src,post))
 if(op==='thread'){
  const cursor=b.cursor||[now+1,'']
  if(!Array.isArray(cursor)||!Number.isSafeInteger(cursor[0])||!text(cursor[1],64))return no(400)
  let comments=await rows(`SELECT r.id,r.author=z.me AS mine,r.parent,r.body,u.handle,r.created FROM replies r JOIN community_profile u ON u.owner=r.author ${who} WHERE r.post=? AND ${allowed('r.author')} AND NOT ${edge('z.me','r.author','mute')} AND (r.created,r.id)<(?,?) ORDER BY r.created DESC,r.id DESC LIMIT 26`,src,post,...cursor)
  delete p.author;  const more=comments.length>25;if(more)comments.pop()
  return ok({p,comments:comments.reverse(),more})
 }
 if(['delete','pin','edit'].includes(op)){
  if(!p.mine)return no()
  if(op==='delete')await run('DELETE FROM posts WHERE id=? AND author=?',post,src)
  if(op==='pin')await run('UPDATE posts SET pinned=1-pinned WHERE id=? AND author=?',post,src)
  if(op==='edit'){
   if(!text(b.caption,800)||!vis.includes(b.visibility)||!text(body,2400)||settings.pause==='1')return no(400)
   await run('UPDATE posts SET caption=?,body=?,visibility=?,comments=? WHERE id=? AND author=?',b.caption,body,b.visibility,b.comments?1:0,post,src)
  }
  return ok()
 }
 if(['like','save'].includes(op)){
  if(b.remove)await run('DELETE FROM interactions WHERE post=? AND author=? AND kind=?',post,src,op)
  else await batch([sql('INSERT OR IGNORE INTO interactions VALUES(?,?,?,?)',post,src,op,now),...(p.author!==src&&op==='like'?[notify(p.author,'like',post)]:[])])
  return ok()
 }
 const item=id?await first('SELECT * FROM replies WHERE id=? AND post=?',id,post):null
 if(id&&!item)return no()
 if(op==='report'){
  if(!text(body,300)||!body.trim()||p.visibility==='private')return no(400)
  await run('INSERT OR IGNORE INTO moderation(reporter,post,reply,reason,created) VALUES(?,?,?,?,?)',src,post,id,body,now);return ok()
 }
 if(op==='dropReply'&&item&&(item.author===src||p.mine)){await run('DELETE FROM replies WHERE id=? AND post=?',id,post);return ok()}
 if(!p.comments||settings.pause==='1'||!text(body,500)||!body.trim())return no(400)
 if(op==='rewrite'&&item?.author===src){await run('UPDATE replies SET body=? WHERE id=? AND author=?',body,id,src);return ok()}
 if(op==='reply'){
  if(item&&!(await first(`SELECT 1 ok FROM replies r ${who} WHERE r.id=? AND ${allowed('r.author')}`,src,id)))return no()
  const to=item?.author||p.author
  await batch([sql('INSERT INTO replies VALUES(?,?,?,?,?,?)',uuid(),post,src,id||null,body,now),...(to!==src?[notify(to,'reply',post)]:[])])
  return ok()
 }
 return no()
}

function assessChallenge(c,data,day,now){
 const valid=r=>r&&day(r.date)&&r.date>=c.start&&r.date<=c.finish&&Date.parse(r.date)<=now+50400000
 const working=x=>x?.tech!=='Aquecimento'&&Array.isArray(x?.sets)&&x.sets.some(validSet)
 function validSet(s){return s?.done===true&&!s.warm&&Number.isInteger(+s.rep)&&+s.rep>0&&+s.rep<=200}
 const unique=(rows,key)=>[...new Map(rows.map(x=>[key(x),x])).values()]
 const strength=unique((Array.isArray(data.history)?data.history:[]).filter(r=>valid(r)&&Array.isArray(r.ex)&&r.ex.some(working)),r=>r.date+'|'+r.id)
 const cardio=unique((Array.isArray(data.cardio)?data.cardio:[]).filter(r=>valid(r)&&r.min>0),r=>[r.date,r.kind,r.ms||r.min,r.km].join('|'))
 let value=0
 if(c.kind==='program'){
  const done=new Set(strength.map(x=>x.id))
  value=c.choice?.length?c.choice.filter(id=>done.has(id)).length/c.choice.length*100:0
 }else if(c.kind==='exercise'){
  const best=new Map(),dates=new Set()
  for(let a of strength.sort((a,b)=>a.date.localeCompare(b.date))){
   for(let x of a.ex)if(working(x)&&x.name===c.choice){
    for(let s of x.sets.filter(validSet)){
     const kg=Number(String(s.kg).replace(',','.')),rep=Number(s.rep)
     if(!(kg>=0&&kg<=800))continue
     const prev=best.get(kg)
     if(prev&&prev.day<a.date&&rep>prev.rep)dates.add(a.date)
     if(!prev||rep>prev.rep)best.set(kg,{day:a.date,rep})
    }
   }
  }
  value=dates.size
 }else if(c.kind==='team'){
  value=cardio.reduce((n,r)=>n+Math.max(0,Math.min(1440,Number.isFinite(r.ms)?r.ms/60000:Number(r.min)||0)),0)
 }else if(c.kind==='sessions')value=strength.length
 else if(['walk','run','bike'].includes(c.kind)){
  const dist=cardio.filter(r=>(r.mode||({Caminhada:'walk',Corrida:'run',Bicicleta:'bike'})[r.kind])===c.kind||r.mode===({walk:'treadWalk',run:'treadRun'})[c.kind]&&!!r.mode)
  value=dist.reduce((n,r)=>n+(r.km>0&&r.km<1000?Number(r.km):0),0)
 }else value=new Set((c.kind==='strength'?strength:c.kind==='planned'?strength.filter(r=>r.planned):c.kind==='cardio'?cardio:strength.concat(cardio)).map(r=>r.date)).size
 return Math.min(c.goal,Math.floor(value*100+1e-8)/100)
}
async function contests({src,admin,actor,sql,rows,first,run,notify,ok,no,now,b,id,who,allowed,friends,settings,text,batch}){
 const active=settings.challenges!=='0',op=b.action
 const rule=` ${who} WHERE ${allowed('c.owner')} AND (c.owner=z.me OR (${actor?1:0}=1 AND (c.scope='public' OR c.scope='friends' AND ${friends('c.owner')} OR c.scope='group' AND EXISTS(SELECT 1 FROM members WHERE invite=c.room AND athlete=z.me))))`
 const day=d=>typeof d==='string'&&/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d
 const profile=async()=>JSON.parse((await first('SELECT payload FROM athletes WHERE code=?',src)).payload||'{}')||{}
 const choice=async kind=>{
  if(kind!=='program'&&kind!=='exercise')return []
  let data=await profile(),plans=Array.isArray(data.plans)?data.plans:[],value
  if(kind==='program'){
   value=[...new Set(plans.map(p=>p?.id).filter(x=>text(x,64)&&x))]
   if(!value.length)return null
  }else{
   value=b.exercise
   if(!text(value,100)||!value.trim()||!plans.some(p=>Array.isArray(p?.ex)&&p.ex.some(x=>x.name===value)))return null
  }
  return [sql('INSERT INTO contest_choices VALUES(?,?,?)',id,src,JSON.stringify(value))]
 }
 if(op==='contest'){
  let {start,finish,scope,goal,name,kind,room}=b
  if(kind==='program')goal=100
  if(!active||!text(name,60)||!name.trim()||!day(start)||!day(finish)||start>finish||!/^[-a-f0-9]{36}$/.test(id)||!['strength','walk','run','bike','cardio','active','planned','team','exercise','program','sessions'].includes(kind)||!Number.isInteger(goal)||goal<1||goal>5000||!['me','friends','group','public'].includes(scope))return no(400)
  if(kind==='team'&&(scope!=='group'||b.shareTotal!==true))return no(400)
  if(scope!=='me'&&(!actor||settings.pause==='1'))return no()
  if(scope==='group'&&(!text(room,36)||!await first('SELECT 1 ok FROM members WHERE invite=? AND athlete=?',room,src)))return no()
  let prefs=await choice(kind);if(!prefs)return no(400)
  if(await first('SELECT 1 ok FROM contests WHERE id=?',id))return no(409)
  await batch([sql('INSERT INTO contests VALUES(?,?,?,?,?,?,?,?,?,?)',id,src,name,kind,goal,start,finish,scope,scope==='group'?room:null,now),sql('INSERT INTO entries VALUES(?,?,0,0)',id,src),...prefs])
  return ok()
 }
 if(op==='contestList'){
  let cursor=b.cursor||[2,now+1,'']
  if(!Array.isArray(cursor)||cursor.length!==3||!Number.isInteger(cursor[0])||!Number.isSafeInteger(cursor[1])||!text(cursor[2],64))return no(400)
  const list=await rows(`SELECT c.id,c.created,c.name,c.kind,c.goal,c.scope,c.start,c.finish,c.owner=z.me mine,e.ranked,e.progress,q.preference FROM contests c LEFT JOIN entries e ON e.contest=c.id AND e.athlete=? LEFT JOIN contest_choices q ON q.contest=e.contest AND q.athlete=e.athlete ${rule} AND (e.athlete IS NOT NULL,c.created,c.id)<(?,?,?) ORDER BY e.athlete IS NOT NULL DESC,c.created DESC,c.id DESC LIMIT 21`,src,src,...cursor)
  const more=list.length>20;if(more)list.pop()
  const data=list.some(x=>x.ranked!==null)?await profile():{},changes=[]
  for(let c of list){
   c.choice=JSON.parse(c.preference||'null');delete c.preference
   if(c.ranked===null)continue
   let value=assessChallenge(c,data,day,now)
   if(c.progress!==value){changes.push(sql('UPDATE entries SET progress=? WHERE contest=? AND athlete=?',value,c.id,src));c.progress=value}
   if(c.kind==='program'){c.size=c.choice?.length;delete c.choice}
  }
  if(changes.length)await batch(changes)
  const teams=list.filter(c=>c.kind==='team'&&c.ranked!==null)
  if(teams.length){
   let totals=await rows(`SELECT e.contest,sum(e.progress) score,count(*) n FROM entries e JOIN contests c ON c.id=e.contest JOIN members m ON m.invite=c.room AND m.athlete=e.athlete ${who} WHERE ${allowed('e.athlete')} AND e.contest IN (${teams.map(()=>'?').join(',')}) GROUP BY e.contest`,src,...teams.map(c=>c.id))
   for(let c of teams){
    let t=totals.find(v=>v.contest===c.id)
    c.personal=c.progress;c.members=t?.n||0;c.progress=Math.min(c.goal,t?.score||0)
   }
  }
  let last=list.at(-1)
  return ok({list,active,next:more?[last.ranked===null?0:1,last.created,last.id]:null})
 }
 let c=await first('SELECT c.* FROM contests c '+rule+' AND c.id=?',src,id)
 if(!c)return no()
 if(op==='leave'){await run('DELETE FROM entries WHERE contest=? AND athlete=?',id,src);return ok()}
 if(op==='endContest'&&(admin||c.owner===src)){
  await batch([sql('DELETE FROM contests WHERE id=?',id),sql('DELETE FROM events WHERE kind=? AND item=?','invite',id),...(admin&&c.owner!==src?[sql('INSERT INTO admin_history(actor,action,created) VALUES(?,?,?)',src,'Encerramento de desafio compartilhado',now)]:[])])
  return ok()
 }
 if(op==='enter'&&active){
  let member=await first('SELECT 1 ok FROM entries WHERE contest=? AND athlete=?',id,src)
  if(c.kind==='team'&&(b.ranked||b.shareTotal!==true))return no(400)
  let prefs=member?[]:await choice(c.kind);if(!prefs)return no(400)
  await batch([sql('INSERT INTO entries VALUES(?,?,0,?) ON CONFLICT(contest,athlete) DO UPDATE SET ranked=excluded.ranked',id,src,b.ranked&&actor&&c.scope!=='me'?1:0),...prefs]);return ok()
 }
 if(op==='invite'&&c.owner===src&&c.scope!=='me'&&active){
  let target=await first('SELECT owner FROM community_profile WHERE handle=?',b.handle)
  if(!target||!await first('SELECT c.id FROM contests c '+rule+' AND c.id=? AND '+friends('c.owner'),target.owner,id))return no()
  await notify(target.owner,'invite',id).run();return ok()
 }
 if(op==='ranking'&&actor&&c.scope!=='me'&&c.kind!=='team'){
  let list=await rows(`SELECT u.handle,cast(e.progress*100/? AS INTEGER) pct FROM entries e JOIN community_profile u ON u.owner=e.athlete ${who} JOIN contests c ON c.id=e.contest WHERE e.contest=? AND e.ranked=1 AND (c.scope='public' OR c.owner=e.athlete OR (c.scope='group' AND EXISTS(SELECT 1 FROM members WHERE invite=c.room AND athlete=e.athlete)) OR (c.scope='friends' AND EXISTS(SELECT 1 FROM links x JOIN links y ON x.src=y.dst AND x.dst=y.src WHERE x.src=e.athlete AND x.dst=c.owner))) AND ${allowed('e.athlete')} ORDER BY pct DESC,u.handle LIMIT 50`,c.goal,src,id)
  return ok({list})
 }
 return no()
}
