import {api} from './keepsake.mjs';
import {withCoverage} from './coverage.mjs';
import {interview} from './interview.mjs';
const $=s=>document.querySelector(s);
const hex=arr=>Array.from(arr,x=>x.toString(16).padStart(2,'0')).join('');
async function login(){
 const {client,nonce}=await api('challenge',{});
 if(!client){
 $('#pair').hidden=false;
 $('#state').textContent='Approve this tab, then refresh.';
 const token=sessionStorage.pilot??=hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))));
$('code').textContent="INSERT OR REPLACE INTO reviewers (device,expires) VALUES ('"+hash+"',unixepoch()+28800);";
$('#copy').onclick=async()=>{await navigator.clipboard.writeText($('code').textContent);$('#copy').textContent='Copied';};
 return;
 }
 $('#lock').hidden=false;
 $('#state').textContent='Sign in to review responses.';
 const script=document.createElement('script');
 script.src='https://accounts.google.com/gsi/client';
 script.onerror=()=>$('#state').textContent='Google sign-in unavailable. Reload to try again.';
 script.onload=()=>{
   google.accounts.id.initialize({client_id:client,nonce,callback:async({credential})=>{
     try{
       await api('login',{credential});
       sessionStorage.removeItem('pilot');
       location.replace('/review');
     }catch{$('#state').textContent='Sign-in failed. Check the account and reload for a fresh sign-in.';}
   }});
   google.accounts.id.renderButton($('#google'),{theme:'outline',size:'large'});
 };
 document.head.append(script);
}
$('#end').onclick=async()=>{
 $('main').replaceChildren();
 sessionStorage.removeItem('pilot');
 try{await api('logout',{});location.replace('/review');}
 catch{$('#state').textContent='Could not confirm sign-out. Try again.';}
};
window.addEventListener('pagehide',()=>$('main').replaceChildren());
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
const {data}=await (await fetch('./bank.json')).json();
const app=interview(withCoverage(data));
let before;
function add(parent,tag,text){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
async function read(append=false){
 if(!append){before=undefined;$('main').replaceChildren();}
 $('#state').textContent='Checking access…';$('#more').hidden=true;
 try{
  const rows=await api('review',{token:sessionStorage.pilot,before});
  $('#lock').hidden=true;$('#pair').hidden=true;$('#end').hidden=false;
  for(const row of rows){
   const block=add($('main'),'article','');
   add(block,'small',new Date(row.created*1000).toLocaleString()+' · '+row.version);
   const ratings=JSON.parse(row.feedback),matches=JSON.parse(row.matches);
   if(!matches.length)add(block,'p','No positive matches');
   for(const r of matches)add(block,'p',(app.views.find(v=>v.id===r.id)?.name??r.id)+' · '+r.score.toFixed(2)+'× · '+(ratings[r.id]==='picked'?'★ Personal pick':ratings[r.id]??(row.version==='pilot-03'?'suggested':'unrated')));
   const d=add(block,'details','');add(d,'summary','Review answers');
   for(const [id,a,c,m] of JSON.parse(row.answers)){
    const q=app.pool.get(id)?.forms[m];
    add(d,'p',(q?.text??id)+' — '+(q?.branches.get(a)?.label??a)+' · '+m+(c?' · '+c:''));
   }
   before=row.seq;
  }
  $('#state').textContent=$('main').children.length+' responses shown · newest first';
  $('#more').hidden=rows.length<50;
 }catch{
  $('main').replaceChildren();$('#end').hidden=true;
  if(!$('#lock').hidden){location.reload();return;}
  try{await login();}catch{$('#state').textContent='Cannot reach the review service. Please refresh.';}
 }
}
$('#read').onclick=()=>read();$('#more').onclick=()=>read(true);
await read();
