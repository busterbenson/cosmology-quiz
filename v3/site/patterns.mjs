import {stars,labels} from './stars.mjs';

// The keys identify standard answer columns, not worldview families.
const themes={
 0:['One God','One God, sure. But how often does God get involved?'],
 2:['The universe as a whole','Is the universe itself divine, or is the feeling of belonging to it what feels sacred?'],
 4:['Matter first','These views can agree on where minds come from and still disagree on whether physics alone explains experience.'],
 5:['Mind first','If the universe is made of mind, can you change it by thinking really hard?'],
 7:['Beneath mind and matter','Information, mathematical structure and a simulation can all be ways of answering what lies underneath.'],
 8:['Empirical evidence','You can agree on how to run an experiment and argue for years about what it means.'],
 10:['Direct experience','Two people can trust what they’ve experienced and explain the same experience differently.'],
 12:['Inner guidance','What would help you tell an insight about yourself from an insight about the world?'],
 13:['More than one way to know','Keeping a question open can mean that several perspectives have value, or that no final answer seems possible.'],
 14:['A purpose behind creation','A deliberate beginning leaves open how much direction the world receives today.'],
 18:['Making meaning','Where does meaning come from when the universe supplies no instructions?'],
 21:['Divine intervention','Would a God who made the weather take requests?'],
 31:['A world inside another','If this world is a simulation, what’s running it? A computer? A mind?'],
 43:['A shared life force','Is vitality something people can direct, or a way to describe how living things depend on each other?'],
 44:['Subtle energies','When you feel the energy in a room, what exactly are you picking up?'],
 83:['Contact with spirits','The possibility of contact leaves open who can communicate and how to recognize a message.'],
 87:['Sacred nature','Seeing nature as sacred can fit both a natural world and a world with spirits.']
};
const distance=(a,b)=>Math.hypot(a.xy[0]-b.xy[0],a.xy[1]-b.xy[1]);
export function clusters(levels){
 if(!levels)return [];
 const lit=stars.filter(s=>levels[s.id]>=20).sort((a,b)=>levels[b.id]-levels[a.id]);
 const candidates=[];
 for(const center of lit){
  for(const [key,w] of Object.entries(center.signals)){
   if(w<=1||key==='45')continue;
   const members=lit.filter(s=>s.signals[key]>1&&distance(center,s)<=.185);
   if(members.length<2)continue;
   const score=members.reduce((sum,s)=>sum+(levels[s.id]-16)*Math.log2(s.signals[key]+1),0)/Math.sqrt(members.length);
   candidates.push({key,members,score});
  }
 }
 const picked=[],used=new Set();
 for(const group of candidates.sort((a,b)=>b.score-a.score)){
  if(picked.some(g=>g.key===group.key)||group.members.filter(s=>!used.has(s.id)).length<2)continue;
  picked.push(group);
  group.members.forEach(s=>used.add(s.id));
  if(picked.length===5)break;
 }
 return picked;
}
export function patterns(levels,esc){
 const groups=clusters(levels);
 if(!groups.length)return '';
 const [first,...rest]=groups;
 const name=g=>themes[g.key]?.[0]??labels[g.key].topic;
 const bridge=rest.find(g=>g.members.some(s=>first.members.includes(s)));
 const star=bridge?.members.find(s=>first.members.includes(s));
 const insight=star?'<p class="bridge"><strong>'+esc(star.name)+'</strong> shows up in both “'+esc(name(first))+'” and “'+esc(name(bridge))+'”.</p>':'';
 return '<section class="patterns"><h2>Patterns in this sky</h2><p>One answer can light up a whole neighborhood. Here’s what these stars agree on, even if you answered differently.</p>'+insight+
 groups.map(({key,members},i)=>{
  const [title,note]=themes[key]??[labels[key].topic,'Which part of this idea feels most important to you?'];
  return '<details '+(i===0?'open':'')+'><summary>'+esc(title)+' · '+members.length+' stars</summary><blockquote>“'+esc(labels[key].text)+'”</blockquote><p>'+esc(note)+'</p>'+
   members.map(s=>'<button class="secondary" data-view="'+s.id+'">'+esc(s.name)+' ↗</button>').join('')+'</details>';
 }).join('')+'</section>';
}
