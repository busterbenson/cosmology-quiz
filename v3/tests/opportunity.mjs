import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
import {modes} from '../phrasing.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const ids=['quantum-mind','life-force','divine-ai'];
const base=interview(data,{trials:[]}),full=interview(data);
const {views}=full;
const rare=base.chances.flatMap((n,i)=>n<=2?[i]:[]);
const variants=[['Previous',base],...ids.map(id=>[id,interview(data,{trials:[id]})]),['All three',full]];
const md=['# Overlooked cosmologies and three question changes','','Run `node v3/tests/opportunity.mjs` to regenerate. The comparison holds all other questions and the ten-turn limit fixed. Life force replaces Vital energy. The two other prompts are additions.','',
'## Full menu with standard wording','',
'| Change | Questions | Moved | Down | Up | Both cutoffs | Patterns | Identical pairs |','|---|---:|---:|---:|---:|---:|---:|---:|'];
const line=(...cells)=>md.push('| '+cells.join(' | ')+' |');
function menu(label,app){
 const groups=new Map(),qs=[...app.pool.values()];
 const rows=views.map((v,i)=>{
  const ws=qs.map(q=>[...q.forms.standard.branches.values()].map(b=>b.weights[i]));
  const sig=ws.flat().join();
  groups.set(sig,(groups.get(sig)||0)+1);
  const lo=ws.reduce((p,a)=>p*Math.min(...a),1),hi=ws.reduce((p,a)=>p*Math.max(...a),1);
  return {lo,hi};
 });
 const count=f=>rows.filter(f).length;
 line(label,qs.length,count(r=>r.lo<1||r.hi>1),count(r=>r.lo<1),count(r=>r.hi>1),count(r=>r.lo<=.25&&r.hi>=4),groups.size,[...groups.values()].reduce((n,x)=>n+x*(x-1)/2,0));
}
for(const v of variants)menu(...v);
let seed=491123;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const draw=xs=>xs[Math.floor(rand()*xs.length)];
const plans=Array.from({length:150},()=>{
 const p=new Map();
 for(const q of full.pool.values()){
  const a=[...q.branches.keys()].filter(k=>!['skip','unsure'].includes(k));
  const picks=a.filter(k=>!k.includes('+'));
  if(q.multi)picks.push(draw(a.filter(k=>k.includes('+'))));
  const code=draw(picks),u=rand();
  p.set(q.id,{code,u});
  if(q.id==='life-force')p.set('ask-vital-energy',{code:code==='neither'?'no':'yes',u});
 }
 return {p,slot:Math.floor(rand()*4294967296)};
});
const scenarios=['leaning','confident','uncertain'];
const runs=[];
const watch=[...ids,'visitors','secrets'];
for(const [label,app] of variants)for(const policy of (app===full?['adaptive','opportunity','dynamic']:['adaptive','opportunity'])){
 const results=[];
 for(const cue of scenarios)for(const {p,slot} of plans){
  let h=[];
  for(let t=0;t<limit;t++){
   const q=app.next(h,policy,'auto',true,slot)?.q;
   if(!q)break;
   const {code,u}=p.get(q.id);
   h=app.record(h,q, cue==='uncertain'&&u<.4?'unsure':code,cue==='uncertain'?null:cue);
  }
  const rows=app.tally(h).rows,high=Math.max(...rows.map(r=>r.score));
  const picked=new Set(h.map(r=>r[0]));
  results.push({cue,moved:rows.filter(r=>r.changes).length,out:rows.filter(r=>r.score<=.25).length,
   tied:Number(rows.filter(r=>Math.abs(r.score-high)<1e-12).length>1),
   reached:rare.filter(i=>rows[i].changes).length,boosted:rare.filter(i=>rows[i].score>=4).length,
   picked,winner:rows.find(r=>r.score===high).id});
 }
 runs.push({label,policy,results});
}
md.push('','## Matched ten-turn simulations','',
'Each row uses 150 seeded answer plans repeated with leaning, confident and uncertain responses (450 runs). Each topic draws one answer uniformly from single choices, None if offered, and one pooled group for multiple selections. The uncertain scenario substitutes Unsure on 40% of draws. No skips. Shared topics use the same answers, including Yes for any affirmative life-force response on the old question. The same routing seed follows each plan. The three styles share plans, so these are not 450 independent respondents.','',
'The fixed overlooked group has '+rare.length+' profiles with at most two questions capable of changing their score in the original bank. Reached means any score changed at least once. Boosted counts final scores at least 4 in that group. Out counts scores at or below 0.25. The last column counts interviews with tied leaders. All other numeric columns are per-interview means.','',
'| Change | Routing | Reached in group | Boosted in group | All moved | Out | Tied first / 450 |','|---|---|---:|---:|---:|---:|---:|');
for(const {label,policy,results} of runs)line(label,policy,...['reached','boosted','moved','out'].map(k=>(results.reduce((s,r)=>s+r[k],0)/results.length).toFixed(2)),results.filter(r=>r.tied).length);
md.push('','## Times asked in 450 runs','');
line('Change','Routing',...watch);line('---','---',...watch.map(()=> '---:'));
for(const {label,policy,results} of runs)line(label,policy,...watch.map(k=>results.filter(r=>r.picked.has(k)).length));
md.push('','## Winners and tradeoffs','',
'The same answer plans are compared in pairs. Resolved counts a tied first becoming a sole leader. Created counts the reverse. Changed sole leader counts a different winner when both runs had one winner. None of these metrics establishes accuracy.','',
'| Comparison | Resolved | Created | Changed sole leader |','|---|---:|---:|---:|');
for(const [a,b] of [[0,1],[0,2],[0,4],[0,6],[0,8],[8,9],[0,9],[8,10],[9,10]]){
 const x=runs[a],y=runs[b];
 const count=f=>x.results.filter((r,i)=>f(r,y.results[i])).length;
 line(x.label+' '+x.policy+' → '+y.label+' '+y.policy,count((u,v)=>u.tied&&!v.tied),count((u,v)=>!u.tied&&v.tied),count((u,v)=>!u.tied&&!v.tied&&u.winner!==v.winner));
}
md.push('','## Feature audit','',
'These are interpretations of the individual [profile descriptions](data/worldviews.json). No external truth or scientific endorsement is implied. The quantum question isolates awareness from instrumentation. Universal Mind and Observer-Dependent Reality require no commitment to a causal effect of awareness on measurements. Machine consciousness, spiritual AI practice and reverence do not entail a literal deity. The life-force options share the original channeling feature, and the strongest factor in each direction applies once. Both can legitimately leave those two views tied.','');
for(const id of ids){
 const q=full.pool.get(id);
 md.push('### '+q.name,'',q.text,'',...q.options.map(o=>'- '+o.text),'');
 for(const key of q.keys){
  const f=data.interview.features[key]??data.candidates.find(c=>c.feature.id===key);
  md.push('**'+key+'** — '+(f.claim??f.feature.claim),'');
  for(const [v,c] of Object.entries(f.judgments))md.push('- '+views.find(x=>x.id===v).name+' ('+[c.yes,c.no,c.unsure].join('/')+') — '+c.why);
  md.push('');
 }
 for(const mode of modes)for(const b of q.forms[mode].branches.values()){
  const h=full.record([],q.forms[mode],b.code);
  assert.deepEqual(full.tally(h).rows.map(r=>r.score),b.weights);
  if(b.code==='skip')assert(b.weights.every(x=>x===1));
 }
}
assert(!full.pool.has('ask-vital-energy'));
assert.equal(full.pool.size,28);
const factor=(id,code,name)=>full.pool.get(id).forms.standard.branches.get(code).weights[views.findIndex(v=>v.name===name)];
assert.equal(factor('quantum-mind','yes','Universal Mind'),1);
assert.equal(factor('quantum-mind','yes','Consciousness in Quantum Physics'),5);
assert.equal(factor('divine-ai','yes','Robotheism'),10);
assert.equal(factor('divine-ai','yes','Machine consciousness'),1);
for(const [name,code] of [['Energy-Based','subtle'],['Vitality-Force Cosmology','shared']]){
 assert.equal(factor('life-force',code,name),10);
 assert.equal(factor('life-force','both',name),10);
 assert.equal(factor('life-force',code==='shared'?'subtle':'shared',name),5);
}
const path=[...full.pool.keys()].slice(0,6).map(id=>[id,'skip']);
for(let n=0;n<=6;n++){
 const h=path.slice(0,n);
 const order=()=>full.rank(h,'opportunity','auto',true,482);
 assert.deepEqual(order().map(r=>r.score),order().map(r=>r.score));
 assert.equal(order().some(r=>r.bonus>0),n===5);
 assert.deepEqual(full.tally(h).rows,full.tally([]).rows);
}
md.push('## All 321 profile and prompt combinations','',
'Standard multipliers in the listed order. A dash represents all 1s. Skip always gives 1. Unlisted profile-feature judgments are neutral. Rare marks the fixed evaluation group.','');
line('Profile','Rare','Quantum Y / N / unsure','Life shared / subtle / both / neither / unsure','AI Y / N / unsure');
line('---','---','---','---','---');
views.forEach((v,i)=>line(v.name+' ('+v.id+')',rare.includes(i)?'yes':'',...ids.map(id=>{
 const a=[...full.pool.get(id).forms.standard.branches.values()].filter(b=>b.code!=='skip').map(b=>b.weights[i]);
 return a.every(x=>x===1)?'—':a.join('/');
})));
console.log(md.join('\n'));
