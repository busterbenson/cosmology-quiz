import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {app,sets} from '../../tests/cohort.mjs';
import {personas} from '../../tests/personas.mjs';
import {evaluate,summary} from '../metrics.mjs';
import {model,id} from './model.mjs';
const settings=JSON.parse(readFileSync(new URL('../selected.json',import.meta.url)));
const {play,score,next}=model(app,settings,sets.train);
const save=(name,txt)=>writeFileSync(new URL(name,import.meta.url),txt);
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
const pct=x=>(100*x).toFixed(2);
const replay={drought:'none',inquiry:'works+philosophy+open-ended+revisable',knowing:'empirical',worlds:'none',visitors:'none','god-belief':'unsure',why:'unsure',secrets:'coordinated-deception',investigations:'collusion-lead','ask-earth-shape':'no'};
const fixed=play(replay);
assert.deepEqual(fixed.map(x=>x[0]),Object.keys(replay));
const read=(path,o)=>Object.fromEntries(score(path,o).map(r=>[r.id,r.score]));
const baseline=read(fixed,{});
assert.deepEqual([id.red,id.poem,id.analyst].map(k=>baseline[k].toFixed(2)),['36.62','12.74','26.67']);
function script(v){
  const answers={};
  for(const token of personas[v.id].split(' ')){
    let [k,a]=token.split(':');
    if(/^[+-]/.test(k)){
      a=k[0]==='+'?'yes':'no';k=k.slice(1);if(!app.pool.has(k))k='ask-'+k;
    }else if(!a){
      a=k;const qs=[...app.pool.values()].filter(q=>q.branches.has(a));
      assert.equal(qs.length,1);k=qs[0].id;
    }
    answers[k]=a;
  }
  return {answers,labels:[{id:v.id,grade:1}]};
}
const single=app.views.map(script);
const combined={empirical:true,directAI:true,cap:1.25,pair:.5};
const variants={live:{},empirical:{empirical:true},directAI:{directAI:true},cap:{cap:1.25},noBonus:{rarity:0},halfPair:{pair:.5},onePair:{pair:0},neutralUnsure:{neutral:true},combined,final:{final:true},both:{...combined,final:true},cover1:{cover:1},cover3:{cover:3},coverNeutral:{cover:3,neutral:true}};
const results={};
const diagnostics=[];

for(const [key,people] of Object.entries({sparse:single,unsure:single,validation:sets.validation,test:sets.test})){
  const missing=key==='unsure'?'unsure':'skip';
  const paths=people.map(p=>play(p.answers,{},missing));
  results[key]={};
  if(key==='sparse'){
    for(const [i,path] of paths.entries()){
      const v=app.views[i],w=score(path),value=w[i].score;
      const rank=1+w.filter(r=>r.score>value).length;
      const positive=([k,a,,m])=>app.pool.get(k).forms[m].branches.get(a).weights[i]>1;
      const matches=path.filter(positive).map(s=>s[0]);
      const unasked=Object.entries(single[i].answers).filter(([k,a])=>!path.some(s=>s[0]===k)&&positive([k,a,null,'standard'])).map(([k])=>k);
      if(value<=1||rank>5)diagnostics.push([v.name,value,rank,matches.join(', ')||'—',unasked.join(', ')||'—']);
    }
  }
  for(const [name,o] of Object.entries(variants)){
    const runs=people.map(({answers,labels},i)=>{
      const path=o.final||o.cover?play(answers,o,missing):paths[i];
      const rows=score(path,o),ranked=rows.filter(r=>r.score>1).sort((a,b)=>b.score-a.score);
      const visible=ranked.filter((r,i)=>i<5||r.score===ranked[4].score);
      const first=ranked.filter(r=>r.score===ranked[0].score);
      const hit=a=>a.some(r=>r.id===labels[0].id);
      const ai=visible.some(r=>r.id===id.ai)&&!path.some(([q,a])=>(q==='selfhood'&&a.split('+').includes('ai-sacred'))||(q==='ask-ai-practice'&&a==='yes'));
      const weak=visible.some(r=>r.id===labels[0].id)&&!path.some(([k,a,,m])=>!['skip','unsure'].includes(a)&&app.pool.get(k).forms[m].branches.get(a).weights[app.views.findIndex(v=>v.id===labels[0].id)]>1);
      return {labels,...evaluate(rows,labels),shown:hit(visible),win:hit(first)&&first.length===1,tie:hit(first)&&first.length>1,ai,weak,changed:path.at(-1)?.[0]!==paths[i].at(-1)?.[0],size:visible.length};
    });
    const m=summary(runs);
    const count=k=>runs.filter(r=>r[k]).length;
    results[key][name]={...m,win:count('win'),tie:count('tie'),shown:count('shown'),ai:count('ai'),weak:count('weak'),changed:count('changed'),size:mean(runs.map(r=>r.size))};
  }
  console.log(key,people.length,results[key].live.macro);
}
const table=['# Scoring experiments','',
 'Run `node v3/experiment/mirror/run.mjs` from the repository root. The research code reads the V3 bank and settings without changing them. See [interpretation and design](README.md).','',
 '## One change at a time','',
 'Percentages use fractional credit at the fifth slot. Single scripts fill unmentioned beliefs with Skip or Unsure. Validation and test are mixed profiles. Macro recall averages per cosmology. NDCG gives extra credit for the primary label and higher ranks.','',
 '|Variant|Single skip %|Single unsure %|Validation macro %|Test macro %|Test NDCG %|Primary on screen /428|AI without direct evidence /428|Changed last prompts /428|',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|'];
for(const name of Object.keys(variants)){
 const m=results.test[name];
 table.push('|'+[name,...Object.values(results).map(x=>pct(x[name].macro)),pct(m.ndcg),m.shown,m.ai,m.changed].join('|')+'|');
}
table.push('','## Single-profile outcomes','','Visible counts include everyone tied for fifth. First-place columns only count scores above baseline.','',
 '|Missing|Variant|Sole first|Joint first|Visible /107|Visible with no positive substantive answer|','|---|---|---:|---:|---:|---:|');
for(const k of ['sparse','unsure'])for(const name of Object.keys(variants)){
 const m=results[k][name];
 table.push('|'+[k,name,m.win,m.tie,m.shown,m.weak].join('|')+'|');
}
table.push('','## Cal replay','','The last column shows the recommended tenth question after nine fixed answers. Scores always use the original ten.','',
 '|Variant|Reductive Materialism|Scientific Spirituality|Poetic Naturalism|Conspiracy Analyst|Q10|','|---|---:|---:|---:|---:|---|');
for(const [name,o] of Object.entries(variants)){
 const values=read(fixed,o);
 table.push('|'+[name,...[id.red,id.spirit,id.poem,id.analyst].map(k=>values[k].toFixed(2)),next(fixed.slice(0,9),o).id].join('|')+'|');
}
table.push('','## Per cosmology','','Percent top-five credit. Mixed test counts include both label positions. A zero describes these paths only.','',
 '|Cosmology|Skip|Unsure|Test n|Live|Empirical|Direct AI|Cap|Half pair|Combined|Final|Both|Neutral unsure|Cover 1|Cover 3|Cover neutral|',
 '|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for(const v of app.views){
 const n=sets.test.filter(p=>p.labels.some(l=>l.id===v.id)).length;
 table.push('|'+[v.name+' ('+v.id+')',pct(results.sparse.live.byProfile[v.id]),pct(results.unsure.live.byProfile[v.id]),n,...['live','empirical','directAI','cap','halfPair','combined','final','both','neutralUnsure','cover1','cover3','coverNeutral'].map(k=>pct(results.test[k].byProfile[v.id]))].join('|')+'|');
}
table.push('','## Sparse misses','','Best possible rank within ties. A score of 1 or below is ineligible. Unasked positives are scripted answers checked in standard wording only. They are leads for further tests.','',
 '|Cosmology|Score|Rank|Positive prompts seen|Unasked positive prompts|','|---|---:|---:|---|---|',...diagnostics.map(row=>'|'+row.join('|')+'|'));
save('REPORT.md',table.join('\n')+'\n');
console.log(table.slice(0,20).join('\n'));
