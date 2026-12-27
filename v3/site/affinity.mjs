const cutoff=.25; // Verified against engine.mjs in tests/atlas.mjs
import {stars} from './stars.mjs';
import {voices} from './voices.mjs';

// Map equal multiplicative steps to equal increments, with 1× at the midpoint.
// A fixed ID sort keeps the short snapshot independent of chart position.
const ids=stars.map(v=>v.id).sort();
export function light(score){
 if(score===1)return 16;
 if(score===0)return 0;
 const step=Math.min(15,Math.max(1,Math.round(Math.abs(Math.log2(score))*2)));
 // Do not round across the inclusive viability boundary.
 if(score>1)return 16+step;
 return score<=cutoff?Math.min(12,16-step):Math.max(13,16-step);
}
export function encodeLight(rows){
 const levels=new Map(rows.map(r=>[r.id,light(r.score)]));
 return ids.map(id=>levels.get(id).toString(32)).join('');
}
export function decodeLight(code){
 if(typeof code!=='string'||code.length!==ids.length||!/^[0-9a-v]+$/.test(code))return null;
 return Object.fromEntries(ids.map((id,i)=>[id,parseInt(code[i],32)]));
}
export function affinity(level){
 return level==null?'':level===0?'Ruled out':level<=12?'Below cutoff':level<16?'Some tension':level===16?'No net change':level<20?'Some support':level<27?'Moderate support':level<30?'Strong support':'Very strong support';
}
export const legend=levels=>levels?
 '<p class="lightkey"><span>Rose · ≤ 0.25×</span><span>Gray · neutral</span><span>Blue · strongest</span></p><p class="hint">Tap a star to see its name, then tap the label to explore. The sky uses 32 brightness levels. A gold ring marks a personal pick.</p>':
 '<p class="hint">This link includes the matches only. Tap a star, then its name to learn more.</p>';
export function resultList(views,favorite,levels,esc){
 return '<section class="skylist"><h2>Explore your matches</h2>'+views.map((v,i)=>
  '<button class="story" data-view="'+v.id+'"><small>✦ '+(i<10?(i+1)+' &nbsp; ':'')+esc(v.name)+(v.id===favorite?' · PERSONAL PICK':'')+'</small>'+
  '<span>'+esc(voices[v.id])+'</span><b>'+(levels?affinity(levels[v.id])+' · ':'')+'Explore this view →</b></button>').join('')+'</section>';
}
const notes={
 view_c23f4bc72c:'Here, thought can reach beyond the thinker. Imagine two people who prepare for an interview in exactly the same way. One also visualizes getting the job. This view leaves room for the visualization itself to change the outcome, even if it changes nothing about the interview.',
 view_dcbac60557:'Think of a wave asking where the ocean begins. The wave has its own shape and history, yet every bit of it is ocean. In this view, the deepest sense of “I” has the same relationship to reality as a whole. Recognizing that unity is the point. Getting the ocean to do your bidding is a separate question.',
 view_cf4ac9fe90:'Imagine a dream that keeps running when you wake up, with other dreamers still inside. Here, a larger consciousness generates the world we share. What makes this a simulation theory is the idea that someone or something is producing this particular reality.',
 view_3ddc1a78b4:'Imagine a forest as a single living community. Now extend that picture to the whole universe. In this view, all the parts depend on one another, and the life of the whole is itself divine. A tree is one place where that sacred whole takes form.',
 view_79eba3a02f:'When someone says a room has a certain energy, do they mean a mood, or something they believe they can actually sense and work with? This view takes the second possibility seriously. Ideas such as auras and chakras offer different ways of describing that experience.',
 view_981b63126a:'The emphasis here is on vitality shared among beings and on the relationships that sustain it. The quiz groups several distinct traditions under this heading. They differ in how they describe power, responsibility and balance, so this is only a starting point.'
};
const prompts={
 view_c23f4bc72c:'If your intentions changed your experience but never changed an outside event, would this still feel true?',
 view_dcbac60557:'If you and the universe are one, does that give you any control over what happens in it?',
 view_cf4ac9fe90:'Does a shared dream need a dreamer outside it?',
 view_3ddc1a78b4:'Does being part of a living whole mean the whole is aware of you?',
 view_79eba3a02f:'What would help you tell a literal energy apart from a powerful change in how you feel?',
 view_981b63126a:'What would it mean to care for the vitality of a whole community?'
};
export function reader(root,views,levels,esc,rows=[],evidence=()=>'',exploring=false){
 if(!root.querySelectorAll)return;
 const dialog=document.createElement('dialog');
 dialog.className='fieldguide';
 dialog.setAttribute('aria-labelledby','view-title');
 root.append(dialog);
 const open=id=>{
  const v=views.find(x=>x.id===id),star=stars.find(x=>x.id===id);
  if(!v||!star)return;
  const row=rows.find(x=>x.id===id);
  const score=row?' · '+Number(row.score.toPrecision(3))+'×':'';
  const near=star.near.slice(0,3).map(i=>stars[i]);
  const evidenceList=row?evidence(row.i):'';
  dialog.innerHTML='<div class="closebar"><small>'+esc(v.family)+'</small><button aria-label="Close details" autofocus>Close ×</button></div>'+
    '<h2 id="view-title">'+esc(v.name)+'</h2><p class="lead">'+esc(voices[id])+'</p>'+
    (levels?'<p class="strength">'+affinity(levels[id])+score+'</p>':'')+
    '<h3>Inside this worldview</h3><p>'+esc(notes[id]??v.description)+'</p>'+
    (prompts[id]?'<aside>'+esc(prompts[id])+'</aside>':'')+
    (row?'<h3>How your answers fit</h3>'+(evidenceList?'<ul>'+evidenceList+'</ul>':'<p>No answer changed the score for this view.</p>'):'')+
    (near.length?'<h3>Nearby ideas</h3>'+near.map(s=>'<button class="secondary nearby" data-view="'+s.id+'">'+esc(s.name)+' →</button>').join(''):'')+
    '<button class="compareStar">Compare this idea ↓</button>';
  dialog.querySelector('.closebar button').onclick=()=>dialog.close();
  dialog.querySelector('.compareStar').onclick=()=>{
   dialog.close();
   const a=root.querySelector('#star0'),b=root.querySelector('#star1');
   const key=String(stars.indexOf(star));
   if(exploring||a.value!==key)b.value=key;
   else if(near.length)b.value=String(star.near[0]);
   b.dispatchEvent(new Event('change'));
   root.querySelector('.compare').scrollIntoView({block:'start'});
  };
  if(!dialog.open)dialog.showModal();
  else dialog.querySelector('button').focus();
  dialog.scrollTop=0;
 };
 root.onclick=event=>{
  const item=event.target.closest('[data-view]');
  if(item)open(item.dataset.view);
 };
 if(!exploring){
  const slot=root.querySelector('.atlas');
  const menu=document.createElement('select');
  menu.setAttribute('aria-label','Explore any worldview');
  menu.innerHTML='<option value="">Explore any of the '+views.length+' stars…</option>'+[...views].sort((a,b)=>a.name.localeCompare(b.name)).map(v=>'<option value="'+v.id+'">'+esc(v.name)+' · '+esc(v.family)+'</option>').join('');
  menu.onchange=()=>{if(menu.value)open(menu.value);menu.value='';};
  slot.append(menu);
 }
 return i=>open(stars[i].id);
}
