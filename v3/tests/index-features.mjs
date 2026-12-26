// Rebuild a compact, ID-aligned index from the legacy matrix in the parent repo.
// V2 annotations are evidence to inspect. They never become V3 exclusions here.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const path = name => new URL('../'+name,import.meta.url);
const read = name => JSON.parse(readFileSync(path(name)));
const ref=read('cosmology-v3-reference.json');
const {cosmologies}=read('../public/data/cosmology_features.json');
const old = new Map(cosmologies.map(c=>[c.order,c]));
const keys=ref.legacy_feature_audit.map(x=>x.key);
const codes={R:'+',DB:'-',NR:'.','':'?'};
const rows={};
assert.equal(old.size,cosmologies.length);
for(const v of ref.reference_variations){
  if(v.old_order==null) continue;
  const record=old.get(v.old_order);
  assert.equal(record.cosmology,v.label);
  rows[v.id]=keys.map(key=>{
    const value=record.assignments[key];
    assert.ok(Object.hasOwn(codes,value),v.label+' '+key);
    return codes[value];
  }).join('');
}
assert.equal(Object.keys(rows).length,old.size);
const contents=JSON.stringify({source:ref.sources.matrix,legend:codes,keys,rows},null,2)+'\n';
const file=path('data/feature-index.json');
if(process.argv.includes('--check')) assert.equal(readFileSync(file,'utf8'),contents);
else writeFileSync(file,contents);
console.log(Object.keys(rows).length,'aligned rows,',keys.length,'legacy features.');
