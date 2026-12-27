import {readFileSync} from 'node:fs';
import {model,isViable} from '../engine.mjs';
import assert from 'node:assert/strict';
const read=k=> JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
const data=Object.fromEntries(['worldviews','questions','features','scores'].map(k=>[k,read(k)]));
const m=model(data);
const qs=data.questions.map(q=>q.id);
const ans=['yes','no'];
const summary=(first,afterYes,afterNo)=>{
  const branches=ans.flatMap(a=>ans.map(b=>{
    const second=a==='yes'?afterYes:afterNo;
    const old=m.tally([[first,a]]);
    const result=m.tally([[first,a],[second,b]]);
    const out=result.rows.filter(r=>!isViable(r.score));
    return {out:out.length, moved:result.rows.filter(r=>r.score!==1).length,
      back:old.rows.filter((r,i)=>!isViable(r.score)&&isViable(result.rows[i].score)).length};
  }));
  const lost=branches.map(r=>r.out);
  const floor=Math.min(...lost), ceiling=Math.max(...lost);
  return {first,afterYes,afterNo,YY:lost[0],YN:lost[1],NY:lost[2],NN:lost[3],floor,ceiling,
    mean:lost.reduce((a,b)=>a+b)/4,minMoved:Math.min(...branches.map(r=>r.moved)),
    back:branches.reduce((n,r)=>n+r.back,0)};
};
const rank=(a,b)=>b.floor-a.floor||b.mean-a.mean||b.minMoved-a.minMoved;
const fixed=[],adaptive=[];
for (const [i,first] of qs.entries()){
  const remaining=qs.filter(k=>m.prompts.get(k).feature_id!==m.prompts.get(first).feature_id);
  for(const second of remaining) {
    if(qs.indexOf(second)>i) fixed.push(summary(first,second,second));
    for(const third of remaining)adaptive.push(summary(first,second,third));
  }
}
assert.equal(fixed.length,15);assert.equal(adaptive.length,150);
console.log('Fixed pairs');console.table(fixed.sort(rank));
console.log('Best adaptive choices by first question');adaptive.sort(rank);
console.table(qs.map(q=>adaptive.find(a=>a.first===q)).sort(rank));
for (const item of fixed){
  const flip=summary(item.afterYes,item.first,item.first);
  assert.deepEqual([item.YY,item.YN,item.NY,item.NN],[flip.YY,flip.NY,flip.YN,flip.NN]);
}
assert.ok(adaptive[0].floor>=fixed[0].floor);
