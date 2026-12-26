import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {model} from '../engine.mjs';
import {previewClaim} from '../vocabulary.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const v=read('data/vocabulary.json'), w=read('data/worldviews.json');
const m=model(w,read('data/questions.json'),read('tests/answers.json'),read('cosmology-v3-reference.json'));
const ids=new Set(w.map(c=>c.id));
assert.deepEqual(new Set(Object.keys(v.by_id)),ids);
const terms=new Set();
for(const c of w)for(const {role,term} of v.by_id[c.id]){
  assert.ok(v.roles[role] && c.description.includes(term),c.name+' / '+term);
  terms.add(term.toLowerCase());
}
for(const note of v.context){
  assert.ok(note.related.every(id=>ids.has(id)));
  assert.ok(note.sources.length && note.sources.every(s=>s.url.startsWith('https://')));
}
console.log('Tagged descriptions',w.filter(c=>v.by_id[c.id].length).length,'of',ids.size);
for(const choice of v.choices){
  assert.ok(choice.terms.every(t=>terms.has(t.toLowerCase())),choice.label);
  if(choice.proxy)assert.ok(m.lookup[choice.proxy]&&['Y','N'].includes(choice.answer));
  if(choice.support)assert.ok(choice.support.every(id=>m.lookup[choice.proxy].yes.includes(id)));
  for(const strict of [false,true]){
    const result=previewClaim(m,choice,{...m.base,strict});
    const groups=['support','dim','excluded','open'].map(k=>result[k]);
    assert.equal(groups.flat().length,ids.size);
    assert.deepEqual(new Set(groups.flat().map(c=>c.id)),ids);
    assert.equal(result.viable,ids.size-result.excluded.length);
    if(!choice.proxy)assert.equal(result.open.length,ids.size);
    if(!strict)assert.equal(result.excluded.length,0);
    console.log(choice.label,strict?'strict':'soft',...groups.map(g=>g.length),result.viable);
  }
}
