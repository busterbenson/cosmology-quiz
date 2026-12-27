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
element('wording').value='auto';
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
nodes.policy.value='adaptive';
for(const [cue,mode] of [['leaning','exploratory'],['confident','strong']]){
 nodes.reset.onclick();
 for(const code of ['one','matter']){
   assert.match(nodes.signal.textContent,/standard/);
   check(code);
   assert.equal(nodes.cue.hidden,false);
   nodes.form.onchange({target:{name:'cue',value:cue}});
   submit();
 }
 assert.ok(nodes.signal.textContent.includes(mode));
 assert.match(nodes.card.innerHTML,/approach/i);
 const previous=nodes.standings.innerHTML;
 nodes.wording.value='standard';nodes.wording.onchange();
 assert.match(nodes.signal.textContent,/standard/);
 assert.equal(nodes.standings.innerHTML,previous);
 nodes.wording.value='auto';nodes.wording.onchange();
 nodes.history.onclick({target:{closest:()=>({dataset:{back:'1'}})}});
 assert.match(nodes.signal.textContent,/standard/);
}
nodes.reset.onclick();
for(let i=0;i<2;i++){check('unsure');assert.ok(nodes.cue.hidden);submit();}
assert.match(nodes.signal.textContent,/exploratory/);
nodes.reset.onclick();
assert.match(nodes.signal.textContent,/0 answered/);
console.log('Confidence, Unsure and history rollback passed');
nodes.policy.value='opportunity';nodes.policy.onchange();
for(let i=0;i<5;i++){check('skip');submit();}
assert.match(nodes.routing.innerHTML,/Opportunity bonus/);
const order=nodes.routing.innerHTML;
nodes.policy.onchange();
assert.equal(nodes.routing.innerHTML,order);
check('skip');submit();
assert.match(nodes.counts.textContent,/107 untouched/);
console.log('Opportunity controls passed');
globalThis.location={search:'?coverage=1'};
globalThis.document.querySelector=element;
nodes.policy.value='dynamic';
await import('../play.mjs?trial');
await new Promise(resolve=>setImmediate(resolve));
assert.match(nodes['h1 small'].textContent,/33 prompts/);
assert.match(nodes.routing.innerHTML,/Spiritual practice/);
for(let i=0;i<10;i++){check('skip');submit();}
assert.match(nodes.card.innerHTML,/Interview complete/);
assert.match(nodes.counts.textContent,/107 untouched/);
console.log('Coverage trial with dynamic routing passed');
