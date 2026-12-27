import {patterns} from './patterns.mjs';
import {encodeLight,decodeLight,reader,resultList,legend} from './affinity.mjs';
import {voices} from './voices.mjs';
import {sky,imageCard,comparison} from './atlas.mjs';
export async function api(action,body){
  const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error(r.status===429?'Please try again in an hour.':'Request failed. Please try again later.');
  return r.json();
}
export async function restore(root,views,esc){
  const hash=typeof location==='undefined'?'':location.hash;
  if(hash==='#atlas'){
    root.innerHTML='<section class="explorer"><small>THE INTERACTIVE ATLAS</small><h1>Which ideas are neighbors?</h1><p>Explore all 107 worldviews. Gold is your starting point. Tap another star to compare, then its name for details, or use the two menus below.</p><canvas aria-label="Worldview atlas. Use the comparison menus below to explore every star."></canvas>'+comparison+'<a class="again" href="/">Find my own constellation →</a></section>';
    sky(root,[],null,true,null,reader(root,views,null,esc,[],undefined,true));
    return;
  }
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
    const [oldIDs,pattern]=hash.slice(9).split('~');
    const {ids,favorite,glow}=hash.startsWith('#sky=')?await api('sky',{token:hash.slice(5)}):
      {ids:[...new Set(oldIDs.split(','))],favorite:null,glow:pattern};
    const levels=decodeLight(glow);
    const selected=ids.map(id=>views.find(v=>v.id===id));
    if(!selected.length||selected.some(v=>!v))throw Error();
    root.innerHTML=heading(selected,favorite,esc,true)+imageCard+legend(levels)+resultList(selected,favorite,levels,esc)+patterns(levels,esc)+comparison+
      '<a class="again" href="/">Find my own constellation →</a>';
    sky(root,selected,favorite,false,levels,reader(root,views,levels,esc));
  }catch{
    root.innerHTML='<h1>We couldn’t open this constellation.</h1><p>Check the full link or try again in a moment.</p><a href="/">Take the quiz</a>';
  }
}
function heading(views,id,esc,shared=false){
  return '<small>'+(shared?'SHARED CONSTELLATION': 'YOUR CONSTELLATION &nbsp; / &nbsp; 02 OF 02')+'</small><h1>'+
    (id?esc(views[0].name):'A sky of possibilities')+'</h1><p class="lead">'+
    (id?esc(voices[id]):'Several ideas can feel true at once. You can leave the choice open.')+'</p>';
}
export function gift(root,views,favorite,esc,change,catalog,rows,evidence){
  const glow=encodeLight(rows),levels=decodeLight(glow);
  const box=root.querySelector('#gift');
  const old=box.querySelector('#image');
  if(old?.href)URL.revokeObjectURL(old.href);
  box.innerHTML=heading(views,favorite,esc)+'<button class="edit" id="change">← Change my pick</button>'+
    '<div class="package"><div>'+imageCard+legend(levels)+'</div><section><h2>Keep this sky</h2>'+
    '<p>Copying or emailing creates a secret link that never expires. Anyone with it can see your matches, pick and image. Your answers stay out.</p><label class="optGlow"><input type="checkbox" id="glow">Include the brightness of all 107 stars in my link</label>'+
    '<button id="copyLink">Copy secret link</button><p id="urlStatus" role="status"></p>'+
    '<form id="mail"><label for="email">Email my results to me</label><input id="email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required maxlength="254">'+
    '<button class="secondary">Email my link</button><p role="status"></p><p class="hint">Buster’s Google Form saves your address and link for delivery.</p></form></section></div>'+
    resultList(views,favorite,levels,esc)+patterns(levels,esc)+comparison;
  sky(box,views,favorite,false,levels,reader(box,catalog,levels,esc,rows,evidence));
  box.querySelector('#change').onclick=change;
  const shareGlow=box.querySelector('#glow');
  shareGlow.onchange=()=>{box.querySelector('#urlStatus').textContent='The next link will use this setting.';};
  const pending={};
  const token=()=>{
    const pattern=shareGlow.checked?glow:undefined;
    return pending[pattern]??=api('share',{ids:views.map(v=>v.id),favorite,glow:pattern}).then(r=>r.token).catch(e=>{delete pending[pattern];throw e;});
  };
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
