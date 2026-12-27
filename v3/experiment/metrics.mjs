import {dimensions} from './dimensions.mjs';
const discount=k=>1/Math.log2(k+2);
// Expected credit under uniform permutations within exact ties. Suppress
// unsupported suggestions. Each missing slot earns zero precision credit.
export function evaluate(rows,labels,k=5){
  const ranked=rows.filter(r=>r.score>1).sort((a,b)=>b.score-a.score);
  const credit=new Map(),ideal=labels.map(x=>x.grade).sort((a,b)=>b-a);
  const denom=ideal.slice(0,k).reduce((s,x,j)=>s+x*discount(j),0);
  let hits=0,gain=0;
  for(let j=0;j<ranked.length&&j<k;){
    let end=j+1;
    while(end<ranked.length&&ranked[j].score===ranked[end].score)end++;
    let d=0;
    for(let i=j;i<Math.min(k,end);i++)d+=discount(i);
    for(const {id,grade} of labels){
      if(ranked.slice(j,end).some(r=>r.id===id)){
        const p=(Math.min(end,k)-j)/(end-j);
        hits+=p;credit.set(id,p);gain+=d*grade/(end-j);
      }
    }
    j=end;
  }
  return {precision:hits/k,recall:hits/labels.length,ndcg:gain/denom,credit};
}
export function summary(results){
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const profiles={},facets={};
  for(const {labels,credit} of results)for(const {id} of labels){
    const x=credit.get(id)??0;
    (profiles[id]??=[]).push(x);
    for(const f of dimensions[id])(facets[f]??=[]).push(x);
  }
  const byProfile=Object.fromEntries(Object.entries(profiles).map(([id,a])=>[id,mean(a)]));
  const byFacet=Object.fromEntries(Object.entries(facets).map(([id,a])=>[id,mean(a)]));
  return {precision:mean(results.map(r=>r.precision)),recall:mean(results.map(r=>r.recall)),
    ndcg:mean(results.map(r=>r.ndcg)),macro:mean(Object.values(byProfile)),byProfile,byFacet};
}
