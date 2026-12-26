import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model} from '../engine.mjs';
import {measure,featureSplits,auditPaths} from '../splits.mjs';

const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const index=read('data/feature-index.json');
const m=model(read('data/worldviews.json'),read('data/questions.json'),
              read('tests/answers.json'),read('cosmology-v3-reference.json'));
const six='++++++------';
const sample=(w,effects=six)=>measure({w},m.base,effects);
assert.equal(sample(Array(12).fill(1)).score,.5);
assert.equal(sample(Array(106).fill(1)).score,6/106);
assert.equal(sample([...Array(12).fill(1),...Array(94).fill(.49)]).score,.5);
assert.equal(sample([...Array(6).fill(1),...Array(6).fill(.5)]).score,3/9);
assert.equal(sample(Array(12).fill(1),'++++++......').score,0);
assert.equal(sample(Array(12).fill(0)).score,0);

const features=featureSplits(m,index,m.initial(),m.base);
console.table(features.slice(0,6).map(({key,no,yes,unmapped})=>({key,required:no,opposed:yes,unmapped})));
for (const strict of [false,true]) {
  const o={...m.base,strict};
  const {nodes,rows}=auditPaths(m,o);
  assert.equal(nodes,m.branches(o).nodes);
  assert.equal(rows.reduce((sum,r)=>sum+r.picks,0),nodes);
  for(const row of rows){
    if(!row.best)continue;
    const {path,score,yes,no,count}=row.best;
    const s=m.follow(path,o);
    assert.ok(!s.used.includes(row.t.id));
    assert.equal(count,m.viable(s,o));
    assert.equal(measure(s,o,row.t.effects).score,score);
    assert.ok(score<=.5&&score>=0&&yes+no<=count);
    for(const [a,expected] of [['Y',yes],['N',no]]){
      const next=m.update(s,row.t.id,a,o);
      assert.equal(s.w.filter((w,i)=>w>=o.cut&&next.w[i]<w).length,expected);
    }
  }
  console.log({strict,nodes,atQuarter:rows.filter(r=>r.best?.score>=.25).length});
  console.table(rows.slice(0,6).map(({t,best:b})=>({
    id:t.id,step:b.path.length+1,path:b.path.map(x=>x[1]).join(''),
    yes:b.yes,no:b.no,remaining:b.count,score:+(100*b.score).toFixed(2)
  })));
}

import {plans} from '../splits.mjs';
for(const strict of [false,true]){
  const o={...m.base,strict};
  const results=plans(m,m.initial(),o);
  let all=0, best=-Infinity;
  for(const r of results){
    for(const a of r.branches[0])for(const b of r.branches[1]){
      assert.ok(a.t.id!==r.t.id && b.t.id!==r.t.id);
      const worst=m.views.length-Math.max(...[...a.outcomes,...b.outcomes].map(v=>v.total));
      best=Math.max(best,worst);
      all++;
    }
  }
  assert.equal(all,m.qs.length*(m.qs.length-1)**2);
  assert.ok(Math.abs(best-results[0].floor)<1e-9);
  console.log({strict,all,best});
  console.table(results.slice(0,5).map(r=>({id:r.t.id,first:r.immediate,minLoss:r.floor,
    yes:r.branches[0].slice(0,3).map(c=>c.t.id).join(', '),
    no:r.branches[1].slice(0,3).map(c=>c.t.id).join(', ')})));
}

import {writtenOpener} from '../splits.mjs';
const ref=read('cosmology-v3-reference.json');
const {sets,splits,count}=writtenOpener(ref);
assert.equal(count,ref.reference_variations.length);
assert.equal(splits.length,2**(sets.length-1)-1);
sets.forEach((set,i)=>assert.equal(set.size,ref.tree[1].opts[i].count));
for(const x of splits)assert.equal(x.left+x.right-x.shared,count);
console.log('Best binary grouping of the written V2 options',splits[0]);

import {routeGroups} from '../splits.mjs';
const variants=routeGroups(sets);
for(const [n,expected] of [[2,15],[3,25],[4,10],[5,1]]){
  const alternatives=variants.filter(x=>x.groups.length===n);
  assert.equal(alternatives.length,expected);
  console.log(n,'choices, smallest possible largest branch',alternatives[0].max);
}
