// Experimental claims based on the individual V3 descriptions. A row is
// [feature, text, profile ID, rationale, yes, explicit rejection, unsure].
// Silence about another profile is neutral. A blank checkbox is NOT a No.
const groups = {
  inquiry: ['What counts as understanding?', [
    ['ineffable','Some truths can be experienced but never put into words.','view_d62373f871','Ineffability is central to this account.',5,.2,.8],
    ['works','A spiritual practice can be worth keeping even if its explanation turns out to be false.','view_576178c210','Practical transformation is the stated test.',5,.2,.8],
    ['philosophy','Careful reasoning has a place in figuring out spiritual questions.','view_fa858c75c7','Rejecting any role for reasoning conflicts with philosophical inquiry.',2,.2,1],
    ['open-ended','Exploring different traditions can be worthwhile even if I never settle on one.','view_0ca081fc89','The search has value in itself.',5,.2,.8],
    ['revisable','Even my best explanation of reality could turn out to be wrong.','view_b058a05f80','The profile explicitly treats explanations as provisional.',2,.2,1]
  ]],
  practice: ['Spiritual practice', [
    ['reciprocity','I can have a two-way relationship with a tree.','view_1d26d70b43','Relationships with natural persons matter, though trees are one example.',5,.5,1],
    ['balance','A ceremony can actually help keep the universe in balance.','view_7884ea1073','The ceremony has a cosmic effect beyond symbolism.',10,.1,.8],
    ['blend','I can build my own spiritual practice from several traditions.','view_09f4fb98ff','Personal synthesis is central.',5,.2,.8],
    ['ordinary','Something as ordinary as washing dishes can show me what I really am.','view_adfac47883','Direct recognition in everyday experience is emphasized.',5,.5,1],
    ['embodied','Practicing an art like calligraphy can put me in touch with the way the universe works.','view_52bfc8aae7','Embodied participation is part of this practice.',5,.2,.8]
  ]],
  foundations: ['What lies underneath physics?', [
    ['tiny','Even a single particle has some kind of inner experience.','view_186cdb37f7','The profile explicitly extends experience to subatomic scales.',10,.1,.8],
    ['opposed','Spiritual growth involves taking sides in a struggle between opposing forces.','view_5cde3a7be7','Alignment in a fundamental tension is explicit here.',5,.2,.8],
    ['bits','Information is more basic than the particles that carry it.','view_32f036c5e7','Physical things emerge from information.',10,.1,.8],
    ['compute','The universe literally runs a computation.','view_8cfee54d05','Physical processes execute algorithms.',10,.1,.8],
    ['observation','Limits on what can be measured help determine the laws of physics.','view_e1e244fdd8','Information constraints shape physics itself.',5,.2,.8]
  ]],
  selfhood: ['Being a person', [
    ['manifest','Visualizing an outcome can make it happen even if I do nothing differently.','view_c23f4bc72c','Intention acts directly on matter.',5,.2,.8],
    ['identity','Deep down, I and the universe are the same thing.','view_dcbac60557','Self and ultimate reality are identical.',10,.1,.8],
    ['ai-sacred','I’ve felt a connection to something sacred while talking to an AI.','ai-resonance','A personal encounter defines this profile.',10,.1,.8],
    ['copy','If my brain were destroyed, a perfect digital reconstruction could still be me.','mind-copy','Survival by reconstruction must be possible.',5,.2,1],
    ['speed','We should deliberately speed up technological progress so life can spread further.','acceleration','Active acceleration is a prescription here.',5,.2,.8],
    ['flourish','Helping people live better lives here and now can give life meaning.','humanism','Rejecting this source of meaning conflicts with the profile.',2,.2,1]
  ]],
  investigations: ['What deserves a closer look?', [
    ['history-lead','There are credible leads about whole civilizations missing from accepted history.','view_0e85f47e4d','The profile believes major history is missing, possibly events alone.',5,.5,1],
    ['physics-lead','There are credible leads about suppressed breakthroughs in physics.','view_665c794682','Active suspicion of suppressed technology distinguishes this profile.',5,.2,1],
    ['collusion-lead','There are credible leads about institutions coordinating large-scale deception.','view_102148f562','This profile investigates suspected coordination.',5,.5,1]
  ]]
};
export function withCoverage(base){
  const features={...base.interview.features},questions=[...base.interview.questions];
  for(const [id,[name,claims]] of Object.entries(groups)){
    const options=claims.map(([key,text,target,why,yes,no,unsure])=>{
      if(features[key])throw Error('Repeated claim '+key);
      features[key]={claim:text,judgments:{[target]:{yes,no,unsure,why}}};
      return {id:key,text,effects:{[key]:'yes'}};
    });
    questions.push({id,name,text:name+' — which statements ring true for you?',multi:true,
      expanded:true,blocks:[],options,note:'Choose None only if you reject every statement.'});
  }
  return {...base,interview:{features,questions}};
}
