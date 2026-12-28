import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
import {modes} from '../phrasing.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const {pool,views,tally,profile,next,record,rank}=interview(data,{expanded:false,trials:[]});
const all=[...pool.values()],six=all.filter(q=>q.main);
const pathFor=cue=>[['god-belief','one',cue,'standard'],['physical-reality','matter',cue,'standard']];
const soft=pathFor('leaning'),hard=pathFor('confident');
assert.deepEqual(tally(soft).rows,tally(hard).rows);
assert.equal(next(soft).q.mode,'exploratory');
assert.equal(next(hard).q.mode,'strong');
assert.equal(next(soft.slice(0,1)).q.mode,'standard');
assert.equal(next([soft[0],hard[1]]).q.mode,'standard');
assert.equal(next([['god-belief','unsure'],['physical-reality','unsure']]).q.mode,'exploratory');
assert.deepEqual(profile([['god-belief','skip']]),profile([]));
assert.equal(profile([['why','purpose-unknowable','confident']]).confident,1);
assert.equal(profile([['why','purpose-unknowable','confident']]).unsure,0);
const firm=[['god-belief','none'],['physical-reality','mind'],['worlds','branches+simulation']];
const doubt=[['why','unsure'],['drought','unsure']];
assert.equal(profile(firm.slice(0,2)).mode,'standard');
assert.equal(profile(firm).mode,'strong');
assert.equal(profile([...firm,doubt[0]]).mode,'standard');
assert.equal(profile([...firm,doubt[0],['knowing','empirical']]).mode,'strong');
assert.equal(profile([...firm.slice(0,2),...doubt]).mode,'exploratory');
assert.equal(profile([...firm,...doubt]).mode,'standard');
assert.deepEqual(profile([...firm,['why','skip']]),profile(firm));
assert.equal(profile(firm).confident,0);
assert.equal(profile([['god-belief','none']]).multi,0);
const factor=(id,name,code,mode)=>pool.get(id).forms[mode].branches.get(code).weights[views.findIndex(v=>v.name===name)];
assert.deepEqual(modes.map(mode=>factor('worlds','Many-worlds interpretation','branches',mode)),[2,5,10]);
assert.deepEqual(modes.map(mode=>factor('worlds','Many-worlds interpretation','simulation',mode)),[.2,.5,.8]);
assert.deepEqual(modes.map(mode=>factor('worlds','Many-worlds interpretation','none',mode)),[.1,.1,.1]);
assert.throws(()=>tally([['god-belief','one',null,'bad']]));
for(const q of all)for(const mode of modes){
 const form=q.forms[mode];
 for(const b of form.branches.values()){
   assert.equal(b.weights.length,107);
   assert.ok(b.weights.every(n=>Number.isFinite(n)&&n>0&&n<=10));
   const h=record([],form,b.code,'confident');
   assert.deepEqual(tally(h).rows.map(r=>r.score),b.weights);
   if(b.code==='skip')assert.deepEqual(tally(h).rows,tally([]).rows);
   if(['unsure','skip'].includes(b.code))assert.equal(h[0][2],null);
 }
}
const stats=qs=>{
 const rows=views.map((v,i)=>{
   const weights=qs.map(q=>[...q.branches.values()].map(b=>b.weights[i]));
   const low=weights.reduce((n,x)=>n*Math.min(...x),1);
   const high=weights.reduce((n,x)=>n*Math.max(...x),1);
   return {v,low,high,sig:weights.flat().join()};
 });
 const groups=new Map();
 for(const r of rows)groups.set(r.sig,[...(groups.get(r.sig)||[]),r.v.name]);
 const flat=rows.filter(r=>r.low===1&&r.high===1);
 return {rows,flat,groups,metrics:[107-flat.length,rows.filter(r=>r.low<1).length,rows.filter(r=>r.high>1).length,rows.filter(r=>r.low<=.25&&r.high>=4).length,groups.size]};
};
const standard=qs=>qs.map(q=>q.forms.standard);
const md=['# How wording changes the interview','','All figures use 107 individual profiles. Rebuild with `node v3/tests/phrasing.mjs`.','',
'## Potential coverage','','Rows describe a menu of questions, not one respondent. The six use all allowed answers and the full bank assumes all 26 were available. The interview asks at most ten. The first two in the sensitivity rows use standard wording for God and physical reality, followed by the stated form for the other four. The live order can differ.','',
'| Menu | Can move | Down | Up | Can reach both ≤0.25 and ≥4 | Distinct patterns |','|---|---:|---:|---:|---:|---:|'];
function line(...cells){md.push('| '+cells.join(' | ')+' |');}
line('Earlier six',...stats(six).metrics);
for(const mode of modes)line('Six · '+mode,...stats(six.map((q,i)=>q.forms[i<2?'standard':mode])).metrics);
line('Earlier full bank',...stats(all).metrics);
const total=stats(standard(all));
line('Full bank · standard',...total.metrics);
md.push('','Untouched in the full standard bank — '+total.flat.map(r=>r.v.name).join(', ')+'.',
'','### Remaining identical patterns','');
for(const names of total.groups.values())if(names.length>1)md.push('- '+names.join(' · '));
md.push('','## Where to add evidence','','Each row adds one existing follow-up to the six standard prompts. The last column counts additional profiles that can reach both cutoffs. Rows overlap.','',
'| Follow-up | Newly moved | New patterns | Newly reaching both |','|---|---:|---:|---:|');
const before=stats(standard(six)).metrics;
const candidates=all.filter(q=>!q.main).map(q=>{
 const after=stats(standard([...six,q])).metrics;
 return [q.name,...[0,4,3].map(i=>after[i]-before[i])];
});
for(const r of candidates.sort((a,b)=>b[1]-a[1]||b[2]-a[2]))line(...r);
md.push('','## Wording by question','','Skips do not count. At least two unsure answers making up half or more of responses trigger exploratory wording. After three responses, at least 80% substantive answers trigger strong wording. Otherwise the quiz uses standard wording. Binary follow-ups keep their premise and change the response labels.','',
'| Topic | Exploratory | Standard | Strong |','|---|---|---|---|');
for(const q of six)line(q.name,...modes.map(mode=>q.forms[mode].text));
md.push('','## Paired routing check','','The same 150 synthetic plans per scenario run with standard and adaptive wording, with and without the late tie check. The seed is different from the exploratory run that motivated the tie check. Each plan independently draws an answer per topic. For lists the whole set of combinations with two or more ticks shares the weight of one single option. The uncertain scenario replaces 40% of answers with Unsure. Leaning and confident scenarios mark all substantive answers with the named cue. There are no skips. No assumption that easier wording converts uncertainty to a substantive answer. These are sensitivity tests, not accuracy estimates.','',
'| Signal plan | Wording | Turns | Mean moved | Mean out | Tied first | Mean nonstandard prompts |','|---|---|---:|---:|---:|---:|---:|');
let seed=41637;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
const draw=xs=>xs[Math.floor(rand()*xs.length)];
const plans=Array.from({length:150},()=>new Map(all.map(q=>{
 const allowed=[...q.branches.keys()].filter(k=>!['skip','unsure'].includes(k));
 const options=allowed.filter(k=>!k.includes('+'));
 if(q.multi)options.push(draw(allowed.filter(k=>k.includes('+'))));
 return [q.id,{code:draw(options),u:rand()}];
})));
const scenarios=['leaning','confident','uncertain'];
const runs=new Map();
for(const cue of scenarios)for(const version of ['standard','auto','standard + tie check','auto + tie check']){
  const [mode]=version.split(' ');
  const guard=version.includes('tie check');
  const key=(mode==='standard'&&cue==='confident'?'leaning':cue)+version;
  const rows=runs.get(key)??plans.map(plan=>{
    let path=[];const samples=[];
    for(let i=1;i<=limit;i++){
      const q=next(path,'adaptive',mode,guard)?.q;
      assert.ok(q);
      const {code,u}=plan.get(q.id);
      path=record(path,q,cue==='uncertain'&&u<.4?'unsure':code,cue==='uncertain'?null:cue);
      if(i===6||i===10){
        const {rows}=tally(path);
        const high=Math.max(...rows.map(r=>r.score));
        samples.push({moved:rows.filter(r=>r.changes).length,out:rows.filter(r=>r.score<=.25).length,
          tied:Number(rows.filter(r=>r.score===high).length>1),switched:path.filter(r=>r[3]!=='standard').length});
      }
    }
    return samples;
  });
  runs.set(key,rows);
  for(const [i,n] of [6,10].entries()){
    const mean=k=>rows.reduce((sum,r)=>sum+r[i][k],0)/rows.length;
    line(cue,version,n,mean('moved').toFixed(1),mean('out').toFixed(1),(100*mean('tied')).toFixed(1)+'%',mean('switched').toFixed(1));
  }
}
md.push('','## Full standard bank by profile','','Each score range is a mathematical bound across the full menu. No single user is asked the entire menu.','',
'| Profile | Minimum | Maximum | Reaches both |','|---|---:|---:|---|');
for(const {v,low,high} of total.rows)line(v.name,Number(low.toPrecision(9)),Number(high.toPrecision(9)),low<=.25&&high>=4?'Yes':'No');
console.log(md.join('\n'));
