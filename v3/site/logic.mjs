import {information} from './experiment/information.mjs'
import {scorer} from './experiment/scoring.mjs'
import {interview,limit} from './interview.mjs'
import {withCoverage} from './coverage.mjs'
import {stars,groups} from './stars.mjs'
export function engine({data,train,route,params}){
const app=interview(withCoverage(data)),rank=information(app,train),score=scorer(app)
const next=path=>path.length<limit?rank(path,'auto',route.cost,route.match).find(x=>x.merit>0)?.q:null
function scores(path){
const table=new Map(score(path,params).map(r=>[r.id,r.score]))
return stars.map(s=>table.get(s.id))}
const sorted=s=>s.map((v,i)=>i).filter(i=>s[i]>1).sort((a,b)=>s[b]-s[a]||stars[a].id.localeCompare(stars[b].id))
const cries=['','Whoa!','Holy moly.','Good heavens. Plural, apparently.','Sweet merciful laws of thermodynamics!','What in the ever-expanding fuck was that?']
function reactions(path){
 let peak=0,previous=0,level=0,before=scores([])
 for(let k=0;k<path.length;k++){
  const after=scores(path.slice(0,k+1))
  let changed=0,reversed=0,crossed=0
  after.forEach((v,i)=>{
   const old=before[i],d=light(v)-light(old)
   if(v!==old)changed++
   if((old-1)*d<0&&Math.abs(d)>=2)reversed++
   if((old-1)*(v-1)<0)crossed++
  })
  before=after
  previous=level;level=0
  if(k>=8||peak===5||path.slice(0,k+1).filter(step=>step[1]==='unsure').length>=3||['skip','unsure'].includes(path[k][1]))continue
  const force=crossed>=9||reversed>=15?5:crossed>=7||reversed>=10?4:crossed>=5||reversed>=7?3:changed>=27||crossed>=3?2:changed>=23||reversed>=4?1:0
  const cap=k<2?1:k<4?2:k<5?3:5
  const candidate=Math.min(cap,force)
  if(candidate>peak){level=candidate;peak=level}
 }
 return {level,previous,peak}
}
function change(path){
const before=scores(path.slice(0,-1)),after=scores(path)
const delta=after.map((v,i)=>light(v)-light(before[i]))
const up=delta.filter(d=>d>0).length,down=delta.filter(d=>d<0).length
const count=n=>n+(n===1?' star':' stars')
let summary=[up&&count(up)+' got brighter',down&&count(down)+' got dimmer'].filter(Boolean).join(' and ')
const changed=before.filter((v,i)=>v!==after[i]).length
const turns=delta.flatMap((d,i)=>(before[i]-1)*d<0&&Math.abs(d)>=2?[i]:[])
const crossings=turns.filter(i=>(before[i]-1)*(after[i]-1)<0)
summary=summary?summary+'.':'No stars changed brightness.'
const n=path.length
if(n<9&&path.at(-1)?.[1]!=='skip'){
 const group=crossings.length>=2?crossings:turns
 if(group.length>=2){
  const rising=group.filter(i=>delta[i]>0).length,falling=group.length-rising
  const full=group===crossings
  const upText=full?' went from dim to bright':' started climbing back up'
  const downText=full?' went from bright to dim':' started slipping back down'
  const phrase=(v,t)=>count(v)+(v===1?t.replace(' were',' was').replace('their starting','its starting'):t)
  summary=[rising&&phrase(rising,upText),falling&&phrase(falling,downText)].filter(Boolean).join(' and ')+'.'
 }
 if(changed>=25&&group.length<2)summary=changed+' scores changed.'
}
const {level,previous,peak}=reactions(path)
if(level)summary=cries[level]+' '+summary
return {delta,up,down,before,after,summary,changed,turns,crossings,level,previous,peak}
}
// Praise the act of thinking. Nothing here feeds back into scoring.
function react(path,upcoming){
const {delta,up,down,summary,before,after,changed,turns,crossings,level,previous,peak}=change(path)
const [id,a,,mode]=path.at(-1),n=path.length
function expression(t){
 if(level===3)return "awe"
 if(level===2)return "delight"
 if(n===8||n===10)return "relief"
 if(n===6&&t)return "thinking"
 if(n===4&&t)return "doubt"
 if(n===7&&t)return t.includes("morning")||t.includes("night")?"sleepy":"sheepish"
 if(n===2&&t.includes('curious'))return 'intrigued'
 if(n===5&&t)return t.includes("eraser")?"sheepish":"smug"
 return ""
}
const say=(t='',m='')=>[m||expression(t),n===10||a==='skip'||a==='unsure'||level<3?(t||((level&&n<9)?summary:'')):summary]
const hits=path.filter(step=>step[1]===a).length
const multi=a.includes('+'),open=a==='unsure'||a==='purpose-unknowable'
const none=a==='none'&&app.pool.get(id).multi
const seed=path.reduce((v,[k,c])=>v+k.length+c.length,0)
const pick=lines=>lines[seed%lines.length]
const prev=scores(path.slice(0,-2))
const steady=before.map((v,i)=>i).filter(i=>before[i]>1&&prev[i]>1)
const fading=steady.filter(i=>delta[i]<0)
const lost=fading.filter(i=>after[i]<=1)
const unsure=path.filter(step=>step[1]==='unsure').length
const skips=path.filter(step=>step[1]==='skip').length
if(n===10){
 if(unsure>=3&&skips>=3)return say('I’d happily do this again with you. We could write our own questions.','blush')
 if(unsure>=3)return say('Can I be honest? I feel like I found a kindred spirit.','touched')
 if(skips>=3)return say('Thanks for sitting through that with me. Next time, we write the questions.','wink')
 if(sorted(after).length&&peak<5)return say('It’s really quite beautiful, isn’t it? … I wonder what mine would look like.','wistful')
 return say(sorted(after).length?'There. I’ll put the pencil down. Which of these feel like home?':'We can leave the big questions open. I’m glad we looked together.')
}
if(a==='unsure'||a==='skip'){
 const doubt=a==='unsure'
 const lines=doubt?['Did you know uncertainty is sometimes a sign of intelligence?','Oh, you too?','Can I tell you something? I’ve taken this quiz 46 times.','I keep hoping I’ll recognize myself in one of these constellations.','Sometimes I wonder if I made this whole thing just to find someone else who doesn’t know.','I’m starting to look forward to your answers.','I drew a little heart in the margin. That’s new.','I wish I’d written more questions.']:
 ['Oh, sure, yeah, of course, we can skip that one.','Between us, I never liked that question either.','Who writes these things? Actually, I know who.','I asked the writers for shorter questions. They sent me a survey.','They asked for my feedback. I picked “Skip.”','Honestly, this is really great feedback. I’m taking notes for the next meeting.','They’ve stopped inviting me to the meetings.','I’ve still got a key.']
 const expression=doubt?(hits===3?'embarrassed':hits===5?'touched':hits<2?'':hits===2?'shy':hits<5?'blush':'smitten'):(hits<2?'':hits===2?'sideeye':hits<5?'whisper':'wink')
 const line=previous===5?'…I’m going to need a bigger pencil.':(lines[hits-1]||'')
 return say([line,n===9?'One more. Take your time.':''].filter(Boolean).join(' '),expression)
}
if(previous===5)return say('…I’m going to need a bigger pencil.'+(n===9?' One more. Take your time.':''))
if(level>=3)return say('',level===5?'panic':level===4?'uneasy':'awe')
if(peak===5&&n<9)return say()
if(n===9)return say('One more. Take your time.')

if(unsure>=3&&[4,7].includes(n))return say()
if(changed>0&&changed<=4&&turns.length===0&&![2,4,6,7,8].includes(n)&&before.every((v,i)=>v===after[i]||v===1||(v-1)*(after[i]-v)>0)){
 const reinforced=before.some((v,i)=>v!==1&&after[i]!==v)
 return say(reinforced?'That lines up with what I’ve penciled in.':'Just a small adjustment.')
}
if(n===1){
 if(open)return say('“I’m not sure.” Wise words. I use them a lot.')
 if(none)return say('Fair enough. You’re allowed to turn down the whole menu.')
 if(multi)return say('I like that. You’ve left room for more than one possibility.','intrigued')
 return say(pick(['And we’re off. First mark on the map.','That gives me a place to start.','I’m curious where that’ll take us.']))
}
if(level&&[4,7].includes(n))return say()
if(n===4){
 // Tall tales, never other respondents’ data.
 const gossip={
 worlds:'Last week a guy asked what he’d picked in the other timelines.',
 knowing:'An oracle once asked me for the answer key. I was hoping she’d brought it.',
 'physical-reality':'A guy wanted to phone a friend. Turns out they share a mind. I counted it.',
 'god-belief':'Last week two gods came in together. Both picked “one.”',
 why:'I asked the universe that once. It said it’d get back to me.',
 'ask-machine-feeling':'My toaster won’t answer that without a lawyer.',
 'ask-stone-experience':'A pebble asked me the same thing about people.'
 }
 if(open)return say('Oh, good. I was starting to think I was the only one who didn’t know.')
 if(seed%3===0)return say(gossip[id]??'Last week a time traveler asked to change his answer. He’s due in tomorrow.','giggle')
 if(multi)return say('Several at once. I’ve been trying to settle on one since Tuesday.')
 if(none)return say('You crossed out the whole list. I wish I’d thought of that.')
 if(a==='empirical')return say('You trust the instruments. I keep taking mine apart to check.')
 if(a==='mind')return say('Consciousness comes first? Oh, good. Sorry. I’m meant to be impartial.','embarrassed')
 if(mode==='strong')return say('How lovely to feel sure. Do you just get into bed and go to sleep?','envious')
 return say('You picked one. I’m still deciding whether to decide.')
}
if(n===7){
 if(lost.length>=2&&lost.length>=steady.length*.25)
  return say('Can you hold the universe for a second? I need both hands.','panic')
 if(fading.length>=2&&fading.length>=steady.length*.2)
  return say('I had a whole theory balanced on those stars. Where’s my wrench?','uneasy')
 if(open)return say('Last night I wrote “I don’t know.” Then I lay awake wondering if I was sure.')
 if(id==='ask-machine-feeling')return say('I promised myself I wouldn’t take this one personally.')
 if(multi)return say('You can live with several ideas at once. Mine stay up all night arguing in the kitchen.')
 if(path[3][3]==='strong'&&path[3][1]!=='unsure')return say('I kept score in pen once. By question seven I was writing on the desk.')
 return say('I’ve worn a hole in the paper. Your answers are fine. It’s my guesses I keep erasing.')
}
if(n===8)return say('Let’s give the sky a moment to settle.')
if(open)return say(hits===1?pick(['I like that you left room for doubt.','That’s an honest place to pause.','I know that feeling.']):'')
if(n===2||n===6){
 const target=upcoming===undefined?next(path)?.id:upcoming
 const lead={
  'ask-machine-feeling':'I’ve got a question about machines. Purely professional curiosity.',
  'ask-stone-experience':'Let me try something smaller. Much smaller.',
  knowing:'Now I’m curious how you decide what to trust.',
  'physical-reality':'Now I want to know what you think reality is made of.',
  worlds:'Okay. Let’s see how much room we need on this map.',
  why:'I’ve been saving this one. It’s the reason I own an eraser.',
  'god-belief':'Okay, I’m curious. Let’s talk about God.',
  visitors:'Let’s look a little farther from home.',
  'ask-earth-age':'Let me wind the clock back a bit.',
  'quantum-mind':'Now I want to put you in the lab.',
  inquiry:'Let’s see what you make of a few ideas.'
 }
 if(target&&(n===2||seed%2)&&!multi)return say(lead[target]??(n===2?'Okay, let me think… Oh, I’m curious how you’ll answer this one.':'I’ve got a hunch. Let me try one more angle.'))
}
if(n===2){
 if(multi)return say('I like the combination. Let’s see where it leads.','intrigued')
 if(none)return say('Duly noted. I’ll leave those boxes empty.')
 if(a==='revisable')return say('Wise words. That’s why I keep an eraser handy.')
 return say(pick(['I’m following you.','Oh, that’s worth a closer look.','That gives me something to think about.','I can follow that.','Interesting. Let’s try another angle.','I’ll make a note of that.']))
}
if(n===6&&path.filter(x=>!['skip','unsure'].includes(x[1])).length>=3)return say('I’ve penciled in my best guess. Very lightly.')
if(n===3&&turns.length>=2)return say('','baffled')
if(n===5&&up+down){
 const earlier=path.slice(0,-1).map((_,j)=>{
  const then=change(path.slice(0,j+1)).delta
  return {q:j+1,reverse:then.filter((d,i)=>d>0&&delta[i]<0&&turns.includes(i)).length,again:then.filter((d,i)=>d>0&&delta[i]>0).length}
 })
 const reversal=earlier.sort((a,b)=>b.reverse-a.reverse)[0]
 if(reversal.reverse>=2){
  const count=reversal.reverse
  return say('Wait… '+count+' of the stars that dimmed got brighter on question '+reversal.q+'. Where’s my eraser?','baffled')
 }
 if(turns.length>=2)return say('','baffled')
 const repeat=earlier.sort((a,b)=>b.again-a.again)[0]
 if(repeat.again>=2)return say('Hang on… '+repeat.again+' of the stars that brightened got brighter on question '+repeat.q+' too. I’m underlining that.')
}
if(n===5)return say()
const topics=dir=>Object.entries(groups).map(([name,ids])=>{
 const moved=ids.filter(i=>delta[i]*dir>0).length
 return {name,moved,fraction:moved/ids.length,ids}
}).filter(t=>t.moved>=2&&t.fraction>=.6&&!t.ids.some(i=>delta[i]*dir<0)).sort((x,y)=>y.fraction-x.fraction||y.moved-x.moved)
const questions={
 'limits of knowledge':'Is there anything we can never know?',
 'creation in every moment':'Is the universe still being created?',
 'many gods':'Could there be more than one god?',
 'divine design':'Did someone design the universe?',
 'a universe without a creator':'Could the universe exist without a creator?',
 'a universe without a first moment':'Has the universe always been here?',
 'other universes':'Could there be other universes?',
 'mathematical order':'Why does math work so well?',
 'what gives life meaning':'What makes a life meaningful?',
 'mind from matter':'How does a brain become a mind?',
 'minds beyond biology':'Could a machine have an inner life?',
 'who has an inner life':'What’s it like to be something other than human?',
 'one perspective among many':'How much can one point of view tell us?',
 'unconventional evidence':'What counts as evidence?',
 'the nature of self':'What makes you you?',
 'mind affecting events':'Can thoughts change the world outside your head?',
 'reality as computation':'Could the universe be running a program?',
 'simulated worlds':'Could we be living in a simulation?',
 'human origins':'Where did we come from?',
 'awe in nature':'Is there something sacred in nature?',
 'oneness':'Could everything be part of a single whole?'
}
for(const dir of [1,-1]){
 const match=topics(dir).find(t=>questions[t.name])
 if(match)return say('A few stars that '+(dir===1?'brightened':'dimmed')+' share a question. '+questions[match.name])
}
if(steady.filter(i=>delta[i]>0).length>=2)return say('See those stars lighting up again? I’m keeping an eye on them.')
return say()
}
return {app,next,scores,sorted,react,change}
}
import {light} from './affinity.mjs'
