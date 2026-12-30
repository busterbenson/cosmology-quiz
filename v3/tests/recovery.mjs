import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const app=interview(data);
// One illustrative persona per description. Unspecified beliefs are left open.
// Bare options refer to their unique question. +/- refer to binary questions.
import {personas} from "./personas.mjs";
const scripts=app.views.map(v=>personas[v.id]);
assert.equal(scripts.length,107);
assert.equal(app.views.length,scripts.length);
const plans=scripts.map(s=>{
 const plan=new Map();
 for(const token of s.split(' ')){
  let [id,code]=token.split(':');
  if(/^[+-]/.test(token)){
   code=token[0]==='+'?'yes':'no';
   id=token.slice(1);
   if(!app.pool.has(id))id='ask-'+id;
  }else if(!code){
   code=token;
   const qs=[...app.pool.values()].filter(q=>q.branches.has(code));
   assert.equal(qs.length,1,token);id=qs[0].id;
  }
  assert(app.pool.get(id)?.branches.has(code),token);
  assert(!plan.has(id));plan.set(id,code);
 }
 return plan;
});
const name=i=>app.views[i].name+' ('+app.views[i].family+')';
function play(i,policy,missing,seed){
 let path=[];
 for(let t=0;t<limit;t++){
  const q=app.next(path,policy,'auto',true,seed)?.q;
  if(!q)break;
  let code=plans[i].get(q.id)??missing;
  if(missing==='greedy'){
   // Diagnostic only. Never use score-derived responses as validation.
   const options=[...q.branches.values()].filter(x=>x.code!=='skip');
   const peak=Math.max(...options.map(x=>x.weights[i]));
   code=options.filter(x=>x.weights[i]===peak).sort((a,b)=>
    Number(b.code===plans[i].get(q.id))-Number(a.code===plans[i].get(q.id))||
    Number(b.code==='unsure')-Number(a.code==='unsure')||a.code.length-b.code.length)[0].code;
  }
  path=app.record(path,q,code);
 }
 const scores=app.tally(path).rows.map(x=>x.score);
 const best=Math.max(...scores);
 const leaders=scores.flatMap((x,j)=>Math.abs(x-best)<1e-12?[j]:[]);
 const result=!leaders.includes(i)?'miss':leaders.length===1?'win':'tie';
 return {result,leaders,path,rank:1+scores.filter(x=>x>scores[i]+1e-12).length};
}
const out=['# Can the quiz recover each cosmology?','',
'Run `node v3/tests/recovery.mjs` from the repository root. Each row uses 107 distinct IDs, automatic phrasing, no confidence cues, the tie guard and up to ten turns. The opportunity policy uses seed 1 unless specified.','',
'One illustrative script per profile was written from its name and description. These are hypotheses about answers, sometimes quite sparse. Unsure is scored and can affect wording. Skip tests the same scripts without that evidence. Greedy instead picks the highest immediate multiplier for the target, including Unsure, with script preference on ties. It is circular by design and neither an exhaustive search nor an upper bound. No row measures accuracy with real people.','',
'| Router | Unspecified answers or diagnostic | Sole first | Joint first | Miss |','|---|---|---:|---:|---:|'];
const runs=[];
for(const policy of ['adaptive','opportunity'])for(const missing of ['unsure','skip','greedy']){
 const results=plans.map((_,i)=>play(i,policy,missing,1));
 runs.push(results);
 out.push('| '+[policy,missing,...['win','tie','miss'].map(k=>results.filter(r=>r.result===k).length)].join(' | ')+' |');
}
out.push('','## By target','',
'The first three results are adaptive. The last three use opportunity. The rank, answer path and first-place group are from adaptive with Unsure. Names include family to distinguish duplicate labels.','',
'| Target | Unsure | Skip | Greedy | Opp unsure | Opp skip | Opp greedy | Rank | First place | Answers |','|---|---|---|---|---|---|---|---:|---|---|');
plans.forEach((_,i)=>{
 const r=runs[0][i];
 out.push('| '+[name(i),...runs.map(a=>a[i].result),r.rank,r.leaders.map(name).join(', '),r.path.map(([id,a])=>id+'='+a).join(', ')].join(' | ')+' |');
});
const labels=['adaptive unsure','adaptive skip','adaptive greedy','opportunity unsure','opportunity skip','opportunity greedy'];
const wins=plans.flatMap((_,i)=>{
 const j=[0,1,3,4,2,5].find(j=>runs[j][i].result==='win');
 if(j===undefined)return [];
 const {path}=runs[j][i];
 assert.equal(path.length,limit);
 return [{i,j,path}];
});
out.push('','## Verified ten-turn paths','',
 wins.length+' distinct profiles won outright at least once. Of these, '+wins.filter(x=>x.j%3!==2).length+' won with a persona script. All others listed here required the score-based diagnostic in this sample. A missing path does not prove impossibility.','',
 '| Target | Run | Ordered answers |','|---|---|---|');
for(const {i,j,path} of wins)out.push('| '+[name(i),labels[j],path.map(([id,a])=>id+'='+a).join(', ')].join(' | ')+' |');
console.log(out.join('\n'));
