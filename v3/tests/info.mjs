import assert from 'node:assert/strict';
import {app,sets} from './cohort.mjs';
import {information} from '../experiment/information.mjs';
const rank=information(app,sets.train);
const first=rank([])[0];
const after=rank([[first.q.id,'skip']]);
assert(!after.some(r=>r.q.id===first.q.id));
assert.equal(after[0].gain,rank([])[1].gain);
const sample=sets.train.slice(0,2).map((p,i)=>({...p,labels:[{id:app.views[i].id}],
 answers:Object.fromEntries([...app.pool.keys()].map(k=>[k,k==='god-belief'?(i?'one':'plural'):'skip']))}));
const test=information(app,sample)([]);
assert.equal(test[0].gain,2);
assert.equal(test[1].gain,0);
assert.equal(information(app,[sample[0],sample[0]])([])[0].gain,0);
console.log(first.q.id,first.gain);
