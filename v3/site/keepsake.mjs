import {dimensions} from './experiment/dimensions.mjs';
export function sky(parent,views){
  const canvas=parent.querySelector('canvas');
  if(!canvas?.getContext)return;
  canvas.width=1200;canvas.height=1400;
  const c=canvas.getContext('2d');
  const grad=c.createRadialGradient(680,450,12,580,600,900);
  grad.addColorStop(0,'#423564');grad.addColorStop(.65,'#181936');grad.addColorStop(1,'#0b1021');
  c.fillStyle=grad;c.fillRect(0,0,1200,1400);
  let seed=71;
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
  text('My corner of the universe',600,170,'72px Georgia');
  const top=views.slice(0,5);
  const points=top.map((v,i)=>{
    const a=-Math.PI/2+i*2*Math.PI/top.length+(rand()-.5)*.45;
    const radius=top.length===1?0:215+rand()*85;
    return [600+radius*Math.cos(a),540+radius*Math.sin(a)];
  });
  for(const r of [150,240,320]){
    c.beginPath();c.arc(600,540,r,0,Math.PI*2);c.strokeStyle='#ffda9544';c.stroke();
  }
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();
  c.strokeStyle='#fbdbc7bb';c.lineWidth=2;c.stroke();
  const colors=['#ffdb93','#a5dfdc','#deb8ff','#ffaeae','#deedab'];
  points.forEach(([x,y],i)=>{
    c.shadowColor=colors[i];c.shadowBlur=38;dot(x,y,17,colors[i]);c.shadowBlur=0;
    text('✦',x,y+18,'55px Georgia');text(String(i+1),x+38,y-28,'26px monospace');
    const v=top[i],line=912+i*85;
    text((i+1)+'   '+v.name,600,line,'42px Georgia',colors[i]);
    text(dimensions[v.id].join('  ·  ').toUpperCase(),600,line+31,'20px monospace','#d8d3ef');
  });
  text(views.length>5?'Five of '+views.length+' matches · ties included in full results':'A snapshot of my answers',600,1362,'24px Georgia');
  const link=parent.querySelector('#image');
  canvas.toBlob(blob=>{
    if(!blob||!link.isConnected)return;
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
export const deliveryEnabled=false;
export function actions(views,esc){
  return (views.length?imageCard+
    '<details class="action"><summary>Save or email my matches</summary><p>Anyone with this link can see your matches and image. Your answers and ratings stay out of the link.</p><button id="copyLink" class="secondary">Copy my results link</button><p id="urlStatus" role="status"></p><a id="draft">Open my email app with this link</a>'+
    (deliveryEnabled?'<form id="mail"><p>Enter your own address. Buster’s Google Form stores your address and a link to these matches and the image. Anyone with the link can see them. Your individual answers stay out of the email. This is separate from the pilot.</p><label>Email <input type="email" name="email" autocomplete="email" required maxlength="254"></label><button>Send my link</button><p role="status"></p></form>':'<p>Automatic sending is paused. You can email the link from your own app.</p>')+'</details>':'')+
    '<details class="action"><summary>Help improve the quiz · optional</summary><form id="pilot"><p>Share your answers, confidence choices, matches, scores and optional ratings with Buster in a private Cloudflare database. Shared responses have no expiry and stay until withdrawn or deleted. Beliefs can be personal. No email or name goes into this response. You can delete it with a private link.</p>'+
    views.map(v=>'<label>'+esc(v.name)+'<select name="'+esc(v.id)+'"><option value="">Leave unrated</option><option value="strong">Fits me well</option><option value="partial">Some of it</option><option value="miss">Misses me</option><option value="unclear">I don’t understand it</option></select></label>').join('')+
    '<label><input type="checkbox" required> I agree to share this response with Buster.</label><button>Share my response</button><p role="status"></p></form></details>';
}
export function wire(root,views,path){
  if(!root.querySelector('#pilot')?.elements)return;
  const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
  if(views.length){
    sky(root,views);
    const url=location.origin+'/#matches='+views.map(v=>v.id).join(',');
    root.querySelector('#draft').href='mailto:?subject=My%20constellation&body='+encodeURIComponent(url);
    root.querySelector('#copyLink').onclick=async()=>{
      const status=root.querySelector('#urlStatus');
      try{await navigator.clipboard.writeText(url);status.textContent='Link copied.';}
      catch{status.textContent=url;}
    };
  }
  for(const id of ['mail','pilot']){
    const form=root.querySelector('#'+id);
    if(!form)continue;
    form.onsubmit=async e=>{
      e.preventDefault();
      const btn=form.querySelector('button'),status=form.querySelector('[role=status]');
      btn.disabled=true;status.textContent='One moment…';
      const fields=new FormData(form);
      try{
        if(id==='mail'){
          await api('email',{requestEmail:true,email:fields.get('email').trim(),ids:views.map(v=>v.id)});
          form.textContent='Email requested. Check your inbox and spam folder.';
        }else{
          await api('pilot',{consent:'pilot-02',key,path,feedback:Object.fromEntries([...fields].filter(([,v])=>v))});
          form.textContent='Saved. Keep this private link to delete your response later. ';
          const a=document.createElement('a');a.textContent='Withdraw my response';a.href=location.origin+'/#withdraw='+key;
          a.target='_blank';a.rel='noopener';form.append(a);
        }
      }catch(err){status.textContent=err.message;btn.disabled=false;}
    };
  }
}
export function restore(root,views,esc){
  const hash=typeof location==='undefined'?'':location.hash;
  if(hash.startsWith('#withdraw=')){
    root.innerHTML='<h1>Delete your response?</h1><p>This removes the pilot submission. Email requests and downloaded files are separate.</p><button>Delete response</button><p role="status"></p>';
    root.querySelector('button').onclick=async()=>{
      try{await api('withdraw',{key:hash.slice(10)});root.textContent='This withdrawal link has no remaining response.';}
      catch(e){root.querySelector('[role=status]').textContent=e.message;}
    };
    return;
  }
  if(!hash.startsWith('#matches='))return;
  const selected=[...new Set(hash.slice(9).split(','))].map(id=>views.find(v=>v.id===id)).filter(Boolean);
  if(!selected.length)return;
  root.innerHTML='<h1>Your saved constellation</h1>'+imageCard+selected.map(v=>'<article><h2>'+esc(v.name)+'</h2><p>'+esc(v.description)+'</p></article>').join('')+'<a href="/">Take the quiz</a>';
  sky(root,selected);
}
