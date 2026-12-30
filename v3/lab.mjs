import {model, cutoff, isViable} from './engine.mjs';
import {includeCandidates,contribution,separation,coverage} from './candidates.mjs';
const expanded=new URLSearchParams(location.search).get('candidates')==='1';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>Number(n.toPrecision(8)).toString();
const label={yes:'Yes',no:'No',unsure:'I’m not sure',skip:'Skip'};
const basis={missing:'Insufficient evidence',open:'Left open',core:'Core claim',inference:'Inference'};
const shade=n=>!isViable(n)?'out':n<1?'soft':n>1?'up':'';
const val=n=>`<span class="${!isViable(n)?'out':n<1?'neg':n>1?'pos':''}">${fmt(n)}</span>`;
const action=(key,id,text,attr='')=>`<button type="button" data-${key}="${esc(id)}" ${attr}>${text}</button>`;
const table=(heads,body)=>`<div class="scroll"><table><thead><tr>${heads.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${body}</tbody></table></div>`;

async function load(){
  const datasets=['features','questions','worldviews','scores','terminology','sources'];
  if(expanded) datasets.push('candidates','choices');
  return Object.fromEntries(await Promise.all(datasets.map(async k=>{
    const response=await fetch('data/'+k+'.json');
    if(!response.ok) throw Error(k+' unavailable');
    return [k,await response.json()];
  })));
}
function mount(base){
  const data=expanded?includeCandidates(base,base.candidates):base;
  const stats=coverage(data), baseline=coverage(base);
  const design=new Map(data.features.map(f=>[f.id,contribution(data,f.id)]));
  $('bank').textContent=expanded?'6 reviewed + 24 candidates':'6 reviewed questions';
  $('switch').href=expanded?'?candidates=0':'?candidates=1';
  $('switch').textContent=expanded?'Restart with reviewed six':'Restart with candidates';
  $('limits').textContent=stats.both+' of '+data.worldviews.length+' can reach both ≤0.25 and ≥4 on different paths. '+stats.patterns+' distinct scoring patterns.'+
    (expanded?' Reviewed six alone reach both for '+baseline.both+'. Related questions can double-count the same belief.':'');

  const m=model(data), {worldviews,features,questions,scores,terminology,sources}=data;
  const title=q=>m.topics.get(q.feature_id).name;
  const trailName=(id,a)=>{
    const alt=m.alternatives.get(id);
    return alt?alt.name+' · '+alt.options.find(o=>o.id===a).text:title(m.prompts.get(id))+' · '+label[a];
  };
  let path=[], forced='', mode='now', now, pick;
  const name=v=>esc(v.name);
  const flat=id=>Object.values(scores[id].judgments).every(c=>c.yes===1&&c.no===1&&c.unsure===1);
  const cell=(id,key)=>scores[id].judgments[key];
  const why=(c)=>c.why||'No evidence for this claim in the individual description.';
  const triple=(...values)=>values.join(' / ');
  function related(f){
    return features.filter(other=>f.related?.includes(other.id)||other.related?.includes(f.id));
  }
  function context(q){
    const f=m.topics.get(q.feature_id);
    const links=related(f).map(other=>esc(other.name)+(now.used.has(other.id)?' (reviewed)':'')).join(', ');
    return (links?'<p class="minor">Possible overlap with '+links+'</p>':'')+
      (f.refs||[]).map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(sources[k].url)+'">'+esc(sources[k].title)+'</a>').join(' · ');
  }
  function summary(options) {
    const lines=options.map(({q,yes:y,no:n,unsure:u,separate,splits,gaps,low,high})=>`<tr class="${q===pick?.q?'chosen':''}"><td>${action('pick',q.id,esc(title(q)))}<small>${q.status==='candidate'?'Candidate · '+esc(m.topics.get(q.feature_id).domain):'Reviewed'}</small></td>
      <td>${triple(y.out,n.out,u.out)}</td><td>${triple(y.changed,n.changed,u.changed)}</td><td>${triple(now.viable-y.changed,now.viable-n.changed,now.viable-u.changed)}</td>
      <td>${triple(y.strong,n.strong,u.strong)}</td><td>${separate}</td><td>${low} / ${high} / ${gaps}</td><td>${splits}</td></tr>`).join('');
    return `<details open><summary>Compare ${options.length} questions · Yes / No / Unsure</summary>
      <p class="minor">Counts among ${now.viable} viable views before this answer. Moved includes those going out. Strong means a multiplier of 0.2 or less, or 5 or more.</p>
      <p class="minor">Live pairs counts viable pairs given different weights on the weaker Yes or No branch. The last two columns stay fixed. They show new threshold reach and previously identical profile pairs separated by adding this feature to the reviewed six, or restoring it if already reviewed.</p>
      ${table(['Feature','Out','Moved','Same','Strong','Live pairs','Low / High / Both','Ties split'],lines)}</details>`;
  }
  function choicePanel(){
    const variants=m.choicePreviews(path);
    if(!variants.length)return '';
    return '<details id="variants" '+(m.alternatives.has(forced)?'open':'')+'><summary>Try multiple choice · '+variants.length+' available</summary>'+
      '<p class="minor">Draft alternatives. Each selection uses the listed weights once. Unsure can inherit a reduced penalty from a strong commitment. Only Skip bypasses scoring. Related evidence may compound.</p>'+
      variants.map(({q,options,weak})=>{
        const rows=options.map(o=>{
          const formula=Object.entries(o.effects).map(([key,a])=>label[a]?esc(m.topics.get(key).name)+' · '+label[a]:'Response weight · '+esc(q.responses?.[a]?.kind||a)).join('<br>');
          return '<tr><td>'+action('compound',q.id,esc(o.text),'data-option="'+esc(o.id)+'"')+'</td><td>'+formula+'</td><td>'+o.changed+'</td><td>'+o.out+'</td><td>'+o.back+'</td><td>'+o.viable+'</td></tr>';
        }).join('');
        const separate=q.features.map(k=>action('pick',questions.find(t=>t.feature_id===k).id,esc(m.topics.get(k).name))).join(' ');
        return '<h3>'+esc(q.text)+'</h3><p class="minor">'+esc(q.note)+' Minimum exits across full answers · '+weak+'</p>'+
          table(['Choose one','Effects','Moved','Out','Back','Viable'],rows)+'<p>Single-feature version · '+separate+'</p>';
      }).join('')+'</details>';
  }
  function draw(){
    now=m.tally(path);
    const order=$('order').value||'weak';
    const options=m.rank(path).map(t=>{
      const key=t.q.feature_id, {gaps,low,high,splits}=design.get(key);
      return {...t,gaps:gaps.size,low,high,splits,separate:separation(scores,now,key)};
    }).sort((a,b)=>b[order]-a[order]);
    pick=options.find(t=>t.q.id===forced)||options[0];
    const top=options[0];
    const trail=path.map(([qid,a],i)=>action('back',i,esc(trailName(qid,a)))).join('');
    const branch=a=>{
      const b=pick[a];
      return action('answer',a,`<strong>${label[a]} · ${b.viable} viable</strong><span>${b.out} out for now · ${b.back} back</span><span>${b.up} up · ${b.down} down</span><span>${now.viable-b.changed} unchanged</span>`);
    };
    const heading=pick?`<div class="tag">${pick===top?'First by selected measure':'Selected'} · ${esc(title(pick.q))} · ${pick.q.status==='candidate'?'Candidate':'Reviewed'}</div>
      <h2>${esc(pick.q.text)}</h2><p class="minor">${esc(m.topics.get(pick.q.feature_id).claim)}</p>
      <p class="minor">At least ${pick.weak} exits and ${pick.reach} changes on either Yes or No. Adding this feature to the comparison set brings ${pick.gaps} more profiles to both thresholds.</p>
      ${context(pick.q)}
      <div class="fork">${branch('yes')}${branch('no')}${branch('unsure')}
      ${action('answer','skip','<strong>Skip</strong><span>Leave all scores unchanged</span>')}</div>`:
      `<h2>Interview complete</h2><p>${now.rows.filter(r=>r.score>1).length} above 1. ${now.rows.filter(r=>!r.changes).length} never moved.</p><p class="minor">Choose an earlier answer to revisit it, or restart to try another opener.</p>`;
    $('stage').innerHTML=`<div class="trail"><span>${path.length} questions · ${now.used.size} of ${features.length} features reviewed</span>${trail}${action('back',0,'Restart',path.length?'':'disabled')}</div>
    ${choicePanel()}
    <div class="panels"><section class="prompt">${heading}</section><section class="sky" id="sky"></section></div>
    ${pick?summary(options):''}`;
    sky();records();
  }
  function sky(){
    const view=mode==='now'||!pick?now:pick[mode];
    $('sky').innerHTML=`<div class="line"><h2>${view.viable} of ${worldviews.length} viable</h2><div class="tools">${(pick?['now','yes','no','unsure']:['now']).map(a=>action('mode',a,label[a]||'Now','aria-pressed="'+(mode===a)+'"')).join('')}</div></div>
    <div class="stars">${view.rows.map(r=>action('world',r.id,'<i class="star '+shade(r.score)+'"></i>','aria-label="'+esc(m.views.get(r.id).name)+' · '+fmt(r.score)+'"')).join('')}</div>
    <div class="legend">${[['up','Above 1'],['','At 1'],['soft',`Above ${cutoff} to below 1`],['out',`Out for now · ≤ ${cutoff}`]].map(([k,l])=>'<span><i class="star '+k+'"></i>'+l+'</span>').join('')}</div>
    <p class="minor">Every view keeps scoring. Only views above ${cutoff} guide the next question. Select a dot for evidence.</p>`;
  }
  function records(){
    const term=$('find').value.toLowerCase().trim(), filter=$('filter').value;
    const rows=now.rows.map((r,i)=>{
      const v=m.views.get(r.id), c=pick?cell(r.id,pick.q.feature_id):null;
      const y=pick?.yes.rows[i].score, n=pick?.no.rows[i].score, u=pick?.unsure.rows[i].score;
      if(![v.name,v.family,...v.aliases].join(' ').toLowerCase().includes(term))return;
      if(filter==='proposal'&&v.status!=='proposal')return;
      if(filter==='flat'&&!flat(r.id))return;
      if(c && !({all:true,gaps:design.get(pick.q.feature_id).gaps.has(r.id),active:c.yes!==1||c.no!==1||c.unsure!==1,unsure:c.unsure!==1,outY:isViable(r.score)&&!isViable(y),outN:isViable(r.score)&&!isViable(n),
        backY:!isViable(r.score)&&isViable(y),backN:!isViable(r.score)&&isViable(n),
        boostY:y>r.score,boostN:n>r.score,open:c.basis==='open',missing:c.basis==='missing',proposal:true,flat:true})[filter])return;
      return {v,r,c,y,n,u};
    }).filter(Boolean).sort((a,b)=>b.r.score-a.r.score||a.v.name.localeCompare(b.v.name));
    for(const opt of $('filter').options)opt.disabled=!pick&&!['all','proposal','flat'].includes(opt.value);
    $('count').textContent=rows.length+' of '+worldviews.length;
    $('records').innerHTML=table(pick?['Cosmology','Now','Yes','No','Unsure']:['Cosmology','Final','Changes'],rows.map(({v,r,c,y,n,u})=>
      `<tr><td>${action('world',v.id,name(v))}<small>${esc(v.family)}${v.status==='proposal'?' · Proposal':''}${c?' · '+basis[c.basis]:''}</small></td><td>${val(r.score)}</td>${c?'<td>'+val(y)+'</td><td>'+val(n)+'</td><td>'+val(u)+'</td>':'<td>'+r.changes+'</td>'}</tr>`).join(''));
  }
  function choiceNotes(id){
    return (data.choices||[]).filter(q=>q.responses).map(q=>{
      const rows=q.options.map(o=>{
        const [k,a]=Object.entries(o.effects)[0];
        const r=q.responses[a],c=m.responseWeight(q.id,a,id);
        const factor=r?(c?.factor??1):a==='skip'?1:cell(id,k)[a];
        const note=r?(c?.why||'No specific evidence.'):(a==='skip'?'No score change.':why(cell(id,k)));
        return '<tr><td>'+esc(o.text)+'</td><td>'+val(factor)+'</td><td>'+esc(note)+'</td></tr>';
      }).join('');
      return '<details><summary>'+esc(q.text)+' · alternative weights</summary>'+table(['Choice','Factor','Reason'],rows)+'</details>';
    }).join('');
  }
  function inspect(id){
    const v=m.views.get(id), review=scores[id];
    const terms=terminology.by_id[id]||[];
    const sorted=[...features].sort((a,b)=>Number(b.id===pick?.q.feature_id)-Number(a.id===pick?.q.feature_id));
    $('content').innerHTML=`<small>${esc(v.family)} · ${esc(v.status)}</small><h2>${name(v)}</h2>
      <p>${esc(v.description)}</p><p class="minor">${esc(review.scope)}</p>
      <details><summary>Names and afterlife notes · unscored</summary>
      <p>${esc(v.name_review)} ${esc(v.aliases.join(', '))}</p>
      <p>${esc(terms.map(t=>t.term).join(', '))}</p><p>Afterlife · ${esc(v.afterlife.tags.join(', ')||'Unspecified')} (${esc(v.afterlife.review)})</p></details>
      ${choiceNotes(id)}
      ${sorted.map(f=>{
        const c=cell(id,f.id);
        return `<div class="evidence"><div class="line"><h3>${esc(f.name)}</h3><span class="pill">${basis[c.basis]}</span></div>
        <small>${esc(questions.filter(q=>q.feature_id===f.id).map(q=>q.text).join(' '))}</small>
        Yes ×${val(c.yes)} &nbsp; No ×${val(c.no)} &nbsp; Unsure ×${val(c.unsure)}<p>${esc(why(c))}</p>
        ${(c.refs||[]).map(k=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(sources[k].url)+'">'+esc(sources[k].title)+'</a>').join('')}</div>`;
      }).join('')}`;
    $('detail').showModal();$('detail').scrollTop=0;
  }
  function render(){
    mode='now';$('filter').value='all';draw();
    window.scrollTo(0,0);
  }
  document.addEventListener('click',evt=>{
    const d=evt.target.closest('button')?.dataset;
    if(!d)return;
    if(d.world)inspect(d.world);
    else if(d.mode){mode=d.mode;sky();$('sky').querySelector('[aria-pressed="true"]').focus({preventScroll:true});}
    else if(d.pick){forced=d.pick;render();}
    else if(d.compound){path.push([d.compound,d.option]);forced='';render();}
    else if(d.answer&&pick){path.push([pick.q.id,d.answer]);forced='';render();}
    else if(d.back!==undefined){const i=Number(d.back);forced=d.back==='0'&&evt.target.textContent==='Restart'?'':path[i]?.[0];path=path.slice(0,i);render();}
  });
  $('order').onchange=()=>{forced='';render();};
  $('find').oninput=records;$('filter').onchange=records;
  $('export').onclick=()=>{
    const list=[['ID','Cosmology','Family','Status','Feature ID','Question status','Feature','Question','Yes','No','Unsure','Review','Reason','Scope','References','Feature context','Alternative responses']];
    for(const v of worldviews)for(const f of features){
      const c=cell(v.id,f.id);
      const specific=(data.choices||[]).flatMap(q=>q.options.flatMap(o=>{
        const response=q.responses?.[o.effects[f.id]];
        if(!response)return [];
        const r=m.responseWeight(q.id,o.effects[f.id],v.id);
        return [o.text+' ×'+(r?.factor??1)+' '+(r?.why||'No specific evidence.')];
      })).join(' | ');
      list.push([v.id,v.name,v.family,v.status,f.id,f.status||"audit",f.name,questions.filter(q=>q.feature_id===f.id).map(q=>q.text).join(' '),c.yes,c.no,c.unsure,basis[c.basis],why(c),scores[v.id].scope,(c.refs||[]).map(r=>sources[r].url).join(' '),(f.refs||[]).map(r=>sources[r].url).join(' '),specific]);
    }
    const csv=list.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    link.download='cosmology-v3-audit.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  };
  draw();
}
load().then(mount).catch(err=>{$('stage').textContent='Could not load the audit. Serve the v3 folder over HTTP. '+err.message;});
