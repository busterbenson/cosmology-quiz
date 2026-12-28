import {affinity} from './affinity.mjs';
import {stars,labels,links,groups,paths} from './stars.mjs';
import {voices} from './voices.mjs';

const width=1200,left=65,top=182,size=1070;
const project=xy=>xy.map(([x,y])=>[left+size*x,top+size*y]);
const base={coords:project(stars.map(s=>s.xy)),links};
const styles=[[],[3,7],[13,6]];
const colors=['#bfd9fa71','#ddaaff99','#ffce8399'];
const byID=new Map(stars.map((s,i)=>[s.id,i]));
const gold='#ffd78d',ice='#99eee4',white='#fcf6ed';
const angle=2*Math.PI;
const fmt=(s)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const titles=[[.27,.455,'KINSHIP'],[.557,.15,'VISITORS'],[.535,.35,'INQUIRY'],[.827,.215,'INFORMATION'],
 [.618,.535,'AI'],[.852,.53,'CREATION'],[.154,.765,'WORLDS'],[.5,.86,'ONENESS']];
export function relationship(i,j){
 if(i===j)return {topics:[]};
 const topics=Object.keys(groups).filter(k=>groups[k].includes(i)&&groups[k].includes(j));
 const path=paths.find(([a,b])=>(a===i&&b===j)||(a===j&&b===i));
 const via=path?undefined:paths.find(([a,b])=>(a===i||a===j)&&paths.some(([c,d])=>b===c&&d===(a===i?j:i)));
 return {topics,path,via};
}
export const imageCard='<div class="atlas"><canvas aria-label="Map of 107 worldviews with your matches numbered"></canvas>'+
 '<a id="image" hidden download="my-constellation.png">Download constellation PNG</a></div>';
export function compare(i,j){
 const a=stars[i].signals,b=stars[j].signals;
 const terms=labels.map((label,k)=>({label,a:a[k]??1,b:b[k]??1})).filter(t=>!t.label.text.endsWith('— Both.'));
 const shared=terms.filter(t=>t.a>1&&t.b>1).sort((x,y)=>Math.min(y.a,y.b)-Math.min(x.a,x.b))[0];
 const contrast=terms.filter(t=>Math.max(t.a,t.b)>1&&Math.min(t.a,t.b)<=1).sort((x,y)=>Math.abs(Math.log(y.a/y.b))-Math.abs(Math.log(x.a/x.b)))[0];
 return {shared,contrast};
}
export function appearance(level){
 const t=Math.max(0,(level-16)/15);
 const blue=level>=30;
 const core=level<=12?'rgb('+Math.round(164+4*level)+',120,134)':
  level<16?'#9293ab':level===16?'#a3abc6':blue?'#9ccaff':
  'rgb('+Math.round(162+46*t)+','+Math.round(172+49*t)+','+Math.round(198+39*t)+')';
 return {core,blue,radius:level<=16?4+level*.15:6.5+6*t*t,glow:t*t};
}
function draw(canvas,ids,favorite,exploring,levels,map=base){
 const {coords,links}=map;
 const height=exploring?1330:1390+ids.length*78;
 canvas.width=width;canvas.height=height;
 const c=canvas.getContext('2d');
 const text=(t,x,y,font,color=white,max=1080,align='center')=>{
  c.fillStyle=color;c.font=font;c.textAlign=align;c.fillText(t,x,y,max);
 };
 const dot=(x,y,r,color)=>{
  c.beginPath();c.arc(x,y,r,0,angle);c.fillStyle=color;c.fill();
 };
 const haze=(x,y,r,color)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,r,g);
 };
 const spark=(x,y,r,color)=>{
  c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);
  for(const [a,b] of [[.75,0],[0,1],[-.75,0],[0,-1]])c.quadraticCurveTo(x,y,x+a*r,y+b*r);
  c.fill();dot(x,y,r*.19,color);
 };
 c.fillStyle='#0b1125';c.fillRect(0,0,width,height);
 haze(880,740,720,'#483479');haze(250,510,520,'#154659');haze(290,1100,450,'#512c48');
 let seed=777;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let k=0;k<1900;k++)dot(rand()*width,rand()*height,.45+rand()*1.3,'#d5ebff40');
 text('C O S M O L O G Y   Q U I Z      /      1 0 7    W O R L D V I E W S',600,57,'22px monospace',gold);
 text(exploring?(map.title??'The sky of ideas'):favorite?stars[ids[0]].name:'My corner of the universe',600,137,'60px Georgia');
 if(map===base)for(const [x,y,t] of titles)text(t,left+x*size,top+y*size,'22px monospace','#c7c6e4');
 const set=new Set(ids);
 for(const [a,b,kind] of links){
  c.setLineDash(styles[kind]);
  const both=set.has(a)&&set.has(b);
  c.beginPath();c.moveTo(...coords[a]);c.lineTo(...coords[b]);
  c.strokeStyle=both?'#ffe9b5':colors[kind];c.lineWidth=both?4:2.2;c.stroke();
 }
 c.setLineDash([]);
 for(const [i,[x,y]] of coords.entries()){
  if(levels){
   const level=levels[stars[i].id];
   const {core,blue,radius,glow}=appearance(level);
   if(glow>0)haze(x,y,18+42*glow,'rgba('+(blue?'91,160,255,':'167,188,235,')+(.05+.4*glow)+')');
   if(!set.has(i)){
    dot(x,y,radius,core);
    if(blue)spark(x,y,24,'#b7dcff');
   }
   continue;
  }
  if(set.has(i))continue;
  dot(x,y,7,'#dde6fc');haze(x,y,22,'#a4dfff38');
 }
 ids.forEach((i,j)=>{
  const [x,y]=coords[i],chosen=favorite&&j===0,color=chosen?gold:ice;
  if(!levels)haze(x,y,68,chosen?'#ffc65890':'#78e4dc68');
  if(levels){
   const {core}=appearance(levels[stars[i].id]);
   dot(x,y,22,'#101830');dot(x,y,19,core);
  }else{dot(x,y,22,color);dot(x,y,19,'#101830');}
  text(String(j+1),x,y+11,'bold 30px sans-serif',levels?'#0a2430':color,42);
  if(chosen){c.beginPath();c.arc(x,y,26,0,angle);c.strokeStyle=gold;c.lineWidth=4;c.stroke();}
 });
 if(exploring)return;
 text(levels?'Brighter stars match more strongly.':'Neighbors share answers, topics or questions.',600,1310,'34px Georgia',white);
 text(levels?'Rose · weakest      Gray · neutral      Blue · strongest':'Solid · answers      Dotted · topic      Dashed · next question',600,1350,'29px Georgia','#c8c5de');
 ids.forEach((i,j)=>{
  const y=1426+78*j,color=j===0&&favorite?gold:levels?appearance(levels[stars[i].id]).core:ice;
  text(String(j+1).padStart(2,'0'),104,y,'30px monospace',color);
  text(stars[i].name,164,y,'41px Georgia',color,820,'left');
  if(j===0&&favorite)text('MY PICK',1050,y,'25px monospace',color);
 });
}
export function downloadURL(views,favorite,levels){
 const canvas=document.createElement('canvas');
 draw(canvas,views.slice(0,10).map(v=>byID.get(v.id)),favorite,false,levels);
 return canvas.toDataURL('image/png');
}
function panel(parent,ids,exploring,atlas){
 const panel=parent.querySelector('.compare');
 if(!panel)return;
 const order=stars.map((_,i)=>i).sort((i,j)=>stars[i].name.localeCompare(stars[j].name));
 const option=i=>'<option value="'+i+'">'+fmt(stars[i].name)+(i===34?' · Islamic philosophy':i===83?' · Theistic evolution':'')+'</option>';
 panel.innerHTML='<h2>What connects these ideas?</h2><p>Two stars can wrestle with the same question and disagree about the answer.</p>'+
 '<div class="pair">'+['First idea','Compare with'].map((t,k)=>'<div><label for="star'+k+'">'+t+'</label><select id="star'+k+'">'+order.map(option).join('')+'</select><p class="voice"></p></div>').join('')+'</div>'+
 '<div class="reading" aria-live="polite"></div><div class="neighbors"></div>'+
 '<details class="method"><summary>How to read the sky</summary><p>The stars stay put from quiz to quiz. '+(exploring?'Gold marks the first idea and mint marks the second.':'Gold marks your pick. Numbered stars appear in the key.')+' Left, right, up and down have no fixed meaning. Distant stars can still share beliefs.</p><p>My usual mix is 50% similar answers, 30% shared topics and 20% questions that might take you from one idea to another. I drew those paths by hand. Following one is entirely optional.</p></details>';
 const [first,second]=panel.querySelectorAll('select');
 const caption=parent.querySelector('#mapPair');
 const fields=panel.querySelectorAll('.voice');
 const refresh=()=>{
  const i=+first.value,j=+second.value;
  if(caption)caption.textContent='1. '+stars[i].name+'   /   2. '+stars[j].name;
  const {shared,contrast}=compare(i,j);
  const {topics,path,via}=relationship(i,j);
  fields[0].textContent=voices[stars[i].id];fields[1].textContent=voices[stars[j].id];
  const block=(title,t)=>'<small>'+fmt(title)+'</small><p>'+fmt(t)+'</p>';
  const stronger=contrast&&contrast.a>contrast.b?i:j;
  const detail=(name,t)=>block(name,t.label.text)+'<div class="weightpair"><span>'+fmt(stars[i].name)+' &nbsp; '+t.a+'×</span><span>'+fmt(stars[j].name)+' &nbsp; '+t.b+'×</span></div>';
  panel.querySelector('.reading').innerHTML=i===j?'<p>Pick a different star to compare two ideas.</p>':
   (topics.length?block('Shared ground',topics.join(' · ')):'')+
   (path?block(stars[path[0]].name+' → '+stars[path[1]].name,path[2]):'')+
   (via?block('A possible step in between',stars[via[1]].name)+'<button class="secondary" data-view="'+stars[via[1]].id+'">Read about this idea →</button>':'')+
   (shared?detail('Both favor this answer · '+shared.label.topic,shared):'<p>I couldn’t find an answer that boosts both.</p>')+
   (contrast?detail('Favors '+stars[stronger].name+' · '+contrast.label.topic,contrast):'<p>So far, the quiz has no answer that supports just one of these two views.</p>');
  if(i!==j&&(shared||contrast))panel.querySelector('.reading').insertAdjacentHTML('beforeend','<p class="hint">Here’s how I score this answer on its own. Above 1 helps a match. Below 1 hurts it.</p>');
  const near=[...new Set([...atlas.map.links.filter(([a,b])=>a===i||b===i).map(([a,b])=>a===i?b:a),...stars[i].near])];
  const chips=(title,group)=>group.length?'<p>'+title+'</p>'+group.map(k=>'<button class="secondary" data-index="'+k+'" aria-pressed="'+(j===k)+'">'+fmt(stars[k].name)+'</button>').join(''):'';
  const choices=panel.querySelector('.neighbors');
  choices.innerHTML=chips('Compare another match',ids.filter(k=>k!==i))+chips('Related ideas',near.filter(k=>!ids.includes(k)))+
    (near.length?'':'<p>No close neighbors yet.</p>');
  for(const b of choices.querySelectorAll('button'))b.onclick=()=>{second.value=b.dataset.index;refresh();panel.scrollIntoView({block:'nearest'});};
  if(exploring)draw(parent.querySelector('canvas'),[...new Set([i,j])],true,true,null,atlas.map);
 };
 first.value=ids[0]??byID.get(exploring?'ai-practice':'view_dcbac60557');
 second.value=ids[1]??(exploring?byID.get('ai-divinity'):stars[+first.value].near[0]??order.find(k=>k!==+first.value));
 first.onchange=second.onchange=refresh;
 atlas.refresh=refresh;
 refresh();
 return i=>{
  if(i===+first.value)return;
  second.value=i;refresh();
 };
}
export const comparison='<section class="compare"></section>';
export function sky(parent,views,favorite,exploring=false,levels=null,openStar=null){
 const canvas=parent.querySelector('canvas');
 if(!canvas?.getContext)return;
 const all=views.map(v=>byID.get(v.id)),ids=all.slice(0,10);
 const atlas={map:base};
 const pick=panel(parent,all,exploring,atlas);
 const frame=document.createElement('div');
 frame.className='starframe';
 canvas.replaceWith(frame);frame.append(canvas);
 const key=document.createElement('div');
 key.className='linekey';
 key.innerHTML='<span>Similar answers</span><span>Shared topic</span><span>Next question</span>';
 frame.after(key);
 const tip=document.createElement('button');
 tip.type='button';tip.className='starname';tip.hidden=true;
 frame.append(tip);
 let active;
 const hide=()=>{tip.hidden=true;active=undefined;};
 tip.onclick=()=>openStar?.(active);
 frame.onkeydown=e=>{if(e.key==='Escape')hide();};
 const hit=e=>{
  const rect=e.currentTarget.getBoundingClientRect(),scale=width/rect.width;
  const x=(e.clientX-rect.left)*scale,y=(e.clientY-rect.top)*scale;
  let best=48,index;
  const {coords}=atlas.map;
  coords.forEach(([a,b],i)=>{const d=Math.hypot(a-x,b-y);if(d<best){index=i;best=d;}});
  if(index===undefined||index===active){hide();return;}
  active=index;
  const star=stars[index];
  if(exploring)pick?.(index);
  tip.replaceChildren();
  const name=document.createElement('strong');name.textContent=star.name+' →';tip.append(name);
  if(levels){const note=document.createElement('span');note.textContent=affinity(levels[star.id]);tip.append(note);}
  tip.hidden=false;
  const [sx,sy]=coords[index];
  const px=sx/scale,py=sy/scale;
  tip.style.left=Math.max(4,Math.min(rect.width-tip.offsetWidth-4,px-tip.offsetWidth/2))+'px';
  tip.style.top=(py>tip.offsetHeight+18?py-tip.offsetHeight-14:py+14)+'px';
  tip.style.setProperty('--pin',Math.max(9,Math.min(tip.offsetWidth-9,px-tip.offsetLeft))+'px');
  tip.classList.toggle('below',py<=tip.offsetHeight+18);
 };
 if(exploring){
  canvas.onclick=hit;
  const menu=parent.querySelector('#layout'),readout=parent.querySelector('#mix');
  if(menu)import('./layouts.mjs').then(({layouts})=>{
   const titles={Answers:'Answers first',Topics:'Topics first',Questions:'Next questions first',Bridge:'More paths',Context:'More context',Original:'Original map'};
   for(const [key,value] of Object.entries(titles))menu.add(new Option(value,key));
   menu.disabled=false;
   menu.onchange=()=>{
    hide();
    const option=layouts[menu.value];
    atlas.map=option?{coords:project(option.xy),links:option.links,title:titles[menu.value]}:base;
    key.hidden=menu.value==='Original';
    const weights=option?option.weights:[.5,.3,.2];
    readout.textContent=weights?weights.map((w,i)=>Math.round(w*100)+'% '+['answers','topics','next questions'][i]).join(' · '):'Original · 70% answers, 20% question overlap, 10% broad themes';
    atlas.refresh();
   };
  }).catch(()=>{menu.hidden=true;});
  return;
 }
 draw(canvas,ids,favorite,false,levels);
 const link=parent.querySelector('#image');
 canvas.toBlob(blob=>{
  if(!blob||!link.isConnected||!canvas.isConnected)return;
  link.href=URL.createObjectURL(blob);link.hidden=false;
  const img=new Image();
  img.alt=canvas.getAttribute('aria-label');img.className='map';img.onclick=hit;
  img.onload=()=>canvas.replaceWith(img);img.src=link.href;
 },'image/png');
}

// Same fixed positions as the downloadable map. The preview never enters the quiz path.
export function preview(home,open){
 const sample=home.querySelector('#sample'),map=sample.querySelector('.starmap');
 const point=i=>stars[i].xy.map(v=>25+950*v);
 const line=([i,j,kind])=>{
  const [x,y]=point(i),[a,b]=point(j);
  return '<line stroke-dasharray="'+(styles[kind].join(' ')||'none')+'" x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'"/>';
 };
 let seed=107;
 const random=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 const dust=Array.from({length:430},()=>'<circle cx="'+random()*1000+'" cy="'+random()*1000+'" r="'+(random()*1.8+.5)+'"/>').join('');
 map.innerHTML='<svg viewBox="0 0 1000 1000" role="img" aria-label="107 connected worldviews. Use the previous and next buttons to browse.">'+
  '<g fill="#daecff" opacity=".35">'+dust+'</g>'+links.map(line).join('')+
  stars.map((s,i)=>'<g transform="translate('+point(i)+')"><circle class="sun" r="'+(5+i%4)+'"/></g>').join('')+
  '<g class="selected"><circle r="29" fill="none" stroke="#ffda95" stroke-width="2"/><path d="M0 -24 Q3 -3 19 0 Q3 3 0 24 Q-3 3 -19 0 Q-3 -3 0 -24"/></g></svg>';
 const svg=map.querySelector('svg'),edges=svg.querySelectorAll('line'),dots=svg.querySelectorAll('.sun');
 const example=sample.querySelector('.example');
 let current;
 function select(i){
  current=i;
  const s=stars[i],near=new Set();
  links.forEach(([a,b],k)=>{
   edges[k].classList.toggle('lit',a===i||b===i);
   if(a===i||b===i)near.add(a===i?b:a);
  });
  dots.forEach((dot,k)=>{dot.classList.toggle('friend',near.has(k));dot.style.opacity=k===i?'0':'1';});
  svg.querySelector('.selected').setAttribute('transform','translate('+point(i)+')');
  example.querySelector('small').textContent=s.name+' →';
  example.querySelector('span').textContent='“'+voices[s.id]+'”';
 }
 svg.onclick=e=>{
  const {left,top,width}=svg.getBoundingClientRect();
  let nearest,dist=45;
  stars.forEach((s,i)=>{
   const [x,y]=point(i),d=Math.hypot((e.clientX-left)*1000/width-x,(e.clientY-top)*1000/width-y);
   if(d<dist){nearest=i;dist=d;}
  });
  if(nearest!==undefined)select(nearest);
 };
 example.onclick=()=>open(current);
 sample.querySelectorAll('.browse button').forEach((b,k)=>b.onclick=()=>select((current+(k?1:-1)+stars.length)%stars.length));
 select(byID.get('view_6972a18ed5'));
 sample.hidden=false;
}
