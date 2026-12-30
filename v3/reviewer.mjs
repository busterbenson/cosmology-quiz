const bytes=new TextEncoder();
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',bytes.encode(s)));

const session='__Host-review';
const challenge='__Host-login';
const get=(req,key)=>req.headers.get('cookie')?.split(/; */).find(c=>c.startsWith(key+'='))?.slice(key.length+1);
const set=(r,key,value,seconds)=>r.headers.append('Set-Cookie',key+'='+value+'; Max-Age='+seconds+'; Path=/; HttpOnly; Secure; SameSite=Strict');
const seconds=30*86400;
const decode=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const parse=s=>JSON.parse(new TextDecoder().decode(decode(s)));
let cached;
async function verify(jwt,audience,nonce,owner){
 const parts=jwt.split('.');
 if(parts.length!==3)return false;
 const [header,payload,sig]=parts,h=parse(header),p=parse(payload);
 const now=Math.floor(Date.now()/1000);
 if(h.alg!=='RS256'||typeof h.kid!=='string'||!['accounts.google.com','https://accounts.google.com'].includes(p.iss)||
    p.aud!==audience||(p.azp!==undefined&&p.azp!==audience)||p.nonce!==nonce||
    !Number.isInteger(p.exp)||p.exp<=now||!Number.isInteger(p.iat)||p.iat>now+60||p.iat<now-600||
    !p.sub||p.email_verified!==true||p.hd!=='benson.fm'||await hash(p.email.toLowerCase())!==owner)return false;
 if(!cached||cached.until<=now){
   const r=await fetch('https://www.googleapis.com/oauth2/v3/certs',{redirect:'error'});
   if(!r.ok)throw Error('Keys unavailable');
   const ttl=Number(r.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]??60);
   cached={keys:(await r.json()).keys,until:now+Math.min(600,ttl)};
 }
 const jwk=cached.keys.find(k=>k.kid===h.kid&&k.kty==='RSA'&&k.use==='sig');
 if(!jwk)return false;
 const alg={name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'};
 const key=await crypto.subtle.importKey('jwk',jwk,alg,false,['verify']);
 return crypto.subtle.verify(alg,key,decode(sig),bytes.encode(header+'.'+payload));
}
export async function reviewer(path,req,body,env,reply,allowed){
 const db=env.PILOT,client=env.GOOGLE_CLIENT_ID;
 const token=get(req,session);
 const device=token&&/^[a-f0-9]{64}$/.test(token)?'google:'+await hash(token):null;
 if(path==='/api/logout'){
   if(device)await db.prepare('DELETE FROM reviewers WHERE device=?').bind(device).run();
   const r=reply({ok:true});set(r,session,'',0);set(r,challenge,'',0);return r;
 }
 if(path==='/api/challenge'){
   if(!client)return reply({client:null});
   const secret=random(),r=reply({client,nonce:await hash(secret)});
   set(r,challenge,secret,600);return r;
 }
 if(path==='/api/login'){
   const secret=get(req,challenge);
   if(!client||!secret||typeof body.credential!=='string')return reply({},403);
   const nonce=await hash(secret);
   if(!await verify(body.credential,client,nonce,env.REVIEW_OWNER_SHA256).catch(()=>false)||
      !await allowed(db,'login:'+nonce,1,900))return reply({},403);
   const key=random();
   await db.prepare('INSERT INTO reviewers VALUES (?,unixepoch()+?)').bind('google:'+await hash(key),seconds).run();
   const r=reply({ok:true});set(r,challenge,'',0);set(r,session,key,seconds);return r;
 }
 if(device&&await db.prepare('SELECT 1 FROM reviewers WHERE device=? AND expires>unixepoch()').bind(device).first())return null;
 // Existing short-lived grants can finish their original eight hours.
 if(typeof body.token==='string'&&/^[a-f0-9]{64}$/.test(body.token)&&
   await db.prepare('SELECT 1 FROM reviewers WHERE device=? AND expires>unixepoch()').bind(await hash(body.token)).first())return null;
 return reply({},403);
}
