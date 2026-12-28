import {start} from './cal.mjs';
import {engine} from './logic.mjs';
import {actions,wire,restore,gift} from "./keepsake.mjs";
import {portrait} from "./portrait.mjs";
import {voices} from './voices.mjs';
const root=document.querySelector('#quiz');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

const $=id=>document.getElementById(id);
function classic(on){
  $('classic').media=on?'all':'not all';
  $('calstyle').media=on?'not all':'all';
  $('classicView').hidden=!on;
  $('player').hidden=on;
  window.scrollTo(0,0);
}
async function boot(){
  const r=await fetch('./bank.json');
  if(!r.ok)throw Error('Missing quiz data');
  const game=engine(await r.json()),{app}=game;
  if(/^#(atlas$|matches=|sky=|withdraw=)/.test(location.hash)){
    classic(true);
    return restore(root,app.views,escape);
  }
  let previous;
  start(game,finish);
  function finish(path){
    classic(true);
    root.focus();
    if(previous===path)return;
    previous=path;
    const all=game.scores(path).map((score,i)=>({id:app.views[i].id,score,i}));
    const rows=all.filter(r=>r.score>1)
      .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    const matches=rows.filter((r,i)=>i<5||r.score===rows[4]?.score);
    const picked=matches.map(r=>app.views[r.i]);
    const evidence=i=>path.flatMap(([k,a,c,m])=>{
        const q=app.pool.get(k).forms[m],b=q.branches.get(a);
        if(b.weights[i]===1)return [];
        const parts=a.split('+');
        const relevant=parts.filter(part=>{
          const without=parts.filter(x=>x!==part).join('+');
          return q.branches.get(without)?.weights[i]!==b.weights[i];
        });
        const label=parts.length>1&&relevant.length?relevant.map(part=>q.branches.get(part)?.label??part).join(' · '):b.label;
        const detail=['yes','no','both','none','unsure'].includes(a)?q.text+' — '+label:label;
        return ['<li><b>'+(b.weights[i]>1?'Fits':'In tension')+(c==='leaning'?' · leaning':'')+'</b> · '+escape(q.name)+'<br>'+escape(detail)+'</li>'];
      }).join('');
    const cards=picked.map((v,j)=>{
      return '<article class="belief"><label><input type="radio" name="center" value="'+v.id+'"><span>'+escape(voices[v.id])+'<em>'+escape(v.name)+' · '+escape(v.family)+'</em></span></label><details><summary>Why this match?</summary><ul>'+evidence(matches[j].i)+'</ul></details></article>';
    }).join('');
    const report='<details class="action"><summary>How I answered</summary>'+portrait(app,path,rows,escape)+
      '<button id="save" class="secondary">Save a private copy</button><p>A text file with your answers and matches.</p></details>';
    function show(html){
      root.innerHTML=html;
      root.querySelector('#returnSky').onclick=()=>{classic(false);$('full').focus();};
    }
    const nav='<nav><button class="secondary" id="returnSky">Back to my sky</button><button class="secondary" id="reset">Start over</button></nav>';
    let favorite=null;
    if(picked.length){
      const close=matches.length>1&&matches[0].score/matches[1].score<=1.1;
      show('<section id="choose"><small>YOUR MATCHES</small><h1>Circle a favorite?</h1><p>'+(close?'It’s practically a tie. ':'')+'You can leave the whole constellation as it is.</p>'+
        '<form id="centers">'+cards+'<div class="dock"><button id="make" disabled>Make my keepsake →</button><button type="button" id="blend" class="secondary">Keep them all</button></div></form></section>'+
        '<section id="result" hidden><div id="gift"></div>'+report+actions()+'</section>'+nav);
      const form=root.querySelector('#centers');
      const swap=done=>{
        root.querySelector('#choose').hidden=done;
        root.querySelector('#result').hidden=!done;
        root.focus();window.scrollTo(0,0);
      };
      const build=id=>{
        if(!root.querySelector('#gift').innerHTML||favorite!==id){
          favorite=id;
          const ordered=id?[picked.find(v=>v.id===id),...picked.filter(v=>v.id!==id)]:picked;
          gift(root,ordered,id,escape,()=>swap(false),app.views,all,evidence);
        }
        swap(true);
      };
      form.onchange=()=>{root.querySelector('#make').disabled=false;};
      form.onsubmit=e=>{e.preventDefault();build(form.querySelector("input:checked").value);};
      root.querySelector('#blend').onclick=()=>{
        form.reset();root.querySelector('#make').disabled=true;build(null);
      };
    }else{
      show('<small>YOUR MATCHES</small><h1>Still a mystery</h1><p>Nothing scored above where it started. I may need better questions.</p>'+report+actions()+nav);
    }
    wire(root,path,()=>favorite);
    root.querySelector('#save').onclick=()=>{
      const lines=['Cosmology Quiz','',root.querySelector('.portrait')?.innerText??'',
        '', 'My pick',picked.find(v=>v.id===favorite)?.name??'No single pick','', 'Matches', ...matches.map(r=>app.views[r.i].name+' — '+app.views[r.i].family),
        '', 'My answers',...path.map(([k,a,c,m])=>{
          const q=app.pool.get(k).forms[m];
          return q.text+'\n'+q.branches.get(a).label+(c?' ('+c+')':'')+'\n';
        })];
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
      link.download='my-constellation.txt';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    };
    root.querySelector('#reset').onclick=()=>location.reload();
  }
}
boot().catch(err=>{
  console.error(err);
  classic(true);
  root.textContent='The quiz could not load. Please refresh to try again.';
});
window.addEventListener('hashchange',()=>location.reload());
