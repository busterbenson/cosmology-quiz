// Exercise the actual lab event handlers and inspect the generated export without a browser.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for (const expanded of [false,true]){
  let dom={},click,blob;
  globalThis.location={search:expanded?'?candidates=1':''};
  globalThis.document={
    getElementById:id=>dom[id]??={value:id==='filter'?'all':'',options:[],querySelector:()=>({focus(){}})},
    addEventListener:(e,f)=>click=dataset=>f({target:{closest:()=>({dataset})}}),
    createElement:()=>({click(){}})
  };
  globalThis.window={scrollTo(){}};
  globalThis.fetch=async path=>({ok:true,json:()=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)))});
  URL.createObjectURL=b=>{blob=b;return 'blob:x'};
  await import('../lab.mjs?test='+expanded);
  await new Promise(resolve=>setImmediate(resolve));
  assert.match(dom.stage.innerHTML,/I’m not sure/);
  assert.equal(dom.stage.innerHTML.includes('ask-ancient-contact'),expanded);
  click({mode:'unsure'});
  dom.filter.value='unsure';dom.filter.onchange();
  assert.equal(dom.count.textContent,'18 of 107');
  dom.export.onclick();
  const csv=await blob.text();
  assert.equal(csv.split('\r\n').length,1+107*(expanded?30:6));
  assert.equal(csv.includes('"candidate"'),expanded);
  for(const value of ['gaps','splits','separate','reach','weak']){
    dom.order.value=value;dom.order.onchange();
    assert.match(dom.stage.innerHTML,/Live pairs/);
  }
  if(expanded){
    click({compound:'physical-reality',option:'deeper'});
    assert.match(dom.stage.innerHTML,/1 of 30 features/);
    assert.match(dom.stage.innerHTML,/data-pick="ask-spacetime"/);
    assert.match(csv,/Conflicts with the selected foundation/);
    assert.ok(!dom.stage.innerHTML.includes('data-pick="matter-energy"'));
    click({back:'0'});
    assert.match(dom.stage.innerHTML,/data-compound="god-belief"/);
    click({compound:'god-belief',option:'source'});
    assert.match(dom.stage.innerHTML,/1 of 30 features/);
    assert.ok(!dom.stage.innerHTML.includes('data-pick="only-one-god"'));
    click({back:'0'});
    click({pick:'ask-deliberate-creation'});
    dom.filter.value='gaps';dom.filter.onchange();
    assert.equal(dom.count.textContent,'7 of 107');
    click({answer:'yes'});
    click({pick:'ask-fine-tuning'});
    assert.match(dom.stage.innerHTML,/Deliberate creation \(reviewed\)/);
    click({back:'0'});
  }
  click({answer:'skip'});click({back:'0'});
  for(let i=0;i<(expanded?30:6);i++)click({answer:'unsure'});
  assert.match(dom.stage.innerHTML,/Interview complete/);
  if(!expanded)assert.match(dom.sky.innerHTML,/105 of 107 viable/);
}
console.log('Reviewed and expanded labs passed.');
