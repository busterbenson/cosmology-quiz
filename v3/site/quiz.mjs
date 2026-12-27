import {actions,wire,restore} from "./keepsake.mjs";
import {portrait} from "./portrait.mjs";
import {interview,limit} from './interview.mjs';
import {withCoverage} from './coverage.mjs';
import {information} from './experiment/information.mjs';
import {scorer} from './experiment/scoring.mjs';
import {dimensions} from './experiment/dimensions.mjs';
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
  restore(root,app.views,escape);
  function show(html){
    root.innerHTML=html;root.focus();window.scrollTo(0,0);
    const back=root.querySelector('#back');
    if(back)back.onclick=()=>{path.pop();draw();};
  }
  function finish(){
    const rows=score(path,params).map((r,i)=>({...r,i})).filter(r=>r.score>1)
      .sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
    const matches=rows.filter((r,i)=>i<5||r.score===rows[4]?.score);
    const picked=matches.map(r=>app.views[r.i]);
    show('<small>YOUR CONSTELLATION</small><h1>'+(matches.length?'Ideas to explore':'Still a mystery')+'</h1>'+actions(picked,escape)+'<button id="save" class="secondary">Save a private copy</button><p id="saved">Downloads your matches and answers as a text file. Only share it if you’re comfortable sharing your beliefs.</p>'+portrait(app,path,rows,escape)+'<p>'+
      (matches.length?'These views fit parts of your answers. You can agree with several, or disagree with the lot. Equal scores share a place.':'No view received more support than pushback. The universe can handle a little uncertainty.')+'</p>'+
      matches.map(({i,id,score:value})=>{
        const v=app.views[i];
        const evidence=path.flatMap(([k,a,,m])=>{
          const q=app.pool.get(k).forms[m],b=q.branches.get(a);
          return b.weights[i]===1?[]:['<li>'+(b.weights[i]>1?'Supports':'Challenges')+' · '+escape(q.name)+' — '+escape(b.label)+'</li>'];
        });
        return '<article><small>'+ (1+rows.filter(x=>x.score>value).length)+' &nbsp; '+escape(dimensions[id].join(' · ').toUpperCase())+'</small><h2>'+escape(v.name)+'</h2><em>'+escape(v.family)+'</em><p>'+escape(v.description)+'</p><details><summary>Why this match?</summary><ul>'+evidence.join('')+'</ul></details></article>';
      }).join('')+'<nav><button class="secondary" id="back">Back</button><button id="reset">Start over</button></nav>');
    wire(root,picked,path);
    root.querySelector('#save').onclick=()=>{
      const lines=['Constellations · V3 field test','',root.querySelector('.portrait')?.innerText??'',
        '', 'Matches', ...matches.map(r=>app.views[r.i].name+' — '+app.views[r.i].family),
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
      '<fieldset hidden><legend>How sure are you? Optional.</legend><label><input type="radio" name="cue" value="leaning">Leaning</label><label><input type="radio" name="cue" value="confident">Confident</label><label><input type="radio" name="cue" value="" checked>Leave open</label></fieldset>'+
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
