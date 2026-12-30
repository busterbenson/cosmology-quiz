import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const app=interview(data,{expanded:false,trials:[]});
const {pool,answer,tally,views}=app;
// Preserve the original fixed-wording comparison as a reproducible baseline.
const rank=(path,policy)=>app.rank(path,policy,'legacy');
const next=(path,policy)=>app.next(path,policy,'legacy');
const val=(id,keys,name)=>pool.get(id).branches.get(answer(id,keys)).weights[views.findIndex(v=>v.name===name)];
assert.equal(pool.size,26);
assert.equal(pool.get('drought').branches.size,34);
assert.equal(pool.get('worlds').branches.size,66);
for(const q of pool.values()){
  for(const [code,b] of q.branches){
    assert.equal(answer(q.id,code.split('+').reverse()),code);
    const result=tally([[q.id,code]]);
    assert.deepEqual(result.rows.map(r=>r.score),b.weights);
    assert.ok(b.weights.every(x=>Number.isFinite(x)&&x>0&&x<=10));
    assert.throws(()=>tally([[q.id,code],[q.id,code]]));
    if(code==='skip')assert.ok(result.rows.every(r=>!r.changes&&r.score===1));
  }
}
for(const choices of [[],['skip','branches'],['none','simulation'],['unsure','none'],['branches','branches'],['unknown']]){
  assert.throws(()=>answer('worlds',choices));
}
assert.throws(()=>answer('why',['maker','meaning']));
assert.equal(val('worlds',['branches'],'Many-worlds interpretation'),5);
assert.equal(val('worlds',['other-cosmos'],'Many-worlds interpretation'),1);
assert.equal(val('worlds',['none'],'Many-worlds interpretation'),.1);
assert.equal(val('worlds',['unsure'],'Many-worlds interpretation'),.5);
assert.equal(val('worlds',['branches','simulation'],'Simulation hypothesis'),5);
assert.equal(val('drought',['petition-rain','ritual-rain'],'Reductive Materialism'),.5);
assert.equal(val('drought',['none'],'Reductive Materialism'),2);
assert.equal(val('knowing',['empirical'],'Reductive Materialism'),5);
assert.equal(val('why',['intended'],'Classical Deism'),10);
assert.equal(val('why',['intrinsic'],'Classical Deism'),.2);
assert.equal(val('drought',['intention-rain'],'Consciousness-Focused'),2);
assert.equal(val('drought',['ritual-rain'],'Consciousness-Focused'),1);
assert.equal(next([]).q.id,'god-belief');
assert.notEqual(next([['physical-reality','matter']],'balanced').q.id,next([['physical-reality','mind']],'balanced').q.id);
const cancellation=[['physical-reality','matter'],['god-belief','none']];
const hist=tally(cancellation);
assert.deepEqual(hist.rows,tally([...cancellation].reverse()).rows);
const skipPath=[];
for(let i=0;i<limit;i++)skipPath.push([next(skipPath).q.id,'skip']);
assert.equal(next(skipPath),null);
assert.equal(tally(skipPath).rows.filter(x=>x.changes).length,0);
assert.equal(pool.get('god-belief').branches.size,6);
assert.equal(val('god-belief',['none'],'Classical theism'),.1);
assert.equal(next([['god-belief','one']],'balanced').q.id,'why');
assert.equal(next([['god-belief','none']],'balanced').q.id,'physical-reality');
const substantive=q=>[...q.branches.values()].filter(b=>!['skip','unsure'].includes(b.code));
const six=[...pool.values()].filter(q=>q.main);
const originals=data.questions.slice(2).map(q=>({
  id:q.id,name:data.features.find(f=>f.id===q.feature_id).name,
  branches:new Map(q.answers.map(a=>[a,{code:a,weights:views.map(v=>a==='skip'?1:data.scores[v.id].judgments[q.feature_id][a])}]))
}));
const earlier=[...six.slice(0,2),...originals];
const stats=qs=>{
  const branches=qs.map(q=>[...q.branches.values()]);
  const rows=views.map((v,i)=>{
    const options=branches.map(bs=>bs.map(b=>b.weights[i]));
    const low=options.reduce((n,x)=>n*Math.min(...x),1);
    const high=options.reduce((n,x)=>n*Math.max(...x),1);
    return {low,high,sig:options.flat().join(),v};
  });
  const flat=rows.filter(r=>r.low===1&&r.high===1);
  return {flat,summary:[rows.filter(r=>r.high>1).length,rows.filter(r=>r.low<1).length,107-flat.length,
    rows.filter(r=>r.low<=.25&&r.high>=4).length,new Set(rows.map(r=>r.sig)).size]};
};
const md=['# Adaptive interview · experiment','','Each question is tested against the same 107 descriptions. Figures are potential changes under provisional editorial weights. They do not predict respondent behavior.','',
'## Original and expanded six','','The earlier set uses the multiple-choice God and physical reality questions with the four original binary questions. The expanded set replaces those four. These are bank diagnostics, not a forced interview sequence. All valid combinations including Unsure and Skip contribute to the bounds.','',
'| Set | Can rise | Can fall | Ever moved | Can reach both ≤0.25 and ≥4 | Distinct patterns |','|---|---:|---:|---:|---:|---:|'];
function line(...cells){md.push('| '+cells.join(' | ')+' |');}
assert.deepEqual(stats(earlier).summary,[73,54,73,36,51]);
line('Earlier six',...stats(earlier).summary);
line('Expanded six',...stats(six).summary);
for(let i=0;i<4;i++){
 const one=[...earlier];one[i+2]=six[i+2];
 line('Replace only '+originals[i].name,...stats(one).summary);
}
md.push('','Untouched by all six expanded questions — '+stats(six).flat.map(r=>r.v.name).join(', ')+'.',
'','## Opening impact','','Potential reach includes Unsure. Averages exclude Unsure and Skip. For select-all, all combinations with two or more ticks share one branch weight. None and each singleton get one branch weight each. Leading pair separation initially compares all 5,671 pairs.','',
'| Question | Potential reach | Mean moved | Mean exits | Min–max exits | Pair separation |','|---|---:|---:|---:|---:|---:|');
for(const r of rank()){
 const out=r.outcomes.map(x=>x.exits);
 line(r.q.name,stats([r.q]).summary[2],r.newly.toFixed(1),r.exits.toFixed(1),Math.min(...out)+'–'+Math.max(...out),(r.separation*100).toFixed(1)+'%');
}
md.push('','## Branch checks','','Unchecked options supply no evidence. The table includes every permitted response for the six expanded questions. A plus sign joins simultaneous selections.','',
'| Question | Choice | Up | Down | Out | Next under default |','|---|---|---:|---:|---:|---|');
for(const q of six)for(const {code,label,weights} of q.branches.values()){
 line(q.name,label,weights.filter(x=>x>1).length,weights.filter(x=>x<1).length,weights.filter(x=>x<=.25).length,next([[q.id,code]])?.q.name||'End');
}
let seed=38566;
function draw(xs){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return xs[Math.floor(seed/4294967296*xs.length)];
}
const order=rank().map(r=>r.q);
const policies=['fixed','fresh','leaders','balanced','adaptive'];
const trials=250;
const out=Object.fromEntries(policies.map(k=>[k,[]]));
for(let i=0;i<trials;i++){
  const plan=new Map();
  for(const q of pool.values()){
    const valid=substantive(q);
    const keys=valid.filter(b=>!b.code.includes('+'));
    if(q.multi)keys.push(draw(valid.filter(b=>b.code.includes('+'))));
    plan.set(q.id,draw(keys).code);
  }
  for(const policy of policies){
    const path=[];
    for(let t=0;t<limit;t++){
      const q=policy==='fixed'?order[t]:next(path,policy)?.q;
      if(!q)break;
      path.push([q.id,plan.get(q.id)]);
      if(t!==5&&t!==9)continue;
      const {rows}=tally(path);
      const max=Math.max(...rows.map(r=>r.score));
      out[policy].push({t,touched:rows.filter(r=>r.changes).length,exits:rows.filter(r=>r.score<=.25).length,tied:Number(rows.filter(r=>r.score===max).length>1)});
    }
  }
}
md.push('','## Routing comparison','',
'250 paired synthetic response plans per policy. Each question gets an independent random substantive response under the branch convention above, held fixed across policies. No skips or Unsure here. These paths need not be philosophically consistent. This compares coverage and ties, not accuracy. Fixed follows the initial ranking. Fresh prioritizes profiles never moved, leaders prioritizes separation within the top eight viable scores including ties. Balanced weights fresh coverage by 0.6 times the remaining fresh fraction, then splits remaining weight 80/20 between leader separation and exits. Adaptive uses fresh for six turns and balanced for the remaining four.','',
'| Turns | Policy | Runs | Mean touched | Mean out | Tied for first |','|---:|---|---:|---:|---:|---:|');
for(const t of [5,9])for(const k of policies){
 const set=out[k].filter(r=>r.t===t);
 const mean=c=>set.reduce((n,r)=>n+r[c],0)/set.length;
 line(t+1,k,set.length,mean('touched').toFixed(1),mean('exits').toFixed(1),(100*mean('tied')).toFixed(1)+'%');
}
console.log(md.join('\n'));
