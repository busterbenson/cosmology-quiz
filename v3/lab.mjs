import {model, cutoff, isViable} from './engine.mjs';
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
  return Object.fromEntries(await Promise.all(datasets.map(async k=>{
    const response=await fetch('data/'+k+'.json');
    if(!response.ok) throw Error(k+' unavailable');
    return [k,await response.json()];
  })));
}
function mount(data){
  const m=model(data), {worldviews,features,questions,scores,terminology,sources}=data;
  const title=q=>m.topics.get(q.feature_id).name;
  const promptName=id=>title(m.prompts.get(id));
  let path=[], forced='', mode='now', now, pick;
  const name=v=>esc(v.name);
  const flat=id=>Object.values(scores[id].judgments).every(c=>c.yes===1&&c.no===1&&c.unsure===1);
  const cell=(id,key)=>scores[id].judgments[key];
  const why=(c)=>c.why||'No evidence for this claim in the individual description.';
  const triple=(...values)=>values.join(' / ');
  function summary(options) {
    const lines=options.map(({q,yes:y,no:n,unsure:u})=>`<tr class="${q===pick?.q?'chosen':''}"><td>${action('pick',q.id,esc(title(q)))}</td>
      <td>${triple(y.out,n.out,u.out)}</td><td>${triple(y.changed,n.changed,u.changed)}</td><td>${triple(now.viable-y.changed,now.viable-n.changed,now.viable-u.changed)}</td>
      <td>${triple(y.strong,n.strong,u.strong)}</td></tr>`).join('');
    return `<details open><summary>Compare ${options.length} questions · Yes / No / Unsure</summary>
      <p class="minor">Counts among ${now.viable} viable views before this answer. Moved includes those going out. Strong means a multiplier of 0.2 or less, or 5 or more.</p>
      ${table(['Feature','Out','Moved','Same','Strong'],lines)}</details>`;
  }
  function draw(){
    now=m.tally(path);
    const options=m.rank(path);
    pick=options.find(t=>t.q.id===forced)||options[0];
    const top=options[0];
    const trail=path.map(([qid,a],i)=>action('back',i,esc(promptName(qid))+' · '+label[a])).join('');
    const branch=a=>{
      const b=pick[a];
      return action('answer',a,`<strong>${label[a]} · ${b.viable} viable</strong><span>${b.out} out for now · ${b.back} back</span><span>${b.up} up · ${b.down} down</span><span>${now.viable-b.changed} unchanged</span>`);
    };
    const heading=pick?`<div class="tag">${pick===top?'Suggested':'Selected'} · ${esc(title(pick.q))}</div>
      <h2>${esc(pick.q.text)}</h2><p class="minor">${esc(m.topics.get(pick.q.feature_id).claim)}</p>
      <p class="minor">The suggested question maximizes exits on the weaker Yes or No branch, then strong evidence, then total movement. Its weaker Yes or No branch puts ${top.weak} at or below ${cutoff}.</p>
      <div class="fork">${branch('yes')}${branch('no')}${branch('unsure')}
      ${action('answer','skip','<strong>Skip</strong><span>Leave all scores unchanged</span>')}</div>`:
      `<h2>Interview complete</h2><p>${now.rows.filter(r=>r.score>1).length} above 1. ${now.rows.filter(r=>!r.changes).length} never moved.</p><p class="minor">Choose an earlier answer to revisit it, or restart to try another opener.</p>`;
    $('stage').innerHTML=`<div class="trail"><span>${path.length} of ${features.length} reviewed</span>${trail}${action('back',0,'Restart',path.length?'':'disabled')}</div>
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
      if(c && !({all:true,active:c.yes!==1||c.no!==1||c.unsure!==1,unsure:c.unsure!==1,outY:isViable(r.score)&&!isViable(y),outN:isViable(r.score)&&!isViable(n),
        backY:!isViable(r.score)&&isViable(y),backN:!isViable(r.score)&&isViable(n),
        boostY:y>r.score,boostN:n>r.score,open:c.basis==='open',missing:c.basis==='missing',proposal:true,flat:true})[filter])return;
      return {v,r,c,y,n,u};
    }).filter(Boolean).sort((a,b)=>b.r.score-a.r.score||a.v.name.localeCompare(b.v.name));
    for(const opt of $('filter').options)opt.disabled=!pick&&!['all','proposal','flat'].includes(opt.value);
    $('count').textContent=rows.length+' of '+worldviews.length;
    $('records').innerHTML=table(pick?['Cosmology','Now','Yes','No','Unsure']:['Cosmology','Final','Changes'],rows.map(({v,r,c,y,n,u})=>
      `<tr><td>${action('world',v.id,name(v))}<small>${esc(v.family)}${v.status==='proposal'?' · Proposal':''}${c?' · '+basis[c.basis]:''}</small></td><td>${val(r.score)}</td>${c?'<td>'+val(y)+'</td><td>'+val(n)+'</td><td>'+val(u)+'</td>':'<td>'+r.changes+'</td>'}</tr>`).join(''));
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
    else if(d.answer&&pick){path.push([pick.q.id,d.answer]);forced='';render();}
    else if(d.back!==undefined){const i=Number(d.back);forced=d.back==='0'&&evt.target.textContent==='Restart'?'':path[i]?.[0];path=path.slice(0,i);render();}
  });
  $('find').oninput=records;$('filter').onchange=records;
  $('export').onclick=()=>{
    const list=[['ID','Cosmology','Family','Status','Feature','Question','Yes','No','Unsure','Review','Reason','Scope','References']];
    for(const v of worldviews)for(const f of features){
      const c=cell(v.id,f.id);
      list.push([v.id,v.name,v.family,v.status,f.name,questions.filter(q=>q.feature_id===f.id).map(q=>q.text).join(' '),c.yes,c.no,c.unsure,basis[c.basis],why(c),scores[v.id].scope,(c.refs||[]).map(r=>sources[r].url).join(' ')]);
    }
    const csv=list.map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    link.download='cosmology-v3-audit.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000);
  };
  draw();
}
load().then(mount).catch(err=>{$('stage').textContent='Could not load the audit. Serve the v3 folder over HTTP. '+err.message;});
