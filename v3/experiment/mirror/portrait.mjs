// Standalone diagnostic. Never feed the portrait back into the global score.
import {dimensions} from '../dimensions.mjs';
const prompts={
 reality:'physical-reality foundations ask-independence ask-math-identity ask-opposites selfhood',
 mind:'quantum-mind ask-stone-experience ask-natural-persons selfhood ask-machine-feeling',
 knowing:'knowing inquiry ask-permanent-limits ask-prediction',
 divinity:'god-belief ask-sacred-nature divine-ai',
 structure:'worlds why ask-spacetime ask-fine-tuning',
 practice:'drought practice life-force ask-natural-spirituality ask-spirit-messages ask-awakening ask-ai-practice selfhood',
 history:'visitors secrets investigations ask-earth-age ask-earth-shape',
 technology:'divine-ai selfhood ask-ai-practice ask-machine-feeling'
};
const follow={
 'god-belief':'If you stopped using the word “God,” what part of the question would still matter to you?',
 why:'Would knowing how the universe began settle why it exists for you?',
 'physical-reality':'What would convince you that consciousness came first?',
 worlds:'What would count as evidence for another universe?'
};
export function mirror(app,path,score){
  const answered=path.filter(([,a])=>!['skip','unsure'].includes(a));
  const branch=([q,a,,m])=>app.pool.get(q).forms[m].branches.get(a);
  const parts={};
  for(const [key,ids] of Object.entries(prompts)){
    const steps=answered.filter(([q])=>ids.split(' ').includes(q));
    if(!steps.length)continue;
    const local=score(steps);
    const eligible=local.flatMap(({id,score},i)=>{
      if(!dimensions[id].includes(key)||score<=1)return [];
      const evidence=steps.filter(step=>branch(step).weights[i]>1).map(s=>s[0]);
      return [{id,score,evidence}];
    }).sort((a,b)=>b.score-a.score);
    const first=eligible.filter(r=>r.score===eligible[0].score);
    parts[key]={first,answers:steps.map(s=>branch(s).label)};
  }
  // "Biggest" means most consequential to the shortlist, not most
  // emotionally important. Count pairs whose relative support could change.
  const ranked=score(answered).map((r,i)=>({...r,i})).filter(r=>r.score>1).sort((a,b)=>b.score-a.score);
  const top=ranked.filter((r,i)=>i<5||r.score===ranked[4]?.score);
  const open=path.filter(([,a])=>a==='unsure').map(([q,,,m])=>{
    const form=app.pool.get(q).forms[m];
    const answers=[...form.branches.values()].filter(b=>!['skip','unsure'].includes(b.code));
    let split=0;
    for(const a of top)for(const b of top)if(a.i<b.i&&answers.some(o=>o.weights[a.i]!==o.weights[b.i]))split++;
    return {id:q,split,question:follow[q]??form.text};
  }).sort((a,b)=>b.split-a.split);
  return {parts,open,biggest:open[0]?.split>0&&open[0].split!==(open[1]?.split??0)?open[0]:null};
}
