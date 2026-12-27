import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {model,answers} from '../engine.mjs';
import {includeCandidates,coverage,contribution,bounds,covered,separation} from '../candidates.mjs';

const read=k=>JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)));
const base=Object.fromEntries(['worldviews','questions','features','scores','sources'].map(k=>[k,read(k)]));
const bank=read('candidates');
const before=JSON.stringify(base);
const all=includeCandidates(base,bank);
all.choices=read('choices');
const m=model(all), baseline=model(base);
assert.equal(JSON.stringify(base),before);
assert.equal(bank.length,24);
assert.equal(m.topics.size,30);
assert.equal(m.prompts.size,30);
assert.equal(new Set(all.questions.map(q=>q.feature_id)).size,30);
assert.equal(m.views.size,107);
const reference=coverage(base), expanded=coverage(all);
assert.deepEqual(reference,{both:34,low:34,high:48,patterns:42});
assert.deepEqual(expanded,{both:84,low:84,high:95,patterns:94});
const invalid=structuredClone(bank[0]);
invalid.judgments.unknown={};
assert.throws(()=>includeCandidates(base,[invalid]),/Unknown worldview/);
assert.throws(()=>includeCandidates(base,[{...bank[0],question:bank[1].question}]),/Invalid candidate/);
const keys=all.features.map(f=>f.id);
const now=m.tally();
for(const item of bank){
  const {feature,question,judgments}=item;
  const skip=m.tally([[question.id,'skip']]);
  assert.ok(feature.claim && feature.domain && question.text.endsWith('?'));
  assert.ok(feature.related.every(k=>k!==feature.id&&m.topics.has(k)));
  for(const key of feature.refs)assert.match(base.sources[key].url,/^https:\/\//);
  const preview=m.preview([],question);
  for(const [i,v] of all.worldviews.entries()){
    const c=m.scores[v.id].judgments[feature.id];
    if(!judgments[v.id])assert.equal(c.basis,'missing');
    else assert.ok(c.why.trim()&&['open','core','inference'].includes(c.basis));
    if(c.yes===10||c.no===10)assert.equal(c.basis,'core');
    for(const a of answers){
      const result=a==='skip'?skip.rows[i]:preview[a].rows[i];
      assert.equal(result.score,a==='skip'?1:c[a]);
    }
  }
  const single=coverage(includeCandidates(base,[item]));
  const extra=contribution(all,feature.id);
  assert.equal(single.both-reference.both,extra.gaps.size);
  assert.equal(single.low-reference.low,extra.low);
  assert.equal(single.high-reference.high,extra.high);
}
const get=(name,key)=>m.scores[all.worldviews.find(v=>v.name===name).id].judgments[key];
assert.equal(get('Panpsychism','stone-experience').no,1);
assert.equal(get('Panpsychism','natural-persons').yes,1);
assert.equal(get('Spiritual connection with AI','machine-feeling').yes,1);
assert.equal(get('Mathematical Universe Hypothesis','math-identity').yes,10);
assert.equal(get('It from Bit','math-identity').yes,1);
assert.equal(get('Ancestral Continuity','spirit-messages').yes,10);
assert.deepEqual(m.tally(all.questions.map(q=>[q.id,'skip'])).rows,now.rows);
assert.deepEqual(m.tally(base.questions.map(q=>[q.id,'yes'])).rows,
  baseline.tally(base.questions.map(q=>[q.id,'yes'])).rows);
// Construct actual paths attaining both bounds for every profile.
for(const [i,v] of all.worldviews.entries()){
  const row=m.scores[v.id],target=bounds(row,keys);
  for(const [k,fn] of [['low',Math.min],['high',Math.max]]){
    const path=all.questions.map(q=>{
      const c=row.judgments[q.feature_id];
      const factors=answers.map(a=>a==='skip'?1:c[a]);
      return [q.id,answers[factors.indexOf(fn(...factors))]];
    });
    assert.equal(m.tally(path).rows[i].score,target[k]);
    assert.equal(m.tally(path.reverse()).rows[i].score,target[k]);
  }
}
const capped=structuredClone(all);
for(const row of Object.values(capped.scores))for(const {feature} of bank){
  const c=row.judgments[feature.id];
  for(const a of ['yes','no'])c[a]=Math.max(.5,Math.min(2,c[a]));
}
const report=[
  '# V3 question audit','',
  'Generated with `node v3/tests/candidates.mjs`. Each row uses the individual profile and independent answer weights. Bounds allow every combination of answers, including Skip. They do not predict actual respondents.','',
  '| Bank | Can reach ≤0.25 | Can reach ≥4 | Both | Distinct patterns |',
  '|---|---:|---:|---:|---:|',
  ...[['Reviewed six',reference],['With all candidates',expanded],['With candidate factors limited to 0.5–2',coverage(capped)]].map(([name,r])=>'| '+[name,r.low,r.high,r.both,r.patterns].join(' | ')+' |'),
  '','## Question comparisons','',
  'Exits, movement and live pair comparisons start from 107 equal scores. Low, high, both and ties compare each candidate to the reviewed six. For a reviewed question, restore it to the other five. Ties count pairs whose entire response patterns were identical before adding the feature. Counts overlap across rows.','',
  '| Feature | Status | Yes exits | No exits | Yes moved | No moved | Unsure moved | Min pairs | New low | New high | New both | Ties split |',
  '|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|'
];
for(const {q,yes,no,unsure} of m.rank()){
  const key=q.feature_id, d=contribution(all,key);
  report.push('| '+[m.topics.get(key).name,q.status,yes.out,no.out,yes.changed,no.changed,unsure.changed,separation(m.scores,now,key),d.low,d.high,d.gaps.size,d.splits].join(' | ')+' |');
}
report.push('','## Profile ranges','','The final column lists candidates that individually close a remaining gap when added to the reviewed six. Some profiles need a combination.','','| Profile | Family | Six min | Six max | All min | All max | Reaches both with all | Individual additions |','|---|---|---:|---:|---:|---:|---|---|');
const impacts=bank.map(({feature:f})=>[f.name,contribution(all,f.id).gaps]);
for(const v of all.worldviews){
  const row=m.scores[v.id],a=bounds(row,base.features.map(f=>f.id)),b=bounds(row,keys);
  report.push('| '+[v.name,v.family,a.low,a.high,b.low,b.high,covered(b)?'Yes':'No',impacts.filter(([,ids])=>ids.has(v.id)).map(([name])=>name).join(', ')||'—'].join(' | ')+' |');
}
report.push('','## Multiple-choice alternatives','',
  'Both variants are optional. Counts use the revised weights from a fresh start. Skip and Unsure are excluded from the minimum. The God variant replaces the count weight for specific responses. The physical variant applies one weight, including explicit conflicts with other foundations.','',
  '| Variant | Response | Moved | Out | Viable |','|---|---|---:|---:|---:|');
assert.equal(m.alternatives.size,2);
for(const {q,options,weak} of m.choicePreviews()){
  for(const opt of options){
    const history=[[q.id,opt.id]];
    const separate=Object.entries(opt.effects).map(([k,a])=>[all.questions.find(t=>t.feature_id===k).id,a]);
    const key=opt.effects[q.features[0]],response=q.responses?.[key];
    if(response){
      for(const r of opt.rows)assert.equal(r.score,m.responseWeight(q.id,key,r.id)?.factor??1);
    }else assert.deepEqual(m.tally(history),m.tally(separate));
    assert.deepEqual(m.tally(history).rows,opt.rows);
    assert.equal(opt.out,107-opt.viable);
    assert.ok(m.rank(history).every(t=>!q.features.includes(t.q.feature_id)));
    assert.ok(m.choicePreviews([[separate[0][0],'yes']]).every(t=>t.q!==q));
    assert.throws(()=>m.tally([...history,[separate[0][0],'yes']]),/only once/);
    assert.throws(()=>m.tally([[separate[0][0],'yes'],...history]),/only once/);
    report.push('| '+[q.name,opt.text,opt.changed,opt.out,opt.viable].join(' | ')+' |');
  }
  report.push('| '+q.name+' | Minimum exits across substantive choices | — | '+weak+' | — |');
}
const godScore=(name,a)=>m.tally([['god-belief',a]]).rows[all.worldviews.findIndex(v=>v.name===name)].score;
assert.equal(godScore('Hard Polytheism','none'),0.1);
assert.equal(godScore('Hard Polytheism','plural'),5);
assert.equal(godScore('Classical Pantheism','source'),10);
assert.equal(godScore('Scientific Pantheism','source'),5);
assert.equal(godScore('Many-worlds interpretation','source'),1);
assert.equal(godScore('Classical theism','skip'),1);
assert.equal(godScore('Classical Deism','unsure'),0.5);
assert.ok(m.rank([['god-belief','source']]).some(t=>t.q.feature_id==='deliberate-creation'));
const physical=(name,a)=>m.tally([['physical-reality',a]]).rows[all.worldviews.findIndex(v=>v.name===name)].score;
for(const [name,want] of [
  ['Reductive Materialism',.1],['Universal Mind',.1],['It from Bit',5],
  ['Mathematical Universe Hypothesis',5],['Simulation hypothesis',2],
  ['Buddhist Emptiness',1],['Many-worlds interpretation',1],
  ['Conscious Simulation',.5],['Philosophical Dualism',1]
])assert.equal(physical(name,'deeper'),want);
assert.equal(physical('Reductive Materialism','unsure'),.5);
assert.equal(physical('Reductive Materialism','skip'),1);
assert.equal(physical('Philosophical Dualism','dual'),5);
assert.equal(physical('Universal Mind','mind'),10);
assert.equal(physical('It from Bit','matter'),.5);
assert.ok(m.rank([['physical-reality','deeper']]).some(t=>t.q.feature_id==='spacetime'));
// Both ordinary and named alternatives can supply the single Unsure penalty.
const byName=name=>all.worldviews.find(v=>v.name===name).id;
assert.equal(m.responseWeight('god-belief','belief-unsure',byName('Classical theism')).inheritedFrom,'one');
assert.equal(m.responseWeight('physical-reality','foundation-unsure',byName('It from Bit')).inheritedFrom,'deeper');
assert.equal(godScore('Classical Pantheism','unsure'),.5); // source ×10 and one ×5
assert.equal(godScore('Monistic Pantheism','unsure'),.8);
assert.equal(godScore('Scientific Pantheism','unsure'),1);
assert.equal(godScore('Epistemological Agnosticism','unsure'),1.25);
assert.equal(physical('Philosophical Dualism','unsure'),.8);
assert.equal(physical('Mystical Agnosticism','unsure'),2);
assert.equal(physical('Simulation hypothesis','unsure'),1);
const variant=structuredClone(all);
const key=byName('Philosophical Dualism');
variant.choices[1].responses.dual.judgments[key].factor=10;
assert.equal(model(variant).responseWeight('physical-reality','foundation-unsure',key).factor,.5);
for(const q of all.choices){
  assert.deepEqual(m.tally([[q.id,'skip']]).rows,now.rows);
  assert.ok(m.tally([[q.id,'unsure']]).rows.some(r=>r.score<1));
}
const wrong=structuredClone(all);
wrong.choices[1].responses.deeper.contrasts.push('foundation-unsure');
assert.throws(()=>model(wrong),/Invalid contrast/);
const bad=structuredClone(all);
bad.choices[0].options[0].effects.rain='yes';
assert.throws(()=>model(bad),/Invalid effects/);
assert.throws(()=>m.tally([[all.choices[0].id,'unknown']]),/Unknown/);
report.push('','## Unsure by alternative','','Explicit judgments override the strongest direct match. The inherited column counts only penalties supplied by this fallback.','','| Question | ×0.5 | ×0.8 | Neutral | ×1.25 | ×2 | Inherited |','|---|---:|---:|---:|---:|---:|---:|');
for(const q of all.choices){
  const rows=m.tally([[q.id,'unsure']]).rows;
  const a=q.options.find(o=>o.id==='unsure').effects[q.features[0]];
  const inherited=rows.filter(r=>m.responseWeight(q.id,a,r.id)?.inheritedFrom).length;
  report.push('| '+[q.name,...[.5,.8,1,1.25,2].map(n=>rows.filter(r=>r.score===n).length),inherited].join(' | ')+' |');
}
console.log(report.join('\n'));
