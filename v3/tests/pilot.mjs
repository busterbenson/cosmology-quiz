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
const origin='https://cosmology-quiz.buster-benson.workers.dev';
const post=(k,b)=>worker.fetch(new Request(origin+'/api/'+k,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(b)}),env);
const key='a'.repeat(64);
const path=['drought','inquiry','knowing','worlds','visitors','god-belief','secrets','why','physical-reality','quantum-mind'].map(k=>[k,k==='physical-reality'?'mind':'skip',null,'standard']);
const payload={key,path,consent:'pilot-02',feedback:{}};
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
const email={requestEmail:true,email:'test@example.com',ids:['humanism']};
globalThis.fetch=async(url,{body})=>{
 assert.equal(body.get('entry.825136623'),origin+'/#matches=humanism');
 return new Response('Your response has been recorded.');
};
assert.equal((await post('email',{...email,ids:['javascript:']})).status,400);
for(const code of [200,200,429])assert.equal((await post('email',email)).status,code);
console.log('Pilot consent, access, idempotence, withdrawal, indefinite retention and mocked email passed');
