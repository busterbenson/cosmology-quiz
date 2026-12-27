import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
import {withCoverage} from '../coverage.mjs';
const trial=withCoverage(data);
const old=interview(data),updated=interview(trial);
function bounds(app,i){
 const ranges=[...app.pool.values()].map(q=>[...q.forms.standard.branches.values()].map(b=>b.weights[i]));
 return [Math.min,Math.max].map(f=>ranges.reduce((p,x)=>p*f(...x),1));
}
const gap=([lo,hi])=>lo>.25||hi<4;
const targets=old.views.flatMap((v,i)=>gap(bounds(old,i))?[i]:[]);
assert.equal(targets.length,24);
const claims=Object.entries(trial.interview.features).filter(([k])=>!data.interview.features[k]);
assert.equal(claims.length,24);
console.log('# Coverage candidates\n\nRun `node v3/tests/gaps.mjs`. Standard wording, products of the best or worst response per question across the entire menu. These are theoretical extremes, including explicit rejection of every item on a checklist. They do not establish a routable ten-turn path. All 24 lack a low score and five also lack a high score.\n');
console.log('| Profile | Before min / max | Trial min / max | Claim | Yes / No / Unsure | Basis in profile |\n|---|---|---|---|---|---|');
for(const i of targets){
 const v=old.views[i],hits=claims.filter(([,f])=>f.judgments[v.id]);
 assert.equal(hits.length,1);
 const [[k,f]]=hits,c=f.judgments[v.id];
 console.log('| '+[v.name,...[old,updated].map(a=>bounds(a,i).map(x=>+x.toPrecision(8)).join(' / ')),k+' • '+f.claim,[c.yes,c.no,c.unsure].join(' / '),c.why].join(' | ')+' |');
}
const left=targets.filter(i=>gap(bounds(updated,i)));
console.log('\nBoth thresholds available for '+(old.views.length-left.length)+' of 107. Remaining gaps include '+left.map(i=>old.views[i].name).join(', ')+'.');
console.log('\nThese are hypotheses from V3 descriptions. Raw Yes 10 becomes 5 in standard checklists. Only None applies all No weights. Unchecked items can incur smaller penalties. Other profiles remain neutral pending cross-profile review. Several prompts overlap with existing questions, especially hidden knowledge and particle experience. Keep the trial separate until correlated evidence and shared endorsements are audited. Broad statements may reward many people who would not identify with the intended profile.');
