// Input is only the public question vocabulary, never scores or correct ranks.
import {personas} from '../tests/personas.mjs';
import {backgrounds,contexts} from '../tests/backgrounds.mjs';
import {dimensions} from './dimensions.mjs';
export function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function population(questions){
  const rand=random(714253),pick=a=>a[Math.floor(rand()*a.length)];
  const ids=Object.keys(personas).sort(),qids=Object.keys(questions).sort();
  function parse(str){
    const result={};
    for(const token of str.split(' ').filter(Boolean)){
      let [id,code]=token.split(':');
      if(/^[+-]/.test(token)){
        code=token[0]==='+'?'yes':'no';
        id=token.slice(1);
        if(!questions[id])id='ask-'+id;
      }else if(!code){
        code=token;
        id=qids.find(k=>questions[k].options.includes(code.split('+')[0]));
      }
      if(!questions[id])throw Error(token);
      result[id]=code.includes('+')?questions[id].options.filter(x=>code.split('+').includes(x)).join('+'):code;
    }
    return result;
  }
  const core={},context={};
  for(const id of ids){
    const [bg,...extra]=contexts[id].split(' ');
    core[id]={...parse(extra.join(' ')),...parse(personas[id])};
    context[id]=parse(backgrounds[bg]);
  }
  function merge(a,b){
    const result={...core[a]};
    for(const [k,v] of Object.entries(core[b])){
      const u=result[k];
      if(!u||u===v||u==='unsure')result[k]=v;
      else if(v!=='unsure'){
        if(!questions[k].multi||[u,v].includes('none'))return null;
        const union=new Set([...u.split('+'),...v.split('+')]);
        result[k]=questions[k].options.filter(x=>union.has(x)).join('+');
      }
    }
    return result;
  }
  // Assign each unordered pair once. Disjoint facets reduce obvious conflicts
  // but cannot establish philosophical consistency.
  const sets={train:[],validation:[],test:[]},pairs=new Set(),seen=new Set();
  for(const a of ids){
    const candidates=ids.filter(b=>!dimensions[a].some(d=>dimensions[b].includes(d))&&
      !pairs.has([a,b].sort().join('/'))&&merge(a,b));
    for(const [split,count] of [['test',2],['validation',2],['train',8]]){
      for(let j=0;j<count;j++){
        const b=pick(candidates);
        if(!b)throw Error('Insufficient partners '+a);
        candidates.splice(candidates.indexOf(b),1);
        const group=[a,b].sort().join('/');
        pairs.add(group);
        const beliefs=merge(a,b);
        for(const style of ['open','tentative']){
          const answers={};
          for(const k of qids){
            const other=rand()<.5?a:b;
            let code=beliefs[k]??context[other][k]??context[other===a?b:a][k]??'skip';
            const r=rand();
            if(r<.04)code='skip';
            else if(code!=='skip'&&r<(style==='open'?.08:.25))code='unsure';
            answers[k]=code;
          }
          const fingerprint=JSON.stringify(answers);
          if(seen.has(fingerprint))continue;
          seen.add(fingerprint);
          sets[split].push({group,answers,cue:style==='open'?null:'leaning',
            labels:[{id:a,grade:2},{id:b,grade:1}]});
        }
      }
    }
  }
  return sets;
}
export const vocabulary=app=>Object.fromEntries([...app.pool].map(([id,q])=>
  [id,{multi:!!q.multi,options:q.options.map(o=>o.id)}]));
