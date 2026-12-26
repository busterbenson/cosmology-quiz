"use strict";
export function model(worldviews, questions, answers, reference) {
const cases=worldviews.map((c,i)=>({...c,row:i,source:c.description,ans:answers[c.id]||{},
 routes:reference.routes[c.id]||[],lore:{notes:c.afterlife.tags,status:c.afterlife.review}}));
const qs=questions.map(q=>({...q,decision:'Draft',effects:worldviews.map(c=>
 q.yes.includes(c.id)?'+':q.no.includes(c.id)?'-':'?').join('')}));
const {tree,links}=reference;
const views=cases.filter(c=>c.row>=0).sort((a,b)=>a.row-b.row);
const lookup=Object.fromEntries(qs.map(t=>[t.id,t]));
const base={strategy:"balanced",strict:false,retain:.75,cut:.50,limit:10};
const sum=a=>a.reduce((v,w)=>v+w,0);
function initial(){return {w:views.map(()=>1),hits:views.map(()=>0),used:[],max:1,total:views.length}}
// Vetoes are opt-in and scoped to one answer and one view.
function veto(t,i,o){
 return o.strict && t.effects[i]===originals[t.id][i] && t.deal_breakers[views[i].id];
}
const originals=Object.fromEntries(qs.map(t=>[t.id,t.effects]));
function update(s,id,a,o){
 const t=lookup[id],bad=a==="Y"?"-":"+",good=a==="Y"?"+":"-";
 const w=s.w.map((x,i)=>a!=='?'&&t.effects[i]===bad?(veto(t,i,o)?0:x*o.retain):x);
 return {w,hits:s.hits.map((x,i)=>x+Number(a!=='?'&&t.effects[i]===good)),used:s.used.concat(id),max:Math.max(...w),total:sum(w)};
}
function follow(path,o){return path.reduce((s,[id,a])=>update(s,id,a,o),initial())}
function active(s,o){return sum(s.w.filter(x=>x>=o.cut))}
function viable(s,o){return s.w.filter(x=>x>=o.cut).length}
function available(){return qs}
function choose(s,o){
 if(s.total<=0)return [];
 const options=[];
 for(const t of available(o)){
  if(s.used.includes(t.id))continue;
  let y=0,n=0,ty=0,tn=0,dy=0,dn=0;
  for(let i=0;i<s.w.length;i++){
   const w=s.w[i],e=t.effects[i];
   if(w<o.cut) continue;
   const lost=veto(t,i,o)||w*o.retain<o.cut;
   if(e==='-'){y+=w;if(w===s.max)ty++;if(lost)dy++}
   if(e==='+'){n+=w;if(w===s.max)tn++;if(lost)dn++}
  }
  let x={t,y,n,weak:Math.min(y,n),spread:y+n,pairs:ty*tn,dy,dn};
  options.push(x);
 }
 const high=Math.max(0,...options.map(x=>x.weak));
 for(const x of options)x.finalist=x.weak>=.9*high&&x.weak>0;
 options.sort((a,b)=>{
   if(o.strategy==='rivals'){
    if(a.finalist!==b.finalist)return b.finalist-a.finalist;
    if(a.finalist&&b.pairs!==a.pairs)return b.pairs-a.pairs;
   }
   if(o.strategy==='reach'&&a.spread!==b.spread)return b.spread-a.spread;
   return b.weak-a.weak||b.spread-a.spread||a.t.id-b.t.id;
 });
 return options;
}
function ready(s,o,list){return viable(s,o)>0 && list.length>0 && (o.strategy==='reach'?list[0].spread>0:list[0].weak>0)}
function rank(s,o,i){
 if(i<0)return null;
 let lo=1,hi=0;
 for(let j=0;j<views.length;j++){
  if(s.w[j]>s.w[i]||(s.w[j]===s.w[i]&&s.hits[j]>s.hits[i]))lo++;
  if(s.w[j]>s.w[i]||(s.w[j]===s.w[i]&&s.hits[j]>=s.hits[i]))hi++;
 }
 return {lo,hi,h:s.hits[i],w:s.w[i],alive:s.w[i]>=o.cut};
}
function evaluate(c,o,mode){
 if(c.row<0)return {c,status:'Missing row',path:[],trail:[]};
 const path=[],trail=[];let s=initial(),known=0,first=0;
 for(let i=0;i<o.limit;i++){
  const list=choose(s,o);if(!ready(s,o,list))break;
  const t=list[0].t;
  const a=mode==='profile'?c.ans[t.id]||'?':({'+':'Y','-':'N'}[t.effects[c.row]]||'?');
  if(a!=='?')known++;
  path.push([t.id,a]);s=update(s,t.id,a,o);
  const r=rank(s,o,c.row);
  trail.push({...r,id:t.id,a});
  if(!first&&r.alive&&r.h>0&&r.hi<=5)first=i+1;
 }
 let end=rank(s,o,c.row);
 let status=!end.alive?'Below cutoff':!known?'No answer':!end.h?'No support':end.lo>5?'Outside five':end.hi>5?'Tied':'Top five';
 return {c,path,trail,end,status,known,first};
}
function branches(o){
 const agg={nodes:0,complete:0,balanced:0,stops:0,weakest:null,allY:null,allN:null,byStep:[],min:Infinity,max:0};
 const depth=10;
 function save(path,low,idx,s){
  const end=viable(s,o);
  const r={path,low,idx,end};
  if(path.every(e=>e[1]==='Y'))agg.allY=r;
  if(path.every(e=>e[1]==='N'))agg.allN=r;
  if(path.length===depth){
    agg.complete++;
    agg.min=Math.min(agg.min,end);agg.max=Math.max(agg.max,end);
    if(path.filter(e=>e[1]==='Y').length===5){
     agg.balanced++;
     if(!agg.weakest||low<agg.weakest.low)agg.weakest=r;
    }
  }else{agg.stops++;if(!agg.early||path.length<agg.early.path.length)agg.early=r}
 }
 function visit(s,path,low,idx){
  if(path.length===depth){save(path,low,idx,s);return}
  const list=choose(s,o);
  if(!ready(s,o,list)){save(path,low,idx,s);return}
  const x=list[0],rate=x.weak/active(s,o);
  agg.nodes++;
  let d=path.length;
  const b=agg.byStep[d]??={worst:1,best:0,n:0};
  b.n++;b.worst=Math.min(b.worst,rate);b.best=Math.max(b.best,rate);
  for(const a of ['Y','N'])visit(update(s,x.t.id,a,o),[...path,[x.t.id,a]],Math.min(low,rate),rate<low?d:idx);
 }
 visit(initial(),[],2,0);
 return agg;
}
return {cases,views,qs,tree,links,lookup,base,initial,update,follow,choose,ready,viable,active,rank,evaluate,branches,veto,originals};
}
