import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const nodes={},select=k=>nodes[k]??={};
const root=select('#quiz');
root.querySelector=select;root.focus=()=>{};
select('#replay').remove=()=>{};select('#results').querySelector=()=>true;
const pngCallbacks=[];
const context=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{})});
const pngCanvas={getContext:()=>context,toBlob:fn=>pngCallbacks.push(fn)};
Object.assign(select('a'),{isConnected:true,removeAttribute(k){delete this[k]},setAttribute(k,v){this[k]=v}});
const quickMail={querySelector:select,elements:{email:{value:'test@example.com'},glow:{checked:false}}};
select('.quick').querySelector=k=>k==='form'?quickMail:select(k);
const turn=select('#turn');
turn.querySelector=select;
turn.querySelectorAll=()=>[];
const form=select('form');
form.insertAdjacentHTML=()=>{};
const sky=select('#sky');
sky.querySelectorAll=()=>[];
select('#focusStar').style={};
select('#focusStar').setAttribute=()=>{};
select('#entry').querySelector=select;
select('#speech').append=()=>{};
select('#full').focus=()=>{};
select('#results [aria-pressed="true"]').focus=()=>{};
globalThis.matchMedia=()=>({matches:true});
globalThis.location={hash:''};
globalThis.scrollTo=()=>{};
globalThis.window={scrollTo,addEventListener(){}};
globalThis.document={body:{},getElementById:id=>select('#'+id),querySelector:select,createElement:t=>t==="canvas"?pngCanvas:({})};
form.querySelector=select;

let inputs;
form.querySelectorAll=()=>inputs=[...turn.innerHTML.matchAll(/name="answer" value="([^"]+)"/g)].map(m=>({name:'choice',value:m[1],checked:false}));


globalThis.fetch=async()=>({ok:true,json:async()=>JSON.parse(readFileSync(new URL('../dist/bank.json',import.meta.url)))});
await import('../dist/quiz.mjs');
await new Promise(r=>setImmediate(r));
select('button').onclick();
function answer(key){
 const input=key?inputs.find(i=>i.value===key):inputs[0];
 input.checked=true;
 form.onchange({target:input});
 form.onsubmit({preventDefault(){}});
}
answer();select('#back').onclick();
for(let t=1;t<=10;t++){
 assert(turn.innerHTML.includes('Question '+t+' of'));
 assert(!turn.innerHTML.includes('name="cue"'));
 answer();
}
assert(turn.innerHTML.includes('Which feels like home?'));
assert(turn.innerHTML.indexOf('id="full"')>turn.innerHTML.lastIndexOf('class="match"'));
select('#gift').querySelector=select;
const choices=[...turn.innerHTML.matchAll(/data-j="(\d+)"/g)].map(m=>+m[1]);
const pick=j=>select('#results').onclick({target:{closest:()=>({dataset:{j}})}});
assert(turn.innerHTML.includes('Email my results'));
assert(turn.innerHTML.includes('Download constellation PNG'));
assert(!readFileSync(new URL('../dist/index.html',import.meta.url),'utf8').includes('#atlas'));
const calls=[],fetchBank=globalThis.fetch;
globalThis.fetch=async(url,{body})=>{
  calls.push([url,JSON.parse(body)]);
  return {ok:true,json:async()=>({token:'test-token'})};
};
const send=()=>quickMail.onsubmit({preventDefault(){}});
pick(choices[1]);
assert.equal(calls.length,0);
const png=new Blob(['test'],{type:'image/png'});
pngCallbacks[1](png);
const url=select('a').href;
assert(url.startsWith('blob:'));
pngCallbacks[0](png);
assert.equal(select('a').href,url);
await send();
assert.deepEqual(calls.map(c=>c[0]),['/api/share','/api/email']);
assert.equal(calls[0][1].glow,undefined);
assert.equal(calls[1][1].token,'test-token');
quickMail.elements.glow.checked=true;
await send();
assert.equal(calls[2][1].glow.length,107);

select('#full').onclick();
assert(root.innerHTML.includes('Why these matches?'));
assert(!root.innerHTML.includes('Circle a favorite?'));
const {voices}=await import('../dist/voices.mjs');
const bank=JSON.parse(readFileSync(new URL('../dist/bank.json',import.meta.url)));
assert.deepEqual(Object.keys(voices).sort(),bank.data.worldviews.map(v=>v.id).sort());
assert.equal(new Set(Object.values(voices)).size,107);
const {notes}=await import('../dist/affinity.mjs');
assert.deepEqual(Object.keys(notes).sort(),Object.keys(voices).sort());
assert.equal(new Set(Object.values(notes)).size,107);
assert(Object.values(notes).every(note=>note.trim().length>0));
const center=bank.data.worldviews[choices[1]].id;
assert.equal(calls[0][1].favorite,center);
assert.equal(calls[0][1].ids[0],center);
assert(!select('#gift').innerHTML.includes('class="compare"'));
assert(select('#gift').innerHTML.includes(voices[center]));
assert(select('#gift').innerHTML.includes('Copy secret link'));
assert(select('#gift').innerHTML.includes('Email my link'));
assert(select('#gift').innerHTML.includes('Download constellation PNG'));
select('#change').onclick();
pick(choices[0]);
await send();
assert.equal(calls[4][1].favorite,bank.data.worldviews[choices[0]].id);
globalThis.fetch=fetchBank;
select('#full').onclick();
assert(select('#gift').innerHTML.includes(voices[bank.data.worldviews[choices[0]].id]));
select('#change').onclick();
pick(choices[0]);
select('#full').onclick();
assert(select('#gift').innerHTML.includes('matches</h1>'));
assert(root.innerHTML.includes("By topic"));
select('#returnSky').onclick();select('#again').onclick();select('button').onclick();
for(let t=1;t<=10;t++)answer('skip');
assert(turn.innerHTML.includes('Still an open sky.'));select('#full').onclick();assert(root.innerHTML.includes('Still a mystery'));
console.log('Built quiz, back, results, restart and all skips passed');
select('#returnSky').onclick();select('#again').onclick();select('button').onclick();
for(const key of ['none','works+philosophy+open-ended+revisable','empirical','unsure','none','unsure','none','purpose-unknowable','mind','no']){
 for(const v of key.split('+')){
  const input=inputs.find(i=>i.value===v);
  input.checked=true;
  form.onchange({target:input});
 }
 form.onsubmit({preventDefault(){}});
}
select('#full').onclick();assert(root.innerHTML.includes('strict lab rules'));
assert(root.innerHTML.includes('Universal Mind'));
assert(root.innerHTML.includes('You left these open'));
assert(root.innerHTML.includes('Save a private copy'));
console.log('Mixed certainty portrait passed');

import {stars} from '../dist/stars.mjs'
import {engine} from '../dist/logic.mjs'
const game=engine(bank)
assert.deepEqual(stars.map(v=>v.id),game.app.views.map(v=>v.id))
const replay=['none','works+philosophy+open-ended+revisable','empirical','none','none','unsure','unsure','coordinated-deception','collusion-lead','no']
let history=[]
for(const key of replay){
 const q=game.next(history)
 history=game.app.record(history,q,game.app.answer(q.id,key.split('+')))
}
const scores=game.scores(history),ranked=game.sorted(scores)
assert.equal(ranked.filter(j=>scores[j]>=scores[ranked[4]]).length,9)
const {app,next,react}=game
let poses=new Set()
for(let run=0;run<33;run++){
let path=[],u=0,k=0
for(let i=0;i<10;i++){
let q=next(path),code=run===32?q.options[0].id:run===0?'unsure':run===1?'skip':run===2?(i%2?'skip':'unsure'):['unsure','skip',q.options[0].id,q.options.at(-1).id][(run>>i%4)%4]
path=app.record(path,q,app.answer(q.id,[code]));u+=code==='unsure';k+=code==='skip'
let [m,t]=react(path);poses.add(m)
if(!k)assert(!['wink','sideeye','whisper'].includes(m))
if(!u)assert(!['blush','shy','smitten'].includes(m))
if(i<9&&code==='skip'&&k===2)assert.equal(m,'sideeye')
if(i<9&&code==='unsure'&&u===2)assert.equal(m,'shy')
if(i===9&&k>=3&&u>=3)assert(t.includes('our own questions'))
}}
assert.equal(poses.size,24);console.log(poses)
