import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const nodes={},select=k=>nodes[k]??={};
const root=select('#quiz');
root.querySelector=select;root.focus=()=>{};
const form=select('form');
form.querySelector=select;

let inputs;
form.querySelectorAll=()=>inputs=[...root.innerHTML.matchAll(/name="choice" value="([^"]+)"/g)].map(m=>({name:'choice',value:m[1],checked:false}));
globalThis.document={querySelector:select};
globalThis.window={scrollTo(){}};
globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL('../dist/bank.json',import.meta.url)))});
await import('../dist/quiz.mjs');
await new Promise(r=>setImmediate(r));
select('#begin').onclick();
function answer(key){
 const input=key?inputs.find(i=>i.value===key):inputs[0];
 input.checked=true;
 form.onchange({target:input});
 form.onsubmit({preventDefault(){}});
}
answer();select('#back').onclick();
for(let t=1;t<=10;t++){
 assert(root.innerHTML.includes('QUESTION '+t+' /'));
 assert(!root.innerHTML.includes('name="cue"'));
 answer();
}
assert(root.innerHTML.includes('Why this match?'));
assert(root.innerHTML.includes('Which feels most like you?'));
assert(!root.innerHTML.includes('Leave unrated'));
const {voices}=await import('../dist/voices.mjs');
const bank=JSON.parse(readFileSync(new URL('../dist/bank.json',import.meta.url)));
assert.deepEqual(Object.keys(voices).sort(),bank.data.worldviews.map(v=>v.id).sort());
assert.equal(new Set(Object.values(voices)).size,107);
const {notes}=await import('../dist/affinity.mjs');
assert.deepEqual(Object.keys(notes).sort(),Object.keys(voices).sort());
assert.equal(new Set(Object.values(notes)).size,107);
assert(Object.values(notes).every(note=>note.trim().length>0));
const center=root.innerHTML.match(/name="center" value="([^"]+)"/)[1];
select('#centers').querySelector=()=>({value:center});
select('#centers').reset=()=>{};
select('#gift').querySelector=select;
select('#centers').onsubmit({preventDefault(){}});
assert(select('#gift').innerHTML.includes(voices[center]));
assert(select('#gift').innerHTML.includes('Copy secret link'));
assert(select('#choose').hidden);
select('#change').onclick();
assert(!select('#choose').hidden);
select('#blend').onclick();
assert(select('#gift').innerHTML.includes('matches</h1>'));
assert(root.innerHTML.includes("By topic"));
select('#reset').onclick();
for(let t=1;t<=10;t++)answer('skip');
assert(root.innerHTML.includes('Still a mystery'));
console.log('Built quiz, back, results, restart and all skips passed');
select('#reset').onclick();
for(const key of ['none','works+philosophy+open-ended+revisable','empirical','unsure','none','unsure','none','purpose-unknowable','mind','no']){
 for(const v of key.split('+')){
  const input=inputs.find(i=>i.value===v);
  input.checked=true;
  form.onchange({target:input});
 }
 form.onsubmit({preventDefault(){}});
}
assert(root.innerHTML.includes('strict lab rules'));
assert(root.innerHTML.includes('Universal Mind'));
assert(root.innerHTML.includes('You left these open'));
assert(root.innerHTML.includes('Save a private copy'));
console.log('Mixed certainty portrait passed');
