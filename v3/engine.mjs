// Only explicit per-ID judgments can change a score. Other fields are display metadata.
// The cutoff controls which views guide selection. Every view keeps scoring.
export const cutoff = 0.25;
export const isViable = score => score > cutoff;
export const factors = [0, 0.1, 0.2, 0.5, 1, 2, 5, 10];
export const unsureFactors = [0.5, 0.8, 1, 1.25, 2];
export const answers = ['yes', 'no', 'unsure', 'skip'];

export function model({ worldviews, questions, features, scores, choices=[] }) {
  function byId(items) {
    const ids = new Map(items.map(item => [item.id, item]));
    if (ids.size !== items.length || items.some(item => !item.id)) throw Error('Duplicate or empty ID');
    return ids;
  }
  const views = byId(worldviews), prompts = byId(questions), topics = byId(features);
  for (const q of questions) {
    if (!topics.has(q.feature_id) || q.answers.join() !== answers.join()) throw Error('Invalid question '+q.id);
  }
  // Compound choices are optional alternatives to the single-feature prompts.
  // Resolve only explicitly listed effects. An omitted feature remains available.
  const alternatives=byId(choices);
  // A contrast is opt-in on both sides. Resolve one factor per feature.
  // Explicit judgments (including neutral ones) outrank inherited tensions.
  const resolved=new Map();
  for(const q of choices){
    const table=new Map();
    resolved.set(q.id,table);
    if(prompts.has(q.id)||!q.features.length||new Set(q.features).size!==q.features.length||
       q.features.some(k=>!topics.has(k))) throw Error('Invalid compound question '+q.id);
    const options=byId(q.options);
    for(const [name,r] of Object.entries(q.responses||{})){
      if(answers.includes(name)||!q.features.includes(r.feature))throw Error('Invalid response '+name);
      const merged={...r.judgments};
      for(const other of r.contrasts||[]){
        const source=q.responses[other];
        if(!source||other===name||source.feature!==r.feature||source.kind==='unsure'||r.kind==='unsure')
          throw Error('Invalid contrast '+other);
        for(const [id,c] of Object.entries(source.judgments)){
          if(!c.ifExcluded||Object.hasOwn(r.judgments,id))continue;
          if(!merged[id]||merged[id].factor>c.ifExcluded.factor)
            merged[id]={...c.ifExcluded,inheritedFrom:other};
        }
      }
      table.set(name,merged);
      for(const [id,c] of Object.entries(r.judgments)){
        if(c.ifExcluded && (c.factor<=1||r.kind==='unsure'||!factors.includes(c.ifExcluded.factor)||
           c.ifExcluded.factor>=1||!c.ifExcluded.why?.trim()))throw Error('Invalid exclusion '+id);
        if(!views.has(id)||!(r.kind==='unsure'?unsureFactors:factors).includes(c.factor)||!c.why?.trim())throw Error('Invalid choice judgment '+id);
      }
    }
    if(options.size<3||!options.has('skip')||!options.has('unsure'))throw Error('Missing fallback '+q.id);
    for(const opt of q.options){
      const entries=Object.entries(opt.effects);
      if((opt.id!=='skip'&&entries.some(([,a])=>a==='skip'))||!entries.length||entries.some(([k,a])=>!q.features.includes(k)||(!answers.includes(a)&&q.responses?.[a]?.feature!==k))||
         (['skip','unsure'].includes(opt.id)&&q.features.some(k=>opt.effects[k]!==opt.id && !(opt.id==='unsure'&&q.responses?.[opt.effects[k]]?.kind==='unsure'))))
        throw Error('Invalid effects '+q.id);
    }
  }
  function effects(qid,a){
    const q=prompts.get(qid);
    if(q&&answers.includes(a))return [[q.feature_id,a]];
    const option=alternatives.get(qid)?.options.find(o=>o.id===a);
    if(!option)throw Error('Unknown question or answer');
    return Object.entries(option.effects).map(([key,response])=>
      [key,response,resolved.get(qid).get(response)]);
  }
  if (Object.keys(scores).length !== views.size) throw Error('Wrong roster size');
  for (const id of views.keys()) {
    const cells = scores[id]?.judgments;
    if (!cells || Object.keys(cells).length !== topics.size) throw Error('Incomplete row '+id);
    for (const key of topics.keys()) {
      const c = cells[key];
      if (!c || !factors.includes(c.yes) || !factors.includes(c.no) || !unsureFactors.includes(c.unsure)) throw Error('Invalid cell '+id+' / '+key);
      if (c.basis==='missing' && c.unsure!==1) throw Error('Missing evidence must stay neutral');
      if (c.basis==='open' && c.unsure<1) throw Error('Cannot penalize an open position');
      if (['open','missing'].includes(c.basis) && (c.yes !== 1 || c.no !== 1)) throw Error('Non-neutral gap');
    }
  }
  // Use the strongest directly endorsed alternative, never a second-hand
  // contrast or an accumulated product. Explicit Unsure judgments take priority.
  for(const q of choices){
    const table=resolved.get(q.id);
    const unsure=q.options.find(o=>o.id==='unsure');
    for(const [key,response] of Object.entries(unsure.effects)){
      if(response==='unsure')continue; // Plain feature answers have explicit weights.
      const judgments=table.get(response);
      for(const id of views.keys()){
        if(Object.hasOwn(judgments,id))continue;
        let strongest=1, source;
        for(const opt of q.options){
          const a=opt.effects[key];
          if(!a||opt.id==='unsure'||opt.id==='skip')continue;
          const weight=answers.includes(a)?scores[id].judgments[key][a]:q.responses[a].judgments[id]?.factor;
          if(weight>strongest){strongest=weight;source=opt;}
        }
        if(strongest<5)continue;
        judgments[id]={
          factor:strongest===10?0.5:0.8,
          inheritedFrom:source.id,
          why:'Unsure inherits a reduced penalty from “'+source.text+'” (×'+strongest+').'
        };
      }
    }
  }
  function tally(history = []) {
    const used = new Set();
    const steps=history.flatMap(([qid,a])=>effects(qid,a));
    for(const [key] of steps){
      if(used.has(key))throw Error('A feature can contribute only once');
      used.add(key);
    }
    const rows = worldviews.map(({id}) => {
      let value = 1, changes = 0;
      for (const [key, answer, custom] of steps) {
        if (answer === 'skip') continue;
        const factor = custom ? (custom[id]?.factor??1) : scores[id].judgments[key][answer];
        if (factor !== 1) changes++;
        value *= factor;
      }
      // Round floating-point noise before checking the inclusive cutoff.
      return {id, score:Number(value.toPrecision(13)), changes};
    });
    return {rows, used, viable:rows.filter(r=>isViable(r.score)).length};
  }
  function preview(history, q) {
    const now = tally(history);
    function branch(a) {
      const next = tally([...history,[q.id,a]]);
      const count = fn => next.rows.filter((r,i)=>fn(r.score, now.rows[i].score, scores[r.id].judgments[q.feature_id][a])).length;
      return {...next,
        out:count((v,x)=>isViable(x) && !isViable(v)),
        back:count((v,x)=>!isViable(x) && isViable(v)),
        strong:count((v,x,f)=>isViable(x) && (f<=0.2 || f>=5)),
        changed:count((v,x)=>v!==x && isViable(x)),
        up:count((v,x)=>v>x && isViable(x)), down:count((v,x)=>v<x && isViable(x))};
    }
    const yes=branch('yes'), no=branch('no');
    const weaker = k=>Math.min(yes[k],no[k]);
    return {q,yes,no,unsure:branch('unsure'),weak:weaker('out'),strong:weaker('strong'),reach:weaker('changed')};
  }
  function rank(history = []) {
    const {used} = tally(history);
    return questions.filter(q=>!used.has(q.feature_id)).map(q=>preview(history,q))
      .sort((a,b)=>b.weak-a.weak || b.strong-a.strong || b.reach-a.reach);
  }
  function choicePreviews(history=[]){
    const now=tally(history);
    return choices.filter(q=>q.features.every(k=>!now.used.has(k))).map(q=>{
      const options=q.options.map(opt=>{
        const result=tally([...history,[q.id,opt.id]]);
        const count=fn=>result.rows.filter((r,i)=>fn(now.rows[i].score,r.score)).length;
        return {...opt,...result,
          out:count((x,y)=>isViable(x)&&!isViable(y)),
          back:count((x,y)=>!isViable(x)&&isViable(y)),
          changed:count((x,y)=>isViable(x)&&x!==y)};
      });
      const substantive=options.filter(o=>!['unsure','skip'].includes(o.id));
      return {q,options,weak:Math.min(...substantive.map(o=>o.out))};
    });
  }
  const responseWeight=(qid,response,id)=>resolved.get(qid)?.get(response)?.[id];
  return {views,prompts,topics,scores,tally,rank,preview,alternatives,choicePreviews,responseWeight};
}
