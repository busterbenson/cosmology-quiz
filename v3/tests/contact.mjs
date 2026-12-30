import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
import {modes} from '../phrasing.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const old=interview(data,{expanded:false,trials:[]}),app=interview(data,{trials:[]});
const {views,pool}=app, added=['visitors','secrets'];
const prior=['ask-ancient-contact','ask-concealment'];
assert.equal(pool.size,26);
const opts=added.flatMap(id=>pool.get(id).options.map(o=>o.id));
assert.equal(opts.length,9);
for(const id of prior)assert(!pool.has(id));
for(const id of added)for(const mode of modes){
 const q=pool.get(id).forms[mode];
 assert.equal(q.branches.size,2**q.options.length+2);
 assert.throws(()=>app.answer(id,[q.options[0].id,'none']));
 for(const [code,b] of q.branches){
   assert.equal(app.answer(id,code.split('+')),code);
   const h=app.record([],q,code);
   assert.deepEqual(app.tally(h).rows.map(r=>r.score),b.weights);
   assert(b.weights.every(n=>Number.isFinite(n)&&n>0&&n<=10));
   if(code==='skip')assert.deepEqual(app.tally(h).rows,app.tally().rows);
 }
}
// Test the actual factors behind the seven pair splits, including abstentions.
const index=name=>views.findIndex(v=>v.name===name);
const aliens=['Intervention Origins','Technological Guidance','Religious Foundations','Ongoing Presence'].map(index);
const hidden=['Alternative Physics Explorer','Conspiracy Analyst'].map(index);
for(const [id,group] of [['visitors',aliens],['secrets',hidden]]){
 const q=pool.get(id).forms.standard;
 const factors=code=>group.map(i=>q.branches.get(code).weights[i]);
 const codes=id==='visitors'?opts.slice(0,4):['suppressed-physics','coordinated-deception'];
 codes.forEach((code,j)=>assert.deepEqual(factors(code),group.map((_,i)=>id==='visitors'?(i===j?5:.5):(i===j?2:1))));
 for(const code of ['none','unsure','skip',codes.join('+')])assert.equal(new Set(factors(code)).size,1);
}
const md=['# Ancient intervention and hidden knowledge','',
'Run `node v3/tests/contact.mjs` to regenerate. Both menus contain 26 prompts. The two checklists replace two yes/no questions.','',
'## Coverage across 107 profiles','',
'Each row uses every permitted answer in standard wording. The two cutoffs can be reached on different paths. A tied pair has identical factors for every answer. The menu shows potential, independent of routing.','',
'| Menu | Moved | Down | Up | Both cutoffs | Patterns | Tied pairs |','|---|---:|---:|---:|---:|---:|---:|'];
function line(...a){md.push('| '+a.join(' | ')+' |');}
function stats(name,qs){
 const groups=new Map(),rows=views.map((v,i)=>{
   const weights=qs.map(q=>Array.from(q.forms.standard.branches.values(),b=>b.weights[i]));
   const lo=weights.reduce((p,a)=>p*Math.min(...a),1),hi=weights.reduce((p,a)=>p*Math.max(...a),1);
   const sig=weights.flat().join();
   groups.set(sig,[...(groups.get(sig)||[]),v.name]);
   return {lo,hi};
 });
 const ties=[...groups.values()].filter(a=>a.length>1);
 const count=f=>rows.filter(f).length;
 line(name,count(r=>r.lo<1||r.hi>1),count(r=>r.lo<1),count(r=>r.hi>1),count(r=>r.lo<=.25&&r.hi>=4),groups.size,ties.reduce((s,g)=>s+g.length*(g.length-1)/2,0));
 return ties;
}
const six=[...old.pool.values()].filter(q=>q.main),both=added.map(id=>pool.get(id));
stats('Six',six);
for(const q of both)stats('Six + '+q.name,[...six,q]);
stats('Six + old binaries',[...six,...prior.map(id=>old.pool.get(id))]);
stats('Six + new lists',[...six,...both]);
const prev=stats('Previous bank',[...old.pool.values()]);
for(const [i,q] of both.entries())stats('Replace only '+q.name,[...old.pool.values()].map(x=>x.id===prior[i]?q:x));
const remaining=stats('Updated bank',[...pool.values()]);
assert.equal(remaining.length,2);
for(const [label,ties] of [['Previous',prev],['Updated',remaining]]){
 md.push('','### '+label+' indistinguishable groups','',...ties.map(g=>'- '+g.join(' · ')));
}
md.push('','## Direct checks on former ties','',
'With standard wording a single visitor choice gives its matching profile 5× and the other three 0.5×. Selecting two leaves those two tied at 5×. For the two investigative profiles, suppressed physics gives 2× to Alternative Physics Explorer and 1× to Conspiracy Analyst. Coordinated deception reverses that result. Choosing both, neither, Unsure or Skip leaves that pair tied.','');
md.push('','## Ten-turn routing check','',
'Each scenario uses the same 150 seeded plans for both banks. Each topic gets one draw. Single choices, None and the pool of multi-tick combinations each get one share. A checked claim maps to Yes on the old question, None to No. This approximation assumes the lists cover the beliefs in a plan. The uncertain scenario substitutes Unsure on 40% of draws. No skips. These synthetic choices test routing, not accuracy or prevalence.','',
'| Plan | Bank | Mean moved | Mean at or below 0.25 | Tied first | Asked visitors | Asked hidden knowledge |','|---|---|---:|---:|---:|---:|---:|');
let seed=78254;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const draw=a=>a[Math.floor(rand()*a.length)];
const plans=Array.from({length:150},()=>{
 const plan=new Map();
 for(const q of pool.values()){
  const a=[...q.branches.keys()].filter(k=>!['skip','unsure'].includes(k));
  const picks=a.filter(k=>!k.includes('+'));
  if(q.multi)picks.push(draw(a.filter(k=>k.includes('+'))));
  const code=draw(picks),u=rand();
  plan.set(q.id,{code,u});
  if(added.includes(q.id))plan.set(prior[added.indexOf(q.id)],{code:code==='none'?'no':'yes',u});
 }
 return plan;
});
for(const cue of ['leaning','confident','uncertain'])for(const bank of [old,app]){
 const counts=[0,0,0,0,0];
 for(const plan of plans){
  let h=[];
  for(let t=0;t<limit;t++){
    const q=bank.next(h)?.q;
    if(!q)break;
    const {code,u}=plan.get(q.id);
    h=bank.record(h,q,cue==='uncertain'&&u<.4?'unsure':code,cue==='uncertain'?null:cue);
    const i=(bank===old?prior:added).indexOf(q.id);
    if(i>=0)counts[3+i]++;
  }
  const rows=bank.tally(h).rows,high=Math.max(...rows.map(r=>r.score));
  counts[0]+=rows.filter(r=>r.changes).length;
  counts[1]+=rows.filter(r=>r.score<=.25).length;
  counts[2]+=Number(rows.filter(r=>Math.abs(r.score-high)<1e-12).length>1);
 }
 line(cue,bank===old?'Previous':'Updated',...counts.map((x,i)=>i<2?(x/plans.length).toFixed(1):x+'/'+plans.length));
}
md.push('','## Feature audit','',
'Judgments use the individual descriptions in [worldviews.json](data/worldviews.json). Numbers are compatibility multipliers, not probabilities. Dashes mean 1 / 1 / 1. The matrix gives the underlying Yes / No / Unsure factors. A list uses the strongest support and strongest conflict once each. None applies No across the list. Unsure uses its own factors. Skip bypasses all scores. See [wording rules](README.md#response-style-and-wording) for actual checked and omitted weights.','');
for(const q of both){
 md.push('### '+q.name,'',...modes.map(m=>'- '+q.forms[m].text),'');
 for(const o of q.options){
  const f=data.interview.features[o.id];
  md.push('**'+o.id+'** — '+o.text,'');
  for(const [id,c] of Object.entries(f.judgments))md.push('- '+views.find(v=>v.id===id).name+' — '+c.why);
  md.push('');
 }
}
md.push('Neutral decisions include divine guidance without alien intervention, simulation without visitors, skepticism without suppression, secret teachings without intentional deception and historical gaps without a required cover-up. Neither materialism nor a religious commitment rules out extraterrestrial visitors by itself. No profile specifically requires a cover-up of alien contact. Ordinary error is compatible with rejecting all listed claims.','',
'## All 963 judgments','');
line('Profile',...opts);line('---',...opts.map(()=> '---'));
for(const v of views)line(v.name+' ('+v.id+')',...opts.map(k=>{
 const c=data.interview.features[k].judgments[v.id];
 return c?[c.yes,c.no,c.unsure].join('/'):'—';
}));
console.log(md.join('\n'));
