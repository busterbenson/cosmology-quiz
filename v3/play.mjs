import {withCoverage} from './coverage.mjs';
import {interview,limit} from './interview.mjs';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
async function start(){
  const keys=['worldviews','scores','features','questions','choices','candidates','interview'];
  const data=Object.fromEntries(await Promise.all(keys.map(async k=>{
    const r=await fetch('data/'+k+'.json');
    if(!r.ok)throw Error('Missing '+k);
    return [k,await r.json()];
  })));
  const trial=typeof location!=='undefined'&&new URLSearchParams(location.search).get('coverage')==='1';
  const app=interview(trial?withCoverage(data):data);
  if(trial)document.querySelector('h1 small').textContent='Coverage experiment · 33 prompts';
  const newSeed=()=>Math.floor(Math.random()*4294967296);
  let history=[],seed=newSeed();
  function draw(){
    const policy=$('policy').value, now=app.tally(history);
    const ranked=app.rank(history,policy,$('wording').value,true,seed);
    const active=history.length<limit?ranked.find(r=>r.merit>0):null;
    const q=active?.q;
    const style=app.profile(history);
    $('signal').textContent=(q?'Wording · '+q.mode:'Interview summary')+'  ·  '+style.answered+' answered  ·  '+style.unsure+' unsure  ·  '+style.leaning+' leaning  ·  '+style.confident+' confident'+(style.multi?'  ·  '+style.selected+' of '+style.offered+' possibilities selected':'');
    if(active?.bonus)$('signal').textContent+=' · Giving overlooked views a chance';
    if(active?.protect)$('signal').textContent+=' · Prioritizing a split between tied leaders';
    const touched=now.rows.filter(r=>r.changes).length;
    $('counts').textContent=now.rows.filter(r=>r.score>.25).length+' viable · '+(107-touched)+' untouched · Current scores';
    $('history').innerHTML=history.map(([id,code,cue,mode],i)=>{
      const x=app.pool.get(id).forms[mode];
      return '<button data-back="'+i+'">'+(i+1)+'. '+esc(x.name)+' · '+esc(x.branches.get(code).label)+' · '+mode+(cue?' · '+cue:'')+'</button>';
    }).join('');
    $('routing').innerHTML=table(['Question','Wording','Newly moved','Leading pairs','Breaks tie','Exits','Opportunity bonus','Rank score'],ranked.map(r=>
      [r.q.name,r.q.mode,r.newly.toFixed(1),(r.separation*100).toFixed(1)+'%',r.protect?(100*r.tieRate).toFixed(1)+'%':'—',r.exits.toFixed(1),r.bonus.toFixed(4),r.score.toFixed(4)]));
    function scores(after=now){
      const rows=now.rows.map((r,i)=>[app.views[i].name,r.score,after.rows[i].score,r.changes]);
      rows.sort((a,b)=>b[2]-a[2]||b[1]-a[1]||a[0].localeCompare(b[0]));
      $('standings').innerHTML=table(['Cosmology','Now','Preview','Past changes'],rows);
    }
    scores();
    if(!q){
      $('card').innerHTML='<h2>Interview complete</h2><p>'+esc(history.length>=limit?'You reached the ten-question limit.':'No remaining question improves the current ranking measure.')+'</p><p>'+touched+' profiles received evidence. See the scores below or revisit an answer above.</p>';
      return;
    }
    const special=q.multi?['none','unsure','skip']:['unsure','skip'];
    const opts=[...q.options,...special.map(id=>({id,text:q.branches.get(id).label}))];
    $('card').innerHTML='<div class="tag">Question '+(history.length+1)+' of up to '+limit+' · '+esc(q.name)+'</div><progress max="'+limit+'" value="'+history.length+'"></progress><h2>'+esc(q.text)+'</h2>'+
      '<p class="minor">'+(q.multi?'Select all that apply. Leaving a core belief unchecked may count weakly against a match.':q.note?'':'Choose one.')+' '+esc(q.note||'')+'</p>'+
      '<form id="form"><div id="answers">'+opts.map(o=>'<label><input type="'+(q.multi?'checkbox':'radio')+'" name="answer" value="'+esc(o.id)+'"><span>'+esc(o.text)+'</span></label>').join('')+'</div>'+
      '<fieldset id="cue" hidden><legend>How sure are you about this answer? <small>Optional · helps phrase later questions</small></legend>'+
      '<label><input type="radio" name="cue" value="leaning">Leaning this way</label><label><input type="radio" name="cue" value="confident">Confident</label><label><input type="radio" name="cue" value="" checked>Leave open</label></fieldset>'+
      '<div class="line"><span id="preview">Choose an answer to preview its effect.</span><button id="continue" disabled>Continue</button></div></form>';
    const inputs=[...$('answers').querySelectorAll('input')];
    let code,cue=null;
    $('form').onchange=e=>{
      if(e.target.name==='cue'){cue=e.target.value||null;return;}
      cue=null;
      const neutral=$('cue').querySelector?.('input[value=""]');
      if(neutral)neutral.checked=true;
      if(q.multi&&e.target.checked)for(const input of inputs){
        if(input!==e.target&&(special.includes(e.target.value)||special.includes(input.value)))input.checked=false;
      }
      const selected=inputs.filter(i=>i.checked).map(i=>i.value);
      code=selected.length?app.answer(q.id,selected):null;
      $('cue').hidden=!code||code==='unsure'||code==='skip';
      $('continue').disabled=!code;
      if(!code){scores();$('preview').textContent='Select at least one option.';return;}
      const after=app.tally(app.record(history,q,code,cue));
      const count=fn=>now.rows.filter((r,i)=>fn(r,after.rows[i])).length;
      $('preview').textContent=count((a,b)=>b.score>a.score)+' up · '+count((a,b)=>b.score<a.score)+' down · '+
        count((a,b)=>!a.changes&&b.changes)+' newly moved · '+count((a,b)=>a.score>.25&&b.score<=.25)+' out';
      scores(after);
    };
    $('form').onsubmit=e=>{e.preventDefault();if(!code)return;history=app.record(history,q,code,cue);draw();window.scrollTo(0,0);};
  }
  $('policy').onchange=draw;
  $('wording').onchange=draw;
  $('reset').onclick=()=>{history=[];seed=newSeed();draw();};
  $('history').onclick=e=>{
    const i=e.target.closest('button')?.dataset.back;
    if(i!==undefined){history=history.slice(0,Number(i));draw();}
  };
  draw();
}
start().catch(err=>{$('card').textContent='Could not load interview. '+err.message;});
