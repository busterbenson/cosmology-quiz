// Read-only diagnostics. A split is local to this path, scoring policy and roster.
// Count actual conflicts, including partial penalties. Track cutoff crossings separately.
export function measure(state,policy,effects) {
  let yes=0, no=0, count=0, y=0, n=0, weight=0;
  for(let i=0;i<state.w.length;i++){
    const w=state.w[i];
    if(w<policy.cut) continue;
    count++;
    weight+=w;
    if(effects[i]==='-'){yes++;y+=w}
    if(effects[i]==='+'){no++;n+=w}
  }
  const byCount=count?Math.min(yes,no)/count:0;
  const byWeight=weight?Math.min(y,n)/weight:0;
  return {yes,no,count,y,n,weight,unmapped:count-yes-no,byCount,byWeight,
    score:Math.min(byCount,byWeight)};
}

export function featureSplits(m,index,state,policy){
  return index.keys.map((key,j)=>{
    const column=m.views.map(c=>index.rows[c.id]?.[j]??'?');
    return {key,...measure(state,policy,column)};
  }).sort((a,b)=>b.score-a.score||b.y+b.n-a.y-a.n);
}

// Scan every reachable automatic decision within the budget. Score every unused
// prompt there, even if it was not chosen. Record the best witness for replay.
export function auditPaths(m,policy,depth=10) {
  const records=new Map(m.qs.map(t=>[t.id,{t,seen:0,picks:0,best:null}]));
  let nodes=0;
  function visit(s,path){
    if(path.length===depth)return;
    const list=m.choose(s,policy);
    if(!m.ready(s,policy,list))return;
    nodes++;
    for(const {t} of list){
      const row=records.get(t.id), split=measure(s,policy,t.effects);
      const picked=list[0].t===t;
      row.seen++;
      if(picked)row.picks++;
      if(!row.best || split.score>row.best.score ||
         (split.score===row.best.score && path.length<row.best.path.length)){
        row.best={...split,path,picked};
      }
    }
    const id=list[0].t.id;
    for(const a of ['Y','N']) visit(m.update(s,id,a,policy),[...path,[id,a]]);
  }
  visit(m.initial(),[]);
  const rows=[...records.values()].sort((a,b)=>(b.best?.score??-1)-(a.best?.score??-1));
  return {nodes,rows};
}

// For a fixed opener, the two follow-ups can be optimized independently.
// This covers all N*(N-1)^2 two-level trees without building duplicate leaves.
export function plans(m,s,o){
  const possible=state=>m.qs.filter(t=>!state.used.includes(t.id));
  const apply=(state,t)=>['Y','N'].map(a=>m.update(state,t.id,a,o));
  const sort=(a,b)=>b.floor-a.floor||b.immediate-a.immediate||b.split.score-a.split.score||a.t.id-b.t.id;
  function candidate(state,t){
    const outcomes=apply(state,t);
    const immediate=state.total-Math.max(...outcomes.map(v=>v.total));
    return {t,outcomes,split:measure(state,o,t.effects),immediate,floor:immediate};
  }
  return possible(s).map(t=>{
    const root=candidate(s,t);
    const branches=root.outcomes.map(next=>possible(next).map(q=>candidate(next,q)).sort(sort));
    const floor=Math.min(...branches.map((list,i)=>s.total-root.outcomes[i].total+(list[0]?.floor||0)));
    return {...root,branches,floor};
  }).sort(sort);
}

// V2 allowed several routes to the same view. Count unique destinations for
// each side of every unordered grouping, preserving crossings on both sides.
export function writtenOpener(ref) {
  const routes=Object.entries(ref.routes);
  const sets=ref.tree['1'].opts.map((_,i)=>new Set(routes.filter(([,paths])=>
    paths.some(p=>p[0][0]==='1' && p[0][1]===i)).map(([id])=>id)));
  const indices=sets.map((_,i)=>i);
  const union=ids=>new Set(ids.flatMap(i=>[...sets[i]]));
  const splits=[];
  for(let mask=1;mask<(1<<sets.length)-1;mask+=2){
    const a=indices.filter(i=>mask&(1<<i)),b=indices.filter(i=>!a.includes(i));
    const left=union(a),right=union(b);
    const shared=[...left].filter(id=>right.has(id)).length;
    splits.push({a,b,left:left.size,right:right.size,shared,worst:Math.max(left.size,right.size)});
  }
  splits.sort((x,y)=>x.worst-y.worst || x.shared-y.shared);
  return {sets,splits,count:union(indices).size};
}

// Enumerate unordered partitions of the five route labels. This evaluates
// the written structure only. It cannot validate new answer wording.
export function routeGroups(sets){
  const results=[];
  function visit(i,groups){
    if(i===sets.length){
      const sizes=groups.map(group=>new Set(group.flatMap(j=>[...sets[j]])).size);
      results.push({groups,sizes,max:Math.max(...sizes),min:Math.min(...sizes)});
      return;
    }
    visit(i+1,[...groups,[i]]);
    groups.forEach((_,j)=>visit(i+1,groups.map((g,k)=>k===j?[...g,i]:g)));
  }
  visit(0,[]);
  return results.sort((a,b)=>a.max-b.max||b.min-a.min);
}
