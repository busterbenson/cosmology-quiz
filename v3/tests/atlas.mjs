import assert from 'node:assert/strict';
import {app} from './cohort.mjs';
import {stars,links,labels,groups,paths} from '../site/stars.mjs';
import {compare,relationship} from '../site/atlas.mjs';
assert.deepEqual(stars.map(v=>v.id),app.views.map(v=>v.id));
const columns=[...app.pool.values()].flatMap(q=>q.options.map(o=>q.forms.standard.branches.get(o.id).weights));
assert.equal(columns.length,labels.length);
for(const [i,v] of stars.entries()){
 assert(v.xy.every(x=>x>0&&x<1));
 for(const [j,col] of columns.entries())assert.equal(v.signals[j]??1,col[i]);
 for(const {xy:[x,y]} of stars.slice(i+1))assert(Math.hypot(x-v.xy[0],y-v.xy[1])>.04);
 for(const j of v.near){
   const {topics,path}=relationship(i,j);
   assert(i!==j&&(compare(i,j).shared||topics.length||path));
 }
}
import {layouts} from '../site/layouts.mjs';
assert.equal(new Set(Object.values(groups).flat()).size,107);
assert.equal(new Set(paths.map(([i,j])=>[i,j].sort().join())).size,paths.length);
for(const [i,j,q] of paths)assert(stars[i]&&stars[j]&&i!==j&&q.endsWith('?'));
for(const [name,map] of Object.entries({...layouts,Blend:{xy:stars.map(v=>v.xy),links}})){
 assert.equal(map.xy.length,stars.length);
 const seen=new Set();
 for(const [a,b,k] of map.links){
  assert(a<b&&!seen.has(a+','+b));
  seen.add(a+','+b);
  assert([0,1,2].includes(k));
  const {topics,path}=relationship(a,b);
  assert(k===0?compare(a,b).shared:k===1?topics.length:path);
  assert(Math.hypot(...map.xy[a].map((v,i)=>v-map.xy[b][i]))<=.16);
 }
 for(const [i,[x,y]] of map.xy.entries()){
  assert(x>0&&x<1&&y>0&&y<1);
  for(const [a,b] of map.xy.slice(i+1))assert(Math.hypot(a-x,b-y)>.04);
 }
}
const pair=compare(52,46);
assert.equal(pair.shared.label.topic,'Physical reality');
assert.deepEqual([pair.contrast.a,pair.contrast.b],[.5,5]);
assert(stars[47].near.includes(87));
assert.equal(new Set(links.flatMap(([a,b])=>[a,b])).size,107);
assert(!compare(98,100).shared);
assert.equal(relationship(100,98).via[1],99);
assert(links.some(([a,b,k])=>a===98&&b===100&&k===1));
assert(links.some(([a,b,k])=>a===99&&b===100&&k===2));
assert(links.some(([a,b,k])=>a===98&&b===99&&k===2));
console.log(stars.length,'positions and',links.length,'links verified');
import {light,encodeLight,decodeLight,affinity} from '../site/affinity.mjs';
const values=[0,.01,.25,.8,1,1.25,4,16,64,160];
const rows=stars.map((s,i)=>({id:s.id,score:values[i%values.length]}));
const pattern=encodeLight(rows);
assert.equal(pattern.length,107);
assert.equal(pattern,encodeLight(rows.reverse()));
const levels=decodeLight(pattern);
assert.equal(Object.keys(levels).length,107);
for(const r of rows)assert.equal(levels[r.id],light(r.score));
assert.deepEqual(values.map(light),values.map(light).sort((a,b)=>a-b));
assert.equal(affinity(light(1)),'No net change');
assert.equal(decodeLight('abc'),null);
console.log('All 107 levels round-trip and stay ordered');
import {cutoff} from '../engine.mjs';
import {appearance} from '../site/atlas.mjs';
import {clusters} from '../site/patterns.mjs';
assert.equal(light(cutoff),12);
assert.equal(light(cutoff+.00001),13);
assert.equal(appearance(light(20)).blue,false);
assert.equal(appearance(light(120)).blue,true);
assert.equal(clusters(null).length,0);
for(const {key,members} of clusters(levels)){
 assert(members.length>=2);
 for(const s of members)assert(s.signals[key]>1&&levels[s.id]>=20);
}
