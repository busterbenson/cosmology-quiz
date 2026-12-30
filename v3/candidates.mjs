import {cutoff,isViable} from './engine.mjs';

// Store explicit decisions by permanent ID. Silence cannot move a score.
export function includeCandidates(base, candidates) {
  const data=structuredClone(base);
  for(const {feature:f,question:q,judgments} of candidates) {
    if(f.status!=='candidate'||q.status!=='candidate'||q.feature_id!==f.id)
      throw Error('Invalid candidate '+f.id);
    for(const id of Object.keys(judgments))
      if(!Object.hasOwn(data.scores,id)) throw Error('Unknown worldview '+id);
    data.features.push(f);
    data.questions.push(q);
    for(const [id,row] of Object.entries(data.scores)){
      const c=judgments[id]??{yes:1,no:1,unsure:1,basis:'missing',why:null};
      row.judgments[f.id]={...c,refs:c.refs??[]};
    }
  }
  return data;
}

const vector=c=>[c.yes,c.no,c.unsure];
const round=n=>Number(n.toPrecision(13));
export function bounds(row,keys){
  let low=1, high=1;
  for(const key of new Set(keys)){
    const v=vector(row.judgments[key]);
    low*=Math.min(1,...v);
    high*=Math.max(1,...v);
  }
  return {low:round(low),high:round(high)};
}
export const covered=({low,high})=>low<=cutoff && high>=4;
export function coverage(data){
  const keys=data.features.map(f=>f.id);
  const rows=Object.values(data.scores);
  const ranges=rows.map(r=>bounds(r,keys));
  return {both:ranges.filter(covered).length,low:ranges.filter(r=>r.low<=cutoff).length,
    high:ranges.filter(r=>r.high>=4).length,
    patterns:new Set(rows.map(r=>keys.flatMap(k=>vector(r.judgments[k])).join())).size};
}

// Compare each proposal to the six reviewed features. For an existing feature,
// remove it first. These data-design measures do not depend on interview history.
export function contribution(data,key){
  const keys=data.features.filter(f=>f.status!=='candidate'&&f.id!==key).map(f=>f.id);
  const groups=new Map(),gaps=new Set();
  let low=0,high=0,splits=0;
  for(const [id,row] of Object.entries(data.scores)){
    const before=bounds(row,keys),after=bounds(row,[...keys,key]);
    if(!covered(before)&&covered(after))gaps.add(id);
    if(before.low>cutoff&&after.low<=cutoff)low++;
    if(before.high<4&&after.high>=4)high++;
    const sig=keys.flatMap(k=>vector(row.judgments[k])).join();
    const bins=groups.get(sig)??new Map();
    const out=vector(row.judgments[key]).join();
    for(const [other,count] of bins)if(other!==out)splits+=count;
    bins.set(out,(bins.get(out)||0)+1);
    groups.set(sig,bins);
  }
  return {gaps,low,high,splits};
}

// Which viable pairs get different multipliers even on the less informative
// of Yes and No? Count each pair once per branch.
export function separation(scores,now,key){
  const rows=now.rows.filter(r=>isViable(r.score)).map(r=>scores[r.id].judgments[key]);
  const pairs=a=>{
    let count=0;
    const bins=new Map();
    rows.forEach((c,i)=>{
      const n=bins.get(c[a])||0;
      count+=i-n;
      bins.set(c[a],n+1);
    });
    return count;
  };
  return Math.min(pairs('yes'),pairs('no'));
}
