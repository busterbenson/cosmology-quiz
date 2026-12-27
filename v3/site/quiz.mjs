import {actions,wire,restore,gift} from "./keepsake.mjs";
import {portrait} from "./portrait.mjs";
import {interview,limit} from './interview.mjs';
import {withCoverage} from './coverage.mjs';
import {information} from './experiment/information.mjs';
import {scorer} from './experiment/scoring.mjs';
import {voices} from './voices.mjs';
const root=document.querySelector('#quiz');
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
async function start(){
  const r=await fetch('./bank.json');
  if(!r.ok)throw Error('Missing quiz data');
  const {data,train,route,params}=await r.json();
  const app=interview(withCoverage(data)),rank=information(app,train),score=scorer(app);
  let path=[];
  const begin=document.querySelector('#begin');
  begin.disabled=false;begin.textContent='Find my constellation →';begin.onclick=draw;
  await restore(root,app.views,escape);
  function show(html){
    root.innerHTML=html;root.focus();window.scrollTo(0,0);
    const back=root.querySelector('#back');
    if(back)back.onclick=()=>{path.pop();draw();};
  }
  function finish(){
    const all=score(path,params).map((r,i)=>({...r,i}));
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
    const report='<details class="action"><summary>Explore my answers</summary>'+portrait(app,path,rows,escape)+
      '<button id="save" class="secondary">Save a private copy</button><p>Downloads your answers and matches as a text file. Keep it somewhere private.</p></details>';
    const nav='<nav><button class="secondary" id="back">Back to questions</button><button class="secondary" id="reset">Start over</button></nav>';
    let favorite=null;
    if(picked.length){
      const close=matches.length>1&&matches[0].score/matches[1].score<=1.1;
      show('<section id="choose"><small>YOUR MATCHES &nbsp; / &nbsp; 01 OF 02</small><h1>Which feels most like you?</h1><p>'+(close?'Your closest matches are nearly tied. ':'')+'Pick the idea that feels truest to you. A gold ring will mark your pick. The others get to stay.</p>'+
        '<form id="centers">'+cards+'<div class="dock"><button id="make" disabled>Build my constellation →</button><button type="button" id="blend" class="secondary">'+(picked.length===1?'Leave the center open':'I’m between a few')+'</button></div></form></section>'+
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
      show('<small>YOUR MATCHES</small><h1>Still a mystery</h1><p>No view received more support than pushback. The universe can handle a little uncertainty. Try revisiting an answer or starting again.</p>'+report+actions()+nav);
    }
    wire(root,path,()=>favorite);
    root.querySelector('#save').onclick=()=>{
      const lines=['Constellations · V3 field test','',root.querySelector('.portrait')?.innerText??'',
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
    root.querySelector('#reset').onclick=()=>{path=[];draw();};
  }
  function draw(){
    const q=path.length<limit?rank(path,'auto',route.cost,route.match).find(x=>x.merit>0)?.q:null;
    if(!q)return finish();
    const special=q.multi?['none','unsure','skip']:['unsure','skip'];
    const choices=[...q.options,...special.map(id=>({id,text:q.branches.get(id).label}))];
    show('<small>QUESTION '+(path.length+1)+' / '+limit+'</small><progress max="10" value="'+(path.length+1)+'"></progress><h1>'+escape(q.text)+'</h1>'+'<p>'+
      (q.multi?'Select all that apply. ':'')+escape(q.note||'')+'</p><form>'+
      choices.map(o=>'<label><input type="'+(q.multi?'checkbox':'radio')+'" name="choice" value="'+escape(o.id)+'">'+escape(o.text)+'</label>').join('')+
      '<fieldset hidden><legend>How sure are you? Optional.</legend><label><input type="radio" name="cue" value="leaning">Leaning</label><label><input type="radio" name="cue" value="confident">Confident</label><label><input type="radio" name="cue" value="" checked>Leave open</label><p class="hint">This helps choose how to word later questions.</p></fieldset>'+
      '<p><small>Unsure can affect your matches. Skip leaves scores alone.</small></p><nav>'+
      (path.length?'<button type="button" id="back" class="secondary">Back</button>':'')+
      '<button disabled type="submit">'+(path.length===limit-1?'See my matches':'Continue →')+'</button></nav></form>');
    const form=root.querySelector('form'),inputs=[...form.querySelectorAll('[name=choice]')];
    let code;
    form.onchange=({target})=>{
      if(target.name!=='choice')return;
      if(target.checked)for(const input of inputs){
        if(input!==target&&(special.includes(input.value)||special.includes(target.value)))input.checked=false;
      }
      const selected=inputs.filter(i=>i.checked).map(i=>i.value);
      code=selected.length?app.answer(q.id,selected):null;
      form.querySelector('fieldset').hidden=!code||code==='skip'||code==='unsure';
      form.querySelector('[name=cue][value=""]').checked=true;
      form.querySelector('[type=submit]').disabled=!code;
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(!code)return;
      path=app.record(path,q,code,form.elements.cue.value||null);draw();
    };
  }
}
start().catch(()=>{root.textContent='The quiz could not load. Please refresh to try again.';});
window.addEventListener?.('hashchange',()=>location.reload());
