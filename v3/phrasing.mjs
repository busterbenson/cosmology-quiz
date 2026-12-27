// Provisional wording policy. It measures behavior within this interview only.
const prompts={
  ...Object.fromEntries(["inquiry","practice","foundations","selfhood","investigations"].map(id=>[id,["Which statements seem plausible to you?","Which statements would you confidently stand behind?"]])),
  'god-belief':[
    'Which of these views about God could you most easily imagine being true?',
    'Which statement about God would you confidently stand behind?'],
  'physical-reality':[
    'Which of these explanations of reality seems most plausible to you?',
    'Which view of what reality is made of would you confidently stand behind?'],
  'life-force':[
    'Which of these do you think people might be able to sense or direct?',
    'Which of these are you confident people can sense or direct?'],
  visitors:[
    'Which of these things do you think visitors from another planet might have done here?',
    'Which of these things are you confident visitors from another planet did here?'],
  secrets:[
    'Which of these things do you think might be deliberately hidden from us?',
    'Which of these things are you confident are being deliberately hidden from us?'],
  knowing:[
    'If you had to start somewhere to understand reality, which approach would you try first?',
    'Which approach would you confidently trust most to understand reality?'],
  why:[
    'Which explanation for why the universe exists are you most open to?',
    'Which statement about why the universe exists would you confidently stand behind?'],
  drought:[
    'Imagine a drought. Which of these might make rain more likely?',
    'Imagine a drought. Which of these would you confidently expect to increase the chance of rain?'],
  worlds:[
    'Which of these do you think might actually exist?',
    'Which of these are you confident actually exist?']
};
const standard={
  drought:'Imagine a drought. Which of these do you believe would make rain more likely?',
  worlds:'Which of these do you believe actually exist?'
};
export const modes=['exploratory','standard','strong'];
export function phrasing(q,mode){
  const text=mode==='standard'?(standard[q.id]??q.text):
    (prompts[q.id]?.[mode==='strong'?1:0]??q.text);
  const binary=!q.main;
  const labels=binary&&mode!=='standard'?
    (mode==='strong'?['Confident yes','Confident no']:['I lean yes','I lean no']):null;
  const options=q.options.map((o,i)=>labels?{...o,text:labels[i]}:o);
  const none=q.expanded?'None of these claims are true.':q.id==='worlds'?'I believe none of these exist.':'I believe none of these would help.';
  return {text,options,none};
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
  // One broad response is a weak request for more discrimination, not a
  // confidence vote. Never infer confidence from an ordinary Yes or No.
  const signals=leaning+confident+unsure;
  const direction=confident-leaning-unsure;
  const pressure=(direction+0.5*broad)/(answered+2);
  let mode='standard';
  if(answered>=2){
    if(direction<=-2&&pressure<=-.2)mode='exploratory';
    else if((direction>=2||broad>=2&&direction>=0)&&pressure>=.1)mode='strong';
  }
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
