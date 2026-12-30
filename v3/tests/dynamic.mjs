import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const app=interview(data);
const turns=new Set();
for(const code of ['unsure','skip','first']){
 let h=[];
 for(let i=0;i<limit;i++){
  const ranking=app.rank(h,'dynamic');
  const active=ranking.some(r=>r.bonus>0);
  if(active)turns.add(i);
  assert(ranking.every(r=>r.bonus>=0&&r.bonus<=.12));
  if(i<2||i===9||ranking[0].protect)assert(!active);
  const q=app.next(h,'dynamic').q;
  assert.equal(q.id,app.next(h,'dynamic','auto',true,99).q.id);
  if(!active)assert.equal(q.id,app.next(h).q.id);
  h=app.record(h,q,code==='first'?q.options[0].id:code);
 }
}
assert(turns.size>1);
console.log('Dynamic bonus eligible on turns',Array.from(turns,n=>n+1));
