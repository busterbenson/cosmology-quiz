import {app,sets} from '../../tests/cohort.mjs';
import {single} from './scripts.mjs';
import {prompts} from './prompts.mjs';
import {model} from './model.mjs';
import {summary,evaluate} from '../metrics.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {play,score}=model(app,JSON.parse(readFileSync(new URL('../selected.json',import.meta.url))),sets.train);
const pct=x=>(100*x).toFixed(2);
const out=['# Follow-up trials','',
'These are simulations of the evidence available from each proposed checklist. We reuse scripted answers to individual questions. Wording, willingness to tick a box and comprehension need human tests. Unchecked boxes contribute nothing. A checklist receives at most one boost per cosmology, the strongest explicit endorsement, with no extra rarity bonus or penalties. Previously asked features are omitted. A blank checklist leaves all scores unchanged.','',
'Each column uses the same initial path. Replace drops question ten and tries the checklist. Extra retains ten turns and adds the checklist. These menus take more reading than a binary question. A new appearance counts only when the intended profile crosses onto the actual shortlist, including ties.',''];
for(const [name,question,items] of prompts){
 out.push('## '+name,'',question+' Select any that fit.','',...items.map(([,text])=>'- '+text),'','Also offer “None of these”, “I’m not sure” and “Skip”.','');
}
const people={skip:single,unsure:single,validation:sets.validation,test:sets.test};
const names=new Map(app.views.map(v=>[v.id,v.name]));
const paths=Object.fromEntries(Object.entries(people).map(([k,list])=>[k,list.map(p=>{
 const path=play(p.answers,{},k==='unsure'?'unsure':'skip');
 return {...p,path,full:score(path),nine:score(path.slice(0,9))};
})]));
function run({path,labels,answers,full,nine},items,extra){
 const asked=new Set((extra?path:path.slice(0,9)).flatMap(([q])=>app.pool.get(q).keys));
 const selected=items.filter(([k,,a='yes'])=>!app.pool.get(k).keys.some(key=>asked.has(key))&&answers[k]===a)
   .map(([k,,a='yes'])=>app.pool.get(k).forms.standard.branches.get(a).weights);
 const rows=(extra?full:nine).map((r,i)=>({...r,score:r.score*Math.max(1,...selected.map(w=>w[i]))}));
 const intended=rows.find(r=>r.id===labels[0].id);
 const visible=intended.score>1&&rows.filter(r=>r.score>intended.score).length<5;
 return {labels,visible,...evaluate(rows,labels)};
}
const baseline=Object.fromEntries(Object.entries(paths).map(([k,ps])=>[k,ps.map(p=>run(p,[],true))]));
assert.equal(baseline.skip.filter(r=>r.visible).length,75);
const misses=new Set(),details=[];
out.push('## Results','','Macro recall gives each cosmology equal weight and splits credit for ties at fifth. Visible counts below use the sparse Skip scripts. Gains and losses are relative to the current ten questions.','',
'|Menu|Mode|Visible /107|Gained|Lost|Unsure visible /107|Validation macro %|Test macro %|Test NDCG %|','|---|---|---:|---:|---:|---:|---:|---:|---:|');
for(const [name,,items] of [['Control','',[]],...prompts]){
 for(const extra of name==='Control'?[true]:[false,true]){
 const data=Object.fromEntries(Object.entries(paths).map(([k,ps])=>[k,ps.map(p=>run(p,items,extra))]));
 const diff=on=>data.skip.flatMap((r,i)=>r.visible===on&&r.visible!==baseline.skip[i].visible?[names.get(r.labels[0].id)]:[]);
 const gain=diff(true),loss=diff(false),test=summary(data.test);
 if(extra)gain.forEach(v=>misses.add(v));
 const mode=name==='Control'?'Live':extra?'Extra':'Replace';
 out.push('|'+[name,mode,data.skip.filter(r=>r.visible).length,gain.length,loss.length,data.unsure.filter(r=>r.visible).length,pct(summary(data.validation).macro),pct(test.macro),pct(test.ndcg)].join('|')+'|');
 if(extra&&items.length)details.push('### '+name,'','Gained — '+(gain.join(', ')||'none'),'','Lost — '+(loss.join(', ')||'none'),'');
 }}
out.push('','## Who changed with an extra prompt?','',...details,'Across separate extra-prompt runs, '+misses.size+' of the original 32 misses surfaced at least once. This is an upper bound for choosing among these menus on these paths. No router knows the intended profile in advance.','',
'Still missing — '+baseline.skip.filter(r=>!r.visible&&!misses.has(names.get(r.labels[0].id))).map(r=>names.get(r.labels[0].id)).join(', '),'');
writeFileSync(new URL('COVERAGE.md',import.meta.url),out.join('\n'));
