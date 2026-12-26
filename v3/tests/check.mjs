import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model} from '../engine.mjs';

const read = path => JSON.parse(readFileSync(new URL('../'+path, import.meta.url)));
const roster=read('data/worldviews.json'), questions=read('data/questions.json');
const answers=read('tests/answers.json'), ref=read('cosmology-v3-reference.json');
const ids=new Set(roster.map(c=>c.id)), prompts=new Set(questions.map(t=>t.id));
assert.equal(ids.size,roster.length);
assert.equal(prompts.size,questions.length);
assert.deepEqual(new Set(Object.keys(answers)),ids);
assert.equal(ref.reference_variations.length,98);
assert.equal(ref.families.length,25);
for(const v of ref.reference_variations){
 assert.ok(ids.has(v.id));
 for(const route of ref.routes[v.id]){
  let at='1';
  for (const [key,index] of route){
   assert.equal(key,at);
   at=ref.tree[key].opts[index].to;
  }
  assert.equal(at,v.id);
 }
}
for(const [id,row] of Object.entries(answers)){
 for(const [q,a] of Object.entries(row)){
  assert.ok(prompts.has(+q),id);
  assert.ok(['Y','N'].includes(a));
 }
}
const m=model(roster,questions,answers,ref);
const {base,views,qs,initial,follow,choose,branches,evaluate}=m;
for (const q of qs) {
 const mapped=[...q.yes,...q.no];
 assert.equal(mapped.length,new Set(mapped).size);
 assert.ok(mapped.every(id=>ids.has(id)));
 for(const [id,reason] of Object.entries(q.deal_breakers)){
  assert.ok(mapped.includes(id)&&reason.trim());
 }
 const start=initial();
 assert.deepEqual(follow([[q.id,'?']],base).w,start.w);
 for (const a of ['Y','N']){
  const soft=follow([[q.id,a]],base),firm=follow([[q.id,a]],{...base,strict:true});
  views.forEach(({id},i)=>{
   const conflict=(a==='Y'?q.no:q.yes).includes(id);
   assert.equal(soft.w[i],conflict?base.retain:1);
   assert.equal(firm.w[i],conflict&&q.deal_breakers[id]?0:soft.w[i]);
  });
 }
}
const root=choose(initial(),base);
assert.ok(root.every(x=>x.weak<=root[0].weak));
const byId=id=>views.findIndex(c=>c.id===id);
const path=follow([[124,'N'],[122,'Y']],{...base,strict:true});
assert.equal(path.w[byId('ai-divinity')],0);
assert.equal(path.w[byId('ai-practice')],1);
assert.ok(path.hits[byId('ai-practice')]>0);
for(const mode of ['profile','matrix']){
 const rows=views.map(c=>evaluate(c,base,mode));
 console.log(mode,rows.reduce((t,x)=>{t[x.status]=(t[x.status]||0)+1;return t},{}));
 if(process.argv.includes('--list'))console.table(rows.map(r=>({view:r.c.name,mode,answered:r.known,status:r.status,first:r.first||null})));
}
for (const strict of [false,true]){
 const scan=branches({...base,strict});
 assert.equal(scan.complete+scan.stops,scan.nodes+1);
 if(!scan.stops){assert.equal(scan.complete,1024);assert.equal(scan.balanced,252)}
 console.log({strict,paths:scan.complete,balanced:scan.balanced,early:scan.stops,range:[scan.min,scan.max]});
}
console.log('Checked',ids.size,'entries and',prompts.size,'draft questions.');
