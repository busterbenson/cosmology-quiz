import {api} from './keepsake.mjs';
import {withCoverage} from './coverage.mjs';
import {interview} from './interview.mjs';
const $=s=>document.querySelector(s);
const hex=arr=>Array.from(arr,x=>x.toString(16).padStart(2,'0')).join('');
const token=sessionStorage.pilot??=hex(crypto.getRandomValues(new Uint8Array(32)));
const hash=hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))));
$('code').textContent="INSERT OR REPLACE INTO reviewers (device,expires) VALUES ('"+hash+"',unixepoch()+28800);";
$('#copy').onclick=async()=>{await navigator.clipboard.writeText($('code').textContent);$('#copy').textContent='Copied';};
$('#end').onclick=()=>{sessionStorage.removeItem('pilot');location.reload();};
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
  const rows=await api('review',{token,before});
  $('#lock').hidden=true;
  for(const row of rows){
   const block=add($('main'),'article','');
   add(block,'small',new Date(row.created*1000).toLocaleString()+' · '+row.version);
   const ratings=JSON.parse(row.feedback),matches=JSON.parse(row.matches);
   if(!matches.length)add(block,'p','No positive matches');
   for(const r of matches)add(block,'p',(app.views.find(v=>v.id===r.id)?.name??r.id)+' · '+r.score.toFixed(2)+'× · '+(ratings[r.id]??'unrated'));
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
  $('main').replaceChildren();$('#lock').hidden=false;
  $('#state').textContent='Access not confirmed. Approve this tab, then refresh.';
 }
}
$('#read').onclick=()=>read();$('#more').onclick=()=>read(true);
await read();
