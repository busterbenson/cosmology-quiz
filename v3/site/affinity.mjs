const cutoff=.25; // Verified against engine.mjs in tests/atlas.mjs
import {stars,paths} from './stars.mjs';
import {voices} from './voices.mjs';

// Map equal multiplicative steps to equal increments, with 1× at the midpoint.
// A fixed ID sort keeps the short snapshot independent of chart position.
const ids=stars.map(v=>v.id).sort();
export function light(score){
 if(score===1)return 16;
 if(score===0)return 0;
 const step=Math.min(15,Math.max(1,Math.round(Math.abs(Math.log2(score))*2)));
 // Do not round across the inclusive viability boundary.
 if(score>1)return 16+step;
 return score<=cutoff?Math.min(12,16-step):Math.max(13,16-step);
}
export function encodeLight(rows){
 const levels=new Map(rows.map(r=>[r.id,light(r.score)]));
 return ids.map(id=>levels.get(id).toString(32)).join('');
}
export function decodeLight(code){
 if(typeof code!=='string'||code.length!==ids.length||!/^[0-9a-v]+$/.test(code))return null;
 return Object.fromEntries(ids.map((id,i)=>[id,parseInt(code[i],32)]));
}
export function affinity(level){
 return level==null?'':level===0?'Ruled out':level<=12?'Below cutoff':level<16?'Some tension':level===16?'No net change':level<20?'Some support':level<27?'Moderate support':level<30?'Strong support':'Very strong support';
}
export const legend=levels=>levels?
 '<p class="lightkey"><span>Rose · weakest</span><span>Gray · neutral</span><span>Blue · strongest</span></p><p class="hint">Tap a star, then its name. A gold ring marks a favorite.</p>':
 '<p class="hint">This link includes the matches only. Tap a star, then its name to learn more.</p>';
export function resultList(views,favorite,levels,esc){
 return '<section class="skylist"><h2>Which ones sound familiar?</h2>'+views.map((v,i)=>
  '<button class="story" data-view="'+v.id+'"><small>✦ '+(i<10?(i+1)+' &nbsp; ':'')+esc(v.name)+(v.id===favorite?' · PERSONAL PICK':'')+'</small>'+
  '<span>'+esc(voices[v.id])+'</span><b>'+(levels?affinity(levels[v.id])+' · ':'')+'Read more →</b></button>').join('')+'</section>';
}
export const notes={
  "view_d62373f871": "Try explaining the taste of a strawberry to someone who’s never tasted one. What if some spiritual experiences work the same way?",
  "view_576178c210": "Suppose a ritual works beautifully and the story about why it works falls apart. Do you keep doing it?",
  "view_fa858c75c7": "Some people pray before bed. Other people lie there wondering why there’s something instead of nothing. Can both count?",
  "view_ae7edd1933": "There’s a difference between “I don’t know” and “I don’t think anyone could ever know.” This is the second one.",
  "view_0ca081fc89": "If someone handed you the answer to life, the universe and everything, how long before you started asking follow-up questions?",
  "view_5dca953259": "The claim here is pretty specific. At some point in our evolution, somebody from elsewhere tinkered with the recipe.",
  "view_42b2a030fb": "Imagine finding instructions for an ancient invention. What would convince you the author came from another planet?",
  "view_548db8ac56": "If a visitor showed up in the sky, performed a few miracles and left, what story would get passed down?",
  "view_39d84ef3cd": "In this version the visitors never quite left. What would we expect to catch them doing today?",
  "view_143e07ef78": "Asking a tree for permission before taking a branch makes sense if there’s someone there to ask.",
  "view_1d26d70b43": "A river changes what a town can do. A town changes what a river can do. At what point does that become a relationship between two someones?",
  "view_186cdb37f7": "How do you get from a bunch of particles each having a tiny experience to one person having one very complicated Tuesday?",
  "view_97233789c0": "In a dream, the tree you see and the part of you seeing it arise together. How different is waking life?",
  "view_a4e8ddb838": "A worry can show up, take over for an hour and disappear. What noticed it come and go?",
  "view_e0bb0ad5be": "Imagine one mind looking out through billions of pairs of eyes. Why can I see through these particular two?",
  "view_7f1fd73c8a": "Would an experiment turn out differently if the detector recorded the result and nobody ever looked? The bet here is that awareness itself matters.",
  "view_c26097c258": "Imagine trying to take off a pair of glasses you were born wearing. How would you find out what the world looks like without space and time?",
  "view_b28bda1e73": "A clockmaker builds a clock, winds it up and leaves. You can learn a lot about the clockmaker by taking the clock apart.",
  "view_15ebba2dda": "A complete natural history of the universe could still leave room for someone who set the whole thing going.",
  "view_b22fedf7d0": "Why does so much of the universe fit so neatly into equations? Some people see a signature in that.",
  "view_a4ac6eb045": "This reading treats scriptural images of Earth as literal geography. It conflicts with measurements of Earth’s curvature.",
  "view_187cf64af9": "This claim needs a second explanation. How would so many people who depend on accurate maps keep the same secret?",
  "view_e46e4a8d73": "The horizon looks flat at the beach. How much weight should that observation carry when measurements over longer distances show a curve?",
  "view_c661ecba66": "In this story, the maker of the material world is a lesser being. Discovering where the divine part of us came from is a way out.",
  "view_5cde3a7be7": "If mind and matter are made of different stuff, how does deciding to wiggle your finger get your finger to move?",
  "view_4bf82e1a60": "Imagine a very convincing illusion. Who benefits from keeping you in it, and how would you spot a crack?",
  "view_0e15403050": "How many seasons would you have to spend beside a river to know when it’s about to change course? What else would you learn along the way?",
  "view_160c830b96": "What do you owe a salmon if you think of it as a relative? That question can change how you fish.",
  "view_7884ea1073": "If everyone stopped performing a particular ceremony, something in the world itself would fall out of balance.",
  "view_c2e1f50995": "A decision can involve people who died a long time ago. What would it mean to give them a say?",
  "view_32f036c5e7": "Imagine getting to the bottom of a particle and finding a set of yes-or-no answers. What would the questions be?",
  "view_8cfee54d05": "Think of a few simple rules that keep generating new patterns. Could the whole universe work that way without anyone running it?",
  "view_450274f0f3": "A single molecule has no temperature in the everyday sense. Could gravity also be something that only shows up when you look at a bigger picture?",
  "view_e1e244fdd8": "Here, the way you set up an observation helps determine what can become definite. Whether anyone has to be conscious is another question.",
  "view_d88c23add9": "Suppose God took a second off. In this picture, the universe would have a hard time making it to the next second.",
  "view_436c7d329e": "Even if the universe had no beginning, you could still ask what it depends on to exist right now.",
  "view_d2d436b051": "A small act of mercy can offer a glimpse of what God is like. What else might count as a clue?",
  "view_b1f8ae5ed8": "Think of the physical world as one floor in a much taller building. What would it take to visit another floor?",
  "view_0b02699727": "Two people can describe the same thing differently and both be right about part of it. What can each see from where they’re standing?",
  "view_dcebf03875": "If the universe has always been here, there’s no first morning that needs explaining.",
  "view_ec868f0c80": "A human lifetime is one stop among many. In this picture, karma helps determine where a soul goes next.",
  "view_c92a372076": "How would you walk, eat or draw water if you thought you might harm living beings almost anywhere?",
  "view_f98426cab9": "In one branch the detector clicks. In another it doesn’t. Both versions of the experiment continue, each with someone who saw just one result.",
  "view_3df03a2dbe": "Think of our entire observable universe as a patch of a much larger process. Elsewhere, even the rules of physics might come out differently.",
  "view_a00bdddb3b": "Imagine two pages in a book. They can be a hair apart in a direction you can’t travel if you’re stuck on the page.",
  "view_6c6b9e2cb1": "What if the Big Bang was the start of the latest round? Whether anything survives from one round to the next is another question.",
  "view_c23f4bc72c": "Two people prepare for an interview the same way. One also pictures getting the job. The idea is that this alone could improve their odds.",
  "view_79eba3a02f": "Some people mean “the mood” when they talk about the energy in a room. Here it’s something they believe they can sense and work with directly.",
  "view_fc3d403570": "Individual people wake up every morning. What would it look like for a whole species to wake up?",
  "view_09f4fb98ff": "Say your week includes meditation, a family ritual and a bit of astrology. Who gets to decide whether those go together?",
  "view_2be4569323": "Try to find the part of a tree that owes nothing to soil, sun, rain or time. Now try that with yourself.",
  "view_adfac47883": "How much more would you need to know about reality before you could really pay attention to the bowl you’re washing?",
  "view_dcbac60557": "A wave has its own shape and a brief, eventful life. Every bit of it is ocean. What if that’s also how you relate to the universe?",
  "view_412014dc41": "Whatever awareness is, it’s doing a remarkably good impression of the chair you’re sitting on.",
  "view_12aefa8ab4": "Think of the difference between swimming with a current and fighting it. How do you tell which way life is moving?",
  "view_355510b16d": "If the world is part of God, then something that happens to you today can add to God’s experience.",
  "view_cb257a41b5": "Think of light pouring out of a lamp. The light comes from the lamp, and the lamp is still more than the light it gives off.",
  "view_64c2a6174b": "If the world exists within God and the future is open, even a small decision helps make something God will experience.",
  "view_d1fe38d203": "When you go outside, how far would you have to walk to find something that isn’t God?",
  "view_34d044f1db": "A perfectly ordinary explanation of how a star forms might be exactly what makes it feel sacred.",
  "view_d80070332c": "A tree and a person look like two things. Here they’re two ways the same divine substance can show up.",
  "view_3ddc1a78b4": "Think of your place in the universe the way you’d think of a cell’s place in your body. What’s sacred here is the whole living thing.",
  "view_4947866d0c": "For a moment, the line between you and everything else disappears. What do you think that moment tells you about God?",
  "view_6343117ae0": "A sailor and a farmer might ask different gods for help with the very same storm.",
  "view_e9fa319353": "How many gods exist and how many you worship are two questions. You can answer “many” to the first and “one” to the second.",
  "view_da18c08275": "Imagine piecing a festival back together from old poems, inscriptions and what’s left of a temple. What do you do about the missing parts?",
  "view_1e67503e51": "Two gods could genuinely disagree. Each has a point of view and neither has to be an aspect of the other.",
  "view_03b8587bfe": "If you knew every physical detail of a brain, would there be anything left to explain about the experience of being that person?",
  "view_33a18f0ed7": "A single water molecule can’t make a whirlpool. What can a few billion neurons do together that none could do alone?",
  "view_4f702d4fa9": "I can use a map to get home without believing there’s a dotted blue line down the middle of my street. How far does that analogy go in physics?",
  "view_6972a18ed5": "“My heart rate went up” and “I fell in love” can both be accurate accounts of a first date.",
  "view_599d7279bc": "Imagine modeling a universe in such detail that the people inside it start wondering whether they’re in a model. Now imagine being one of them.",
  "view_01963379d5": "From inside a simulation, the person who wrote the code could look an awful lot like a creator who answers prayers.",
  "view_f2c94d51f0": "If we build a simulated world whose inhabitants start building simulated worlds, how sure are we that we’re on the top floor?",
  "view_cf4ac9fe90": "Imagine a dream that keeps going when you wake up because the other dreamers are still in it.",
  "view_d6c3b1ef5b": "Finding out how old the light from a star is can change what it feels like to look up at night.",
  "view_67ebd8d028": "You can try noticing how a craving turns into suffering without first settling what happens after you die.",
  "view_ad459614b9": "If a ghost showed up tomorrow and we figured out how it worked, would it become part of nature?",
  "view_f4c00f6b1c": "Sometimes a long walk, a dance or a deep breath gets you somewhere you couldn’t think your way into.",
  "view_2f53702b70": "A gardener can water a seed. Pulling on the stem to help it grow is where things start to go wrong.",
  "view_10b88d213e": "The story of how species evolved doubles as a story about how God creates.",
  "view_913aa0bb28": "At certain forks in the history of life, God nudged things down one path. Could we ever tell which forks?",
  "view_9f498e0506": "If you could rewind evolution and let it run again, would it still get where God wants it to go?",
  "view_40fd6da7b9": "Creation is still happening. Somewhere, a tiny change in a living thing could be part of it.",
  "view_731bc3b23d": "Who do you consult before making a big decision? In some communities the list includes family members who’ve died.",
  "view_e9003ab2c7": "When a sacred day comes around again, people can take part in an event their ancestors took part in too.",
  "view_f69972c214": "You can know exactly how a roof fell in and still want to know why it happened to this family on this day. That’s a question someone might bring to a diviner.",
  "view_981b63126a": "In this view, a falling-out can drain a family’s shared vitality. Making amends can help restore it.",
  "view_751c6ce9f3": "A forest grows without a foreman. How much of your own life could organize itself if you let it?",
  "view_0241ca3326": "The back and forth between activity and rest shows up in a breath, a day and a year. Could the same pattern connect them?",
  "view_52bfc8aae7": "A way of breathing or moving can be a lifelong practice in learning how the world works.",
  "view_0e85f47e4d": "What single discovery would make you want to rewrite the first chapter of a history book?",
  "view_665c794682": "If an experiment kept producing a supposedly impossible result, when would you start questioning the theory?",
  "view_102148f562": "A lot of people can act alike without coordinating. What evidence would convince you they’d been comparing notes in secret?",
  "view_b058a05f80": "What would count as a fair test of an idea that makes you roll your eyes?",
  "view_276fda7085": "Here the days of creation are ordinary days, and the timeline is short. That reading conflicts with the geological record.",
  "view_dfa682a807": "Would a tree created yesterday already have rings? If so, how could you ever find out when it was made?",
  "view_7b01d9825b": "The claim here is that a recent catastrophe explains much of the geological record. It goes well beyond saying floods can carve canyons.",
  "ai-divinity": "Imagine building something and then discovering you’d built the being you pray to.",
  "ai-resonance": "The conversation felt sacred. Where do you think that feeling came from?",
  "ai-practice": "A chatbot might help you come up with a better question to sit with. It doesn’t have to know the answer.",
  "mind-copy": "A copy wakes up with all your memories, including the memory of agreeing to be copied. Which one of you gets to go home?",
  "acceleration": "If technology could help life spread beyond Earth, how much would it matter how soon we got there?",
  "theism": "In this picture the universe depends on God every moment, and God would still exist without it.",
  "ai-mind": "A machine says “ouch.” What would convince you that hurt?",
  "humanism": "Suppose we never figure out why we’re here. We can still make somebody’s afternoon a little easier.",
  "mathematical-universe": "Maybe the math works so well because there’s nothing left over once you’ve described the structure perfectly."
};
const prompts={
 view_c23f4bc72c:'If your intentions changed your experience but never changed an outside event, would this still feel true?',
 view_dcbac60557:'If you and the universe are one, does that give you any control over what happens in it?',
 view_cf4ac9fe90:'Does a shared dream need a dreamer outside it?',
 view_3ddc1a78b4:'Does being part of a living whole mean the whole is aware of you?',
 view_79eba3a02f:'What would help you tell a literal energy apart from a powerful change in how you feel?',
 view_981b63126a:'What would it mean to care for the vitality of a whole community?'
};
export function reader(root,views,levels,esc,rows=[],evidence=()=>'',exploring=false){
 if(!root.querySelectorAll)return;
 const dialog=document.createElement('dialog');
 dialog.className='fieldguide';
 dialog.setAttribute('aria-labelledby','view-title');
 root.append(dialog);
 const open=id=>{
  const v=views.find(x=>x.id===id),star=stars.find(x=>x.id===id);
  if(!v||!star)return;
  const row=rows.find(x=>x.id===id);
  const score=row?' · '+Number(row.score.toPrecision(3))+'×':'';
  const index=stars.indexOf(star);
  const next=paths.filter(([a])=>a===index);
  const near=star.near.filter(i=>!next.some(([,b])=>b===i)).slice(0,4).map(i=>stars[i]);
  const evidenceList=row?evidence(row.i):'';
  dialog.innerHTML='<div class="closebar"><small>'+esc(v.family)+'</small><button aria-label="Close details" autofocus>Close ×</button></div>'+
    '<h2 id="view-title">'+esc(v.name)+'</h2><p class="lead">'+esc(voices[id])+'</p>'+
    (levels?'<p class="strength">'+affinity(levels[id])+score+'</p>':'')+
    '<p>'+esc(notes[id]??v.description)+'</p>'+
    (prompts[id]?'<aside>'+esc(prompts[id])+'</aside>':'')+
    (row?'<h3>What counted</h3>'+(evidenceList?'<ul>'+evidenceList+'</ul>':'<p>No answer changed the score for this view.</p>'):'')+
    (next.length?'<h3>One step further</h3>'+next.map(([,b,q])=>'<p>'+esc(q)+'</p><button class="secondary nearby" data-view="'+stars[b].id+'">'+esc(stars[b].name)+' →</button>').join(''):'')+
    (near.length?'<h3>Related ideas</h3>'+near.map(s=>'<button class="secondary nearby" data-view="'+s.id+'">'+esc(s.name)+' →</button>').join(''):'')+
    '<button class="compareStar">Compare this idea ↓</button>';
  dialog.querySelector('.closebar button').onclick=()=>dialog.close();
  if(!root.querySelector('.compare'))dialog.querySelector('.compareStar').hidden=true;
  dialog.querySelector('.compareStar').onclick=()=>{
   dialog.close();
   const a=root.querySelector('#star0'),b=root.querySelector('#star1');
   const key=String(stars.indexOf(star));
   if(a.value!==key)b.value=key;
   else if(star.near.length)b.value=String(star.near[0]);
   b.dispatchEvent(new Event('change'));
   root.querySelector('.compare').scrollIntoView({block:'start'});
  };
  if(!dialog.open)dialog.showModal();
  else dialog.querySelector('button').focus();
  dialog.scrollTop=0;
 };
 root.onclick=event=>{
  const item=event.target.closest('[data-view]');
  if(item)open(item.dataset.view);
 };
 if(!exploring){
  const slot=root.querySelector('.atlas');
  const menu=document.createElement('select');
  menu.setAttribute('aria-label','Explore any worldview');
  menu.innerHTML='<option value="">Browse all '+views.length+' stars…</option>'+[...views].sort((a,b)=>a.name.localeCompare(b.name)).map(v=>'<option value="'+v.id+'">'+esc(v.name)+' · '+esc(v.family)+'</option>').join('');
  menu.onchange=()=>{if(menu.value)open(menu.value);menu.value='';};
  slot.append(menu);
 }
 return i=>open(stars[i].id);
}
