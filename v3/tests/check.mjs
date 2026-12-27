import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {model, answers, cutoff} from '../engine.mjs';
const read = name => JSON.parse(readFileSync(new URL('../data/'+name+'.json',import.meta.url)));
const data = Object.fromEntries(['worldviews','questions','features','scores','sources','terminology'].map(n=>[n,read(n)]));
const {worldviews,questions,features,scores,sources}=data;
const m=model(data);
assert.equal(m.views.size,106);
assert.equal(worldviews.filter(w=>w.status==='proposal').length,8);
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
    if ([c.yes,c.no].some(v=>v===10||v<cutoff)) assert.equal(c.basis,'core');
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
assert.equal(by('Catastrophism','physical').no,1);
assert.equal(by('Organic Pantheism','purpose').yes,10);
assert.equal(by('Many-worlds interpretation','rain').no,1);
assert.equal(by('Conscious Simulation','simulation').yes,10);
assert.equal(m.topics.get('one-god').name,'Exactly one God');
assert.equal(m.prompts.get('only-one-god').text,'Do you believe there’s one and only one God?');
assert.match(m.prompts.get('rain').text,/manifest it, dancing for it/);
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
  edited.scores[id].judgments[features[index].id]={yes:factor,no:1,basis:'core'};
}
const demo=model(edited), pick=n=>demo.tally(questions.slice(0,n).map(q=>[q.id,'yes'])).rows[0].score;
assert.equal(pick(1),.1);
assert.equal(pick(2),1);
assert.equal(pick(3),cutoff);
let paths=0;
function check(history) {
  if(history.length<questions.length) {
    for (const a of answers) check([...history,[questions[history.length].id,a]]);
    return;
  }
  const t=m.tally(history);
  assert.deepEqual(t,shadow.tally(history));
  assert.deepEqual(t.rows,m.tally([...history].reverse()).rows);
  for (const row of t.rows) {
    let num=1,den=1;
    history.forEach(([,a],i)=>{
      const v=a==='unsure'?1:scores[row.id].judgments[questions[i].feature_id][a];
      if (v===0) num=0;
      else if(v<1) den*=1/v;
      else num*=v;
    });
    assert.equal(row.score,num/den);
  }
  paths++;
}
check([]);
assert.equal(paths,729);
assert.equal(m.tally(questions.map(q=>[q.id,'unsure'])).viable,106);
console.log('All',paths,'answer patterns passed.',counts,pairs.size,'views with changed scores.');
console.table(m.rank().map(({q,yes:y,no:n})=>({feature:q.feature_id,Yout:y.out,Nout:n.out,Yup:y.up,Nup:n.up,Ychange:y.changed,Nchange:n.changed,Ystrong:y.strong,Nstrong:n.strong})));
// Verify the one-answer bounds directly, including strict inequality at 0.2.
let best=0, guarantee=0;
for(const {q,yes,no} of m.rank()){
  assert.equal(yes.viable+yes.out,106);
  assert.equal(no.viable+no.out,106);
  for(const a of [yes,no]){
    assert.equal(a.changed,a.up+a.down);
    assert.ok(a.down>=a.out);
    assert.equal(a.out,a.rows.filter(r=>r.score<cutoff).length);
  }
  assert.ok(yes.rows.every((r,i)=>r.score>=cutoff || no.rows[i].score>=cutoff));
  best=Math.max(best,yes.out,no.out);
  guarantee=Math.max(guarantee,Math.min(yes.out,no.out));
}
console.log('Max exits on one answer',best,'best guaranteed exits',guarantee);
