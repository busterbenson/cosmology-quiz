import assert from 'node:assert/strict';
import {app} from './cohort.mjs';
import {stars,links,labels} from '../site/stars.mjs';
import {compare} from '../site/atlas.mjs';
assert.deepEqual(stars.map(v=>v.id),app.views.map(v=>v.id));
const columns=[...app.pool.values()].flatMap(q=>q.options.map(o=>q.forms.standard.branches.get(o.id).weights));
assert.equal(columns.length,labels.length);
for(const [i,v] of stars.entries()){
 assert(v.xy.every(x=>x>0&&x<1));
 for(const [j,col] of columns.entries())assert.equal(v.signals[j]??1,col[i]);
 for(const {xy:[x,y]} of stars.slice(i+1))assert(Math.hypot(x-v.xy[0],y-v.xy[1])>.04);
 for(const j of v.near)assert(compare(i,j).shared);
}
for(const [a,b] of links)assert(compare(a,b).shared);
const pair=compare(52,46);
assert.equal(pair.shared.label.topic,'Physical reality');
assert.deepEqual([pair.contrast.a,pair.contrast.b],[.5,5]);
assert.equal(stars[47].near[0],87);
assert.equal(stars[98].near.length,0);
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
