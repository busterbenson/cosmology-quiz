// Research only. Call the deployed scorer, then adjust individual evidence
// contributions on the current unnormalized, full-repeat configuration.
import {scorer} from '../scoring.mjs';
import {information} from '../information.mjs';
import {limit} from '../../interview.mjs';
export const id={red:'view_03b8587bfe',poem:'view_6972a18ed5',spirit:'view_d6c3b1ef5b',analyst:'view_102148f562',ai:'ai-resonance'};
export function model(app,settings,train){
  const {route,params}=settings;
  if(params.alpha!==0||params.repeat!==1)throw Error('Recheck evidence decomposition');
  const raw=scorer(app),rank=information(app,train),cache=new Map();
  const index=new Map(app.views.map((v,i)=>[v.id,i]));
  const factor=(w,rare,o)=>w<=1?w:w*Math.min(o.cap??Infinity,w**((o.rarity??params.rarity)*rare));
  function score(path,o={}){
    const rows=raw(path,params);
    if(!Object.keys(o).length)return rows;
    const ratios=rows.map(()=>1),pair=[];
    for(const [q,a,,m] of path){
      const {weights}=app.pool.get(q).forms[m].branches.get(a);
      const rare=Math.log((weights.length+1)/(1+weights.filter(x=>x>1).length))/Math.log(weights.length+1);
      weights.forEach((w,i)=>{
        if(w===1||!rows[i].score)return;
        const v=rows[i].id;
        let adjusted=w;
        if(o.empirical&&q==='knowing'&&a==='empirical'&&[id.red,id.spirit].includes(v))adjusted=weights[index.get(id.poem)];
        if(o.directAI&&v===id.ai&&q==='knowing'&&a==='firsthand'&&w>1)adjusted=1;
        if(o.neutral&&a==='unsure')adjusted=1;
        const f=factor(adjusted,rare,o);
        ratios[i]*=f/factor(w,rare,{});
        if(v===id.analyst&&f>1&&((q==='secrets'&&a.split('+').includes('coordinated-deception'))||
            (q==='investigations'&&a.split('+').includes('collusion-lead'))))pair.push(f);
      });
    }
    if(pair.length===2)ratios[index.get(id.analyst)]*=Math.min(...pair)**((o.pair??1)-1);
    // Round changed products to keep mathematical ties together.
    return rows.map((r,i)=>({...r,score:Number((r.score*ratios[i]).toPrecision(10))}));
  }
  function candidates(path){
    const key=JSON.stringify(path);
    if(!cache.has(key))cache.set(key,rank(path,'auto',route.cost,route.match).filter(r=>r.merit>0));
    return cache.get(key);
  }
  // Estimate how often a remaining prompt separates close leaders.
  // Skips and uncertainty contribute zero. Use training answers only.
  const frequencies=new Map();
  function distinguish(q,leaders){
    if(!frequencies.has(q.id)){
      const freq=new Map();
      for(const {answers} of train){
        const a=answers[q.id];
        if(!['unsure','skip'].includes(a))freq.set(a,(freq.get(a)??0)+1/train.length);
      }
      frequencies.set(q.id,freq);
    }
    let gain=0;
    for(const [a,p] of frequencies.get(q.id)){
      const {weights}=q.branches.get(a);
      const x=leaders.map(r=>Math.log2(Math.max(.1,weights[index.get(r.id)])));
      let d=0;
      for(let i=1;i<x.length;i++)for(let j=0;j<i;j++)d+=Math.min(3,Math.abs(x[i]-x[j]));
      gain+=p*d;
    }
    return gain/(1+route.cost*Math.max(0,q.options.length-2));
  }
  // Reward a prompt for covering an as-yet untested profile, in proportion
  // to how much of its positive evidence this particular prompt can supply.
  const support=new Map(),total=app.views.map(()=>0);
  for(const [key,q] of app.pool){
    const peak=app.views.map((_,i)=>Math.log2(Math.max(1,...[...q.forms.standard.branches.values()]
      .filter(b=>b.code!=='unsure'&&b.code!=='skip').map(b=>b.weights[i]))));
    support.set(key,peak);
    peak.forEach((x,i)=>total[i]+=x);
  }
  function next(path,o={}){
    if(path.length>=limit)return;
    const candidatesNow=candidates(path);
    const qs=candidatesNow.map(r=>r.q);
    if(o.cover&&path.length>=limit-o.cover&&qs.length){
      const seen=app.views.map((_,i)=>path.some(([k,a])=>a!=='skip'&&a!=='unsure'&&support.get(k)[i]>0));
      const gains=qs.map(q=>support.get(q.id).reduce((s,x,i)=>s+(seen[i]||!x?0:x/total[i]),0));
      const max=Math.max(...gains);
      const utility=candidatesNow.map(({merit},i)=>merit/candidatesNow[0].merit+(max?gains[i]/max:0));
      return qs[utility.indexOf(Math.max(...utility))];
    }
    if(!o.final||path.length!==limit-1)return qs[0];
    const ranked=score(path,o).filter(r=>r.score>1).sort((a,b)=>b.score-a.score);
    const leaders=ranked.filter(r=>r.score>=ranked[0].score/1.1);
    if(leaders.length<2)return qs[0];
    let best=qs[0],high=0;
    for(const q of qs){
      const gain=distinguish(q,leaders);
      if(gain>high){best=q;high=gain;}
    }
    return best;
  }
  function play(answers,o={},missing='skip'){
    let path=[],q;
    while((q=next(path,o)))path=app.record(path,q,answers[q.id]??missing);
    return path;
  }
  return {play,score,next};
}
