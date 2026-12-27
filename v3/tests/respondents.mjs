import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
import {personas} from './personas.mjs';
import {backgrounds,contexts} from './backgrounds.mjs';
import {withCoverage} from '../coverage.mjs';
const base=interview(data),trial=interview(withCoverage(data));
const {views}=base;
assert.equal(views.length,107);
assert.equal(trial.pool.size,33);
const name=i=>views[i].name+' ('+views[i].family+')';
function parse(s){
 const answers=new Map();
 for(const token of s.split(' ').filter(Boolean)){
  let [id,value]=token.split(':');
  if(/^[+-]/.test(token)){
   value=token[0]==='+'?'yes':'no';
   id=token.slice(1);
   if(!trial.pool.has(id))id='ask-'+id;
  }else if(!value){
   const qs=[...trial.pool.values()].filter(q=>q.options.some(o=>o.id===token.split('+')[0]));
   assert.equal(qs.length,1,token);
   id=qs[0].id;
   value=trial.answer(id,token.split('+'));
  }
  assert(trial.pool.get(id)?.branches.has(value),token);
  assert(!answers.has(id),token);
  answers.set(id,value);
 }
 return answers;
}
const plans=views.map(v=>{
 const [bg,...extra]=contexts[v.id].split(' ');
 return new Map([...parse(backgrounds[bg]),...parse(extra.join(' ')),...parse(personas[v.id])]);
});
function play(app,policy,i,cue,seed){
 let h=[];
 while(h.length<limit){
  const q=app.next(h,policy,'auto',true,seed)?.q;
  if(!q)break;
  h=app.record(h,q,plans[i].get(q.id)??'skip',cue);
 }
 const rows=app.tally(h).rows,score=rows[i].score,high=Math.max(...rows.map(r=>r.score));
 const leaders=rows.flatMap((r,j)=>r.score===high?[j]:[]);
 const rank=1+rows.filter(r=>r.score>score).length;
 const last=rows.filter(r=>r.score>=score).length;
 return {i,seed,h,leaders,rank,last,score,win:rank===1&&last===1,tie:rank===1&&last>1,
   top:last<=5,boost:score>=4,hit:rows[i].changes>0,answered:h.filter(x=>x[1]!=='skip').length};
}
const out=['# Respondents by cosmology','',
'Run `node v3/tests/respondents.mjs`. Add `--json` for all answer paths, ranks and winning IDs. Each condition replays 107 hypothetical people with open, leaning and confident cues (321 runs). Fixed routing uses seeds 1, 2 and 3 respectively. The other routers ignore seeds. The cues share one plan per profile. They are sensitivity checks, not independent people.','',
'The [profile scripts](tests/personas.mjs) override [illustrative backgrounds and individual additions](tests/backgrounds.mjs). Plans are authored before scoring. No target multipliers are consulted to answer. Unspecified topics use Skip. Explicit uncertainty still scores. Only prompts the router selects count. Wording varies but substantive choices stay fixed. The original sparse comparison is in [recovery.md](recovery.md).','',
'These examples test routing and relative ranking, not population accuracy or exhaustive reachability. Co-beliefs may outrank the intended target. Candidate claims and respondent answers share profile descriptions, making the trial an optimistic test. Top five requires the entire tie group to fit. Touched means the intended profile received at least one nonneutral multiplier.','',
'| Bank | Router | Sole first | Joint first | Top five | Touched | At least 4× | Mean answered | Distinct sole winners matching target / 107 |',
'|---|---|---:|---:|---:|---:|---:|---:|---:|'];
const runs={};
for(const app of [base,trial])for(const policy of ['adaptive','opportunity','dynamic']){
 const bank=app.pool.size;
 const rs=runs[bank+policy]=[null,'leaning','confident'].flatMap((cue,j)=>views.map((_,i)=>play(app,policy,i,cue,j+1)));
 const count=k=>rs.filter(r=>r[k]).length;
 out.push('| '+[bank,policy,...['win','tie','top','hit','boost'].map(count),(rs.reduce((n,r)=>n+r.answered,0)/rs.length).toFixed(2),new Set(rs.filter(r=>r.win).map(r=>r.i)).size].join(' | ')+' |');
}
const gaps=new Set(views.flatMap((v,i)=>{
 const limits=[...base.pool.values()].map(q=>[...q.forms.standard.branches.values()].map(b=>b.weights[i]));
 return limits.reduce((x,a)=>x*Math.min(...a),1)>.25||limits.reduce((x,a)=>x*Math.max(...a),1)<4?[i]:[];
}));
assert.equal(gaps.size,24);
out.push('','## The original 24 gaps','',
 '72 runs per condition. Claim shown counts interviews containing the intended new claim, including skips.','',
 '| Condition | Sole first | Top five | Touched | At least 4× | Claim shown |',
 '|---|---:|---:|---:|---:|---:|');
const features=withCoverage(data).interview.features;
for(const [key,rs] of Object.entries(runs)){
 const group=rs.filter(r=>gaps.has(r.i));
 assert.equal(group.length,72);
 const shown=group.filter(r=>r.h.some(([id])=>!base.pool.has(id)&&
  trial.pool.get(id).keys.some(k=>features[k].judgments[views[r.i].id]))).length;
 out.push('| '+[key,...['win','top','hit','boost'].map(k=>group.filter(r=>r[k]).length),shown].join(' | ')+' |');
}
if(process.argv.includes('--json')){
 console.log(JSON.stringify(runs,(k,v)=>k==='leaders'?v.map(i=>views[i].id):k==='i'?views[v].id:v));
 process.exitCode=0;
}else{
 out.push('','## Confusion by target','',
 'Open cue, ten turns maximum. Ranges show ties. The last two columns show the actual first-place results for dynamic routing. Large ties list the group size, with all IDs in the JSON output.','',
 '| Target | Default | Fixed | Dynamic | Trial dynamic | Dynamic winner | Trial dynamic winner |',
 '|---|---|---|---|---|---|---|');
 const place=r=>r.rank===r.last?r.rank:r.rank+'–'+r.last;
 const first=r=>r.leaders.length>4?r.leaders.length+' tied':r.leaders.map(name).join(', ');
 views.forEach((_,i)=>{
  const rs=['28adaptive','28opportunity','28dynamic','33dynamic'].map(k=>runs[k][i]);
  out.push('| '+[name(i),...rs.map(place),...rs.slice(2).map(first)].join(' | ')+' |');
 });
 console.log(out.join('\n'));
}
