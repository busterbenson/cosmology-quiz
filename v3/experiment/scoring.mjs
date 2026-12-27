// Aggregate within an evidence group before normalizing across groups.
// Group by related prompt content for the affected profile only.
const groups=[
 ['physical-reality','ask-independence','ask-spacetime','foundations','ask-math-identity'],
 ['practice','ask-natural-persons','ask-sacred-nature','ask-spirit-messages'],
 ['knowing','inquiry','ask-permanent-limits','ask-prediction'],
 ['investigations','secrets','ask-earth-shape'],
 ['selfhood','ask-ai-practice','ask-machine-feeling'],
 ['life-force','drought']
];
export const defaults={alpha:.5,repeat:.5,rarity:0};
export function scorer(app){
  const cache=new Map();
  function evidence(q){
    if(cache.has(q))return cache.get(q);
    const group=groups.find(g=>g.includes(q.id))??q.id;
    const lookup=new Map();
    for(const {code,weights} of q.branches.values()){
      const count=weights.filter(w=>w>1).length;
      const rare=Math.log((weights.length+1)/(1+count))/Math.log(weights.length+1);
      lookup.set(code,weights.flatMap((w,i)=>w===1?[]:[{i,group,x:Math.log10(w),rare}]));
    }
    cache.set(q,lookup);
    return lookup;
  }
  return function score(path,params=defaults){
    const {rows}=app.tally(path);
    const mixed=params.allLeaning||path.some(([,code,cue])=>cue==="confident"&&code!=="unsure"&&code!=="skip");
    const bins=rows.map(()=>new Map());
    for(const [id,code,cue,mode] of path){
      const q=app.pool.get(id);
      for(const {i,group,x,rare} of evidence(mode?q.forms[mode]:q).get(code)){
        if(x===-Infinity)continue; // exact zero is absorbing below
        const b=bins[i].get(group)??{sum:0,hi:0,lo:0};
        const strength=mixed&&cue==="leaning" ? (params.leaning ?? 1) : 1;
        const v=strength*(x>0?x*(1+params.rarity*rare):x);
        b.sum+=v;b.hi=Math.max(b.hi,v);b.lo=Math.min(b.lo,v);
        bins[i].set(group,b);
      }
    }
    rows.forEach((row,i)=>{
      if(!row.score||!bins[i].size)return;
      let log=0,strong=0;
      for(const {sum,hi,lo} of bins[i].values()){
        log+=hi+lo+params.repeat*(sum-hi-lo);
        if(lo<=Math.log10(.2))strong+=lo;
      }
      row.score=Number((10**(strong+(log-strong)/bins[i].size**params.alpha)).toPrecision(12));
    });
    return rows;
  };
}
