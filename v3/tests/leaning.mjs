import {app,sets} from './cohort.mjs';
import {information} from '../experiment/information.mjs';
import {scorer} from '../experiment/scoring.mjs';
import {evaluate,summary} from '../experiment/metrics.mjs';
import config from '../experiment/selected.json' with {type:'json'};
import assert from 'node:assert/strict';
const trial={...config.params,leaning:.5};
const score=scorer(app),rank=information(app,sets.train);
const answers=[['drought','intention-rain','leaning','standard']];
answers.push(['physical-reality','mind','confident','standard']);
const solo=score(answers.slice(1),config.params);
const base=score(answers,{...config.params,leaning:1});
score(answers,trial).forEach((r,i)=>assert(Math.abs(r.score**2-base[i].score*solo[i].score)<1e-7));
const cohort=sets.test.filter(p=>p.cue==='leaning');
const results=[[],[],[]];
const mixed=[[],[]];
for(const p of cohort){
 let h=[];
 for(let i=0;i<10;i++){
  const q=rank(h,'auto',config.route.cost,config.route.match).find(x=>x.merit>0)?.q;
  if(!q)break;
  h=app.record(h,q,p.answers[q.id]??'skip',p.cue);
 }
 for(const i of [0,1,2])results[i].push({...evaluate(score(h,{...config.params,leaning:i ? .5 : 1,allLeaning:i===1}),p.labels),labels:p.labels});
 const varied=h.map(([k,a,c,m],j)=>[k,a,c&&j%2?"confident":c,m]);
 for(const i of [0,1])mixed[i].push({...evaluate(score(varied,{...config.params,leaning:i ? .5 : 1}),p.labels),labels:p.labels});
}
for(const [i,group] of [...results,...mixed].entries()){
 console.log(["Original","Soften all leaning","Only soften mixed paths","Alternating cues baseline","Alternating cues softened"][i]);
 const {ndcg,recall}=summary(group);console.log({n:group.length,ndcg,recall});
}
