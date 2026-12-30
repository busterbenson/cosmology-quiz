import {responseProfile,phrasing,modes,soften,checklist} from './phrasing.mjs';
import {model, isViable, cutoff, factors, unsureFactors} from './engine.mjs';
import {includeCandidates} from './candidates.mjs';

const round=x=>Number(x.toPrecision(13));
const special=['none','unsure','skip'];
const names={none:'None of these',unsure:'I’m not sure',skip:'Skip'};
const avg=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
export const limit=10;

// One interview response can contain related evidence. Take the strongest signal
// in each direction per profile, rather than multiplying every related checkbox.
function combine(values){
  return round(Math.min(1,...values)*Math.max(1,...values));
}
export function interview(base,{expanded=true,trials=null}={}){
  const data=includeCandidates(base,base.candidates);
  const m=model(data), views=data.worldviews;
  const {features,questions}=base.interview;
  const cols=new Map(data.features.map(f=>[f.id,views.map(v=>data.scores[v.id].judgments[f.id])]));
  for(const [key,f] of Object.entries(features)){
    if(cols.has(key))throw Error('Duplicate feature '+key);
    for(const [id,c] of Object.entries(f.judgments)){
      if(!m.views.has(id)||!factors.includes(c.yes)||!factors.includes(c.no)||
          !unsureFactors.includes(c.unsure)||!c.why)throw Error('Invalid weight '+key+' '+id);
    }
    cols.set(key,views.map(v=>f.judgments[v.id]??{yes:1,no:1,unsure:1}));
  }
  const pool=new Map();
  function register(q,compute){
    if(pool.has(q.id)||q.keys.some(k=>!cols.has(k)))throw Error('Invalid question '+q.id);
    const ids=q.options.map(o=>o.id);
    if(!ids.length||new Set(ids).size!==ids.length||ids.some(id=>(special.includes(id)&&(q.multi||id!=='none'))||id.includes('+')))throw Error('Invalid option');
    const branches=new Map();
    const variants=Object.fromEntries(modes.map(mode=>[mode,new Map()]));
    const add=keys=>{
      const weights=keys[0]==='skip'?views.map(()=>1):compute(keys);
      const code=keys.join('+');
      const label=(q.multi&&code==='none'?'None of these':null)||keys.map(k=>q.options.find(o=>o.id===k)?.text??names[k]).join(' + ');
      branches.set(code,{code,label,weights});
      for(const mode of modes){
        const wording=phrasing(q,mode);
        const labels=keys.map(key=>wording.options.find(o=>o.id===key)?.text??names[key]);
        let adjusted=weights;
        if(code==='unsure'){
          if(mode==='strong')adjusted=weights.map(soften);
        }else if(code!=='skip'&&!(q.multi&&code==='none')){
          if(q.multi){
            adjusted=views.map((_,i)=>combine(q.options.flatMap(o=>
              Object.keys(o.effects).map(k=>checklist(cols.get(k)[i].yes,mode,keys.includes(o.id))))));
          }else if(mode==='exploratory')adjusted=weights.map(soften);
        }
        variants[mode].set(code,{code,label:q.multi&&code==='none'?wording.none:labels.join(' + '),weights:adjusted});
      }
    };
    if(q.multi){
      for(let mask=1;mask<2**ids.length;mask++)add(ids.filter((_,j)=>mask&(1<<j)));
      add(['none']);
    }else for(const id of ids)add([id]);
    add(['unsure']);add(['skip']);
    const forms=Object.fromEntries(modes.map(mode=>[mode,{...q,...phrasing(q,mode),mode,branches:variants[mode]}]));
    pool.set(q.id,{...q,branches,forms});
  }
  for(const q of data.choices){
    register({...q,options:q.options.filter(o=>!['unsure','skip'].includes(o.id)),keys:q.features,main:true},
      ([a])=>m.tally([[q.id,a]]).rows.map(r=>r.score));
  }
  for(const q of questions){
    if(q.expanded&&!expanded)continue;
    if(q.trial&&trials&&!trials.includes(q.id))continue;
    const used=[...new Set(q.options.flatMap(o=>Object.keys(o.effects)))];
    for(const o of q.options)for(const [k,a] of Object.entries(o.effects)){
      if(!cols.has(k)||!['yes','no','unsure'].includes(a)||(q.multi&&a!=='yes'))throw Error('Invalid effect '+k);
    }
    register({...q,keys:[...used,...q.blocks],main:!q.binary},selected=>{
      return views.map((_,i)=>{
        if(selected[0]==='unsure'){
          const direct=used.map(k=>cols.get(k)[i].unsure).filter(x=>x!==1);
          return combine(direct);
        }
        if(selected[0]==='none')return combine(used.map(k=>cols.get(k)[i].no));
        return combine(q.options.filter(o=>selected.includes(o.id)).flatMap(o=>
          Object.entries(o.effects).map(([k,a])=>{
            const x=cols.get(k)[i][a];
            // Endorsing a possibility neither affirms it nor denies another.
            return o.possible?(x>=10?5:x>=5?2:x<1?1:x):x;
          })));
      });
    });
  }
  const reserved=new Set([...pool.values()].flatMap(q=>q.keys));
  for(const q of data.questions){
    if(reserved.has(q.feature_id))continue;
    register({...q,name:m.topics.get(q.feature_id).name,keys:[q.feature_id],
      options:[{id:'yes',text:'Yes'},{id:'no',text:'No'}]},([a])=>cols.get(q.feature_id).map(c=>c[a]));
  }
  function answer(id,selection){
    const q=pool.get(id);
    if(!q||!Array.isArray(selection)||!selection.length||new Set(selection).size!==selection.length||
        (selection.length>1&&(!q.multi||selection.some(k=>special.includes(k))))||
        selection.some(k=>!q.branches.has(k)||k.includes('+')))throw Error('Invalid selection');
    return selection.length===1?selection[0]:q.options.filter(o=>selection.includes(o.id)).map(o=>o.id).join('+');
  }
  const profile=path=>responseProfile(path,pool);
  // Legacy paths with no stored mode reproduce the original experiment.
  // New submissions preserve the exact form shown, even after changing policy.
  function record(path,q,code,cue=null){
    const step=[q.id,code,code==='skip'||code==='unsure'?null:cue,q.mode];
    if(!modes.includes(q.mode))throw Error('Missing wording');
    const result=[...path,step];
    tally(result);
    return result;
  }
  function tally(path=[]){
    const used=new Set(),seen=new Set(),rows=views.map(v=>({id:v.id,score:1,changes:0}));
    for(const [id,code,cue,mode] of path){
      if(cue!=null&&!['leaning','confident'].includes(cue))throw Error('Invalid confidence');
      const original=pool.get(id);
      const q=mode===undefined?original:original?.forms[mode],branch=q?.branches.get(code);
      if(!branch||seen.has(id)||q.keys.some(k=>used.has(k)))throw Error('Invalid or repeated answer');
      seen.add(id);
      q.keys.forEach(k=>used.add(k));
      rows.forEach((r,i)=>{
        const x=branch.weights[i];
        r.score*=x;
        if(x!==1)r.changes++;
      });
    }
    for(const r of rows)r.score=round(r.score);
    return {rows,seen,used};
  }
  // Count independent prompts that can move each profile, once per prompt.
  const chances=views.map((_,i)=>[...pool.values()].filter(q=>
    [...q.forms.standard.branches.values()].some(b=>b.weights[i]!==1)).length);
  // Cache substantive support by wording. Recount available routes after
  // each answer, including skipped topics and features blocked by other prompts.
  const support=new Map();
  for(const original of pool.values())for(const q of Object.values(original.forms)){
    const peaks=views.map(()=>1);
    for(const {code,weights} of q.branches.values()){
      if(code==='skip'||code==='unsure')continue;
      weights.forEach((x,i)=>{if(x>peaks[i])peaks[i]=x;});
    }
    support.set(q,peaks);
  }
  function rank(path=[],policy='adaptive',wording='auto',guard=true,seed=1){
    const mode=wording==='auto'?profile(path).mode:wording;
    if(![...modes,'legacy'].includes(mode))throw Error('Unknown wording');
    const {rows,used}=tally(path);
    const live=rows.map((r,i)=>i).filter(i=>isViable(rows[i].score));
    const fresh=live.filter(i=>!rows[i].changes);
    const threshold=live.map(i=>rows[i].score).sort((a,b)=>b-a)[7]??0;
    const leaders=live.filter(i=>rows[i].score>=threshold);
    const pairs=leaders.length*(leaders.length-1)/2;
    const best=Math.max(...leaders.map(i=>rows[i].score));
    const first=leaders.filter(i=>rows[i].score===best);
    const adaptive=['adaptive','opportunity','dynamic'].includes(policy);
    const explore=policy==='opportunity'&&path.length===5;
    const protect=guard&&mode!=='legacy'&&adaptive&&path.length>=6&&first.length>1&&first.length<=8;
    const remaining=limit-path.length;
    const dynamic=policy==='dynamic'&&mode!=='legacy'&&!protect&&
      path.length>=2&&remaining>=2&&fresh.length>0;
    const routes=views.map(()=>0);
    if(dynamic){
      for(const q of pool.values()){
        if(q.keys.some(k=>used.has(k)))continue;
        const peak=support.get(q.forms[mode]);
        for(const i of fresh)if(peak[i]>=2)routes[i]++;
      }
    }
    function assess(q){
      const outcomes=[];
      for(const {code,weights} of q.branches.values()){
        if(['skip','unsure'].includes(code))continue;
        const bins=new Map();
        let split=0;
        leaders.forEach((i,j)=>{
          const x=weights[i],n=bins.get(x)||0;
          split+=j-n;bins.set(x,n+1);
        });
        const newly=fresh.filter(i=>weights[i]!==1).length;
        let exits=0;
        for(const i of live){
          if(weights[i]>=1)continue;
          const value=rows[i].score*weights[i];
          if(!isViable(Math.abs(value-cutoff)<1e-12?round(value):value))exits++;
        }
        const breaksTie=Number(protect&&first.some(i=>weights[i]!==weights[first[0]]));
        outcomes.push({code,newly,exits,split,pairs:pairs?split/pairs:0,breaksTie});
      }
      // Equal weight per singleton, explicit none and pooled multi-select group.
      // Avoid giving a six-checkbox question 57 votes for its larger subsets.
      const single=outcomes.filter(x=>!x.code.includes('+'));
      const multi=outcomes.filter(x=>x.code.includes('+'));
      const mean=k=>avg([...single.map(x=>x[k]),...(multi.length?[avg(multi.map(x=>x[k]))]:[])]);
      const freshRate=mean('newly')/Math.max(1,fresh.length);
      const separation=mean('pairs'),exitRate=mean('exits')/Math.max(1,live.length);
      const weight=.6*fresh.length/Math.max(1,live.length);
      const merit=weight*freshRate+(1-weight)*(.8*separation+.2*exitRate);
      const strategy=adaptive?(path.length<6?'fresh':'balanced'):policy;
      const tieRate=mean('breaksTie');
      // One opportunity turn. Reward rare, strong positive evidence for viable,
      // untouched profiles. No extra weight ever enters the compatibility tally.
      let bonus=0;
      if(explore){
        for(const i of fresh){
          const peak=Math.max(...[...q.branches.values()].filter(b=>!['unsure','skip'].includes(b.code)).map(b=>b.weights[i]));
          if(peak>=2)bonus+=Math.log10(peak)/(chances[i]**2);
        }
        // Stable per interview and topic. Spread limited slots across topics.
        let h=seed|0;
        for(const c of q.id)h=Math.imul(h^c.charCodeAt(0),16777619);
        h=Math.imul(h^(h>>>16),0x45d9f3b);
        const draw=((h^(h>>>16))>>>0)/4294967296;
        bonus=.35*Math.sqrt(bonus)*draw**3;
      }
      if(dynamic){
        // Diminishing returns, with priority for a last chance. Cap the
        // diversion and reserve the last answer for the leading matches.
        const peak=support.get(q);
        let need=0;
        for(const i of fresh){
          if(peak[i]>=2&&routes[i]<=2)need+=Math.log10(peak[i])/routes[i]**2;
        }
        const pressure=Math.min(1,fresh.length/(remaining*5));
        bonus=.12*pressure*(1-Math.exp(-need));
      }
      const score=protect ? .65*tieRate+.35*merit :
        strategy==='fresh'?freshRate:strategy==='leaders'?separation:merit;
      return {q,score:score+bonus,bonus,merit,newly:mean('newly'),separation,exits:mean('exits'),outcomes,protect,tieRate};
    }
    const result=[];
    for(const original of pool.values()){
      if(original.keys.some(k=>used.has(k)))continue;
      let item=assess(mode==='legacy'?original:original.forms[mode]);
      // Preserve the preferred wording unless standard has a measurable advantage.
      if(protect&&wording==='auto'&&mode!=='standard'){
        const normal=assess(original.forms.standard);
        if(normal.score>item.score+.01)item=normal;
      }
      result.push(item);
    }
    return result.sort((a,b)=>b.score-a.score||b.merit-a.merit||a.q.id.localeCompare(b.q.id));
  }
  function next(path=[],policy='adaptive',wording='auto',guard=true,seed=1){
    if(path.length>=limit)return null;
    const ranked=rank(path,policy,wording,guard,seed);
    return ranked.find(r=>r.merit>0)??null;
  }
  return {pool,views,tally,rank,next,answer,profile,record,chances};
}
