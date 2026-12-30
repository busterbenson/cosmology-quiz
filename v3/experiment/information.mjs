// Empirical conditional mutual information, summed across binary targets.
// Similar plans carry more mass after each substantive observation.
// The planning distribution never contributes to result scores.
export function information(app,train){
  const n=app.views.length,idx=new Map(app.views.map((v,i)=>[v.id,i]));
  const labels=train.map(p=>p.labels.map(l=>idx.get(l.id)));
  const bank=[...app.pool.values()].map(q=>{
    const codes=[...new Set(train.map(p=>p.answers[q.id]))];
    const answers=Int16Array.from(train,p=>codes.indexOf(p.answers[q.id]));
    return {q,codes,answers,skip:codes.indexOf('skip')};
  });
  const byId=new Map(bank.map(x=>[x.q.id,x]));
  const xlog=x=>x>0?x*Math.log2(x):0;
  function entropy(a,total){
    let s=0;
    for(let i=0;i<n;i++)if(a[i]>0)s+=xlog(total)-xlog(a[i])-xlog(total-a[i]);
    return s;
  }
  return function rank(path,wording='auto',cost=.25,match=3){
    const mode=wording==='auto'?app.profile(path).mode:wording;
    const used=new Set(),w=new Float64Array(train.length).fill(1);
    for(const [id,code] of path){
      const {q,answers,codes}=byId.get(id);
      q.keys.forEach(k=>used.add(k));
      if(code==='skip')continue;
      const j=codes.indexOf(code);
      if(j>=0)for(let t=0;t<w.length;t++)if(answers[t]===j)w[t]*=match;
    }
    const results=[];
    for(const {q,codes,answers,skip} of bank){
      if(q.keys.some(k=>used.has(k)))continue;
      const sums=new Float64Array(codes.length),counts=codes.map(()=>new Float64Array(n));
      const total=new Float64Array(n);
      let mass=0,all=0;
      for(let t=0;t<w.length;t++){
        const j=answers[t],v=w[t];
        all+=v;
        if(j===skip)continue;
        mass+=v;sums[j]+=v;
        for(const i of labels[t]){counts[j][i]+=v;total[i]+=v;}
      }
      // Skips have zero utility. Condition on an answer, then discount by
      // response probability so missingness itself earns no information.
      let bits=entropy(total,mass);
      for(let j=0;j<codes.length;j++)bits-=entropy(counts[j],sums[j]);
      const gain=Math.max(0,bits/all);
      const score=gain/(1+cost*Math.max(0,q.options.length-2));
      results.push({q:q.forms[mode],merit:score,score,gain,response:mass/all});
    }
    return results.sort((a,b)=>b.score-a.score||a.q.id.localeCompare(b.q.id));
  };
}
