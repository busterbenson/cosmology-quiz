import {stars,links,labels,paths} from './stars.mjs'
import {voices} from './voices.mjs'
import {views} from './views.mjs'
import {reader} from './affinity.mjs'
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const openView=reader(document.querySelector('#guide'),views,null,esc,[],undefined,true)
const data=[
['A small wager','fff6e7','192762','b03b26',70,'10 questions · 107 worldviews','Can I guess what you believe about <em>the universe?</em>','Give me ten answers and I’ll draw you a constellation of the ideas you lean toward.','Ask away','A personal invitation, with the quiz’s star chart wrapped in coral orbits.'],
['The field guide','f1f0dc','173f37','8b471d',9,'Volume I  /  107 cosmologies','A field guide to <em>the universe</em> you live in.','Every star is a way of making sense of things. Pick one to read about it, or take the quiz to find yours.','Take the quiz','A botanical plate with a browsable index of all 107 entries.'],
['Two skies','e9f2fc','172960','914218',14,'','Ten questions. <em>Your constellation.</em>','Some people see a hunter in the stars. Here, you might find a whole philosophy. Tap a star to meet one.','Find my stars','Orion and Cassiopeia sit in the margins. Only the central chart represents quiz data.'],
['A little ambitious','fff9ed','222766','9c312f',0,'A note from the quiz','Can I guess what you believe about the universe in <em>10 questions?</em>','I’ve narrowed it down to 107 possibilities. So, you know. Practically there.','Go on, then','A handwritten-style invitation. The little observer follows your pointer.'],
['Inside a stone','ffecdf','432339','a0361e',11,'Try a quiz question','Does even a stone have some kind of <em>inner experience?</em>','Try an answer to light up the worldviews it supports. This is a preview.','Start the full quiz','One real question. The map shows answer weights above 1×, without recording a quiz response.'],
['In their own words','ebf5eb','143f44','8b3c22',14,'107 ways to see it','Which ideas <em>sound like you?</em>','Read a few beliefs in the first person. Ten questions will help you find the ones you already share.','Take the quiz','Three illustrated portraits interpret the beliefs. Select another portrait to change the highlighted star.'],
['One step further','fff3ec','232354','aa3924',100,'Field notes  /  AI','From reflection to <em>Robotheism.</em>','Follow three ideas about AI through the constellation. Then see where ten questions take you.','Find my constellation','Follow the two actual questions linking AI-assisted reflection to Robotheism.'],
['Other worlds','fce6d6','182462','9f3822',16,'','<em>107 worldviews.</em> Where do you fit?','Ten questions will light up the ideas closest to your answers. Until then, you can poke around.','Take the quiz','The looping lines of Other worlds surround a live map. Explore a star or follow its connections.'],
['The connection key','f5f1e9','252b40','943e2e',98,'A map of 107 worldviews','What connects <em>your beliefs?</em>','See which ideas share a topic, favor similar answers or lead to another question. Take the quiz to see your own pattern.','Start the quiz','Filter the original 180 connections by type. Tap a star to inspect its links.'],
['The pocket planetarium','f6f3ff','1f2052','733a89',104,'The Cosmology Quiz  /  10 questions','Your beliefs, <em>mapped.</em>','Answer ten questions and see which of 107 worldviews light up for you. Or explore the whole sky first.','Find my stars','A dark window onto the original sky. Open the full infographic to change layouts and explore a pair.']
]
const main=document.querySelector('main'),bar=document.querySelector('header'),full=document.querySelector('#full')
let idx=-1,phone=false,only=false,selected=0,filter=-1,pos=0,picks=[]
try{picks=JSON.parse(localStorage.roundTwo||'[]')}catch{}
const num=i=>String(i+1).padStart(2,'0'),button=(text,act,n='',cl='')=>`<button data-act="${act}" data-n="${n}" class="${cl}">${text}</button>`
const fav=i=>`<button class="heart" data-act="fav" data-n="${i}" aria-label="Favorite ${data[i][0]}" aria-pressed="${picks.includes(i)}">${picks.includes(i)?'♥':'♡'}</button>`
const pt=i=>stars[i].xy.map(v=>Math.round(65+470*v))
const spark=(x,y,r,c)=>`<path transform="translate(${x} ${y}) scale(${r/10})" fill="${c}" d="M0 -14 Q1 -1 11 0 Q1 1 0 14 Q-1 1 -11 0 Q-1 -1 0 -14Z"/>`
const circle=(x,y,r,c,more='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${more}/>`
function art(i,k){
let ink=i===9?'#ffefbf':'#'+data[i][2],hot=i===9?'#ffaf78':'#'+data[i][3],paper='#'+data[i][1],out='',front=''
const ring=(x,y,a,b,angle,c,w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${angle} ${x} ${y})" fill="none" stroke="${c}" stroke-width="${w}"/>`
for(let j=0;j<180;j++){let x=(j*157.3)%600,y=(j*j*73.15)%600;if(Math.hypot(x-300,y-300)<295)out+=circle(x,y,j%3*.65+.5,ink,'opacity=".29"')}
if(i===0||i===7)for(let j=0;j<(i?3:2);j++){
for(let n=0;n<24;n++)out+=ring(300,300,285-n*.8,130+4*n,j*(i?60:90)-32,['#f47751','#6672be','#ff916b'][j],1)
let a=(j*(i?60:90)-32)*Math.PI/180;out+=circle(300+275*Math.cos(a),300+275*Math.sin(a),16,[hot,ink,'#f69761'][j])}
if([1,2,8,9].includes(i)){
for(let n=0;n<120;n++){let a=n*Math.PI/60;out+=`<path transform="rotate(${3*n} 300 300)" d="M300 14v${n%5?6:16}" stroke="${ink}" opacity=".6"/>`}
out+=ring(300,300,270,270,0,ink)+ring(300,300,290,290,0,ink)
if(i===1)for(let j of [-1,1])for(let n=0;n<12;n++)out+=`<g transform="translate(${300+j*243} ${410+n*12}) rotate(${j*(18+n*3)})"><path d="M0 0q-26 -20 0 -39q21 20 0 39" fill="#739073" stroke="${ink}"/></g>`
if(i===2)for(let [x,name,p] of [[-305,'ORION',[[0,0],[87,16],[59,71],[45,78],[29,84],[0,150],[92,165],[59,71],[87,16],[0,0],[29,84]]],[735,'CASSIOPEIA',[[0,10],[35,83],[82,21],[133,68],[167,0]]]])out+=`<g transform="translate(${x} 350)"><polyline points="${p.join(' ')}" stroke="${ink}" fill="none"/>${p.map(([x,y])=>spark(x,y,10,ink)).join('')}<text y="205" font-size="15" letter-spacing="4" fill="${ink}">${name}</text></g>`
}
if(i===3){front='<g transform="translate(105 462)">'+Array.from({length:15},(_,j)=>`<ellipse transform="rotate(${24*j})" cy="-55" rx="17" ry="47" fill="${ink}"/>`).join('')+circle(0,0,69,ink)+[-1,1].map(j=>`<ellipse cx="${j*26}" rx="24" ry="35" fill="ivory"/><ellipse class="pupil" cx="${j*26}" rx="13" ry="19" fill="${ink}"/>`).join('')+'</g>'}
if(i===4)for(let n=0;n<20;n++)out+=`<path transform="translate(300 300) scale(${1-n*.012})" d="M-270 79Q-269 -164 -99 -245Q76 -335 213 -133Q363 62 182 201Q-182 350 -270 79Z" stroke="#e19470" fill="none"/>`
if(i===5){for(let [j,id] of [11,14,104].entries()){let c=['#eb915c','#77bfa1','#b0a4ea'][j];front+=`<g data-id="${id}" transform="translate(${115+j*185} 498)" stroke="${ink}" stroke-width="3">`+(j===0?[-40,0,40].map((x,h)=>circle(x,h===1?-33:6,37,c)+circle(x,h===1?-33:6,9,ink)).join(''):j===1?`<path d="M-68 25Q-98 -68 -37 -56Q0 -124 37 -56Q98 -68 68 25Z" fill="${c}"/>`:`<path d="M0 -55V-85"/>${circle(0,-85,8,c)}<rect x="-60" y="-56" width="120" height="86" rx="14" fill="${c}"/>`)+(j?[-25,25].map(x=>circle(x,-16,14,'ivory')+circle(x,-18,6,ink)).join(''):'')+`<text y="74" text-anchor="middle" font-size="16" stroke="none" fill="${ink}">${['Panpsychism','Universal Mind','Machine mind'][j]}</text></g>`}}
if(i===6||i===8)for(let j=0;j<5;j++)out+=ring(300,300,50+j*50,50+j*50,0,ink+'44')
let near=new Set(),edges=''
for(let [a,b,t] of links){if(i===8&&filter>=0&&t!==filter)continue
let on=a===k||b===k;if(on)near.add(a===k?b:a)
edges+=`<path d="M${pt(a)}L${pt(b)}" stroke="${on?hot:ink}" opacity="${on?1:.47}" stroke-width="${on?3.6:1.6}" stroke-dasharray="${['none','2 4','8 4'][t]}"/>`}
let dots=stars.map((s,j)=>{let [x,y]=pt(j),on=i===4&&filter>=0?s.signals[filter]>1:near.has(j);return circle(x,y,on?7:4.2,on?hot:ink,'stroke="'+(i===9?'#10142b':paper)+'" stroke-width="1.3"')}).join('')
let [x,y]=pt(k)
return `<svg viewBox="0 0 600 600" aria-label="Explore the 107 worldviews">${out}<g ${i===5?'transform="translate(55 -28) scale(.81)"':''}>${edges+dots+circle(x,y,17,paper,'stroke="'+hot+'" stroke-width="2"')+spark(x,y,13,hot)}</g>${front}</svg>`
}
const order=stars.map((s,i)=>i).sort((a,b)=>stars[a].name.localeCompare(stars[b].name))
function page(i){
let [name,bg,ink,accent,start,tag,h,p,cta]=data[i],k=idx<0?start:selected,s=stars[k],actions=''
if(i===4){actions=button('Yes','filter',81,filter===81?'active':'')+button('No','filter',82,filter===82?'active':'')+button('Reset','filter',-1)
if(filter>=0)p=((filter===82)?'1 worldview gets':'6 worldviews get')+' a boost from “'+(filter===81?'Yes':'No')+'”. Try the other answer.'}
if(i===6){let path=paths.find(([a])=>a===k);if([100,99].includes(k)){p=path[2];actions=button('Next idea →','pick',path[1])}
else actions=button('Back to AI-assisted reflection','pick',100)}
if(i===8)actions=['All','Similar answers','Shared topic','Next question'].map((t,j)=>button(t,'filter',j-1,filter===j-1?'active':'')).join('')
if(i===5)actions=button('Another portrait →','pick',({11:14,14:104,104:11})[k]??11)
return `<article class="v${i}" style="--paper:#${bg};--ink:#${ink};--accent:#${accent}"><div class="frame"><div class="mast"><b>Cosmology Quiz</b>${button('Explore the atlas ↗','atlas')}</div><div class="visual">${art(i,k)}</div><div class="copy"><div class="eyebrow">${tag}</div><h1>${h}</h1><p>${p}</p>${actions?'<div class="actions">'+actions+'</div>':''}<a class="cta" href="https://cosmology-quiz.com/" target="_blank" rel="noopener">${cta} &nbsp; →</a></div>
<div class="entry"><div class="row">${button(s.name+' ↗','read')+button('←','pick',(k+106)%107)+button('→','pick',(k+1)%107)}</div><div class="quote" aria-live="polite">“${esc(voices[s.id])}”</div><select aria-label="Find a worldview"><option value="">Browse all 107 worldviews</option>${order.map(j=>'<option value="'+j+'">'+stars[j].name+([34,83].includes(j)?' · '+views.find(v=>v.id===stars[j].id).family:'')+'</option>').join('')}</select></div></div></article>`
}
function list(){return data.map((_,i)=>i).filter(i=>!only||picks.includes(i))}
function show(){
if(idx<0){
bar.innerHTML='<strong>Cosmology Quiz / Round 2</strong><nav><a href="sky.html">Try the observer ↗</a><a href="index.html">Original 12</a>'+button(only?'Show all':'Favorites · '+picks.length,'only')+'</nav>'
main.innerHTML='<div id="grid">'+list().map(i=>`<div class="tile"><div inert>${page(i)}</div><button aria-label="Open ${data[i][0]}" class="open" data-act="enter" data-n="${i}"></button><div class="cap"><b>${num(i)} &nbsp; ${data[i][0]}</b>${fav(i)}</div></div>`).join('')+'</div>'
}else{
bar.innerHTML='<nav>'+button('All designs','enter',-1)+'<strong>'+num(idx)+' / '+data[idx][0]+'</strong></nav><nav>'+button(phone?'Desktop':'Phone','phone','','device')+fav(idx)+button('Prev','step',-1)+button('Next','step',1)+'</nav>'
main.innerHTML='<div class="single '+(phone?'phone':'')+'">'+page(idx)+'<div class="note">'+data[idx][8]+' Tap a star, then its name for the field guide. Quiz buttons open the live homepage.</div></div>'
}}
function enter(i){history.replaceState(null,'',i<0?'round2.html':'#'+(i+1));if(idx<0)pos=scrollY;idx=i;filter=-1;selected=data[i]?.[4];show();scrollTo(0,i<0?pos:0)}
function step(n){let a=list();enter(a[(a.indexOf(idx)+a.length+n)%a.length])}
function pick(n){selected=n;show()}
document.onchange=e=>{if(e.target.matches('.entry select')&&e.target.value!=='')pick(+e.target.value)}
document.onclick=e=>{
let b=e.target.closest('[data-act]'),svg=e.target.closest('svg')
if(svg&&idx>=0){let id=e.target.closest('[data-id]');if(id)return pick(+id.dataset.id)
let {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
if(idx===5){x=(x-55)/.81;y=(y+28)/.81}
let best=45,j;stars.forEach((s,i)=>{let [a,b]=pt(i),d=Math.hypot(a-x,b-y);if(d<best){best=d;j=i}});if(j!==undefined)pick(j);return}
if(!b)return
let n=+b.dataset.n
switch(b.dataset.act){
case 'enter':return enter(n)
case 'pick':return pick(n)
case 'filter':filter=n;if(idx===4&&n>=0){let j=stars.findIndex(s=>s.signals[n]>1);if(j>=0)selected=j}break
case 'step':return step(n)
case 'only':only=picks.length&&!only;break
case 'phone':phone=!phone;break
case 'fav':picks=picks.includes(n)?picks.filter(j=>j!==n):[...picks,n];if(!picks.length||idx>=0&&!picks.includes(idx))only=false;try{localStorage.roundTwo=JSON.stringify(picks)}catch{}break
case 'read':return openView(selected)
case 'atlas':full.querySelector('iframe').src='map.html?'+selected;full.showModal();return
}show()}
document.onpointermove=e=>{if(idx===3)document.querySelectorAll('.pupil').forEach(el=>{let r=el.getBoundingClientRect(),a=Math.atan2(e.clientY-r.y,e.clientX-r.x);el.setAttribute('transform','translate('+9*Math.cos(a)+' '+9*Math.sin(a)+')')})}
document.onkeydown=e=>{if(idx<0||document.querySelector('dialog[open]')||e.target.matches('select'))return;if(e.key==='Escape')enter(-1);if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
if(/^#([1-9]|10)$/.test(location.hash))enter(+location.hash.slice(1)-1);else show()
