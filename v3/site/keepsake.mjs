import {patterns} from './patterns.mjs';
import {encodeLight,decodeLight,reader,resultList,legend} from './affinity.mjs';
import {voices} from './voices.mjs';
import {sky,imageCard,renderPNG} from './atlas.mjs';
export async function api(action,body){
  const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  if(!r.ok)throw Error(r.status===429?'Please try again in an hour.':'Request failed. Please try again later.');
  return r.json();
}
export async function restore(root,views,esc){
  const hash=typeof location==='undefined'?'':location.hash;
  if(hash.startsWith('#withdraw=')){
    root.innerHTML='<h1>Delete your response?</h1><p>This deletes the answers you shared with me. Your secret link, email request and downloads stay as they are.</p><button>Delete response</button><p role="status"></p>';
    root.querySelector('button').onclick=async()=>{
      try{await api('withdraw',{key:hash.slice(10)});root.textContent='There’s no longer a response at this link.';}
      catch(e){root.querySelector('[role=status]').textContent=e.message;}
    };
    return;
  }
  if(!hash.startsWith('#sky=')&&!hash.startsWith('#matches='))return;
  root.innerHTML='<p role="status">Loading…</p>';
  try{
    const [oldIDs,pattern]=hash.slice(9).split('~');
    const {ids,favorite,glow}=hash.startsWith('#sky=')?await api('sky',{token:hash.slice(5)}):
      {ids:[...new Set(oldIDs.split(','))],favorite:null,glow:pattern};
    const levels=decodeLight(glow);
    const selected=ids.map(id=>views.find(v=>v.id===id));
    if(!selected.length||selected.some(v=>!v))throw Error();
    root.innerHTML=heading(selected,favorite,esc,true)+imageCard+legend(levels)+resultList(selected,favorite,levels,esc)+patterns(levels,esc)+
      '<a class="again" href="/">Take the quiz →</a>';
    sky(root,selected,favorite,false,levels,reader(root,views,levels,esc));
  }catch{
    root.innerHTML='<h1>We couldn’t open this constellation.</h1><p>Check the full link or try again in a moment.</p><a href="/">Take the quiz</a>';
  }
}
function heading(views,id,esc,shared=false){
  return '<small>'+(shared?'SHARED CONSTELLATION': 'YOUR CONSTELLATION')+'</small><h1>'+
    (id?esc(views[0].name):views.length===1?'One match':views.length+' matches')+'</h1>'+(id?'<p class="lead">'+esc(voices[id])+'</p>':'');
}
export function gift(root,views,favorite,esc,change,catalog,rows,evidence){
  const glow=encodeLight(rows),levels=decodeLight(glow);
  const box=root.querySelector('#gift');
  const old=box.querySelector('#image');
  if(old?.href)URL.revokeObjectURL(old.href);
  box.innerHTML=heading(views,favorite,esc)+'<button class="edit" id="change">← Change my pick</button>'+
    '<div class="package"><div>'+imageCard+legend(levels)+'</div><section><h2>Save or share</h2>'+
    '<p>Anyone with this link can see your matches, pick and chart. Your answers stay private. The link never expires.</p><label class="optGlow"><input type="checkbox" id="glow">Share how brightly each star lit up</label>'+
    '<button id="copyLink">Copy secret link</button><p id="urlStatus" role="status"></p>'+
    '<form id="mail"><label for="email">Your email</label><input id="email" name="email" type="email" placeholder="you@example.com" autocomplete="email" required maxlength="254">'+
    '<button class="secondary">Email my link</button><p role="status"></p><p class="hint">I use a Google Form to save your email and link for delivery.</p></form></section></div>'+
    resultList(views,favorite,levels,esc)+patterns(levels,esc);
  sky(box,views,favorite,false,levels,reader(box,catalog,levels,esc,rows,evidence));
  box.querySelector('#change').onclick=change;
  const shareGlow=box.querySelector('#glow');
  shareGlow.onchange=()=>{box.querySelector('#urlStatus').textContent='The next link will use this setting.';};
  const token=shareToken(views,()=>favorite,()=>shareGlow.checked?glow:undefined);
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
  wireMail(box.querySelector('#mail'),token);
}
function ordered(views,id){
  return id?[views.find(v=>v.id===id),...views.filter(v=>v.id!==id)]:views;
}
function shareToken(views,getPick,getGlow){
  const pending={};
  return ()=>{
    const favorite=getPick();
    const pattern=getGlow();
    const key=JSON.stringify([favorite,pattern]);
    return pending[key]??=api('share',{ids:ordered(views,favorite).map(v=>v.id),favorite,glow:pattern}).then(r=>r.token).catch(e=>{delete pending[key];throw e;});
  };
}
function wireMail(mail,token){
  mail.onsubmit=async e=>{
    e.preventDefault();
    const button=mail.querySelector('button'),msg=mail.querySelector('[role=status]');
    button.disabled=true;msg.textContent='Sending…';
    try{
      await api('email',{requestEmail:true,email:mail.elements.email.value.trim(),token:await token()});
      msg.textContent='Email requested. Check your inbox and spam folder.';button.disabled=false;
    }catch(err){msg.textContent=err.message;button.disabled=false;}
  };
}

export const quickActions=`<div class="quick">
  <a download="my-constellation.png" class="go" aria-disabled="true">Download constellation PNG</a>
  <details><summary>Email my results</summary>
    <form>
      <input type="email" name="email" aria-label="Your email" placeholder="you@example.com" autocomplete="email" required maxlength="254">
      <button class="go">Email my link</button>
      <p role="status"></p>
      <label><input type="checkbox" name="glow"> Include the brightness of all 107 stars</label>
      <small>Anyone with the link can see your matches and pick. The link never expires. A Google Form saves your email and link for delivery.</small>
    </form>
  </details>
</div>`;
export function wireQuick(box,views,rows,getPick){
  const glow=encodeLight(rows),levels=decodeLight(glow);
  const download=box.querySelector('a'),mail=box.querySelector('form');
  let revision=0;
  function prepare(){
    const version=++revision,id=getPick();
    if(download.href)URL.revokeObjectURL(download.href);
    download.removeAttribute('href');
    download.setAttribute('aria-disabled','true');
    download.textContent='Preparing image…';
    renderPNG(ordered(views,id),id,levels,blob=>{
      if(version!==revision||!download.isConnected)return;
      if(!blob){download.textContent='Try downloading from full results';return;}
      download.href=URL.createObjectURL(blob);
      download.removeAttribute('aria-disabled');
      download.textContent='Download constellation PNG';
    });
  }
  prepare();
  wireMail(mail,shareToken(views,getPick,()=>mail.elements.glow.checked?glow:undefined));
  return {
    update(){prepare();if(!mail.querySelector('button').disabled)mail.querySelector('[role=status]').textContent='';},
    dispose(){revision++;if(download.href)URL.revokeObjectURL(download.href);}
  };
}
export function actions(){
  return '<details class="action"><summary>Help me improve the quiz</summary><form id="pilot"><p>I’ll save your answers, matches, scores and pick in a private Cloudflare database without your name or email. They stay there until you or I delete them. Your secret link is separate.</p>'+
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
      form.textContent='Thanks! Save this private link in case you want to delete your response. ';
      const a=document.createElement('a');a.textContent='Withdraw my response';a.href=location.origin+'/#withdraw='+key;
      a.target='_blank';a.rel='noopener';form.append(a);
    }catch(err){msg.textContent=err.message;button.disabled=false;}
  };
}
