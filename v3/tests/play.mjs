import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const nodes={};
function element(id){
  return nodes[id]??={value:'adaptive',innerHTML:'',textContent:''};
}
let inputs;
element('answers').querySelectorAll=()=>{
  inputs=[...element('card').innerHTML.matchAll(/name="answer" value="([^"]+)"/g)].map(m=>({value:m[1],checked:false}));
  return inputs;
};
globalThis.document={getElementById:element};
globalThis.window={scrollTo(){}};
globalThis.fetch=async path=>({ok:true,json:()=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)))});
await import('../play.mjs');
await new Promise(resolve=>setImmediate(resolve));
const check=value=>{
  const target=inputs.find(i=>i.value===value);
  assert.ok(target);
  target.checked=!target.checked;
  nodes.form.onchange({target});
};
const submit=()=>nodes.form.onsubmit({preventDefault(){}});
assert.match(nodes.card.innerHTML,/Do you believe in God/);
check('one');submit();
assert.match(nodes.card.innerHTML,/views about reality/);
nodes.policy.value='balanced';nodes.policy.onchange();
assert.match(nodes.card.innerHTML,/Why do you think/);
nodes.history.onclick({target:{closest:()=>({dataset:{back:'0'}})}});
check('none');submit();
assert.match(nodes.card.innerHTML,/views about reality/);
nodes.reset.onclick();
for(let i=0;i<10;i++){
  if(nodes.card.innerHTML.includes('checkbox')){
    check(inputs[0].value);check(inputs[1].value);
    assert.equal(inputs.filter(i=>i.checked).length,2);
    check('none');
    assert.equal(inputs.filter(i=>i.checked).length,1);
    check(inputs[0].value);
    assert.equal(inputs.filter(i=>i.checked).length,1);
    check(inputs[0].value);assert.ok(nodes.continue.disabled);
    check('unsure');
  }
  check('skip');submit();
}
assert.match(nodes.card.innerHTML,/Interview complete/);
assert.match(nodes.counts.textContent,/107 untouched/);
console.log('Adaptive controls passed');
