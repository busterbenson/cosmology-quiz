// How many entries cannot fall below the cutoff even with every mapping in conflict?
// This lower bound holds over every ordering, including paths with skips.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model} from '../engine.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path, import.meta.url)));
const m = model(read('data/worldviews.json'), read('data/questions.json'),
                read('tests/answers.json'), read('cosmology-v3-reference.json'));
const options = {...m.base,strict:true};

const coverage = m.views.map(c => {
  const known = m.qs.filter(q=>q.yes.includes(c.id)||q.no.includes(c.id));
  const veto = known.some(q=>q.deal_breakers[c.id]);
  const floor = veto ? 0 : options.retain**known.length;
  return {name:c.name, known:known.length, veto, floor};
});
const always = coverage.filter(c=>c.floor>=options.cut);
console.log('Mapped pairs',coverage.reduce((n,c)=>n+c.known,0),'of',m.views.length*m.qs.length);
console.log('Guaranteed viable even with strict rules and all prompts asked',always.length);
if(process.argv.includes('--list')) console.table(always);

// A scheduling experiment only. Q120 tests ongoing dependence. Q108 tests
// deliberate creation. A Yes to one need not imply a Yes to the other.
// Omit the follow-up after Yes without inventing a second answer or match.
function simulate(policy) {
  const counts=[], shortlists=[];
  let early=0;
  function walk(s, path) {
    if (path.length === 10) {
      counts.push(m.viable(s,options));
      shortlists.push(m.views.filter(c=>{
        const r=m.rank(s,options,c.row);
        return r.alive && r.h>0 && r.hi<=5;
      }).length);
      return;
    }
    let id;
    if (policy!=='automatic' && !path.length) id=120;
    else if (policy!=='automatic' && path.length===1 &&
             (policy==='always follow up' || path[0]==='N')) id=108;
    else {
      const skip=policy==='follow up only after No' && path[0]==='Y';
      const list=m.choose(s,options).filter(x=>!(skip && x.t.id===108));
      if (!m.ready(s,options,list)) {early++;return}
      id=list[0].t.id;
    }
    assert.ok(!s.used.includes(id));
    for (const answer of ['Y','N']) walk(m.update(s,id,answer,options),path+answer);
  }
  walk(m.initial(),'');
  if (!early) assert.equal(counts.length,1024);
  assert.ok(counts.every(n=>n>=always.length));
  return {policy,complete:counts.length,early,
    min:counts.length?Math.min(...counts):null,
    mean:counts.length?+(counts.reduce((a,b)=>a+b,0)/counts.length).toFixed(2):null,
    max:counts.length?Math.max(...counts):null,
    fiveWithNoBoundaryTie:shortlists.filter(n=>n===5).length};
}
if(m.lookup[120] && m.lookup[108]){
  console.log('Strict rules. All complete binary paths count equally. The last column measures rank separation only.');
  console.table(['automatic','always follow up','follow up only after No'].map(simulate));
}
