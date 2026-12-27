import {dimensions} from './experiment/dimensions.mjs';
const facets={
 reality:['Reality','physical-reality foundations ask-independence ask-math-identity ask-opposites'],
 mind:['Consciousness','quantum-mind ask-stone-experience ask-natural-persons'],
 knowing:['Ways of knowing','knowing inquiry ask-permanent-limits ask-prediction'],
 divinity:['Divinity','god-belief ask-sacred-nature divine-ai'],
 structure:['The cosmos','worlds why ask-spacetime ask-fine-tuning'],
 practice:['Spiritual practice','drought practice life-force ask-natural-spirituality ask-spirit-messages ask-awakening'],
 history:['History and evidence','visitors secrets investigations ask-earth-age ask-earth-shape'],
 technology:['Technology','divine-ai ask-ai-practice ask-machine-feeling']
};
const questions={
 'god-belief':'If you stopped using the word “God,” what part of the question would still matter to you?',
 worlds:'What would count as evidence for a world you could never visit?',
 'physical-reality':'If two accounts of reality predicted the same experiences, how would you choose between them?',
 drought:'What would you need to see before you credited the ritual for the rain?',
 knowing:'When a trusted source and your own experience disagree, which gets a second look first?',
 why:'If you knew how the universe began, would you still want to know why?',
 visitors:'What discovery would make you reconsider who wrote the earliest chapters of human history?',
 secrets:'How would you distinguish something deliberately hidden from something nobody has figured out yet?',
 'quantum-mind':'What would an experiment need to show to distinguish awareness from the act of measuring?'
};
export function portrait(app,path,rows,esc){
  const steps=path.filter(([,a])=>a!=='skip').map(([id,a,cue,m])=>{
    const q=app.pool.get(id).forms[m];
    return {id,a,q,b:q.branches.get(a),tentative:cue==='leaning'||m==='exploratory'};
  });
  if(!steps.length)return '';
  const open=steps.filter(x=>x.a==='unsure'),chosen=steps.filter(x=>x.a!=='unsure');
  const has=(id,a)=>chosen.some(x=>x.id===id&&x.a===a);
  const includes=(id,option)=>chosen.some(x=>x.id===id&&x.a.split('+').includes(option));
  const insights=[
    [has('physical-reality','mind')&&includes('selfhood','identity')&&includes('selfhood','manifest'),'You connected two ideas that can come apart. One says you and the universe are the same thing deep down. The other says your thoughts can change events without you acting on them. Would the first still feel true if the second turned out to be false?'],
    [has('physical-reality','mind')&&has('quantum-mind','no'),'You lean toward consciousness as the basis of reality, yet doubt that awareness alone changes a quantum experiment. A mind-first universe can still have very strict lab rules.'],
    [has('physical-reality','mind')&&has('knowing','empirical'),'You lean toward a universe made of mind and trust experiments to tell you about it. What would a mind-first universe look like through a microscope?'],
    [has('god-belief','one')&&has('drought','none'),'You chose one God and ruled out every proposed way to call down rain. Belief in a creator and belief in everyday intervention come apart here.'],
    [has('god-belief','none')&&has('ask-sacred-nature','yes'),'You see something sacred in nature without calling it God. What makes a place sacred to you?'],
    [has('physical-reality','matter')&&has('ask-machine-feeling','yes'),'If matter can give rise to experience, you’re willing to entertain the possibility that biology has company.'],
    [has('knowing','empirical')&&has('why','purpose-unknowable'),'You trust experiments and suspect the reason for existence may stay out of reach. You seem willing to draw a boundary around what your favorite tool can answer.'],
    [has('god-belief','one')&&has('ask-earth-age','yes'),'You made room for a single God and billions of years of Earth history. That still leaves a good deal of creative freedom over the details.']
  ];
  const focus=open.find(s=>questions[s.id])??open[0]??chosen.find(s=>questions[s.id])??chosen[0];
  const insight=insights.find(([ok])=>ok)?.[1];
  const detail=x=>esc(x.q.text)+' <strong>'+esc(x.b.label)+'</strong>';
  const summary=insight??(chosen.length?
    'One answer to start with'+(chosen[0].tentative?' (a tentative one)':'')+' — '+detail(chosen[0]):
    'You left every question you answered open. Curiosity has no obligation to produce a verdict.');
  const cards=Object.entries(facets).map(([key,[name,ids]])=>{
    const relevant=steps.filter(x=>ids.split(' ').includes(x.id));
    if(!relevant.length)return '';
    const active=relevant.filter(x=>x.a!=='unsure');
    const supported=rows.filter(r=>dimensions[r.id].includes(key)&&active.some(x=>x.b.weights[r.i]>1));
    const tied=supported.filter(r=>r.score===supported[0]?.score);
    const label=tied.length?tied.map(r=>app.views[r.i].name).join(' · '):active.length?'No clear match':'Open question';
    return '<details class="facet"><summary><small>'+name+'</small> '+esc(label)+'</summary>'+
      relevant.map(x=>'<p>'+detail(x)+'</p>').join('')+'</details>';
  }).join('');
  const reflect=questions[focus.id]??'What experience, if any, would change how you answer this question?';
  return '<section class="portrait"><p>'+summary+'</p>'+
    (open.length?'<p>You left these open — '+open.map(x=>esc(x.q.name)).join(', ')+'.</p>':'')+
    '<h2>Your belief fingerprint</h2><p>Open a dimension to revisit your answers. A view appears here only when an answer in that dimension supports it.</p>'+cards+
    (chosen.some(x=>x.id==='selfhood')?'<details class="facet"><summary>Being a person</summary><p>'+detail(chosen.find(x=>x.id==='selfhood'))+'</p></details>':'')+
    '<aside><small>A QUESTION TO KEEP · '+esc(focus.q.name)+'</small><p>'+esc(reflect)+'</p></aside></section>';
}
