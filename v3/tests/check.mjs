import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {model, answers, cutoff, isViable} from '../engine.mjs';
const read = name => JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const data = Object.fromEntries(['worldviews','questions','features','scores','sources','terminology'].map(n=>[n,read(n)]));
const {worldviews,questions,features,scores,sources}=data;
const m=model(data);
const size=m.views.size;
assert.equal(size,107);
assert.equal(worldviews.filter(w=>w.status==='proposal').length,9);
assert.equal(m.prompts.size,6);
assert.equal(m.topics.size,6);
assert.deepEqual(new Set(questions.map(q=>q.feature_id)),new Set(m.topics.keys()));
const counts = {};
const pairs = new Set();
for (const v of worldviews) {
  assert.ok(!('legacy_scored' in v));
  const r=scores[v.id];
  assert.ok(r.scope.trim());
  for(const f of features) {
    const c=r.judgments[f.id];
    counts[c.basis]=(counts[c.basis]||0)+1;
    assert.ok(['missing','open','core','inference'].includes(c.basis));
    assert.equal(c.why===null,c.basis==='missing');
    if (c.why!==null) assert.ok(c.why.trim());
    for (const ref of c.refs||[]) assert.match(sources[ref].url,/^https:\/\//);
    assert.equal(c.yes===1 && c.no===1,['open','missing'].includes(c.basis));
    if ([c.yes,c.no].some(v=>v===10||v<=0.1)) assert.equal(c.basis,'core');
    if (c.yes!==1||c.no!==1) pairs.add(v.id);
  }
}
const by=(name,f)=>scores[worldviews.find(v=>v.name===name).id].judgments[f];
assert.equal(by('Henotheism','one-god').yes,0.1);
assert.equal(by('Henotheism','one-god').no,10);
assert.equal(by('Classical Pantheism','one-god').yes,5);
assert.equal(by('Scientific Pantheism','one-god').yes,1);
assert.equal(by('Panpsychism','one-god').no,1);
assert.equal(by('Classical Deism','physical').yes,1);
assert.equal(cutoff,0.25);
const divine='view_d2d436b051';
assert.equal(m.views.get(divine).name,'Divine Qualities in Creation');
assert.equal(scores[divine].judgments.physical.yes,1);
const corrected=m.tally([['matter-energy','yes'],['only-one-god','no']]).rows.find(r=>r.id===divine);
assert.equal(corrected.score,0.5);
assert.ok(isViable(corrected.score));
assert.equal(by('Catastrophism','physical').no,1);
assert.equal(by('Organic Pantheism','purpose').yes,10);
assert.equal(by('Many-worlds interpretation','rain').no,1);
assert.equal(by('Conscious Simulation','simulation').yes,10);
assert.equal(m.topics.get('one-god').name,'Exactly one God');
assert.equal(m.prompts.get('only-one-god').text,'Do you believe there’s one and only one God?');
assert.match(m.prompts.get('rain').text,/manifest it, dancing for it/);
// The mathematical claim gives a lean, and does not imply an external simulator.
const muh='mathematical-universe';
const mathView=m.views.get(muh);
assert.equal(mathView.name,'Mathematical Universe Hypothesis');
assert.ok(mathView.aliases.includes('Max Tegmark'));
assert.ok(data.terminology.by_id[muh].every(t=>mathView.description.includes(t.term)));
assert.equal(mathView.sources[0].url,sources.tegmark.url);
for (const [key,c] of Object.entries(scores[muh].judgments)) {
  assert.deepEqual([c.yes,c.no],key==='physical'?[0.5,2]:[1,1]);
}
assert.equal(scores[muh].judgments.physical.basis,'inference');
assert.equal(scores[muh].judgments.simulation.basis,'open');
assert.equal(by('It from Bit','physical').yes,0.1);
assert.equal(by('It from Bit','physical').no,10);
const oneNo=[['only-one-god','no']];
const afterNo=m.preview(oneNo,m.prompts.get('matter-energy')).no;
assert.equal(m.tally(oneNo).viable,size-1);
assert.deepEqual([afterNo.out,afterNo.back,afterNo.viable],[4,1,size-4]);
const shadow=model({...data,worldviews:worldviews.map((v,i)=>({...v,name:'anonymous',family:'random'+i,family_id:'changed',afterlife:null}))});
const alternative={...questions[0],id:'another-phrasing'};
const alt=model({...data,questions:[...questions,alternative]});
const h=[[alternative.id,'yes']];
assert.ok(!alt.rank(h).some(t=>t.q.feature_id===alternative.feature_id));
assert.throws(()=>alt.tally([...h,[questions[0].id,'no']]),/only once/);
assert.throws(()=>m.tally([['removed','yes']]));
const id=worldviews[0].id;
const edited=structuredClone(data);
for(const [index,factor] of [0.1,10,0.2].entries()) {
  edited.scores[id].judgments[features[index].id]={yes:factor,no:1,unsure:1,basis:'core'};
}
const demo=model(edited), pick=n=>demo.tally(questions.slice(0,n).map(q=>[q.id,'yes'])).rows[0].score;
assert.equal(pick(1),.1);
assert.equal(pick(2),1);
assert.equal(pick(3),0.2);
assert.ok(!isViable(pick(3)));
// Only one synthetic row moves, so its contribution to the ranking is observable.
const controlled=structuredClone(data);
for(const r of Object.values(controlled.scores))for(const c of Object.values(r.judgments)){
  Object.assign(c,{yes:1,no:1,unsure:1,basis:'open'});
}
for(const [index,yes] of [0.5,0.5,2,0.1].entries()){
  controlled.scores[id].judgments[questions[index].feature_id]={yes,no:1,unsure:1,basis:yes===0.1?'core':'inference'};
}
const trial=model(controlled);
const seq=n=>questions.slice(0,n).map(q=>[q.id,'yes']);
const boundary=trial.tally(seq(2));
assert.equal(boundary.rows[0].score,0.25);
assert.equal(boundary.viable,size-1);
assert.equal(trial.preview(seq(1),questions[1]).yes.out,1);
const below=trial.rank(seq(2));
assert.ok(below.every(q=>q.yes.changed===0&&q.yes.strong===0&&q.yes.out===0));
const recovery=below.find(q=>q.q.id===questions[2].id).yes;
assert.equal(recovery.back,1);
assert.equal(recovery.rows[0].score,0.5);
assert.equal(recovery.viable,size);
assert.equal(trial.rank(seq(3))[0].q.id,questions[3].id);
assert.equal(trial.rank(seq(3))[0].yes.out,1);
let paths=0;
function check(history) {
  if(history.length<questions.length) {
    for (const a of answers) check([...history,[questions[history.length].id,a]]);
    return;
  }
  const t=m.tally(history);
  assert.equal(t.viable,t.rows.filter(row=>row.score>0.25).length);
  assert.deepEqual(t,shadow.tally(history));
  assert.deepEqual(t.rows,m.tally([...history].reverse()).rows);
  for (const row of t.rows) {
    let num=1,den=1;
    history.forEach(([,a],i)=>{
      const v=a==='skip'?1:scores[row.id].judgments[questions[i].feature_id][a];
      if (v===1.25) {num*=5;den*=4;}
      else if (v===0.8) {num*=4;den*=5;}
      else if (v===0) num=0;
      else if(v<1) den*=1/v;
      else num*=v;
    });
    assert.equal(row.score,num/den);
  }
  paths++;
}
check([]);
assert.equal(paths,4096);
const uncertain=m.tally(questions.map(q=>[q.id,'unsure']));
assert.equal(uncertain.viable,size-2);
assert.equal(uncertain.rows.filter(r=>r.score===1).length,78);
for (const [name,key,yes] of [
  ['Modern Deism','one-god',2], ['Divine Qualities in Creation','one-god',5],
  ['Mystical Pantheism','experience',2], ['Purposeful Direction','purpose',2],
  ['Consciousness-Focused','rain',2], ['Nested Realities','simulation',5]
]) {
  const c=by(name,key);
  assert.deepEqual([c.yes,c.unsure],[yes,1]);
}
assert.equal(uncertain.rows.filter(r=>r.score===2.5).length,2);
assert.deepEqual(m.tally(questions.map(q=>[q.id,'skip'])).rows,m.tally().rows);
assert.equal(by('Classical theism','one-god').unsure,0.5);
assert.equal(by('Classical Pantheism','one-god').unsure,0.8);
assert.equal(by('Mystical Agnosticism','one-god').unsure,1.25);
for(const {q,unsure} of m.rank()){
  assert.deepEqual(unsure.rows,m.tally([[q.id,'unsure']]).rows);
  assert.equal(unsure.out,0);
}
const changed=structuredClone(data);
const cell=changed.scores[id].judgments.physical;
cell.unsure=1;
assert.equal(model(changed).tally([['matter-energy','unsure']]).rows[0].score,1);
delete cell.unsure;
assert.throws(()=>model(changed),/Invalid cell/);
console.log('All',paths,'answer patterns passed.',counts,pairs.size,'views with changed scores.');
console.table(m.rank().map(({q,yes:y,no:n})=>({feature:q.feature_id,Yout:y.out,Nout:n.out,Yup:y.up,Nup:n.up,Ychange:y.changed,Nchange:n.changed,Ystrong:y.strong,Nstrong:n.strong})));
// Verify the one-answer bounds directly, including the inclusive cutoff.
let best=0, guarantee=0;
for(const {q,yes,no} of m.rank()){
  assert.equal(yes.viable+yes.out,size);
  assert.equal(no.viable+no.out,size);
  for(const a of [yes,no]){
    assert.equal(a.changed,a.up+a.down);
    assert.ok(a.down>=a.out);
    assert.equal(a.out,a.rows.filter(r=>r.score<=cutoff).length);
  }
  assert.ok(yes.rows.every((r,i)=>r.score>cutoff || no.rows[i].score>cutoff));
  best=Math.max(best,yes.out,no.out);
  guarantee=Math.max(guarantee,Math.min(yes.out,no.out));
}
console.log('Max exits on one answer',best,'best guaranteed exits',guarantee);
