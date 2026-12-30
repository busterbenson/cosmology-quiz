import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
import {withCoverage} from '../coverage.mjs';
import {population,vocabulary} from '../experiment/population.mjs';
export const app=interview(withCoverage(data));
export const sets=population(vocabulary(app));
const seen=new Map();
for(const [split,people] of Object.entries(sets)){
  assert.equal(new Set(people.map(p=>p.labels[0].id)).size,107);
  for(const p of people){
    assert.equal(seen.get(p.group)??split,split);
    seen.set(p.group,split);
    for(const [k,v] of Object.entries(p.answers))assert(app.pool.get(k).branches.has(v),k+' '+v);
  }
}
