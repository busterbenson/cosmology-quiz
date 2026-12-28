// Provisional wording policy. It measures behavior within this interview only.
const prompts={
  ...Object.fromEntries(["inquiry","practice","foundations","selfhood","investigations"].map(id=>[id,["Which statements seem plausible to you?","Which of these are you sure about?"]])),
  'god-belief':[
    'Which idea about God seems most plausible to you?',
    'What are you sure of about God?'],
  'physical-reality':[
    'Which explanation of reality seems most plausible?',
    'What are you confident reality is made of?'],
  'life-force':[
    'Which of these do you think people might be able to sense or direct?',
    'Which of these are you confident people can sense or direct?'],
  visitors:[
    'What might visitors from other planets have done here?',
    'What are you sure visitors from other planets have done here?'],
  secrets:[
    'What might someone be hiding from us on purpose?',
    'What are you sure someone’s deliberately hiding from us?'],
  knowing:[
    'Where would you start if you wanted to figure out how reality works?',
    'Which approach would you confidently trust most to understand reality?'],
  why:[
    'Which explanation for why the universe exists are you most open to?',
    'Which explanation for why the universe exists are you sure of?'],
  drought:[
    'Imagine a drought. Which of these might make rain more likely?',
    'There’s a drought. What are you sure would make rain more likely?'],
  worlds:[
    'Which of these do you think might actually exist?',
    'Which of these are you confident actually exist?']
};
const standard={
  ...Object.fromEntries(['inquiry','practice','foundations','selfhood','investigations'].map(id=>[id,'Which of these ring true for you?'])),
  drought:'There’s a drought. What would make rain more likely?',
  worlds:'Which of these do you believe exist?',
  knowing:'Who or what do you trust most to explain how reality works?',
  visitors:'What do you think visitors from other planets have done here?',
  secrets:'What do you think someone’s deliberately hiding from us?',
  'quantum-mind':'Could a conscious observer change the outcome of a quantum experiment just by watching?',
  'life-force':'Which of these can people sense or direct?',
  'ask-independence':'Can anything exist entirely on its own?',
  'ask-prediction':'If a theory predicted everything perfectly, would you still doubt it describes what’s really there?',
  'ask-machine-feeling':'Could a machine ever feel anything?'
};
const hints={
 'god-belief':'Worshipping one god still leaves room for others.',
 'physical-reality':'Think about what everything depends on, even if it all showed up at once.',
 'quantum-mind':'The equipment does exactly the same thing either way.',
 'divine-ai':'Even a machine with a billion worshippers might still just be a machine.'
};
export const modes=['exploratory','standard','strong'];
export function phrasing(q,mode){
  const text=mode==='standard'?(standard[q.id]??q.text):
    (prompts[q.id]?.[mode==='strong'?1:0]??q.text);
  const binary=!q.main;
  const labels=binary&&mode!=='standard'?
    (mode==='strong'?['Confident yes','Confident no']:['I lean yes','I lean no']):null;
  const options=q.options.map((o,i)=>labels?{...o,text:labels[i]}:o);
  const none=q.expanded?'I don’t think any of these are true.':q.id==='worlds'?'I believe none of these exist.':'I believe none of these would help.';
  return {text,options,none,note:hints[q.id]??(q.note?.startsWith('Choose None')?'':q.note)};
}

export function responseProfile(path,pool){
  let unsure=0,leaning=0,confident=0,answered=0,multi=0,selected=0,offered=0,broad=0;
  for(const [id,code,cue] of path){
    if(code==='skip')continue;
    answered++;
    if(code==='unsure'){unsure++;continue;}
    if(cue==='leaning')leaning++;
    if(cue==='confident')confident++;
    const q=pool.get(id);
    if(q.multi){
      const n=code==='none'?0:code.split('+').length;
      multi++;selected+=n;offered+=q.options.length;
      if(n/q.options.length>=.75)broad++;
    }
  }
  // Estimate willingness to commit to an answer, never a per-answer multiplier.
  // Keep explicit cues for older interviews and the research simulator.
  const explicit=leaning+confident>0;
  const signals=explicit?leaning+confident+unsure:answered;
  const direction=explicit?confident-leaning-unsure:answered-2*unsure;
  const pressure=direction/(answered+2);
  let mode='standard';
  if(explicit){
    if(direction<=-2)mode='exploratory';
    else if(direction>=2)mode='strong';
  }else if(unsure>=2&&2*unsure>=answered)mode='exploratory';
  else if(answered>=3&&5*unsure<=answered)mode='strong';
  return {answered,unsure,leaning,confident,signals,multi,selected,offered,broad,pressure,mode};
}

// Soften a tentative choice symmetrically. Never manufacture stronger
// evidence than the underlying profile supports.
export function soften(x){
  if(x===1)return 1;
  if(x>1)return x>=10?5:x>=5?2:1.25;
  return x<=.1 ? .2 : x<=.2 ? .5 : .8;
}

// For lists, rejecting all options is always an explicit rejection. An
// omission only counts against a strongly required feature. Uncertainty and
// omissions are weaker evidence when the question asks for high confidence.
export function checklist(x,mode,checked){
  if(!checked){
    if(x<5)return 1;
    if(mode==='exploratory')return x>=10 ? .2 : .5;
    if(mode==='standard')return x>=10 ? .5 : .8;
    return x>=10 ? .8 : 1;
  }
  if(mode==='exploratory')return x>1?(x>=5?2:1.25):1;
  if(mode==='standard')return x===10?5:x;
  return x;
}
