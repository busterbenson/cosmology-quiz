import {app,sets} from './cohort.mjs';
import {information} from '../experiment/information.mjs';
import {scorer,defaults} from '../experiment/scoring.mjs';
import {evaluate,summary} from '../experiment/metrics.mjs';
import {limit} from '../interview.mjs';
const info=information(app,sets.train),score=scorer(app);
function replay(people,route){
  const cache=new Map();
  return people.map(p=>{
    const h=[];
    while(h.length<limit){
      const key=JSON.stringify(h);
      if(!cache.has(key))cache.set(key,typeof route==='string'?app.next(h,route)?.q:
        info(h,'auto',route.cost,route.match).find(r=>r.merit>0)?.q);
      const q=cache.get(key);
      if(!q)break;
      const code=p.answers[q.id];
      h.push([q.id,code,['skip','unsure'].includes(code)?null:p.cue,q.mode]);
    }
    return {h,labels:p.labels};
  });
}
function measure(paths,params,turns=limit){
  const m=summary(paths.map(({h,labels})=>{
    const path=h.slice(0,turns);
    const rows=params?score(path,params):app.tally(path).rows;
    return {labels,...evaluate(rows,labels)};
  }));
  return {...m,objective:(m.ndcg+m.macro)/2};
}
const standard={cost:.25,match:3};
const grid=[];
for(const alpha of [0,.25,.5,.75,1])for(const repeat of [0,.5,1])
  for(const rarity of [0,.5])grid.push({alpha,repeat,rarity});
const routes=['adaptive','dynamic',standard,{cost:0,match:3},{cost:.5,match:3},{cost:.25,match:6}];
const candidates=[];
for(const route of routes){
  const paths=replay(sets.validation,route);
  for(const params of grid){
    const {objective}=measure(paths,params);
    candidates.push({route,params,objective});
  }
  console.error('Validated',route);
}
candidates.sort((a,b)=>b.objective-a.objective);
const best=candidates[0],bestInfo=candidates.find(c=>typeof c.route!=='string');
console.error('Locked',best,bestInfo);
const holdout=new Map();
const pct=x=>(100*x).toFixed(2);
const lines=['# Multi-label benchmark','',
  'Run `node v3/tests/optimize.mjs`. Same 33 prompts and ten turns for each comparison. Each scenario has two intended matches. A primary match earns twice the gain of a secondary in NDCG. Equal scores share rank credit. Scores at or below 1 do not fill unused slots. P@5 divides by five even with two labels, so its ceiling is 40%. Macro recall gives each profile equal weight. All columns are percentages.','',
  'Training / validation / test sizes: '+Object.values(sets).map(s=>s.length).join(' / ')+'. Validation selects the maximum mean of macro recall and NDCG@5 over '+candidates.length+' configurations. Test results never select parameters.','',
  '| Test condition | P@5 | Recall@5 | Macro recall@5 | NDCG@5 | NDCG after five turns |',
  '|---|---:|---:|---:|---:|---:|'];
const results=[];
function report(name,route,params){
  const key=JSON.stringify(route);
  if(!holdout.has(key))holdout.set(key,replay(sets.test,route));
  const paths=holdout.get(key),m=measure(paths,params);
  results.push(m);
  lines.push('| '+[name,...[m.precision,m.recall,m.macro,m.ndcg,measure(paths,params,5).ndcg].map(pct)].join(' | ')+' |');
}
report('Original adaptive','adaptive');
report('Dynamic bonus','dynamic');
report('Log only','adaptive',{alpha:0,repeat:1,rarity:0});
report('Normalize','adaptive',{...defaults,repeat:1});
report('Discount overlaps','adaptive',defaults);
report('Information gain',standard,defaults);
report('Information gain with original scores',standard);
report('Rarity only','adaptive',{alpha:0,repeat:1,rarity:.5});
report('Tuned information gain',bestInfo.route,bestInfo.params);
report('Validation winner',best.route,best.params);
lines.push('','## Validation leaders','','| Router | Parameters | Validation objective |','|---|---|---:|');
for(const route of routes){
  const c=candidates.find(c=>c.route===route);
  lines.push('| '+[JSON.stringify(route),JSON.stringify(c.params),pct(c.objective)].join(' | ')+' |');
}
lines.push('','Selected configuration: `'+JSON.stringify(best)+'`.','','## Recall by dimension and profile','','Overlapping dimensions count a label once per applicable dimension. Small per-profile samples are diagnostic only.','','| Dimension or profile | Original | Selected |','|---|---:|---:|');
for(const key of ['byFacet','byProfile'])for(const id of Object.keys(results[0][key]).sort()){
  const v=app.views.find(v=>v.id===id);
  lines.push('| '+[v?v.name+' ('+v.family+')':id,pct(results[0][key][id]),pct(results.at(-1)[key][id])].join(' | ')+' |');
}
console.log(lines.join('\n'));
