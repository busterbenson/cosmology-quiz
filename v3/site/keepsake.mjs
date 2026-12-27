import {voices} from './voices.mjs';
import {dimensions} from './experiment/dimensions.mjs';
export function sky(parent,views,favorite){
  const canvas=parent.querySelector('canvas');
  if(!canvas?.getContext)return;
  canvas.width=1200;canvas.height=1400;
  const c=canvas.getContext('2d');
  const grad=c.createRadialGradient(680,450,12,580,600,900);
  grad.addColorStop(0,'#423564');grad.addColorStop(.65,'#181936');grad.addColorStop(1,'#0b1021');
  c.fillStyle=grad;c.fillRect(0,0,1200,1400);
  let seed=favorite?211:71;
  for(const v of views)for(const x of v.id)seed=Math.imul(seed^x.charCodeAt(0),16777619);
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const text=(t,x,y,font,color='#fff6e4',width=1080)=>{
    c.fillStyle=color;c.font=font;c.textAlign='center';c.fillText(t,x,y,width);
  };
  const dot=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
  };
  for(let i=0;i<550;i++)dot(rand()*1200,rand()*1400,rand()*2,'#fff8dc66');
  text('C O N S T E L L A T I O N S     /     0 3',600,80,'23px monospace','#ffda95');
  text(favorite?views[0].name:'My corner of the universe',600,170,'68px Georgia');
  if(favorite)text('MY CENTER',600,219,'22px monospace','#ffda95');
  const top=views.slice(0,5);
  const points=top.map((v,i)=>{
    if(i===0&&favorite)return [600,540];
    const a=(favorite?-.85+(i-1)*2*Math.PI/(top.length-1):-Math.PI/2+i*2*Math.PI/top.length)+(rand()-.5)*.45;
    const radius=top.length===1?0:215+rand()*85;
    return [600+radius*Math.cos(a),540+radius*Math.sin(a)];
  });
  for(const r of [150,240,320]){
    c.beginPath();c.arc(600,540,r,0,Math.PI*2);c.strokeStyle='#ffda9544';c.stroke();
  }
  if(favorite)for(const [x,y] of points.slice(1)){
    c.beginPath();c.moveTo(600,540);c.lineTo(x,y);c.strokeStyle='#ffda9580';c.stroke();
  }
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  c.strokeStyle='#fbdbc7bb';c.lineWidth=2;c.stroke();
  const colors=['#ffdb93','#a5dfdc','#deb8ff','#ffaeae','#deedab'];
  points.forEach(([x,y],i)=>{
    c.shadowColor=colors[i];c.shadowBlur=38;dot(x,y,favorite&&!i?39:17,colors[i]);c.shadowBlur=0;
    text('✦',x,y+18,'55px Georgia',favorite&&!i?'#352744':'#fff');text(String(i+1),x+48,y-34,'26px monospace');
    const v=top[i],line=912+i*85;
    text((i+1)+'   '+v.name,600,line,'42px Georgia',colors[i]);
    text(dimensions[v.id].join('  ·  ').toUpperCase(),600,line+31,'20px monospace','#d8d3ef');
  });
  text(views.length>5?'Five of '+views.length+' matches · ties included in full results':'A constellation of ideas',600,1362,'24px Georgia');
  const link=parent.querySelector('#image');
  canvas.toBlob(blob=>{
    if(!blob||!link.isConnected||!canvas.isConnected)return;
    link.href=URL.createObjectURL(blob);
    link.hidden=false;
    const image=new Image();
    image.alt=canvas.getAttribute('aria-label');
    image.src=link.href;
    image.className='map';
    image.onload=()=>canvas.replaceWith(image);
  },'image/png');
}
export const imageCard='<canvas aria-label="Illustration of up to five matches, listed below"></canvas><a id="image" hidden download="my-constellation.png">Download constellation PNG</a>';
export async function api(action,body){
  const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error(r.status===429?'Please try again in an hour.':'Request failed. Please try again later.');
  return r.json();
}
export async function restore(root,views,esc){
  const hash=typeof location==='undefined'?'':location.hash;
  if(hash.startsWith('#withdraw=')){
    root.innerHTML='<h1>Delete your response?</h1><p>This removes the pilot submission. Email requests and downloaded files are separate.</p><button>Delete response</button><p role="status"></p>';
    root.querySelector('button').onclick=async()=>{
      try{await api('withdraw',{key:hash.slice(10)});root.textContent='This withdrawal link has no remaining response.';}
      catch(e){root.querySelector('[role=status]').textContent=e.message;}
    };
    return;
  }
  if(!hash.startsWith('#sky=')&&!hash.startsWith('#matches='))return;
  root.innerHTML='<p role="status">Finding the stars…</p>';
  try{
    const {ids,favorite}=hash.startsWith('#sky=')?await api('sky',{token:hash.slice(5)}):
      {ids:[...new Set(hash.slice(9).split(','))],favorite:null};
    const selected=ids.map(id=>views.find(v=>v.id===id));
    if(!selected.length||selected.some(v=>!v))throw Error();
    root.innerHTML=heading(selected,favorite,esc,true)+imageCard+list(selected,favorite,esc)+
      '<a class="again" href="/">Find my own constellation →</a>';
    sky(root,selected,favorite);
  }catch{
    root.innerHTML='<h1>We couldn’t open this constellation.</h1><p>Check the full link or try again in a moment.</p><a href="/">Take the quiz</a>';
  }
}
function heading(views,id,esc,shared=false){
  return '<small>'+(shared?'SHARED CONSTELLATION': 'YOUR CONSTELLATION &nbsp; / &nbsp; 02 OF 02')+'</small><h1>'+
    (id?esc(views[0].name):'A sky of possibilities')+'</h1><p class="lead">'+
    (id?esc(voices[id]):'Several ideas can feel true at once. This constellation leaves the center open.')+'</p>';
}
function list(views,id,esc){
  return '<section class="skylist">'+views.map((v,i)=>'<article><small>'+
    (i<5?'✦ '+(i+1)+' &nbsp; ':'')+esc(v.name)+(v.id===id?' · CENTER':'')+'</small><p>'+esc(voices[v.id])+'</p></article>').join('')+'</section>';
}
export function gift(root,views,favorite,esc,change){
  const box=root.querySelector('#gift');
  const old=box.querySelector('#image');
  if(old?.href)URL.revokeObjectURL(old.href);
  box.innerHTML=heading(views,favorite,esc)+'<button class="edit" id="change">← Change my pick</button>'+
    '<div class="package"><div>'+imageCard+'</div><section><h2>Keep this sky</h2>'+
    '<p>Copying or emailing creates a secret link that never expires. Anyone with it can see your matches, pick and image. Your answers stay out.</p>'+
    '<button id="copyLink">Copy secret link</button><p id="urlStatus" role="status"></p>'+
    '<form id="mail"><label for="email">Email my results to me</label><input id="email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required maxlength="254">'+
    '<button class="secondary">Email my link</button><p role="status"></p><p class="hint">Buster’s Google Form saves your address and link for delivery.</p></form></section></div>'+
    '<details class="action"><summary>All '+views.length+' matched ideas</summary>'+list(views,favorite,esc)+'</details>';
  sky(box,views,favorite);
  box.querySelector('#change').onclick=change;
  let pending;
  const token=()=>pending??=api('share',{ids:views.map(v=>v.id),favorite}).then(r=>r.token).catch(e=>{pending=null;throw e;});
  const link=async()=>location.origin+'/#sky='+await token();
  const status=box.querySelector('#urlStatus');
  box.querySelector('#copyLink').onclick=async()=>{
    status.textContent='Creating link…';
    try{
      if(globalThis.ClipboardItem&&navigator.clipboard?.write){
        await navigator.clipboard.write([new ClipboardItem({'text/plain':link().then(url=>new Blob([url],{type:'text/plain'}))})]);
      }else await navigator.clipboard.writeText(await link());
      status.textContent='Link copied.';
    }catch{
      try{status.textContent=await link();}catch(e){status.textContent=e.message;}
    }
  };
  const mail=box.querySelector('#mail');
  mail.onsubmit=async e=>{
    e.preventDefault();
    const button=mail.querySelector('button'),msg=mail.querySelector('[role=status]');
    button.disabled=true;msg.textContent='Sending…';
    try{
      await api('email',{requestEmail:true,email:mail.elements.email.value.trim(),token:await token()});
      mail.textContent='Email requested. Check your inbox and spam folder.';
    }catch(err){msg.textContent=err.message;button.disabled=false;}
  };
}
export function actions(){
  return '<details class="action"><summary>Help improve the quiz · optional</summary><form id="pilot"><p>Share your answers, confidence choices, matches, scores and personal pick (if any) with Buster in a private Cloudflare database. No name or email is included. This submission stays until you withdraw it or it’s deleted. Your secret link is separate.</p>'+
    '<label><input type="checkbox" required> I agree to share this response with Buster.</label><button>Share my response</button><p role="status"></p></form></details>';
}
export function wire(root,path,pick){
  const form=root.querySelector('#pilot');
  if(!form?.elements)return;
  const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('button'),msg=form.querySelector('[role=status]'),id=pick();
    button.disabled=true;msg.textContent='Sharing…';
    try{
      await api('pilot',{consent:'pilot-03',key,path,feedback:id?{[id]:'picked'}:{}});
      form.textContent='Saved with your choice at the time you shared. Keep this private link to delete the submission later. ';
      const a=document.createElement('a');a.textContent='Withdraw my response';a.href=location.origin+'/#withdraw='+key;
      a.target='_blank';a.rel='noopener';form.append(a);
    }catch(err){msg.textContent=err.message;button.disabled=false;}
  };
}
