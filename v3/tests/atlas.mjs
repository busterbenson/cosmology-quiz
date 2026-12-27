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
