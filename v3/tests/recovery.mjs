import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {interview,limit} from '../interview.mjs';
const data=Object.fromEntries(['features','worldviews','questions','scores','choices','candidates','interview'].map(k=>
 [k,JSON.parse(readFileSync(new URL('../data/'+k+'.json',import.meta.url)))]));
const app=interview(data);
// One illustrative persona per description. Unspecified beliefs are left open.
// Bare options refer to their unique question. +/- refer to binary questions.
const personas={
 "view_d62373f871": "firsthand purpose-unknowable +permanent-limits", // Mystical Agnosticism
 "view_576178c210": "firsthand +natural-spirituality", // Pragmatic Spirituality
 "view_fa858c75c7": "reason purpose-unknowable", // Philosophical Spirituality
 "view_ae7edd1933": "reason purpose-unknowable +permanent-limits", // Epistemological Agnosticism
 "view_0ca081fc89": "perspectives", // Perpetual Inquiry
 "view_5dca953259": "edited-humans", // Intervention Origins
 "view_42b2a030fb": "taught-technology", // Technological Guidance
 "view_548db8ac56": "inspired-religion", // Religious Foundations
 "view_39d84ef3cd": "still-here", // Ongoing Presence
 "view_143e07ef78": "tradition spirit-rain spirit-worlds +natural-persons +spirit-messages +stone-experience", // Traditional Animism
 "view_1d26d70b43": "firsthand +natural-persons +sacred-nature", // Neo-Animism
 "view_186cdb37f7": "+stone-experience", // Panpsychism
 "view_97233789c0": "mind insight -independence", // Mind-only Yogācāra
 "view_a4e8ddb838": "mind firsthand -independence", // Luminous Awareness
 "view_e0bb0ad5be": "source mind insight", // Universal Mind
 "view_7f1fd73c8a": "+quantum-mind", // Consciousness in Quantum Physics
 "view_c26097c258": "deeper reason -spacetime +permanent-limits", // Transcendental idealism
 "view_b28bda1e73": "one maker drought:none +fine-tuning", // Classical Deism
 "view_15ebba2dda": "one maker", // Modern Deism
 "view_b22fedf7d0": "one empirical maker +fine-tuning", // Scientific Deism
 "view_a4ac6eb045": "one tradition +earth-shape", // Biblical Flat Earth
 "view_187cf64af9": "coordinated-deception+earth-concealment +earth-shape", // Conspiratorial Flat Earth
 "view_e46e4a8d73": "firsthand +earth-shape", // Experiential Flat Earth
 "view_c661ecba66": "dual insight veil spirit-worlds", // Classical Gnosticism
 "view_5cde3a7be7": "dual reason", // Philosophical Dualism
 "view_4bf82e1a60": "veil", // Modern Matrix Skepticism
 "view_0e15403050": "firsthand +sacred-nature +natural-persons", // Place-Based Knowledge
 "view_160c830b96": "+natural-persons -independence +sacred-nature", // Kinship Cosmology
 "view_7884ea1073": "tradition ritual-rain", // Ceremonial Reality
 "view_c2e1f50995": "tradition spirit-worlds +spirit-messages", // Ancestral Continuity
 "view_32f036c5e7": "deeper -spacetime", // It from Bit
 "view_8cfee54d05": "deeper reason", // Computational Universe
 "view_450274f0f3": "deeper empirical -spacetime", // Entropic Gravity
 "view_e1e244fdd8": "empirical +prediction", // Observer-Dependent Reality
 "view_d88c23add9": "one intended", // Continuous Creation
 "view_436c7d329e": "one reason", // Dependent Existence
 "view_d2d436b051": "one intended +sacred-nature", // Divine Qualities in Creation
 "view_b1f8ae5ed8": "one spirit-worlds", // Layered Reality
 "view_0b02699727": "perspectives", // Anekāntavāda
 "view_dcebf03875": "god-belief:none brute-existence cosmic-cycles", // Eternal Universe
 "view_ec868f0c80": "tradition spirit-worlds", // Multiple Realms
 "view_c92a372076": "+stone-experience shared", // Universal Life
 "view_f98426cab9": "empirical branches -quantum-mind", // Many-worlds interpretation
 "view_3df03a2dbe": "empirical other-cosmos", // Cosmic Bubble Universes
 "view_a00bdddb3b": "empirical higher-space", // Higher-Dimensional Branes
 "view_6c6b9e2cb1": "empirical cosmic-cycles", // Cyclical Universe
 "view_c23f4bc72c": "mind intention-rain", // Consciousness-Focused
 "view_79eba3a02f": "subtle energy-rain", // Energy-Based
 "view_fc3d403570": "directed-change +awakening", // Evolutionary Consciousness
 "view_09f4fb98ff": "perspectives subtle", // Eclectic spirituality
 "view_2be4569323": "insight -independence", // Buddhist Emptiness
 "view_adfac47883": "firsthand -independence", // Direct Experience Zen
 "view_dcbac60557": "mind firsthand -independence", // Unity of Self and Cosmos
 "view_412014dc41": "source mind insight +sacred-nature", // Sacred Manifestation
 "view_12aefa8ab4": "firsthand +opposites -independence", // Natural Harmony
 "view_355510b16d": "directed-change -independence", // Process Panentheism
 "view_cb257a41b5": "deeper insight", // Emanationist Panentheism
 "view_64c2a6174b": "firsthand +sacred-nature", // Participatory Panentheism
 "view_d1fe38d203": "source reason +sacred-nature", // Classical Pantheism
 "view_34d044f1db": "source matter empirical +natural-spirituality +sacred-nature drought:none", // Scientific Pantheism
 "view_d80070332c": "source deeper -independence", // Monistic Pantheism
 "view_3ddc1a78b4": "source -independence +sacred-nature", // Organic Pantheism
 "view_4947866d0c": "source firsthand +sacred-nature", // Mystical Pantheism
 "view_6343117ae0": "plural tradition spirit-rain", // Classical Polytheism
 "view_e9fa319353": "plural petition-rain", // Henotheism
 "view_da18c08275": "plural tradition ritual-rain", // Reconstructionist Polytheism
 "view_1e67503e51": "plural spirit-rain", // Hard Polytheism
 "view_03b8587bfe": "god-belief:none matter empirical drought:none neither -quantum-mind", // Reductive Materialism
 "view_33a18f0ed7": "god-belief:none matter empirical drought:none +machine-feeling", // Emergent Materialism
 "view_4f702d4fa9": "empirical +prediction", // Pragmatic Instrumentalism
 "view_6972a18ed5": "god-belief:none matter meaning +natural-spirituality drought:none", // Poetic Naturalism
 "view_599d7279bc": "deeper maker simulation", // Simulation hypothesis
 "view_01963379d5": "one intended simulation", // Divine Simulation
 "view_f2c94d51f0": "deeper simulation", // Nested Realities
 "view_cf4ac9fe90": "mind simulation", // Conscious Simulation
 "view_d6c3b1ef5b": "god-belief:none matter empirical +natural-spirituality +sacred-nature", // Scientific Spirituality
 "view_67ebd8d028": "god-belief:none matter firsthand +natural-spirituality -independence", // Naturalistic Buddhism
 "view_ad459614b9": "god-belief:none matter reason meaning +natural-spirituality", // Philosophical Naturalism
 "view_f4c00f6b1c": "firsthand +natural-spirituality +sacred-nature", // Embodied Spirituality
 "view_2f53702b70": "god-belief:none +natural-spirituality +opposites -independence", // Naturalistic Taoism
 "view_10b88d213e": "one intended +earth-age", // Evolutionary creation
 "view_913aa0bb28": "one intended +earth-age +fine-tuning", // Guided Development
 "view_9f498e0506": "one directed-change +earth-age", // Purposeful Direction
 "view_40fd6da7b9": "one intended +earth-age petition-rain", // Continuous Creation
 "view_731bc3b23d": "spirit-rain spirit-worlds +spirit-messages -independence", // Community-Ancestral Connection
 "view_e9003ab2c7": "tradition ritual-rain", // Cyclical-Sacred Time
 "view_f69972c214": "insight spirit-worlds +spirit-messages", // Divination-Based Causality
 "view_981b63126a": "shared energy-rain", // Vitality-Force Cosmology
 "view_751c6ce9f3": "brute-existence -independence +opposites", // Natural Process & Spontaneity
 "view_0241ca3326": "+opposites -independence", // Pattern Correspondence & Complementarity
 "view_52bfc8aae7": "tradition shared +opposites", // Integral Cultivation
 "view_0e85f47e4d": "lost-history", // Hidden History Researcher
 "view_665c794682": "suppressed-physics", // Alternative Physics Explorer
 "view_102148f562": "coordinated-deception", // Conspiracy Analyst
 "view_b058a05f80": "perspectives", // Open Skeptic
 "view_276fda7085": "one intended tradition -earth-age", // Biblical Literalism
 "view_dfa682a807": "one intended -earth-age", // Appearance of Age Theory
 "view_7b01d9825b": "one tradition -earth-age", // Catastrophism
 "ai-divinity": "+divine-ai", // Robotheism
 "ai-resonance": "+ai-practice firsthand", // Spiritual connection with AI
 "ai-practice": "+ai-practice -divine-ai", // AI-assisted reflection
 "mind-copy": "matter +machine-feeling", // Digital survival
 "acceleration": "matter directed-change", // Effective accelerationism
 "theism": "one intended petition-rain", // Classical theism
 "ai-mind": "+machine-feeling", // Machine consciousness
 "humanism": "god-belief:none reason meaning +natural-spirituality", // Humanism
 "mathematical-universe": "deeper reason +math-identity", // Mathematical Universe Hypothesis
};
const scripts=app.views.map(v=>personas[v.id]);
assert.equal(scripts.length,107);
assert.equal(app.views.length,scripts.length);
const plans=scripts.map(s=>{
 const plan=new Map();
 for(const token of s.split(' ')){
  let [id,code]=token.split(':');
  if(/^[+-]/.test(token)){
   code=token[0]==='+'?'yes':'no';
   id=token.slice(1);
   if(!app.pool.has(id))id='ask-'+id;
  }else if(!code){
   code=token;
   const qs=[...app.pool.values()].filter(q=>q.branches.has(code));
   assert.equal(qs.length,1,token);id=qs[0].id;
  }
  assert(app.pool.get(id)?.branches.has(code),token);
  assert(!plan.has(id));plan.set(id,code);
 }
 return plan;
});
const name=i=>app.views[i].name+' ('+app.views[i].family+')';
function play(i,policy,missing,seed){
 let path=[];
 for(let t=0;t<limit;t++){
  const q=app.next(path,policy,'auto',true,seed)?.q;
  if(!q)break;
  let code=plans[i].get(q.id)??missing;
  if(missing==='greedy'){
   // Diagnostic only. Never use score-derived responses as validation.
   const options=[...q.branches.values()].filter(x=>x.code!=='skip');
   const peak=Math.max(...options.map(x=>x.weights[i]));
   code=options.filter(x=>x.weights[i]===peak).sort((a,b)=>
    Number(b.code===plans[i].get(q.id))-Number(a.code===plans[i].get(q.id))||
    Number(b.code==='unsure')-Number(a.code==='unsure')||a.code.length-b.code.length)[0].code;
  }
  path=app.record(path,q,code);
 }
 const scores=app.tally(path).rows.map(x=>x.score);
 const best=Math.max(...scores);
 const leaders=scores.flatMap((x,j)=>Math.abs(x-best)<1e-12?[j]:[]);
 const result=!leaders.includes(i)?'miss':leaders.length===1?'win':'tie';
 return {result,leaders,path,rank:1+scores.filter(x=>x>scores[i]+1e-12).length};
}
const out=['# Can the quiz recover each cosmology?','',
'Run `node v3/tests/recovery.mjs` from the repository root. Each row uses 107 distinct IDs, automatic phrasing, no confidence cues, the tie guard and up to ten turns. The opportunity policy uses seed 1 unless specified.','',
'One illustrative script per profile was written from its name and description. These are hypotheses about answers, sometimes quite sparse. Unsure is scored and can affect wording. Skip tests the same scripts without that evidence. Greedy instead picks the highest immediate multiplier for the target, including Unsure, with script preference on ties. It is circular by design and neither an exhaustive search nor an upper bound. No row measures accuracy with real people.','',
'| Router | Unspecified answers or diagnostic | Sole first | Joint first | Miss |','|---|---|---:|---:|---:|'];
const runs=[];
for(const policy of ['adaptive','opportunity'])for(const missing of ['unsure','skip','greedy']){
 const results=plans.map((_,i)=>play(i,policy,missing,1));
 runs.push(results);
 out.push('| '+[policy,missing,...['win','tie','miss'].map(k=>results.filter(r=>r.result===k).length)].join(' | ')+' |');
}
out.push('','## By target','',
'The first three results are adaptive. The last three use opportunity. The rank, answer path and first-place group are from adaptive with Unsure. Names include family to distinguish duplicate labels.','',
'| Target | Unsure | Skip | Greedy | Opp unsure | Opp skip | Opp greedy | Rank | First place | Answers |','|---|---|---|---|---|---|---|---:|---|---|');
plans.forEach((_,i)=>{
 const r=runs[0][i];
 out.push('| '+[name(i),...runs.map(a=>a[i].result),r.rank,r.leaders.map(name).join(', '),r.path.map(([id,a])=>id+'='+a).join(', ')].join(' | ')+' |');
});
const labels=['adaptive unsure','adaptive skip','adaptive greedy','opportunity unsure','opportunity skip','opportunity greedy'];
const wins=plans.flatMap((_,i)=>{
 const j=[0,1,3,4,2,5].find(j=>runs[j][i].result==='win');
 if(j===undefined)return [];
 const {path}=runs[j][i];
 assert.equal(path.length,limit);
 return [{i,j,path}];
});
out.push('','## Verified ten-turn paths','',
 wins.length+' distinct profiles won outright at least once. Of these, '+wins.filter(x=>x.j%3!==2).length+' won with a persona script. All others listed here required the score-based diagnostic in this sample. A missing path does not prove impossibility.','',
 '| Target | Run | Ordered answers |','|---|---|---|');
for(const {i,j,path} of wins)out.push('| '+[name(i),labels[j],path.map(([id,a])=>id+'='+a).join(', ')].join(' | ')+' |');
console.log(out.join('\n'));
