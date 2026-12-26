import {previewClaim} from './vocabulary.mjs';
import {measure, featureSplits, plans, auditPaths, routeGroups, writtenOpener} from './splits.mjs';
import { model } from './engine.mjs';

async function read(path) {
  const response = await fetch(new URL(path, import.meta.url));
  if (!response.ok) throw new Error(path + ' · ' + response.status);
  return response.json();
}

async function boot() {
  const files = ['data/worldviews.json', 'data/questions.json', 'tests/answers.json', 'cosmology-v3-reference.json','data/feature-index.json','data/vocabulary.json'];
  const data = await Promise.all(files.map(read));
  mount(document.getElementById('cosmology-lab'), model(...data.slice(0,4)), data[3], data[4], data[5]);
}

boot().catch(error => {
  document.querySelector('#app').textContent = 'The lab could not load. Serve the v3 folder over HTTP and try again. ' + error.message;
});

function mount(root, engine, reference, index, vocab) {
  const {cases, views, qs, tree, lookup, base, update, follow, choose, ready, viable, active, rank, evaluate, branches, veto, originals} = engine;
  const links = reference.sources;
  const $ = selector => root.querySelector(selector);
  const app = $('#app'), pop = $('#pop');
  const label = c => [c.name, c.family, ...c.aliases].join(' ').toLowerCase();
  const proposals = cases.filter(c => c.status === 'proposal').length;
  const startCase = cases.findIndex(c => c.aliases.includes('Eclectic Synthesis'));
  const share = (x,s) => active(s,o) ? x.weak / active(s,o) : 0;
  const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US'), pct=n=>n>0&&n<.0001?'<0.01%':fmt(100*n)+'%', sign=x=>x>0?'+'+x:String(x);
  const act=(a,label,cls='',v='')=>`<button data-a="${a}" data-v="${esc(v)}" class="${cls}">${label}</button>`;
  const chip=(s,c='')=>`<span class="pill ${c}">${esc(s)}</span>`;
  const opt=(v,s,a)=>`<option value="${esc(v)}" ${String(v)===String(a)?'selected':''}>${esc(s)}</option>`;
  const sel=(id,values,active,title)=>`<select id="${id}" aria-label="${title}">${values.map(([v,s])=>opt(v,s,active)).join('')}</select>`;
  const table=(heads,html)=>`<div class="tablewrap"><table><thead><tr>${heads.map(x=>`<th class="${x.startsWith('~')?'num':''}">${x.replace('~','')}</th>`).join('')}</tr></thead><tbody>${html}</tbody></table></div>`;
  const stat=(v,t)=>`<div>
    <span class="score">${v}</span>
    <small>${t}</small></div>`;
  const strategy={balanced:'Balanced',rivals:'Closest rivals',reach:'Broadest reach'};
  const home=['Explore','Splits','Compare','Tests','Profile'];
  let o={...base},page=location.hash==='#splits'?'Splits':'Explore',tab='Weights',historyData=[],pos=0,forced=0,preview='Now',pin=-1,target=Math.max(0,startCase),mode='profile',routeIdx=0,bench=[],scan=null,search='',viewFilter='all',testFilter='all',testSearch='',live=null;
  const now=()=>historyData.slice(0,pos);
  const head=(title,desc,right='')=>`<div class="flex intro">
    <div>
    <h1>${title}</h1>
    <p class="sub">${desc}</p></div>${right}</div>`;
  const strategyLabel=()=>`${strategy[o.strategy]} · ${qs.length} questions · ${o.strict?'Deal-breakers on':'Soft conflicts'} · ${pct(o.retain)} retained${edits()?' · '+edits()+' local edits':''}`;
  const describe=a=>a==='Y'?'Yes':a==='N'?'No':'Skip';
  const caseSelect=()=>sel('casepick',cases.map((c,i)=>[i,c.name+(c.aliases.length?' ('+c.aliases.join(', ')+')':'')+' · '+(c.status==='proposal'?'Proposal':c.family)]),target,'Target worldview');
  const basis=()=>sel('basis',[['profile','From descriptions'],['matrix','From draft mappings']],mode,'Test answer source');
  let anchor = 0;
  function show(t,html){
    pop.innerHTML=`<div class="flex">
      <h2>${t}</h2>${act('close','Close','mini')}</div>${html}`;
    if(!pop.open)pop.showModal();
    pop.scrollTop=0;
    // Tall embedded views can center a dialog well below the control that opened it.
    if(window.innerHeight>1100 && window.self!==window.top){
      pop.style.maxHeight='620px';
      pop.style.marginTop=Math.max(12, Math.min(anchor-90, innerHeight-pop.offsetHeight-12))+'px';
    }
  }

  // Local mapping edits and strategy changes invalidate the full test run.

  function resetBench(){bench=cases.map(c=>evaluate(c,o,mode));scan=null;audit=null}

  function go(v){page=v;render();root.scrollIntoView({block:'start'})}

  function render(){
   $('nav').innerHTML=home.map(k=>act('page',k,page===k?'active':'',k)).join('');
   app.innerHTML=({Explore:explore,Splits:splitLab,Compare:compare,Tests:tests,Profile:profile})[page]();
   if(page==='Explore'){paint();fillTable();let t=$('.trail');t.scrollLeft=t.scrollWidth}
   if(page==='Tests')fillTests();
  }

  function rationale(x,l,s){
   if(!x)return '';
   let m=fmt(x.weak),selected=x===l[0];
   if(forced&&(!selected||!ready(s,o,l)))return 'Manual test. '+(ready(s,o,l)?'The strategy would ask Q'+l[0].t.id+' here.':'The strategy would stop here.')+' The smaller conflict total is '+m+'.';
   if(o.strategy==='reach')return 'This question covers the most weight across both answers. A lopsided split is allowed.';
   if(o.strategy==='rivals')return 'Among questions within 10% of the best weaker side, this separates the most pairs of top-weight views ('+x.pairs+').';
   return s.used.length?'Of '+l.length+' remaining prompts, this has the strongest weaker side. Even the smaller branch challenges '+m+' of '+fmt(active(s,o))+' weight units.':'Yes conflicts with '+fmt(x.y)+' views and No with '+fmt(x.n)+'. The remaining '+(views.length-x.spread)+' have no mapped preference.';
  }

  function explore(){
   const s=follow(now(),o),l=choose(s,o),auto=ready(s,o,l),x=l.find(v=>v.t.id===forced)||(auto?l[0]:null);
   live={s,l,x,Now:s,Yes:x?update(s,x.t.id,'Y',o):s,No:x?update(s,x.t.id,'N',o):s};
   if(!x)preview='Now';
   let trail=act('jump','Start',pos===0?'selected':'',0)+historyData.map(([id,a],i)=>`<i></i>${act('jump','Q'+id+' · '+describe(a),pos===i+1?'selected':i>=pos?'muted':a==='Y'?'green':a==='N'?'purple':'',i+1)}`).join('');
   const branch=a=>{
   let v=live[a],next=choose(v,o),more=ready(v,o,next),n=viable(v,o);
   return `<button data-a="answer" data-v="${a[0]}" class="option">
    <span class="flex">
    <span class="reply">${a}</span>
    <span>${viable(s,o)-n} lost</span></span>
    <span>
    <span class="display">${n}</span> remain</span>
    <span>${fmt(v.total)} total weight</span>
    <small>${s.w.filter((w,i)=>v.w[i]<w&&v.w[i]>0).length} dim · ${v.w.filter((w,i)=>!w&&s.w[i]>0).length} vetoed</small>
    <span class="next">
    <small>${more?'NEXT · Q'+next[0].t.id:'STOP'}</small>${more?esc(next[0].t.text):n?'No useful split left':'No viable views left'}</span></button>`};
   const prompt=x?`<div class="flex">${chip('Step '+(pos+1)+' · Q'+x.t.id,'purple')}${act('reason','Why this question?','link')}</div>
    <h2 class="prompt">${esc(x.t.text)}</h2>
    <div class="why">${rationale(x,l,s)}</div>
    <svg class="fork" viewBox="0 0 400 38" preserveAspectRatio="none" aria-hidden="true">
    <path d="M200 4V10Q200 18 190 18H106Q96 18 96 29V38" stroke="#6db5a7" stroke-width="1.6" fill="none"/>
    <path d="M200 4V10Q200 18 210 18H294Q304 18 304 29V38" stroke="#a995e5" stroke-width="1.6" fill="none"/>
    <circle cx="200" cy="4" r="3.5" fill="#7b769b"/></svg>
    <div class="split">${branch('Yes')}${branch('No')}</div>
    <div class="flex nodebottom">${act('answer','Skip','link','?')}${act('inspect','Compare questions','mini')}</div>`:
   `<h2>${viable(s,o)?'No useful split left':'No viable views left'}</h2>
    <p>${viable(s,o)} of ${views.length} views meet the cutoff. ${l.length?'Inspect another question or try a different strategy.':'You’ve reached the end of this question pool.'}</p>
    <div class="actions wide">${act('jump','Start again','primary',0)}${act('setup','Strategy')}</div>`;
   return head('Explore the tree',strategyLabel(),`<div class="actions">${pos?act('jump','Back','',pos-1):act('openers','Test openers','primary')}${historyData.length?act('reset','Restart'):''}${act('page','Compare with V2','','Compare')}</div>`)+
   `<div class="trail">${trail}<i></i>${chip(viable(s,o)+' viable')}</div>
    <div class="grid">
   <div class="card node">${prompt}</div>
   <div class="sky">
    <div class="flex">
    <div>
    <div class="eyebrow">Preview</div>
    <span class="display" aria-live="polite" id="count"></span> <span class="sub">of ${views.length} viable</span><small class="support"></small></div>
    <div class="switch" role="group" aria-label="Preview an answer">${(x?['Now','Yes','No']:['Now']).map(a=>act('preview',a,'',a)).join('')}</div></div>
   <div id="plot" class="skyplot"></div>
    <div class="flex starsub">
    <span><i class="dot"></i>Viable &nbsp; <i class="dot dim"></i>Below cutoff</span>${act('setup',pct(o.cut)+' cutoff','mini')}</div>
    <div class="detail" id="detail"></div></div></div>
   <section class="card wide" id="data">
    <div class="tabs">${['Weights','Questions','Path'].map(k=>act('tab',k,tab===k?'active':'',k)).join('')}</div>
    <div id="tools"></div>
    <div id="ledger"></div></section>`
  }

  // Stable rings let people track the same entry as answers change.
  const rings = Math.ceil((Math.sqrt(1 + 4 * (views.length - 1) / 3) - 1) / 2) || 1;
  const starPos=views.map((c,i)=>{
   const ring=Math.ceil((Math.sqrt(1+4*i/3)-1)/2);
   const offset=ring ? 1+3*ring*(ring-1) : 0;
   const n=Math.min(views.length-offset,ring*6||1);
   const a=(i-offset)/n*2*Math.PI+ring*.72;
   return [250+Math.cos(a)*ring*221/rings,152+Math.sin(a)*ring*134/rings]});

  function paint(){
   const {s}=live,v=live[preview];
   $('#count').textContent=viable(v,o);
   const supported=v.hits.filter((h,i)=>h>0&&v.w[i]>=o.cut).length;
   const support=$('.support');
   support.textContent=supported+' with a matching answer';
   root.querySelectorAll('.switch button').forEach(e=>{e.className=e.dataset.v===preview?'on':'';e.setAttribute('aria-pressed',e.className==='on')});
   let svg=`<svg viewBox="0 0 500 305" role="group" aria-label="${views.length} cosmologies, one light per worldview"><defs><radialGradient id="halo"><stop offset="0" stop-color="#ffdf9d" stop-opacity=".55"/><stop offset="1" stop-color="#ffdf9d" stop-opacity="0"/></radialGradient></defs>`;
   for(let i=0;i<165;i++)svg+=`<circle fill="#e4eaff" opacity="${.14+(i%7)*.045}" cx="${(Math.sin(i*37)*.5+.5)*497}" cy="${(i*139.223)%305}" r="${i%3===0?.8:.47}"/>`;
   for(let i=1;i<=rings;i++)svg+=`<ellipse class="orbit" stroke-dasharray="2 4" cx="250" cy="152" rx="${i*221/rings}" ry="${i*134/rings}"/>`;
   for(let i=1;i<views.length;i++)if(views[i].family===views[i-1].family&&Math.hypot(...starPos[i].map((v,k)=>v-starPos[i-1][k]))<65)svg+=`<line x1="${starPos[i-1][0]}" y1="${starPos[i-1][1]}" x2="${starPos[i][0]}" y2="${starPos[i][1]}" stroke="#ccd7fc" opacity="${.12+.2*Math.min(v.w[i-1],v.w[i])}"/>`;
   views.forEach((c,i)=>{
   const w=v.w[i],dim=w<o.cut,diff=w<s.w[i],r=2+w*2.6;
   svg+=`<g class="star" aria-label="${esc(c.name)} · ${esc(c.family)} ${pct(w)}" role="button" tabindex="0" data-a="pin" data-v="${i}" transform="translate(${starPos[i].join(' ')})"><title>${esc(c.name)} · ${pct(w)}</title>
   <circle r="13" fill="transparent"/>${w?`<circle r="${r*3.2}" fill="url(#halo)" opacity="${w*.84}"/>`:''}
   <circle class="core" r="${r}" fill="${dim?'#98a4cd':'#ffe1a4'}" opacity="${.36+.64*w}"/>${diff||pin===i?`<circle r="${pin===i?10:7}" fill="none" stroke="${pin===i?'white':'#72e8db'}" stroke-width="1.5"/>`:''}</g>`;});
   $('#plot').innerHTML=svg+'</svg>';starInfo(pin);
  }

  function starInfo(i){
   let {s,x,Yes,No}=live;
   $('#detail').innerHTML=i<0?`<span>${fmt(live[preview].total)} total weight</span>
    <div class="starsub">${preview==='Now'?'Tap a light to inspect a worldview. Each starts at 100%.':'Mint rings mark the views that dim on '+preview+'.'}</div>`:
   `${act('world',esc(views[i].name)+' · '+pct(live[preview].w[i]),'',i)}<div class="starsub">${x?'Now '+pct(s.w[i])+' &nbsp; · &nbsp; Yes '+pct(Yes.w[i])+' &nbsp; · &nbsp; No '+pct(No.w[i]):esc(views[i].family)}</div>`
  }

  function fillTable(only=false){
   const {s,x,l,Yes,No}=live;
   if(!only)$('#tools').innerHTML=tab==='Weights'?`<div class="flex"><input aria-label="Find a worldview" id="search" placeholder="Find a worldview" value="${esc(search)}">${sel('vf',[['all','All views'],['proposal','Proposals'],['veto','Deal-breakers'],['viable','Viable now'],['changed','Changes on either branch'],['yes','Dims on Yes'],['no','Dims on No']],viewFilter,'Filter weights')}</div>`:tab==='Questions'?`<div class="sub">Ranked for this node. Counts show how many views stay viable. The weaker side measures the smaller conflict total, weighted by current compatibility. Select a question to try it.</div>`:'';
   let html='';
   if(tab==='Weights'){
    const shown=views.filter((c,i)=>label(c).includes(search.toLowerCase())&&({all:true,proposal:c.status==='proposal',veto:x&&!!x.t.deal_breakers[c.id],viable:s.w[i]>=o.cut,changed:Yes.w[i]+No.w[i]<2*s.w[i],yes:Yes.w[i]<s.w[i],no:No.w[i]<s.w[i]})[viewFilter]).sort((a,b)=>s.w[b.row]-s.w[a.row]||s.hits[b.row]-s.hits[a.row]||a.name.localeCompare(b.name));
    const weight=(w,cls)=>`<td class="num">${pct(w)}<div class="meter ${cls}"><i style="width:${pct(w).replace('<','')}"></i></div></td>`;
    html=`<small class="hint">${shown.length} views · Select a name for its weights, deal-breakers and sources.</small>`+table(['Worldview','~Now',...(x?['~Yes','~No']:[]),'~Matches'],shown.map(c=>{let i=c.row;return `<tr class="${i===pin?'target':''}">
    <td>${act('world',esc(c.name),'link',i)}${x&&x.t.deal_breakers[c.id]?chip('Deal-breaker'+(veto(x.t,i,o)?' on':' off'),'warn'):''}<small>${c.status==='proposal'?'Proposal · ':''}${esc(c.family)}</small></td>${weight(s.w[i],'')}${x?weight(Yes.w[i],'y')+weight(No.w[i],'n'):''}<td class="num">${s.hits[i]}</td></tr>`}).join(''));
   }else if(tab==='Questions'){
    html=table(['Question','~Yes','~No','~Weaker side'],l.map((z,i)=>`<tr class="${x===z?'target':''}">
    <td>${act('force','Q'+z.t.id+' · '+esc(z.t.text),'link',z.t.id)}<small>${i===0?'Strategy pick · ':''}${z.t.decision} · ${z.pairs} leading pairs split</small></td>
    <td class="num">${viable(s,o)-z.dy}</td>
    <td class="num">${viable(s,o)-z.dn}</td>
    <td class="num">${fmt(z.weak)}<small>${pct(share(z,s))}</small></td></tr>`).join(''));
   }else html=historyData.length?historyData.map(([id,a],i)=>`<div class="step">
    <div class="stepnum">${i+1}</div>
    <div class="grow">${esc(lookup[id].text)}<small>${viable(follow(historyData.slice(0,i+1),o),o)} viable after ${describe(a)}${i>=pos?' · ahead':''}</small></div>${act('review','Revisit','mini',i)}</div>`).join(''):'Your first choice will appear here.';
   $('#ledger').innerHTML=html;
  }

  function lore(c){
   const sources=c.sources.filter(item=>item.url.startsWith('https://'));
   return `<section class="note">
    <div class="flex">
    <h3>Name &amp; origin</h3>${chip(c.naming)}</div>
   <p>${esc(c.name_review)}</p>${recordTerms(c)}
   ${c.aliases.length?'<small>Also listed as '+esc(c.aliases.join(', '))+'</small>':''}
   ${sources.map(item=>`<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.label)}</a>`).join(' · ')}
   <div class="flex wide">
    <h3>Afterlife lore</h3>${chip(c.lore.status)}</div>
   <p>${esc(c.lore.notes.join(' · ')||'No account recorded.')}</p>
   <small>Names and afterlife notes do not affect the score.</small></section>`;
  }

  function breaker(t,i){
   const reason=t.deal_breakers[views[i].id];
   if(!reason)return '';
   const answer=originals[t.id][i]==='+'?'No':'Yes';
   const state=veto(t,i,o)?'rules this view out':'would rule this view out with the original mapping and strict mode';
   return `<p>${chip('Deal-breaker','warn')} ${answer} ${state}. ${esc(reason)}</p>`;
  }

  function world(i){
   const c=views[i],s=live.s,r=rank(s,o,i),x=live.x;
   show(esc(c.name),`<div class="stack">
    <div>${chip(c.family)} ${chip(c.status)}<p>${esc(c.source)}</p></div>
    <div class="stats">${stat(pct(r.w),'Current weight')}${stat(r.h,'Matches')}${stat(r.lo===r.hi?r.lo:r.lo+'–'+r.hi,'Rank with ties')}</div>${x?`<div class="note">Q${x.t.id} · ${effect(x.t,i)}${breaker(x.t,i)}<p>Yes ${pct(live.Yes.w[i])} · No ${pct(live.No.w[i])}</p>${act('edit','Test another mapping','link',i)}</div>`:''}
   ${now().length?table(['Answered','Effect','~Weight'],now().map(([id,a],k)=>`<tr>
    <td>Q${id} · ${describe(a)}</td>
    <td>${a==='?'?'Skipped':effect(lookup[id],i)+breaker(lookup[id],i)}</td>
    <td class="num">${pct(follow(now().slice(0,k+1),o).w[i])}</td></tr>`).join('')):''}${lore(c)}${act('target','Compare this view','primary',cases.indexOf(c))}</div>`)
  }

  function effect(t,i){return ({'+':'Favors Yes','-':'Favors No','0':'Either answer','?':'Unassigned'})[t.effects[i]]}

  function rankLabel(r){return r?r.lo===r.hi?'#'+r.lo:r.lo+'–'+r.hi:'—'}

  function badge(s){return chip(s,s==='Top five'?'green':['Tied','Outside five'].includes(s)?'purple':['Missing row','Below cutoff'].includes(s)?'warn':'')}

  function compare(){
   const c=cases[target],r=bench[target],route=c.routes[routeIdx]||c.routes[0]||[],end=r.end;
   const hit=end&&r.first,steps=r.path.length;
   let desc=mode==='profile'?'The test skips prompts that the draft description leaves open.':'The test uses V3’s own mappings as answers. It checks internal consistency only.';
   let left=route.map(([key,idx],i)=>{
    const t=tree[key],e=t.opts[idx];
    return `<div class="step">
    <span class="stepnum">${i+1}</span>
    <div class="grow">
    <h3>${esc(t.text)}</h3>
    <p class="sub">${esc(e.text)}</p>
    <small>${t.opts.length} choices · ${e.count} ${e.count===1?'result':'possible results'}</small>
    <details><summary class="sub">Other choices</summary>${t.opts.map((v,j)=>j===idx?'':`<div class="step">
    <div class="grow sub">${esc(v.text)}</div>${act('legacy',String(v.count)+' views','mini',JSON.stringify([key,j]))}</div>`).join('')}</details></div></div>`
   }).join('');
   let right=r.trail.map((u,i)=>`<div class="step">
    <div class="stepnum">${i+1}</div>
    <div class="grow">
    <div>${esc(lookup[u.id].text)}</div>
    <small>Q${u.id} · ${u.a==='?'?'Unspecified':describe(u.a)} · rank ${rankLabel(u)} · ${pct(u.w)} weight</small></div>${act('replay','Inspect','mini',i)}</div>`).join('');
   return head('Compare paths','Written V2 interview and experimental V3 selector',caseSelect())+
   `<div class="card">
    <div class="flex">
    <h2>${esc(c.name)}</h2>
    <div class="actions">${basis()}${sel('limit',[5,8,10,12,15,21,qs.length].map(k=>[k,k+' steps']),o.limit,'Step budget')}</div></div>
   <p class="sub">${esc(c.source)}</p></div>
   <div class="grid wide">
    <section class="card">
    <div class="panelhead">
    <div class="flex">${chip('V2 · Multi-choice','green')}${c.routes.length>1?sel('route',c.routes.map((p,i)=>[i,'Route '+(i+1)+' · '+p.length+' steps']),routeIdx,'V2 path'):''}</div>${route.length?`<div class="stats">${stat(route.length,'Choices to reach this result')}${stat(tree[route[route.length-1][0]].count,'In the last family')}</div>
    <p class="sub">One valid route through the written interview, including the final choice of a named variation.</p>`:'<p>This proposed addition has no written V2 route.</p>'}</div>${left}</section>
   <section class="card">
    <div class="panelhead">
    <div class="flex">${chip('V3 · Binary','purple')}${badge(r.status)}</div>
   ${end?`<div class="stats">${stat(hit||'—','First clear top five')}${stat(rankLabel(end),'Final rank')}${stat(r.known+'/'+steps,'Answered')}</div>
    <p class="sub">${desc} ${hit?'':'No clear top five in '+steps+' steps.'}</p>`:'<p>No matching scoring row. The target cannot enter a V3 result yet.</p>'}</div>
   ${right}${end?act('replay','Explore this run','primary wide',steps):''}</section></div>
   <div class="grid wide">
    <section class="card">
    <h3>Answers from the description</h3>
   ${Object.entries(c.ans).map(([id,a])=>`<p>Q${id} · ${esc(lookup[id].text)} <strong>${describe(a)}</strong> ${r.path.some(([q])=>q===+id)?'':'(unasked)'}</p>`).join('')||'<p>No answers recorded yet.</p>'}</section>${lore(c)}</div>
   <p class="sub">V2 asks you to select a named answer. V3 tries to infer a shortlist. These step counts measure different tasks. <a target="_blank" rel="noopener" href="${esc(links.post2)}">Read the V2 interview</a>.</p>`
  }


  let threshold=.25, audit=null;
  const written=writtenOpener(reference);
  const tagged = views.filter(c=>vocab.by_id[c.id].length);
  function recordTerms(c){
    const items=vocab.by_id[c.id],context=vocab.context.filter(x=>x.related.includes(c.id));
    return `<details class="wide"><summary>Vocabulary · ${items.length} phrases</summary>
      ${items.map(t=>`<p><b>${esc(t.term)}</b> · ${esc(vocab.roles[t.role])}</p>`).join('')||'No relevant wording identified in this description.'}
      ${context.map(termNote).join('')}</details>`;
  }
  function termNote(x){
    return `<p><b>${esc(x.term)} · ${esc(x.role)}</b></p><p>${esc(x.note)}</p>
      ${x.sources.map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join(' · ')}`;
  }
  function claimPreview(i){
    const choice=vocab.choices[i],r=previewClaim(engine,choice,o);
    const display=(label,list)=>`<details><summary>${label} · ${list.length}</summary>
      ${list.map(c=>`<p>${act('target',esc(c.name),'link',c.row)} · ${esc(c.family)}</p>`).join('')||'None'}</details>`;
    const texts=tagged.filter(c=>vocab.by_id[c.id].some(t=>choice.terms.some(a=>a.toLowerCase()===t.term.toLowerCase())));
    return `<h3>${esc(choice.claim)}</h3>
      <p>Possible follow-up · ${esc(choice.prompt)}</p>
      <p class="sub">${choice.proxy?'Q'+choice.proxy+' · '+describe(choice.answer)+' · '+esc(choice.note):'No evidence assumed.'}</p>
      <div class="wide">${display('Direct support',r.support)}${display('Lower weight',r.dim)}${display('Ruled out',r.excluded)}${display('Still open',r.open)}</div>
      ${choice.terms.length?display('Descriptions using related terms',texts):''}`;
  }
  function wordingTest(){
    const groups=routeGroups(written.sets);
    const rows=vocab.choices.map((c,i)=>{
      const r=previewClaim(engine,c,o);
      return `<tr><td>${act('claim',esc(c.label),'link',i)}</td>
      <td class="num">${r.support.length}</td><td class="num">${r.dim.length}</td>
      <td class="num">${r.excluded.length}</td><td class="num">${r.open.length}</td>
      <td class="num">${r.viable}</td></tr>`;
    }).join('');
    return `<section class="card">
      <div class="flex"><h2>Try an opening question</h2>${chip('Draft · separate from interview','purple')}</div>
      <h3 class="wide">${esc(vocab.question)}</h3>
      <div class="actions wide">${vocab.choices.map((c,i)=>act('claim',esc(c.claim),'',i)).join('')}</div>
      <div id="follow" class="note wide" aria-live="polite">Pick a claim to preview its follow-up and proposed effects. The interview stays unchanged.</div>
      <div class="flex wide"><h3>Opening effects</h3>${act('setup',o.strict?'Deal-breakers on':'Deal-breakers off','mini')}</div>
      <p class="sub">Each estimate starts with all ${views.length} entries. The short labels below refer to the full claims above. No label or affiliation changes a score. Matches keep full weight and add support. Soft conflicts retain ${pct(o.retain)}. Viability includes everyone at or above ${pct(o.cut)}.</p>
      ${table(['Answer','~Support','~Lower','~Out','~Open','~Viable'],rows)}
      <details class="wide"><summary>Where the words come from</summary>
        <p>We identified relevant language in ${tagged.length} of ${views.length} descriptions. ${views.length-tagged.length} are untagged. Counts reflect wording in the drafts and cannot establish what practitioners call themselves.</p>
        ${vocab.context.map(termNote).join('')}
        ${table(['Worldview','Terms in the description'],views.map(c=>`<tr><td>${act('target',esc(c.name),'link',c.row)}</td><td>${recordTerms(c)}</td></tr>`).join(''))}
      </details>
      <details class="wide"><summary>How much could more choices help?</summary>
        <p class="sub">These are the smallest possible largest branches when regrouping V2’s written routes. New wording needs a separate test.</p>
        ${table(['Choices','~Groupings','~Largest branch'],[2,3,4,5].map(n=>{
          const options=groups.filter(x=>x.groups.length===n);
          return `<tr><td>${n}</td><td class="num">${options.length}</td><td class="num">${options[0].max}</td></tr>`;
        }).join(''))}
      </details></section>`;
  }

  function compareRoot(){
    const {sets,splits,count}=written;
    const labels=['Spiritual or divine powers','Physical laws','Consciousness or mind','Information','Open or multiple perspectives'];
    const join=list=>list.map(i=>labels[i]).join(' + ');
    const best=splits[0];
    const bar=(v,n)=>`<div class="meter"><i style="width:${100*v/n}%"></i></div>`;
    const ids=new Set(Object.keys(reference.routes));
    const oldOnly={w:views.map(v=>Number(ids.has(v.id)))};
    const root=plans(engine,engine.initial(),o)[0];
    const split=measure(oldOnly,o,root.t.effects);
    const counts=root.outcomes.map(s=>views.filter(c=>ids.has(c.id)&&s.w[c.row]>=o.cut).length);
    return `<section class="card">
      <h2>Opening comparison</h2>
      <p class="sub">Same ${count} entries · ${proposals} proposals set aside</p>
      <div class="grid wide">
        <div><h3>V2 · ${esc(tree[1].text)}</h3>
          ${table(['Starting point','~Reachable'],sets.map((set,i)=>`<tr><td><details><summary>${labels[i]}</summary>${esc(tree[1].opts[i].text)}</details></td>
            <td class="num">${set.size}${bar(set.size,count)}</td></tr>`).join(''))}
          <small>Routes overlap. ${[...sets[1]].filter(id=>sets[4].has(id)).length} views can start with either physical laws or open inquiry.</small>
        </div>
        <div><h3>V3 · ${esc(root.t.text)}</h3>
          ${table(['Answer','~Lose weight','~Stay viable'],['Yes','No'].map((a,i)=>`<tr><td>${a}</td><td class="num">${i?split.no:split.yes}</td><td class="num">${counts[i]}${bar(counts[i],count)}</td></tr>`).join(''))}
          <p class="sub">V2 routes you into a section. V3 adjusts weights. ${split.unmapped} of the original entries have no mapped preference here.</p>
        </div>
      </div>
      <section class="note wide"><h3>A two-choice test for the V2 opening</h3>
        <p>“When you try to explain the universe, do you start with mind or spirit?”</p>
        <p><b>${best.left}</b> · ${join(best.a)}</p><p><b>${best.right}</b> · ${join(best.b)}</p>
        <small>The most even grouping of the ${splits.length} ways to divide the five existing choices, minimizing the larger branch. ${best.shared} entries cross sides. This is a routing hypothesis. The wording has no assigned answers or scoring effects.</small>
        <details class="wide"><summary>All groupings</summary>
        ${table(['First group','~A','~B','~Both'],splits.map(x=>`<tr><td>${join(x.a)}</td><td class="num">${x.left}</td><td class="num">${x.right}</td><td class="num">${x.shared}</td></tr>`).join(''))}</details>
      </section></section>`;
  }

  function splitLab(){
    const s=follow(now(),o),ranked=plans(engine,s,o);
    const features=featureSplits(engine,index,s,o);
    if(!audit)audit=auditPaths(engine,o);
    const qualified=audit.rows.filter(row=>row.best?.score>=threshold).length;
    const options=(row,k)=>row.branches[k].slice(0,3).map(({t})=>
      act('followup','Q'+t.id+' · '+esc(t.text),'link',[row.t.id,k?'N':'Y',t.id].join(','))).join('<br>');
    const candidates=ranked.map((r,i)=>`<details class="wide" ${i===0?'open':''}>
      <summary>Q${r.t.id} · ${esc(r.t.text)} · ${pct(r.split.score)}</summary>
      <p>${r.split.yes} lose weight on Yes · ${r.split.no} on No · ${r.split.unmapped} unmapped or neutral.</p>
      <small>Weaker side · ${pct(r.split.byCount)} of entries · ${pct(r.split.byWeight)} of viable weight. Minimum weight lost after both steps · ${fmt(r.floor)}.</small>
      <div class="grid wide">${['Yes','No'].map((a,k)=>`<div><h3>After ${a} · ${viable(r.outcomes[k],o)} viable</h3>${options(r,k)||'No unused questions'}</div>`).join('')}</div>
      <div class="wide">${act('force','Try Q'+r.t.id,'mini',r.t.id)}</div></details>`).join('');
    return head('Split analysis',strategyLabel(),act('page','Explore this path','','Explore'))+
      (pos?'':wordingTest()+'<div class="wide">'+compareRoot()+'</div>')+
      `<section class="card wide"><h2>Step ${pos+1} · ${viable(s,o)} viable views</h2>
      <p class="sub">Feature signals from the legacy matrix, ordered by weaker side. Missing rows, blanks and neutral entries stay open. The old rules have no effect on V3 scores.</p>
      ${table(['Feature','~For','~Against','~Open','~Share'],features.map(f=>`<tr><td>${esc(f.key)}</td>
      <td class="num">${f.no}</td><td class="num">${f.yes}</td><td class="num">${f.unmapped}</td><td class="num">${pct(f.score)}</td></tr>`).join(''))}</section>
      <section class="card wide"><h2>Next two questions</h2>
      <p class="sub">Ranked by the minimum total weight lost across all four answer pairs, using the best follow-up on each branch. Percentages show the weaker side on the first step alone. Select a follow-up to try that path.</p>
      ${candidates||'No unused questions'}</section>
      <section class="card wide">
        <div class="flex"><h2>Where each prompt works best</h2>
        <label class="label">Trial minimum on each side${sel('threshold',[.1,.15,.2,.25,.3,.4,.5].map(x=>[x,pct(x)]),threshold,'Trial minimum')}</label></div>
        <p><b>${qualified} of ${qs.length}</b> meet this bar somewhere in ${fmt(audit.nodes)} automatic decision points through step 10.</p>
        <p class="sub">Both answers must affect that share of viable entries and their weight. The share measures weight exposed to a penalty. Every prompt remains tentative until its meaning and mappings are reviewed. Select a row to replay the strongest placement.</p>
        ${table(['Prompt','~Step','~Yes / No','~Field','~Share'],audit.rows.filter(r=>r.best).map(({t,best:b})=>`<tr><td>${act('witness','Q'+t.id+' · '+esc(t.topic),'link',t.id)}<small>${b.score>=threshold?'Meets trial bar':'Below bar'} · ${b.picked?'Selected':'Alternative'}</small></td>
        <td class="num">${b.path.length+1}</td><td class="num">${b.yes} / ${b.no}</td><td class="num">${b.count}</td><td class="num">${pct(b.score)}</td></tr>`).join(''))}
      </section>`;
  }

  function coverageReport(){
    const rows=views.map(c=>{
      const known=qs.filter(t=>'+-'.includes(t.effects[c.row]));
      const floor=known.reduce((w,t)=>veto(t,c.row,o)?0:w*o.retain,1);
      return {c,known:known.length,floor};
    });
    const fixed=rows.filter(r=>r.floor>=o.cut).sort((a,b)=>a.known-b.known);
    const count=rows.reduce((total,r)=>total+r.known,0);
    return `<section class="card wide">
      <h2>Question coverage</h2>
      <p><strong>${fixed.length} entries always stay viable</strong> with these settings, even if every mapped answer conflicts. The bank maps ${count} of ${views.length*qs.length} possible question and worldview pairs.</p>
      <p class="sub">An unmapped answer provides no evidence. A high weight can mean we have learned very little.</p>
      ${fixed.length?`<details class="wide"><summary>Inspect these entries</summary>
      ${table(['Worldview','~Mapped','~Lowest weight'],fixed.map(({c,known,floor})=>`<tr>
        <td>${act('target',esc(c.name),'link',c.row)}<small>${esc(c.family)}</small></td>
        <td class="num">${known}</td><td class="num">${pct(floor)}</td></tr>`).join(''))}</details>`:''}
    </section>`;
  }

  function tests(){
   if(!scan)scan=branches(o);
   const n=s=>bench.filter(e=>e.status===s).length;
   let weak=scan.weakest;
   const shortcuts=[['allY','All yes'],['allN','All no'],['weakest','Weakest 5/5 path'],['early','First early stop']];
   return head('Test bench',strategyLabel())+
   `<section class="card">
    <div class="flex">
    <h2>All answer paths</h2>${chip('10-step sweep','purple')}</div>
    <div class="stats">${stat(scan.complete.toLocaleString(),'Full paths')}${stat(scan.balanced,'Five yes, five no')}${stat(scan.stops,'Early stops')}${stat(scan.complete?scan.min+'–'+scan.max:'—','Viable after 10')}</div>
   <p class="sub">${weak?'The weakest split on a balanced path appears at step '+(weak.idx+1)+'. One answer conflicts with only '+pct(weak.low)+' of viable weight.':'No five-and-five path reached ten steps.'} Each early stop counts once, regardless of unused answers.</p>
   <div class="actions wide">${shortcuts.map(([k,s])=>scan[k]?act('stress',s,'',k):'').join('')}</div>
   <details class="wide"><summary>Split quality by step</summary>${table(['Step','~Nodes','~Lowest','~Highest'],scan.byStep.map((b,i)=>`<tr>
    <td>${i+1}</td>
    <td class="num">${b.n}</td>
    <td class="num">${pct(b.worst)}</td>
    <td class="num">${pct(b.best)}</td></tr>`).join(''))}<p class="sub">Share of viable weight that conflicts on the weaker answer, across all nodes at each step.</p></details></section>
   ${coverageReport()}
   <section class="card wide">
    <div class="flex">
    <h2>${cases.length} cases · ${proposals} proposals</h2>
    <div class="actions">${basis()}${sel('limit',[5,8,10,12,15,21,qs.length].map(i=>[i,i+' steps']),o.limit,'Step budget')}</div></div>
   <div class="stats">${stat(n('Top five'),'Clear top five')}${stat(n('Tied'),'Tied across fifth')}${stat(n('No answer'),'No answer')}${stat(n('Below cutoff'),'Below cutoff')}${stat(n('No support'),'No support')}${stat(n('Outside five'),'Outside five')}</div>
   <p class="sub">${mode==='profile'?'Description-based answers are sparse editorial guesses. Skips count as steps.':'The draft mappings test themselves here. Use this as a consistency check only.'} A clear top-five finish needs positive support and the whole tie inside five. Choose a result for its steps.</p>
   <div class="actions wide"><input id="findtest" value="${esc(testSearch)}" placeholder="Search cases" aria-label="Search cases">${sel('status',[['all','All '+cases.length],...['Top five','Tied','No answer','No support','Below cutoff','Outside five'].map(v=>[v,v+' ('+n(v)+')'])],testFilter,'Result type')}</div>
    <div id="runs"></div></section>`
  }

  function fillTests(){
   $('#runs').innerHTML=table(['Target','Result','~Rank','~First top 5','~Answered'],bench.map((r,i)=>[r,i]).filter(([r])=>(testFilter==='all'||r.status===testFilter)&&label(r.c).includes(testSearch.toLowerCase())).map(([r,i])=>`<tr>
    <td>${act('target',esc(r.c.name),'link',i)}<small>${r.c.status==='proposal'?'Proposal · ':''}${esc(r.c.family)}</small></td>
    <td>${badge(r.status)}</td>
    <td class="num">${rankLabel(r.end)}</td>
    <td class="num">${r.first||'—'}</td>
    <td class="num">${r.end?r.known+'/'+r.path.length:'—'}</td></tr>`).join(''))
  }

  // These review notes reference legacy IDs only.
  const fixes={
  'abstract god':'Separate an impersonal deity from the absence of a creator. Q62 concerns self and world.',
  'ancient aliens':'Separate contact, advice and construction. A human builder does not rule out help.',
  'animism':'Ask about personhood separately from consciousness or respect for a place.',
  'consciousness':'Distinguish experience from whether it is fundamental.',
  'conspiracy':'Remove Q70. Human construction gives no evidence of a conspiracy.',
  'dualism':'Ask about distinct substances directly. Belief in a mind does not settle dualism.',
  'evolution':'Separate biology from a spiritual direction for humanity.',
  'flat earth':'Keep shape separate from the idea of a cover-up.',
  'materialism':'Ask what is fundamental. Avoid inferring a position from energy metaphors.',
  'multiverse':'Separate simultaneous universes, successive cycles and simulated layers.',
  'mysticism':'Separate direct mystical experience from uncertainty about knowledge.',
  'new age':'Replace this label with specific practices or beliefs.',
  'ritual':'Ask about effects of ritual separately from ancestral presence.',
  'science':'Remove Q52. Preferring experience to doctrine does not imply opposing science.',
  'simulation':'Separate computation from an intentional simulator.',
  'traditional god':'Separate a creator, divine activity and a personal relationship.',
  'uncertainty':'Distinguish confidence, open-mindedness and limits of knowledge.',
  'young earth':'Use one age question. Avoid repeating it through literalism and evolution.'};

  function profile(){
   const c=cases[target],bank=reference.tags;
   const tags=Object.entries(fixes).map(([name,review])=>{
    const prompts=bank.filter(q=>q.tags[name]||q.ex.includes(name));
    const signed=prompts.map(q=>q.tags[name]||0);
    return `<tr>
    <td>
    <details><summary class="cap">${esc(name)}</summary>${prompts.map(q=>`<p>Q${q.id} · ${esc(q.title)} <b>${sign(q.tags[name]||0)}</b>${q.ex.includes(name)?' · exclusion':''}</p>`).join('')}</details></td>
    <td class="num">${signed.filter(n=>n>0).length}</td>
    <td class="num">${signed.filter(n=>n<0).length}</td>
    <td>${esc(review)}</td></tr>`;
   });
   return head('Cosmological profile','Legacy concepts and naming audit')+
   `<div class="grid">
    <section class="card">
    <h2>Worldview record</h2>
    <div class="wide">${caseSelect()}</div>
    <h3 class="wide">${esc(c.name)} · ${esc(c.status)}</h3>
    <p class="sub">${esc(c.description)}</p>
   <p class="sub">${c.status==='proposal'?'Proposed for V3.':c.legacy_scored?'Scored in the legacy matrix.':'Missing from the legacy matrix.'}</p></section>
   ${lore(c)}</div>
   <section class="card wide">
    <h2>V2 profile audit</h2>
    <p>V2 subtracted evidence against each concept from evidence for it. There was no fixed ±4 ceiling. The new prompts have no profile tags yet.</p>
   <p class="sub">Counts show how many V2 prompts carry each sign. Open a concept to inspect its original prompts.</p>
   ${table(['Concept','~Positive','~Negative','Review'],tags.join(''))}</section>`;
  }

  function edits(){return qs.reduce((n,t)=>n+[...t.effects].filter((e,i)=>e!==originals[t.id][i]).length,0)}

  function edit(i){
   const t=live.x.t;
   show('Test a mapping',`<div class="editor">
    <h3>${esc(views[i].name)}</h3>
    <div>Q${t.id} · ${esc(t.text)}</div>
    <label class="label">Expected answer${sel('relation',[['+','Yes'],['-','No'],['0','Either'],['?','Unassigned']],t.effects[i],'Expected answer')}</label>
    <div class="sub">This changes only the local model. All cases rerun. Reloading discards edits.</div>${act('applyEdit','Apply change','primary',t.id+','+i)}</div>`)
  }

  function change(id,i,ch){
   const t=lookup[id];forced=id;t.effects=t.effects.slice(0,i)+ch+t.effects.slice(i+1);resetBench();pop.close();render()
  }

  // Count actual zero weights, independently of the adjustable viability cutoff.
  function openers(){
    const start=engine.initial(), strict={...o,strict:true};
    const rows=choose(start,strict).map(({t,weak,y,n})=>{
      function ruledOut(a){
        const next=update(start,t.id,a,strict);
        return views.filter(c=>next.w[c.row]===0);
      }
      const yes=ruledOut('Y'), no=ruledOut('N');
      return {t,yes,no,y,n,weak,min:Math.min(yes.length,no.length)};
    });
    rows.sort((a,b)=>b.min-a.min||b.weak-a.weak||a.t.id-b.t.id);
    const names=items=>items.map(c=>esc(c.name)+' ('+esc(c.family)+')').join(', ')||'None';
    const cards=rows.filter(r=>r.yes.length+r.no.length).map(r=>`
      <section class="note">
        <h3>Q${r.t.id} · ${esc(r.t.text)}</h3>
        <p><b>Yes rules out ${r.yes.length}</b> · ${names(r.yes)}</p>
        <p><b>No rules out ${r.no.length}</b> · ${names(r.no)}</p>
        <small>Total conflicts including exclusions · Yes ${r.y} · No ${r.n}</small>
        <div class="wide">${act('opener','Try Q'+r.t.id+' with deal-breakers',r.min?'primary':'',r.t.id)}</div>
      </section>`).join('');
    show('Test openers',`<div class="stack">
      <p>${rows.filter(r=>r.min).length} of ${rows.length} questions rule out at least one view either way. Only questions with active rules in strict mode appear here.</p>
      <small>Trying one turns on strict mode for this session. Further questions follow your strategy. Use Strategy to restore defaults.</small>
      ${cards}</div>`);
  }

  function setup(){
   show('Strategy',`<div class="editor">
    <label class="label">Choose the next question${sel('strat',Object.entries(strategy),o.strategy,'Selection strategy')}</label>
    <div class="sub">Balanced maximizes the weaker side. Closest rivals favors questions that split leading pairs within 10% of that maximum. Broadest reach favors total reach even if one side is weak.</div>
   <label class="label">Deal-breakers${sel('strict',[['off','Off · soften all conflicts'],['on','On · rule out documented conflicts only']],o.strict?'on':'off','Deal-breakers')}</label>
   <div class="sub">A deal-breaker applies only to the named worldview and conflicting answer. A custom mapping disables that pair’s rule.</div>
   <label class="label">Weight retained after a conflict${sel('ret',[.25,.5,.75,.9].map(i=>[i,pct(i)]),o.retain,'Retention')}</label>
   <label class="label">Viability cutoff${sel('cut',[.125,.25,.5,.6,.75,1].map(i=>[i,pct(i)]),o.cut,'Viable threshold')}</label>
   <div class="sub">Your path stays in place when settings change. Tests always restart from the root. Changes last until reload.</div>
   <div class="actions">${act('apply','Apply strategy','primary')}${act('defaults','Use defaults')}${edits()?act('clear','Undo '+edits()+' mapping edits'):''}</div></div>`)
  }

  function about(){
   show('How the lab works',`<h3>Viability and rank</h3>
   <p>Each entry starts at 100%. Conflicts retain ${pct(o.retain)} of the current weight. Strict mode can reduce a weight to zero for a documented conflict. An explicit match adds a hit. Skips and unmapped answers add no evidence.</p>
   <p>Only weights at or above ${pct(o.cut)} inform the next question. The total includes all entries. These compatibility weights are independent. They are not probabilities.</p>
   <h3>Choosing a question</h3>
    <p>Balanced maximizes the smaller conflict total. A tie goes to greater combined reach, then lower ID. Closest rivals favors questions that separate equally high weights. Broadest reach allows one-sided questions.</p>
   <h3>Testing the shortlist</h3>
    <p>Weight ranks first, then matches. A clear top-five result needs a viable weight, a positive match and the entire tie inside five. The budget includes skips.</p>
   <h3>Reference material</h3>
    <p>The ${views.length-proposals} written V2 variations and ${proposals} proposals all use the same draft V3 prompts. The comparison uses the written interview. The old feature matrix is separate.</p>
   <p>${Object.entries(links).filter(([,u])=>u.startsWith('https://')).map(([k,u])=>`<a href="${esc(u)}" rel="noopener noreferrer" target="_blank">${({matrix:'Matrix',questions:'Legacy questions',profile:'Profile UI',engine:'Old engine',post2:'V2 interview'})[k]}</a>`).join(' · ')}</p>`);
  }

  function replay(p,at,i=-1){historyData=p.map(a=>[...a]);pos=at;forced=p[at]?.[0]||0;preview='Now';pin=i;tab='Weights';viewFilter='all';search='';go('Explore')}

  function nextNode(){preview='Now';forced=0;render();root.scrollIntoView({block:'start'})}

  // Delegate actions because each step replaces the current panels.
  root.addEventListener('click',e=>{
   const el=e.target.closest('[data-a]');if(!el)return;
   const {a,v}=el.dataset,i=Number(v);
   if(!pop.open)anchor=el.getBoundingClientRect().top;
   if(a==='close'){pop.close();return}
   if(pop.open&&a!=='applyEdit')pop.close();
   switch(a){
    case 'page':go(v);break;
    case 'openers':openers();break;
    case 'claim':{
      root.querySelectorAll('[data-a="'+a+'"]').forEach(button=>{
        const selected=button.dataset.v===v;
        if(!button.classList.contains('link'))button.classList.toggle('primary',selected);
        button.setAttribute('aria-pressed',String(selected));
      });
      $('#follow').innerHTML=claimPreview(i);
      if(el.closest('table'))$('#follow').scrollIntoView({block:'nearest'});
      break;
    }
    case 'followup':{
      const [first,answer,second]=v.split(',');
      const path=[...now(),[+first,answer]];
      replay(path,path.length);
      forced=+second;render();break;
    }
    case 'witness':{
      const {path}=audit.rows.find(r=>r.t.id===i).best;
      replay(path,path.length);
      forced=i;render();break;
    }
    case 'opener':
      o={...o,strict:true};
      forced=i;
      preview='Now';
      resetBench();
      go('Explore');
      break;
    case 'setup':setup();break;
    case 'about':about();break;
    case 'apply':
     o={...o,strategy:$('#strat').value,strict:$('#strict').value==='on',retain:+$('#ret').value,cut:+$('#cut').value};forced=0;resetBench();render();break;
    case 'defaults':o={...base};forced=0;resetBench();render();break;
    case 'clear':forced=0;qs.forEach(t=>t.effects=originals[t.id]);resetBench();render();break;
    case 'answer':historyData=[...now(),[live.x.t.id,v]];pos++;nextNode();break;
    case 'preview':preview=v;paint();break;
    case 'pin':pin=pin===i?-1:i;paint();break;
    case 'world':world(i);break;
    case 'edit':edit(i);break;
    case 'applyEdit':change(...v.split(',').map(Number),$('#relation').value);break;
    case 'tab':tab=v;render();break;
    case 'inspect':tab='Questions';render();$('#data').scrollIntoView();break;
    case 'force':forced=i;preview='Now';go('Explore');break;
    case 'reason':{
     const {x,s,l}=live;
     show('Why Q'+x.t.id+'?',`<p>${rationale(x,l,s)}</p>
    <div class="stats">${stat(fmt(x.y),'Weight against Yes')}${stat(fmt(x.n),'Weight against No')}</div>
    <p>On its weaker side, this question challenges ${pct(share(x,s))} of viable weight. A soft conflict retains ${pct(o.retain)} of the current weight.</p>
     <div class="note"><b>${esc(x.t.topic)}</b>
    <p>${x.t.yes.length} initially mapped to Yes · ${x.t.no.length} to No.</p>
     ${Object.keys(x.t.deal_breakers).map(id=>{const c=views.find(c=>c.id===id);return act('world',esc(c.name),'link',c.row)+breaker(x.t,c.row)}).join('')||'No deal-breakers for this question.'}</div>
    <div class="actions wide">${act('inspect','Compare questions','primary')}${act('setup','Change strategy')}</div>`);break}
    case 'review':pos=i;forced=historyData[i][0];preview='Now';go('Explore');break;
    case 'jump':pos=i;nextNode();break;
    case 'reset':historyData=[];pos=0;pin=-1;nextNode();break;
    case 'target':target=i;routeIdx=0;go('Compare');break;
    case 'replay':replay(bench[target].path,i,cases[target].row);break;
    case 'legacy':{const [k,ix]=JSON.parse(v);
     const dest=cases.flatMap((c,j)=>c.routes.map((rt,m)=>({j,m,c,rt}))).filter(z=>z.rt.some(([node,n])=>node===k&&n===ix));
     const seen=new Set();
     show('V2 destinations',dest.filter(z=>!seen.has(z.j)&&seen.add(z.j)).map(z=>`<div class="step">${act('destination',esc(z.c.name)+' · '+esc(z.c.family),'link',z.j+','+z.m)}</div>`).join(''));break}
    case 'destination':[target,routeIdx]=v.split(',').map(Number);go('Compare');break;
    case 'stress':{const z=scan[v];replay(z.path,v==='weakest'?z.idx:z.path.length);break}
   }
  });
  root.addEventListener('input',e=>{
   if(e.target.id==='search'){search=e.target.value;fillTable(true)}
   if(e.target.id==='findtest'){testSearch=e.target.value;fillTests()}
  });
  root.addEventListener('change',e=>{
   let v=e.target.value;
   switch(e.target.id){
   case 'threshold':threshold=+v;render();break;
   case 'casepick':target=+v;routeIdx=0;render();break;
   case 'basis':mode=v;resetBench();render();break;
   case 'limit':o.limit=+v;resetBench();render();break;
   case 'route':routeIdx=+v;render();break;
   case 'vf':viewFilter=v;fillTable(true);break;
   case 'status':testFilter=v;fillTests();break;
   }
  });
  root.addEventListener('keydown',e=>{if(e.target.matches('.star')&&[' ','Enter'].includes(e.key)){e.preventDefault();world(+e.target.dataset.v)}});
  root.addEventListener('pointerover',e=>{const g=e.target.closest('.star');if(g&&e.pointerType==='mouse')starInfo(+g.dataset.v)});
  root.addEventListener('pointerout',e=>{if(e.target.closest('.star')&&!e.relatedTarget?.closest?.('.star'))starInfo(pin)});
  resetBench();render();
}
