import {reviewer} from './reviewer.mjs';
import {dimensions} from './experiment/dimensions.mjs';
import {interview} from './interview.mjs';
import {withCoverage} from './coverage.mjs';
import {scorer} from './experiment/scoring.mjs';
import params from './experiment/selected.json' with {type:"json"};
import features from './data/features.json' with {type:"json"};
import worldviews from './data/worldviews.json' with {type:"json"};
import questions from './data/questions.json' with {type:"json"};
import scores from './data/scores.json' with {type:"json"};
import choices from './data/choices.json' with {type:"json"};
import candidates from './data/candidates.json' with {type:"json"};
import bank from './data/interview.json' with {type:"json"};
const app=interview(withCoverage({features,worldviews,questions,scores,choices,candidates,interview:bank}));
const score=scorer(app);
const site='https://cosmology-quiz.com';
const origins=new Set([site,'https://www.cosmology-quiz.com','https://cosmology-quiz.buster-benson.workers.dev']);
const version='pilot-03';
const reply=(body={},status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const reject=()=>reply({error:'Invalid request'},400);
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
async function init(db){
  await db.batch([
    'CREATE TABLE IF NOT EXISTS responses (receipt TEXT PRIMARY KEY, created INTEGER, version TEXT, answers TEXT, matches TEXT, feedback TEXT)',
    'CREATE TABLE IF NOT EXISTS skies (digest TEXT PRIMARY KEY, ids TEXT NOT NULL, favorite TEXT)',
    'CREATE TABLE IF NOT EXISTS reviewers (device TEXT PRIMARY KEY, expires INTEGER)',
    'CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY, count INTEGER, expires INTEGER)'
  ].map(sql=>db.prepare(sql)));
}
async function cleanup(db){
  await init(db);
  await db.batch(['DELETE FROM reviewers WHERE expires <= unixepoch()','DELETE FROM limits WHERE expires <= unixepoch()'].map(sql=>db.prepare(sql)));
}
async function allowed(db,key,limit,seconds){
  const row=await db.prepare('INSERT INTO limits VALUES (?,1,unixepoch()+?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=unixepoch() THEN 1 ELSE count+1 END, expires=CASE WHEN expires<=unixepoch() THEN excluded.expires ELSE expires END RETURNING count').bind(key,seconds).first();
  return row.count<=limit;
}
function validIds(ids){
  return Array.isArray(ids)&&ids.length>0&&ids.length<=107&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&Object.hasOwn(dimensions,id));
}
async function route(request,env){
  const url=new URL(request.url),db=env.PILOT;
  if(request.method!=='POST'||request.headers.get('origin')!==url.origin||!origins.has(url.origin)||
    request.headers.get('content-type')!=='application/json')return reply({},403);
  if(Number(request.headers.get('content-length'))>16384)return reject();
  const text=await request.text();
  if(text.length>16384)return reject();
  let body;
  try{body=JSON.parse(text);}catch{return reject();}
  if(!body||typeof body!=='object')return reject();
  await init(db);
  if(['/api/review','/api/challenge','/api/login','/api/logout'].includes(url.pathname)){
    const response=await reviewer(url.pathname,request,body,env,reply,allowed);
    if(response)return response;
    const before=Number.isSafeInteger(body.before)?body.before:Number.MAX_SAFE_INTEGER;
    const data=await db.prepare('SELECT rowid AS seq,created,version,answers,matches,feedback FROM responses WHERE rowid<? ORDER BY rowid DESC LIMIT 50').bind(before).all();
    return reply(data.results);
  }
  if(url.pathname==='/api/withdraw'){
    if(typeof body.key!=='string'||!/^[a-f0-9]{64}$/.test(body.key))return reject();
    await db.prepare('DELETE FROM responses WHERE receipt=?').bind(await digest(body.key)).run();
    return reply({ok:true});
  }
  if(url.pathname==='/api/share'){
    const {ids,favorite,glow}=body;
    if(glow!==undefined&&(typeof glow!=='string'||!/^[0-9a-v]{107}$/.test(glow)))return reject();
    if(!validIds(ids)||(favorite!==null&&favorite!==ids[0]))return reject();
    if(!await allowed(db,'share',600,3600))return reply({},429);
    const token=Array.from(crypto.getRandomValues(new Uint8Array(24)),x=>x.toString(16).padStart(2,'0')).join('');
    await db.prepare('INSERT INTO skies VALUES (?,?,?)').bind(await digest(token),JSON.stringify(glow?{ids,glow}:ids),favorite).run();
    return reply({token});
  }
  if(url.pathname==='/api/sky'||url.pathname==='/api/email'){
    const {email,token}=body;
    if(typeof token!=='string'||!/^[a-f0-9]{48}$/.test(token))return reject();
    const sky=await db.prepare('SELECT ids,favorite FROM skies WHERE digest=?').bind(await digest(token)).first();
    if(!sky)return reply({},404);
    if(url.pathname==='/api/sky'){
      const saved=JSON.parse(sky.ids);
      return reply({...(Array.isArray(saved)?{ids:saved}:saved),favorite:sky.favorite});
    }
    if(env.DELIVERY!=='enabled')return reply({},503);
    if(typeof email!=='string'||email.length>254||!/^\w[\w.+-]*@[\w.-]+\.[A-Za-z]{2,}$/.test(email)||body.requestEmail!==true)return reject();
    if(!await allowed(db,'mail',40,3600)||!await allowed(db,'recipient:'+await digest(email.toLowerCase()),2,3600))return reply({},429);
    const form=new URLSearchParams({'entry.630742224':email,'entry.825136623':site+'/#sky='+token});
    const sent=await fetch('https://docs.google.com/forms/d/e/1FAIpQLSeIE3nfh4Xz-S2gghPLBaLf86a1tPQAHk-NZesmz7QWotLjdw/formResponse',
      {method:'POST',body:form,redirect:'error'});
    if(!sent.ok||!/response has been recorded|thank you|thanks for/i.test(await sent.text()))return reply({},502);
    return reply({ok:true});
  }
  if(url.pathname!=='/api/pilot')return reply({},404);
  const {path,feedback,key}=body;
  if(body.consent!==version||typeof key!=='string'||!/^[a-f0-9]{64}$/.test(key)||!Array.isArray(path)||path.length!==10||
    !path.every(s=>Array.isArray(s)&&s.length===4&&typeof s[0]==='string'&&typeof s[1]==='string'&&
      [null,'confident','leaning'].includes(s[2])&&['strong','standard','exploratory'].includes(s[3])))return reject();
  let rows;
  try{rows=score(path,params.params);}catch{return reject();}
  const matches=rows.filter(r=>r.score>1).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).filter((r,i,a)=>i<5||r.score===a[4]?.score);
  if(!feedback||typeof feedback!=='object'||Array.isArray(feedback)||Object.keys(feedback).length>1||Object.entries(feedback).some(([k,v])=>
    !matches.some(m=>m.id===k)||v!=='picked'))return reject();
  if(!await allowed(db,'pilot',300,3600))return reply({},429);
  await db.prepare('INSERT OR IGNORE INTO responses VALUES (?,unixepoch(),?,?,?,?)')
    .bind(await digest(key),version,JSON.stringify(path),JSON.stringify(matches),JSON.stringify(feedback)).run();
  return reply({ok:true});
}
export default {
  async fetch(request,env){
    if(new URL(request.url).pathname==='/review'){
      const asset=await env.ASSETS.fetch(request);
      const r=new Response(asset.body,asset);
      r.headers.set('Content-Security-Policy',"default-src 'self'; script-src 'self' https://accounts.google.com/gsi/client; frame-src https://accounts.google.com/gsi/; connect-src 'self' https://accounts.google.com/gsi/; style-src 'self' https://accounts.google.com/gsi/style; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
      r.headers.set('Referrer-Policy','strict-origin-when-cross-origin');
      r.headers.set('Cache-Control','no-store');
      return r;
    }
    if(!new URL(request.url).pathname.startsWith('/api/'))return env.ASSETS.fetch(request);
    try{return await route(request,env);}catch{return reply({},503);}
  },
  async scheduled(event,env){await cleanup(env.PILOT);}
};
