import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
const sql=new DatabaseSync(':memory:');
const env={DELIVERY:'enabled',PILOT:{
  prepare(s){
    const q=sql.prepare(s);let values=[];
    return {bind(...v){values=v;return this;},first:()=>q.get(...values),run:()=>q.run(...values),all:()=>({results:q.all(...values)})};
  },batch:qs=>qs.map(q=>q.run())
}};
const origin='https://cosmology-quiz.com';
const post=(k,b,cookie='')=>worker.fetch(new Request(origin+'/api/'+k,{method:'POST',headers:{cookie,origin,'content-type':'application/json'},body:JSON.stringify(b)}),env);
const key='a'.repeat(64);
const path=['drought','inquiry','knowing','worlds','visitors','god-belief','secrets','why','physical-reality','quantum-mind'].map(k=>[k,k==='physical-reality'?'mind':'skip',null,'standard']);
const payload={key,path,consent:'pilot-03',feedback:{}};
assert.equal((await post('pilot',{...payload,consent:null})).status,400);
assert.equal((await post('pilot',payload)).status,200);
assert.equal((await post('pilot',payload)).status,200);
assert.equal((await post('review',{token:key})).status,403);
const hash=sql.prepare('SELECT receipt FROM responses').get().receipt;
sql.prepare('INSERT INTO reviewers VALUES (?,unixepoch()+30)').run(hash);
const read=async()=>await (await post('review',{token:key})).json();
assert.equal((await read()).length,1);
assert.equal((await read())[0].receipt,undefined);
assert.equal((await post('withdraw',{key})).status,200);
assert.equal((await read()).length,0);
await post('pilot',payload);
sql.exec('UPDATE responses SET created=0');
await worker.scheduled({},env);
assert.equal(sql.prepare('SELECT count(*) n FROM responses').get().n,1);
const ids=['humanism'];
assert.equal((await post('share',{ids,favorite:'other'})).status,400);
assert.equal((await post('share',{ids:['javascript:'],favorite:null})).status,400);
const {token}=await (await post('share',{ids,favorite:ids[0]})).json();
assert.match(token,/^[a-f0-9]{48}$/);
await worker.scheduled({},env);
assert.deepEqual(await (await post('sky',{token})).json(),{ids,favorite:ids[0]});
assert.equal((await post('sky',{token:'b'.repeat(48)})).status,404);
const lookup=(host,source=host)=>worker.fetch(new Request(host+'/api/sky',{method:'POST',
 headers:{origin:source,'content-type':'application/json'},body:JSON.stringify({token})}),env);
for(const host of ['https://www.cosmology-quiz.com','https://cosmology-quiz.buster-benson.workers.dev']){
 assert.deepEqual(await (await lookup(host)).json(),{ids,favorite:ids[0]});
 assert.equal((await lookup(host,origin)).status,403);
}
assert.equal((await lookup('https://cosmology-quiz.com.example.org')).status,403);
const glow='g'.repeat(107);
assert.equal((await post('share',{ids,favorite:null,glow:glow+'g'})).status,400);
const full=await (await post('share',{ids,favorite:null,glow})).json();
assert.deepEqual(await (await post('sky',{token:full.token})).json(),{ids,favorite:null,glow});
const email={requestEmail:true,email:'test@example.com',token};
globalThis.fetch=async(url,{body})=>{
 assert.equal(body.get('entry.825136623'),origin+'/#sky='+token);
 return new Response('Your response has been recorded.');
};
assert.equal((await post('email',{...email,token:'javascript:'})).status,400);
for(const code of [200,200,429])assert.equal((await post('email',email)).status,code);
console.log('Pilot consent, access, idempotence, withdrawal, indefinite retention and mocked email passed');
assert.equal((await post('login',{})).status,403);
env.GOOGLE_CLIENT_ID='example.apps.googleusercontent.com';
env.REVIEW_OWNER_SHA256=Buffer.from(await crypto.subtle.digest('SHA-256',Buffer.from('fixture@benson.fm'))).toString('hex');
const start=await post('challenge',{});
const cookie=start.headers.get('set-cookie').split(';')[0];
const {nonce}=await start.json();
const alg={name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'};
const keys=await crypto.subtle.generateKey(alg,true,['sign','verify']);
const jwk=await crypto.subtle.exportKey('jwk',keys.publicKey);
globalThis.fetch=async()=>Response.json({keys:[{...jwk,kid:'test',use:'sig'}]});
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const now=Math.floor(Date.now()/1000);
async function login(change={},browser=cookie){
 const claims={iss:'https://accounts.google.com',aud:env.GOOGLE_CLIENT_ID,sub:'test',hd:'benson.fm',
 email:'fixture@benson.fm',email_verified:true,iat:now,exp:now+300,nonce,...change};
 const data=encode({alg:'RS256',kid:'test'})+'.'+encode(claims);
 const sig=await crypto.subtle.sign(alg,keys.privateKey,Buffer.from(data));
 return post('login',{credential:data+'.'+Buffer.from(sig).toString('base64url')},browser);
}
for(const change of [{email:'another@benson.fm'},{hd:null},{email_verified:false},{exp:now-1},{aud:'other'},{nonce:'wrong'},{iss:'other'}])
 assert.equal((await login(change)).status,403);
assert.equal((await login({},'')).status,403);
const grant=await login();
assert.equal(grant.status,200);
assert.equal((await login()).status,403);
const line=grant.headers.getSetCookie().find(v=>v.startsWith('__Host-review='));
assert.match(line,/Max-Age=2592000; Path=\/; HttpOnly; Secure; SameSite=Strict/);
const auth=line.split(';')[0];
assert.equal((await post('review',{},auth)).status,200);
assert.equal((await post('logout',{},auth)).status,200);
assert.equal((await post('review',{},auth)).status,403);
console.log('Reviewer login, identity, nonce, expiry, replay and logout passed');
