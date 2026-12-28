import {stars,links} from './stars.mjs'
import {voices} from './voices.mjs'
import {reader,light,encodeLight} from './affinity.mjs'
import {engine} from './logic.mjs'
const $=id=>document.getElementById(id),esc=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const nightOwlCal=4
let choice=nightOwlCal,mood='',path=[],selected=70
const names=['Pip','Cal the Cosmechanic','Dot','Cal the Cosmechanic','Cal the Cosmechanic'],moods=['','uneasy','panic','shy','blush','smitten','sideeye','whisper','wink','thinking','doubt','smug','awe','relief','sleepy','delight','sheepish','baffled','intrigued','envious','embarrassed','giggle','touched','wistful']
function face(i,m){
const ink='#15142c',cream='#fff6d7',c=['#ff9263','#fac55e','#94dbce','#fb9164','#ffc774'][i],stress=m==='panic'?2:m==='uneasy'?1:0
let body=[
Array.from({length:16},(_,k)=>'<ellipse fill="'+c+'" cy="-33" rx="10" ry="'+(21+stress*(k%4))+'" transform="rotate('+k*22.5+')"/>').join('')+'<circle r="39" fill="'+c+'"/>',
'<path d="M-48 24 Q-56 -37 -17 -43 Q10 -54 39 -27 Q55 -9 42 31 Q10 50 -48 24" fill="'+c+'"/><g transform="rotate(-12)"><path d="M-34 -38Q-35 -63 12 -60L32 -40L51 -36L51 -31H-42Z" fill="#88c6c6" stroke="'+ink+'" stroke-width="3"/><path d="M-18 -57L-22 -38M0 -59L-1 -40" stroke="#426b83" stroke-width="3"/></g>',
'<ellipse rx="39" ry="43" fill="'+c+'"/><ellipse rx="62" ry="16" transform="rotate(-23)" stroke="#f4b678" fill="none" stroke-width="5"/><path d="M-9 -35L-20 -57" stroke="'+cream+'" stroke-width="3"/><circle cx="-21" cy="-57" r="7" fill="#ff9472"/>'][i]
if(i===3)body=`<g stroke="${ink}" stroke-width="3" stroke-linejoin="round">
<path d="M-24 -29L-42 -56 M-10 -29L8 -61" stroke="#f7d2ac" stroke-width="4"/>
<circle cx="-42" cy="-56" r="6" fill="#ffaf75"/><circle cx="8" cy="-61" r="6" fill="#a9e1d8"/>
<rect x="-57" y="-14" width="114" height="32" rx="9" fill="#86c9c3"/>
<rect x="-48" y="-36" width="96" height="78" rx="21" fill="#b95241"/>
<rect x="-48" y="-40" width="96" height="76" rx="20" fill="#ff9867"/>
<rect x="-40" y="-29" width="80" height="49" rx="16" fill="#ffbb83"/>
<path d="M-32 -35H-8" stroke="#ffda95" stroke-linecap="round"/>
<circle cx="34" cy="27" r="4" fill="#a0f3d9" stroke-width="1.5"/>
<path d="M-33 25v6m5 -6v6m5 -6v6" stroke-linecap="round"/></g>`
if(i===4)body=`<g stroke="${ink}" stroke-linejoin="round" stroke-width="3">
<path fill="#9184da" d="M-33 27L-55 19L-45 8L-59 1L-44 -10Q-56 -28 -51 -51L-24 -34Q0 -47 23 -33L49 -53Q55 -30 44 -10L59 1L46 8L54 18L32 27Q24 51 0 54Q-25 51 -33 27Z"/>
<path fill="#ffca76" d="M0 41C-67 14 -37 -44 0 -22C37 -44 67 14 0 41Z" stroke="none"/>
<path d="M-29 33Q0 45 31 30L38 42L21 47L29 63L14 58L10 47Q-19 49 -32 43Z" fill="#60c4bd"/>
<path d="M-30 -27Q-14 -62 20 -44L33 -24Q0 -34 -30 -27Z" fill="#7461b5"/>
<path d="M-21 -31Q-5 -52 14 -44" stroke="#c5b6ff" fill="none"/>
<path d="M-48 -10L-54 -32M48 -10L53 -32" stroke="#ffbf6a" stroke-width="5" stroke-linecap="round"/></g>`
const isCal=[1,3,4].includes(i)
const shy=m==='shy'&&isCal
const warm=['shy','blush','smitten'].includes(m),secret=['sideeye','whisper','wink'].includes(m)
const aside=m==="sideeye",hush=m==="whisper"
const bashful=m==="blush"||m==="smitten"
const tilt=({baffled:15,intrigued:13,envious:6,embarrassed:13,giggle:-6,touched:6,wistful:-9,relief:7,blush:6,smitten:-8,sideeye:6,whisper:-11,thinking:-11,doubt:13,smug:-10,awe:5,sleepy:5,sheepish:10})[m]??(warm?9:secret?-10:stress*-5)
const calm=m===''&&[1,3,4].includes(i)
const [dx,dy]=({wink:[1,0],blush:[0,isCal?-2:-7],smitten:[0,isCal?-2.5:-6],thinking:[6,-7],doubt:[-7,1],awe:[0,-2],sheepish:[-5,5]})[m]??[secret?8:warm?4:stress*3-5,warm?6:secret?-3:stress*3-1]
const wistful=isCal&&m==='wistful'
const eyes=[-1,1].map(j=>{
const x=j*17
if(m==='giggle')return `<path d="M${x-j*12} 2l${j*21} -10M${x-j*12} 2l${j*20} 5" stroke="${ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`
if(m==='envious')return `<g transform="translate(${x})"><path d="M-15 -6L15 ${j<0?-2:-10}Q16 14 0 14Q-15 14 -15 -6" fill="${cream}" stroke="${ink}" stroke-width="3"/><circle cx="-6" cy="3" r="6.5" fill="${ink}"/></g>`
const gaze=wistful?[16,-5-j,-4,10]:shy?[15,-2-j*1.5,2,9.5]:calm?[17,-j*1.7,0,10]:{baffled:[j<0?18:12,2,j<0?0:3,5],intrigued:[j<0?19:14,2-j*2,-1,10],sheepish:[14,-5,4,8],embarrassed:[14,7,5,7],touched:[17,-j*2,0,12],wistful:[16,-6,-6,9]}[m]
if(gaze){
 const [ry,px,py,r]=gaze
 return `<g transform="translate(${x})"><ellipse rx="16.6" ry="${ry}" stroke="${ink}" stroke-width="3" fill="${cream}"/><circle cx="${px}" cy="${py}" r="${r}" fill="${ink}"/><circle cx="${px-2}" cy="${py-2}" r="${m==='touched'?4:wistful?3:2}" fill="white"/>${m==='touched'?'<path d="M-11 10Q0 16 11 10Q0 20 -11 10" fill="#8cd8ff"/><circle cx="5" cy="4" r="2" fill="white"/>':''}</g>`
}
if(m==='smug')return `<g transform="translate(${x} ${j===1?-1:1})">
<path d="M-15 -2 H15 C14 17 -14 17 -15 -2Z" fill="${cream}" stroke="${ink}" stroke-width="3"/>
<path d="M-7 -2H8C9 13 -8 13 -7 -2Z" fill="${ink}"/>
<circle cx="-2" cy="1" r="1.65" fill="white"/>
<path d="M-16 -2H16" stroke="${ink}" stroke-width="4" stroke-linecap="round"/></g>`
if(aside||hush){
 const cx=x+(aside?-7:-3),px=cx+(aside?3:1)-j*1.2,w=aside&&j<0?13:16
 const eye=aside?`M${cx-w} -5 Q${cx} ${j<0?-6:-12} ${cx+w} -7 C${cx+w} 18 ${cx-w} 18 ${cx-w} -5Z`:`M${cx-16} ${j<0?-12:-5}q16 ${j<0?-3:-6} 32 ${j<0?5:-5}c0 29 -32 30 -32 ${j<0?-5:5}Z`
 return `<path d="${eye}" fill="${cream}" stroke="${ink}" stroke-width="3"/><circle cx="${px}" cy="${aside?1:1.5}" r="${aside?7.5:8.5}" fill="${ink}"/><circle cx="${px-3}" cy="-3" r="2.5" fill="white"/>`
}
if(m==='sleepy')return `<g transform="translate(${x} ${i===3?-1:1})">
<path d="M-16 1C-20 26 19 26 16 1" fill="#96617b" stroke="${ink}" stroke-width="2"/>
<path d="M-11 20Q-3 25 7 21" stroke="#663f53" stroke-width="1.8" fill="none" stroke-linecap="round"/>
<ellipse rx="16" ry="14" fill="#ffe7d0" stroke="${ink}" stroke-width="3"/>
<circle cx="${-2*j}" cy="2" r="5.4" fill="${ink}"/><circle cx="${-2*j-1}" cy="0" r="1.4" fill="white"/>
<path d="M-16 0C-16 -19 16 -19 16 0Q0 ${j===1?-4:0} -16 0Z" fill="#c99c90" stroke="${ink}" stroke-width="2.6"/>
</g>`
if(m==='relief')return `<g transform="translate(${x} 0)">
<path d="M-16 -3Q-13 -17 0 -16Q14 -16 16 -3C16 18 -16 18 -16 -3Z" fill="${cream}" stroke="${ink}" stroke-width="3"/>
<circle cx="${3-j}" cy="1" r="6.8" fill="${ink}"/><circle cx="${1-j}" cy="-1" r="2" fill="white"/>
<path d="M-16 -3Q-13 -17 0 -16Q14 -16 16 -3Q0 ${j<0?-12:-8} -16 -3Z" fill="${c}" stroke="${ink}" stroke-width="2.6"/></g>`
if(m==='delight')return `<path d="M${x-12} 1q12 ${m==='delight'?-19:10} 24 0" stroke="${i===3?cream:ink}" stroke-width="5" stroke-linecap="round" fill="none"/>`
if(m==='awe')return `<circle cx="${x}" r="16" fill="${ink}" stroke="${cream}" stroke-width="2"/><path transform="translate(${x})" d="M0 -14Q2 -2 12 0Q2 2 0 14Q-2 2 -12 0Q-2 -2 0 -14Z" fill="#ffe48c"/>`
if(m==='wink'&&j===1)return `<path d="M4 2q12 -12 26 0" stroke="${ink}" fill="none" stroke-width="5" stroke-linecap="round"/>`
return `<ellipse cx="${x}" rx="17" ry="${m==='doubt'&&j===1?11:18+stress*2}" fill="${cream}" stroke="${ink}" stroke-width="${i===1?4:1.5}"/><g class="look"><circle cx="${x+dx-(bashful?j*2:0)}" cy="${dy}" r="${bashful?10.5:9-stress*2}" fill="${ink}"/><circle cx="${x+dx-(bashful?j*2:0)-3}" cy="${dy-3}" r="2.5" fill="white"/></g>`
}).join('')
const cheeks=(warm||['sheepish','embarrassed','giggle','touched'].includes(m))&&(m!=='shy'||shy)?[-1,1].map(j=>`<ellipse cx="${j*25}" cy="${bashful?21:17}" rx="11" ry="6" fill="#eb5772" opacity="${shy?'.47':'.8'}"/>`).join(''):''
const heart=m==='smitten'?'<path class="heartPop" transform="translate(7 -4)" d="M40 -42C20 -58 36 -72 43 -59C58 -70 63 -51 40 -42Z" fill="#ff8298" stroke="#ffd5cb" stroke-width="2"/>':''
const lip={baffled:'M-6 25Q-4 17 7 22L5 27Z',intrigued:'M-9 19q9 7 17 -1',envious:'M-14 20Q-12 25 -6 24H9L12 21M-10 24v-3M6 24v-3',embarrassed:'M-10 24l5 -3 5 4 6 -4 4 3',giggle:'M-12 20Q-12 24 -6 23L6 23Q12 24 12 20',touched:'M-8 22q8 9 16 0',wistful:'M-10 22q7 5 13 1',thinking:'M-9 25h10',doubt:'M-9 27q5 -6 17 -3',smug:'M-11 17C0 17 13 21 21 9M18 9L23 10',awe:'M-4 24a4 5 0 1 0 8 0a4 5 0 1 0 -8 0',relief:'M-4 16Q3 11 9 16L12 18Q4 24 -4 16Z',sleepy:'M-8 27Q-5 22 2 24L8 26',delight:'M-11 20h22q-10 20 -22 0Z',sheepish:'M-12 21Q-1 25 11 21Q10 32 -4 30Q-11 29 -12 21Z'}
if(i===3&&['smug','relief'].includes(m))body=body.replace('height="49"','height="54"').replace("M-33 25v6m5 -6v6m5 -6v6","M-29 28v4m5 -4v4m5 -4v4").replace('cx="34" cy="27"','cx="34" cy="28"')
if(i===3&&m==='sleepy')body=body.replace('height="49"','height="51"')
if(i===3&&m==='sheepish')body=body.replace('height="49"','height="47"')
if(i===3&&moods.indexOf(m)>=17)body=body.replace('height="49"','height="45"')
if(i===3&&(aside||hush||m==="wink"))body=body.replace('height="49"','height="45"')
const mouth=wistful?'M-11 20Q-6 26 5 22':shy?'M-7 21q7 7 14 -1':({sideeye:'M-18 24q10 4 20 -3',whisper:'M-17 20Q-11 28 5 23Q-9 34 -17 20Z',blush:'M-6 27q6 5 12 -1',smitten:'M-8 25q8 9 16 0',wink:'M-8 24q10 7 21 -3'})[m]??lip[m]??(m==='whisper'?'M-1 19q8 -6 11 2q-4 8 -11 -2':secret?'M-7 24q15 2 21 -8':warm?'M-10 21q10 12 20 0':'M-8 24q8 '+(6-stress*7)+' 16 0')
const hand=m==='whisper'?`<g transform="translate(-6 2) rotate(-22 19 23)"><rect x="10" y="9" width="19" height="32" rx="9" fill="${c}" stroke="${ink}" stroke-width="2.5"/><path d="M16 11v11M22 11v10" stroke="${ink}" stroke-width="2"/></g>`:''
const brow=wistful?'M-32 -16Q-17 -16 -9 -25M8 -25Q16 -17 31 -16':shy?'M-30 -17Q-21 -23 -10 -18M10 -18Q21 -24 30 -17':calm?'M-29 -19Q-20 -24 -10 -20M10 -20Q20 -24 29 -19':({baffled:'M-36 -18Q-21 -32 -7 -23M4 -15l26 5',intrigued:'M-33 -22Q-23 -34 -7 -23M6 -15Q19 -20 31 -16',sheepish:'M-32 -15Q-17 -13 -7 -23M7 -23Q17 -13 31 -15',envious:'M-32 -13L-6 -18M6 -10Q20 -24 31 -18',embarrassed:'M-30 -13Q-16 -13 -9 -21M8 -21Q18 -13 31 -13',giggle:'M-30 -14q11 -8 21 0M10 -14q10 -8 20 0',touched:'M-31 -18Q-18 -17 -9 -25M9 -25Q21 -17 31 -18',wistful:'M-33 -17Q-18 -18 -11 -24M6 -24Q16 -18 29 -19'})[m]??(m==='relief'?'M-32 -16Q-16 -17 -9 -25M8 -25Q18 -16 32 -17':m==='smug'?'M-33 -12L-5 -9 M4 -14Q19 -28 33 -14':m==='sleepy'?'M-33 -15Q-17 -15 -9 -23M8 -24Q15 -17 32 -16':bashful?'M-31 -19Q-19 -19 -10 -26M10 -26Q19 -19 31 -19':aside?'M-39 -15L-16 -12M-2 -17Q12 -30 25 -17':hush?'M-35 -20Q-24 -29 -8 -19M2 -14L28 -19':`M5 ${-21-stress*3}q14 ${secret?-14:-9} 25 0`)
// Let the head hide the shoulder and most of the bent arm.
const scratch=m==='sheepish'&&isCal
if(scratch) body=`<path d="M19 21Q62 26 48 -12L58 -16C76 17 61 41 19 35Z" stroke="${ink}" stroke-width="3" fill="${c}"/>`+body
const pondering=isCal&&m==='intrigued'
if(pondering) body=`<path d="M39 40Q42 30 27 27L30 9Q56 17 53 41" fill="${c}" stroke="${ink}" stroke-width="3"/>`+body
const facepalm=isCal&&m==='embarrassed'
if(facepalm) body=`<path d="M24 15Q40 22 54 15L60 28Q47 39 21 29Z" fill="${c}" stroke="${ink}" stroke-width="3"/>`+body
const prop={
baffled:'<g transform="translate(48 18) rotate(-17)" stroke="#17142d" stroke-width="2"><path d="M-4 -20L0 -32L4 -20V28H-4Z" fill="#ffca59"/><path d="M-4 20H4V28H-4Z" fill="#fb92a6"/><circle cy="9" r="9" fill="#ffd89b"/></g><path d="M44 -33l6 -10m0 17l12 -6" stroke="#ffe79a" stroke-width="4" stroke-linecap="round"/>',
intrigued:pondering?`<g stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="${c}"><path d="M53 40Q56 61 35 52L11 44C5 43 1 39 0 35C-2 30 2 27 8 28L16 29L24 16C28 10 34 14 32 20L28 32L40 41"/><path d="M2 35L11 36M6 41L12 41" stroke-width="2"/></g><path d="M-49 -35l-9 -6m17 -2l-4 -11" stroke="#ffe68d" stroke-width="4" stroke-linecap="round"/>`:`<g stroke="${ink}" stroke-width="3" fill="${c}"><path d="M14 44Q6 41 3 33Q0 26 9 27L22 30L27 14Q30 7 36 12Q39 14 36 23L31 39Q27 49 14 44Z"/><path d="M6 36l11 2" fill="none"/></g><path d="M-49 -35l-9 -6m17 -2l-4 -11" stroke="#ffe68d" stroke-width="4" stroke-linecap="round"/>`,
embarrassed:facepalm?`<g fill="${c}" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M47 24Q50 13 41 0Q35 -2 32 -11L27 -23C25 -29 31 -31 35 -26C33 -33 40 -34 44 -28C47 -32 52 -28 54 -23Q60 -14 54 -5Q67 12 62 25C60 34 45 34 47 24Z"/><path d="M35 -26L41 -16M44 -28L49 -19M41 0Q45 2 49 0" fill="none" stroke-width="2.3"/></g>`:`<path d="M43 20Q64 8 47 -17" stroke="${c}" stroke-width="11" fill="none"/><circle cx="46" cy="-18" r="11" fill="${c}" stroke="${ink}" stroke-width="3"/><path d="M44 -21l7 -5M47 -16l8 -5" stroke="${ink}" stroke-width="2"/>`,
giggle:`<g transform="translate(17 26) rotate(30)" stroke="${ink}"><rect x="-11" y="-12" width="22" height="26" rx="9" fill="${c}" stroke-width="3"/><path d="M-4 -11v9M3 -11v9" stroke-width="2"/></g><path d="M46 -3q9 5 4 13m4 -19q12 10 5 22" fill="none" stroke="#ffd089" stroke-width="3"/>`,
touched:`<g transform="translate(8 38) rotate(-35)"><rect x="-10" y="-10" width="21" height="24" rx="9" fill="${c}" stroke="${ink}" stroke-width="3"/><path d="M-4 -9v8M3 -9v8" stroke="${ink}" stroke-width="2"/></g>`,
wistful:wistful?'<path d="M-58 -48Q-57 -38 -49 -37Q-57 -35 -58 -26Q-59 -35 -67 -37Q-59 -38 -58 -48" fill="#ffdc8d"/>':'<path d="M-54 -54Q-53 -43 -45 -42Q-53 -40 -54 -30Q-55 -41 -64 -42Q-55 -43 -54 -54" fill="#ffdc8d"/>',

thinking:'<g transform="translate(20 32) rotate(37)"><path d="M-4 -22L0 -34L4 -22V30H-4Z" fill="#ffcc50" stroke="#15142c" stroke-width="2"/><path d="M-4 22H4V30H-4Z" fill="#ec7787"/><circle cy="8" r="8" fill="#ffd6a5" stroke="#15142c" stroke-width="2"/></g>',
delight:'<path d="M48 -25l10 -9m-6 19l14 -3M-54 -20l-10 -7" stroke="#ffda90" stroke-width="4" stroke-linecap="round"/>',
relief:`<style>@media(prefers-reduced-motion:no-preference){.calPuff{animation:calBreath 1.2s ease-out both}.calDrop{animation:calSlide .9s ease-out both}@keyframes calBreath{0%{opacity:0;transform:translate(-4px,-2px) scale(.55)}55%{opacity:1;transform:translate(3px,1px)}100%{transform:none}}@keyframes calSlide{from{transform:translateY(-8px);opacity:0}to{transform:none;opacity:1}}}</style>
<g class="calDrop"><path d="M-46 -36Q-66 -12 -50 -10Q-36 -9 -46 -36Z" fill="#8fe9ff" stroke="${ink}" stroke-width="2"/><path d="M-52 -17l2 -5" stroke="white" stroke-width="3" stroke-linecap="round"/></g>
<g class="calPuff" stroke-linecap="round" stroke-linejoin="round"><path d="M16 18Q27 18 36 16C43 4 54 8 54 15C68 11 71 30 58 31C54 43 39 38 38 31Z" fill="#d6f5ff" stroke="#365471" stroke-width="2"/><path d="M34 22l10 -1m-7 4l8 2" fill="none" stroke="#83b8ce" stroke-width="2"/></g>`,
sheepish:scratch?`<g stroke="${ink}" stroke-width="2.7" stroke-linecap="round" fill="${c}"><path d="M51 -1Q43 0 40 -6L35 -15C32 -21 38 -24 42 -19L39 -24C37 -30 44 -31 47 -26L49 -23C48 -29 54 -30 57 -25Q65 -15 62 -5"/><path d="M42 -19L46 -13M49 -23L53 -17M-3 24v5M4 24v5" stroke-width="2"/><path d="M-46 -38Q-61 -17 -46 -17Q-32 -17 -46 -38" fill="#9ce7ff"/></g>`:`<g stroke="${ink}" stroke-width="3" stroke-linecap="round" fill="${c}"><path d="M37 31Q65 29 49 -6L56 -14Q78 28 44 42Z"/><rect x="37" y="-26" width="23" height="26" rx="10" transform="rotate(-22 48 -13)"/><path d="M42 -22l4 9m3 -12l4 9M-3 24v5M4 24v5" stroke-width="2"/></g><path d="M-46 -38Q-61 -17 -46 -17Q-32 -17 -46 -38" fill="#9ce7ff" stroke="${ink}" stroke-width="2"/>`
}[m]||''
const tuck=shy?'translate(0 11) scale(.82) ':''
return `<svg viewBox="-73 -73 146 146" aria-hidden="true"><g transform="${tuck}translate(0 ${bashful?5:0}) rotate(${tilt})">${body}${cheeks}${heart}<g transform="translate(0 ${shy?0:bashful?(i===3?-1:2):m==='smug'?-7:-4})">${eyes}<path d="${brow}" stroke="${ink}" stroke-width="4" fill="none"/></g><path d="${mouth}" fill="${m==='sheepish'?cream:'none'}" stroke="${ink}" stroke-width="${m==='smug'?4:3}" stroke-linecap="round"/>${hand}${prop}<path class="sweat" d="M48 -39q-15 22 0 21q14 0 0 -21" fill="#9ce7ff"/><g class="tool"${shy?' transform="translate(14 -2) rotate(-12 -41 37)"':''}><path d="M-34 51L-53 13" stroke="#c2c5de" stroke-width="8"/><path d="M-65 2Q-69 25 -50 20Q-33 13 -48 -2L-48 9L-57 12Z" fill="#c2c5de"/><circle cx="-41" cy="37" r="10" fill="${c}" stroke="${ink}" stroke-width="2"/></g></g></svg>`}
function speak(m,t){mood=m;$('host').className=m;$('host').innerHTML=face(choice,m)+'<div id="speech" aria-live="polite"><strong style="display:block;color:#fff;margin-bottom:3px">'+names[choice]+'</strong><span>'+esc(t)+'</span></div>'}
function studio(m,others=false){
const ids=others?[0,1,2]:[1,3,4]
const d=$('looks')
d.innerHTML='<div class="closebar"><b>Cal’s workshop</b><button>Close ×</button></div><p><button id="swap">'+(others?'Compare Cal’s looks':'See Pip and Dot')+'</button> · Tap a look to use it.</p><div class="crew">'+ids.map(i=>`<button class="${m}" aria-pressed="${choice===i}">${face(i,m)}<strong>${['Pip','Classic Cal','Dot','Radio Cal','Night Owl Cal'][i]}</strong><small>${['Solar flare','Original model','Orbital scout','Analog model','Default host'][i]}</small></button>`).join('')+'</div><nav>'+['Calm','Suspicious','Near collapse','Shy','Blushing','Smitten','Side-eye','Whispering','Winking','Thinking','Doubtful','Smug','Awestruck','Relieved','Exhausted','Delighted','Sheepish','Baffled','Intrigued','Envious','Embarrassed','Trying not to laugh','Touched','Wistful'].map((n,i)=>`<button aria-pressed="${m===moods[i]}">${n}</button>`).join('')+'</nav><p>'+['“Ten questions should do it.”','“Has that star always been there?”','“Can you hold the universe for a second? I need both hands.”','“Oh, you too?”','“Can I tell you something?”','“I drew a little heart in the margin. That’s new.”','“Between us, I never liked that question either.”','“Who writes these things? Actually, I know who.”','“They asked for my feedback. I picked ‘Skip.’”','“I’m writing this very lightly.”','“Are we sure we’re sure?”','“I knew that. In retrospect.”','“Oh. Look at that.”','“Phew. All 107 still here.”','“I was up all night considering both sides.”','“I love this part.”','“That was my thumb on the dial.”','“Wait. Where’s my eraser?”','“Hang on. Let me look closer.”','“How lovely to feel sure.”','“Did I say that out loud?”','“Both picked ‘one.’”','“It’s nice having company.”','“I wonder what mine would look like.”'][moods.indexOf(m)]+'</p>'
d.querySelector('button').onclick=()=>d.close()
d.querySelector('#swap').onclick=()=>studio(m,!others)
d.querySelectorAll('.crew button').forEach((b,k)=>b.onclick=()=>{const i=ids[k];choice=i;$('host').querySelector('svg').outerHTML=face(i,mood);$('speech').querySelector('strong').textContent=names[i];d.close()})
d.querySelectorAll('nav button').forEach((b,i)=>b.onclick=()=>{studio(moods[i],others);d.scrollTop=0})
if(!d.open)d.showModal()
}
$('studio').onclick=()=>studio(mood)
const xy=stars.map(s=>s.xy.map(x=>24+x*552)),sky=$('sky')
let seed=28,r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
sky.innerHTML=Array.from({length:530},()=>`<circle cx="${600*r()}" cy="${600*r()}" r="${r()+.28}" fill="#fff" opacity="${.12+r()*.38}"/>`).join('')+links.map(([a,b,t])=>`<line x1="${xy[a][0]}" y1="${xy[a][1]}" x2="${xy[b][0]}" y2="${xy[b][1]}" stroke="#a6cbfa" stroke-dasharray="${['none','2 5','8 6'][t]}"/>`).join('')+xy.map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="12" fill="#a1dfff" opacity=".1"/><circle r="4.4" fill="#f7f6ff"/></g>`).join('')+'<circle id="focusStar" r="14" fill="none" stroke="#ffcf83" stroke-width="2"/>'
const dots=sky.querySelectorAll('g'),edges=sky.querySelectorAll('line')
let current=stars.map(()=>1)
function clearPulse(){
$('replay')?.remove()
sky.querySelectorAll('.wave').forEach(e=>e.remove())
}
function pulse(delta){
sky.querySelectorAll('.wave').forEach(e=>e.remove())
dots.forEach((g,i)=>{
if(!delta[i])return
const ring=document.createElementNS('http://www.w3.org/2000/svg','circle')
ring.setAttribute('class','wave '+(delta[i]>0?'rise':'fall'))
ring.setAttribute('r','11')
ring.setAttribute('fill','none')
ring.setAttribute('stroke-width','2')
ring.setAttribute('stroke',delta[i]>0?'#ffda86':'#9ce2ff')
ring.style.animationDelay=(i%6)*42+'ms'
g.append(ring)
ring.addEventListener('animationend',()=>ring.remove(),{once:true})
})
}
function update(s){
clearPulse()
current=s
const levels=s.map(light)
dots.forEach((g,i)=>{let l=levels[i],a=g.firstChild,b=g.lastChild
b.setAttribute('r',l<16?Math.max(1.7,l*.22):4.4+(l-16)*.45)
b.setAttribute('fill',l>16?'#ffdb92':l<16?'#99a5c4':'#f7f6ff')
b.setAttribute('opacity',l<16?.27+l*.03:1)
a.setAttribute('r',l>16?15+(l-16):12);a.setAttribute('opacity',l<16?.02:l===16?.09:.23);a.setAttribute('fill',l>16?'#ffca72':'#9de6ff')})
edges.forEach((e,i)=>{let [a,b]=links[i],v=Math.min(levels[a],levels[b]);e.setAttribute('opacity',v<16?.09:v>16?.86:.32);e.setAttribute('stroke',v>16?'#ffda99':'#a6cbfa')})
entry(selected)}
const ordered=stars.map((_,i)=>i).sort((a,b)=>stars[a].name.localeCompare(stars[b].name))
function fullResults(matches,scores){
 if(!matches.length)return ''
 const ids=matches.map(j=>stars[j].id).join(',')
 const glow=encodeLight(stars.map(({id},j)=>({id,score:scores[j]})))
 const href='https://cosmology-quiz.com/#matches='+ids+'~'+glow+'~cal'
 return '<a class="go" style="display:inline-block;margin:8px 0 18px" target="_blank" rel="noopener noreferrer" href="'+esc(href)+'">See full results</a>'
}
function resultRow(j){
 return '<button class="match" data-j="'+j+'"><span><b>'+esc(stars[j].name)+'</b>'+esc(voices[stars[j].id])+'</span><i aria-hidden="true">✦</i></button>'
}
function syncResults(i){
 const list=$('results')
 if(!list)return
 const extra=$('exploring')
 const outside=i!=null&&!list.querySelector('button[data-j="'+i+'"]')
 if(outside&&extra.dataset.j!==String(i)){
  extra.innerHTML='<small>Exploring beyond your matches</small>'+resultRow(i)
  extra.dataset.j=String(i)
 }
 extra.hidden=!outside
 for(const row of $('turn').querySelectorAll('.match')){
  const active=+row.dataset.j===i
  row.setAttribute('aria-current',String(active))
  row.style.background=active?'#ffcf831a':''
  row.style.boxShadow=active?'inset 3px 0 var(--gold)':''
  row.style.paddingInline='12px'
  row.querySelector('i').textContent=active?'◎':'✦'
 }
}
function entry(i){
selected=i
syncResults(i)
$('focusStar').style.display=i==null?'none':''
if(i==null){
$('entry').innerHTML='<p>Tap a star to explore it.</p><select aria-label="Find a cosmology"><option value="">Browse all 107 cosmologies</option>'+ordered.map(j=>'<option value="'+j+'">'+esc(stars[j].name)+'</option>').join('')+'</select>'
$('entry').querySelector('select').onchange=e=>{if(e.target.value)entry(+e.target.value)}
return
}
let [x,y]=xy[i],s=stars[i];$('focusStar').setAttribute('cx',x);$('focusStar').setAttribute('cy',y)
$('entry').innerHTML=`<button id="read">${esc(s.name)} ↗</button><p>“${esc(voices[s.id])}”</p><select aria-label="Find a cosmology"><option value="">Tap a star or browse all 107 cosmologies</option>${ordered.map(j=>'<option value="'+j+'">'+esc(stars[j].name)+'</option>').join('')}</select>`
$('entry').querySelector('select').onchange=e=>{if(e.target.value)entry(+e.target.value)}
$('read').onclick=()=>openBook(i)}
sky.onclick=e=>{let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(sky.getScreenCTM().inverse()),d=35,j;xy.forEach(([x,y],i)=>{let a=Math.hypot(p.x-x,p.y-y);if(a<d){d=a;j=i}});if(j!=null)entry(j)}
let openBook=()=>{}
async function start(){
const {app,next,scores,sorted,react,change}=engine(await (await fetch('bank.json')).json())
openBook=reader($('book'),app.views,null,esc,[],undefined,true)
let turn=$('turn')
function describe([id,a,c,m]){let q=app.pool.get(id).forms[m];return '<b>'+esc(q.text)+'</b><br>'+esc(q.branches.get(a).label)}
$('historyBtn').onclick=()=>{
let d=$('log');d.innerHTML='<div class="closebar"><b>Our conversation</b><button>Close ×</button></div>'+path.map((step,i)=>'<p>'+describe(step)+'<span class="reply">'+esc(react(path.slice(0,i+1),path[i+1]?.[0])[1])+'</span><button>Revise from here ↗</button></p>').join('')+'<small>Revising an answer clears later questions, since those depend on it.</small>'
d.querySelector('button').onclick=()=>d.close();d.querySelectorAll('p button').forEach((b,i)=>b.onclick=()=>{d.close();revise(i)});d.showModal()}
function revise(i){let old=path[i];path=path.slice(0,i);draw(old[1].split('+'))}
function welcome(){
path=[];document.body.className='';$('historyBtn').hidden=true;selected=70;update(scores([]))
speak('','Can I guess what you believe about the universe in ten questions? I’ve brought a wrench.')
turn.innerHTML='<h1>107 cosmologies.<br><em>Which ones feel like home?</em></h1><p class="start">Explore a star, or answer ten questions and watch your constellation take shape.</p><button class="go">Ask away →</button>'
turn.querySelector('button').onclick=()=>{selected=null;draw()}
}
function draw(saved=[],animate=false){
document.body.className='play';$('historyBtn').hidden=!path.length
let s=scores(path),top=sorted(s),q=next(path)
update(s)
speak(...(path.length?react(path,q?.id):['','Take your time. I’ll keep score. Don’t worry, you can change your answers later if you change your mind.']))
scrollTo(0,0)
if(path.length){
const {delta,up,down,before,after}=change(path)
if([2,5].includes(path.length)&&up+down){
 const count=values=>values.filter(v=>v>1).length
 const old=count(before),now=count(after),note=document.createElement('div')
 note.className='scratch'
 note.innerHTML='Brighter than at the start &nbsp; '+(old!==now?'<s>'+old+'</s> &nbsp; '+old+(now>old?' + ':' − ')+Math.abs(now-old)+' = ':'')+'<b>'+now+'</b>'
 $('speech').append(note)
}
if(up+down){
 const replay=document.createElement('button')
 replay.type='button'
 replay.id='replay'
 replay.textContent='↻ Replay star changes'
 replay.setAttribute('aria-label','Replay how the last answer changed the stars')
 replay.style.cssText='margin:0 auto;min-height:40px;padding:0 10px'
 replay.onclick=()=>{
  sky.scrollIntoView({block:'nearest'})
  pulse(delta)
 }
 sky.after(replay)
 if(animate)pulse(delta)
}
}
if(!q){
document.body.className=''
let matches=top.filter((j,i)=>i<5||s[j]===s[top[4]])
turn.innerHTML='<small>YOUR CONSTELLATION</small><h2>'+ (matches.length?'Which feel like home?':'Still an open sky.')+'</h2><p>'+(matches.length?'These cosmologies have the strongest support from your answers. Tap a star or a name here to highlight both. Tap the name below the sky to read more.':'No cosmology finished above its starting score. Explore any star or revisit your answers.')+'</p>'+fullResults(matches,s)+'<div id="results">'+matches.map(resultRow).join('')+'</div><div id="exploring" hidden></div><nav><button id="back">← Back</button><button id="again">Start over</button></nav>'
syncResults(selected)
function selectResult(e){
 const row=e.target.closest('.match')
 if(!row)return
 entry(+row.dataset.j)
 $('space').scrollIntoView({block:'start'})
}
$('results').onclick=selectResult
$('exploring').onclick=selectResult
$('again').onclick=welcome;$('back').onclick=()=>revise(path.length-1);return}
let special=q.multi?['none','unsure','skip']:['unsure','skip'],options=[...q.options,...special.map(id=>({id,text:q.branches.get(id).label}))]
turn.innerHTML=`<div style="display:flex;align-items:center;gap:16px"><button type="button" id="back" style="min-height:38px;font-size:14px;color:var(--gold)">← Back</button><small>Question ${path.length+1} of 10</small></div><h2>${esc(q.text)}</h2>${q.multi?'<small>Pick as many as you like.</small>':''}${q.note?'<details><summary>A little context</summary>'+esc(q.note)+'</details>':''}<form>${options.map(o=>`<label><input type="${q.multi?'checkbox':'radio'}" name="answer" value="${o.id}" ${saved.includes(o.id)?'checked':''}>${esc(o.text)}</label>`).join('')}<nav style="justify-content:flex-end"><button disabled class="go">${path.length===9?'See my constellation':'Reply'} →</button></nav></form>`
$('back').onclick=()=>path.length?revise(path.length-1):welcome()
let form=turn.querySelector('form'),inputs=[...form.querySelectorAll('input')],draft=null
function preview(target){
if(target?.checked)for(let b of inputs)if(b!==target&&(special.includes(target.value)||special.includes(b.value)))b.checked=false
let ids=inputs.filter(b=>b.checked).map(b=>b.value)
draft=ids.length?app.record(path,q,app.answer(q.id,ids)):null
form.querySelector('.go').disabled=!draft
}
form.onchange=e=>preview(e.target);if(saved.length)preview()
form.onsubmit=e=>{e.preventDefault();if(draft){path=draft;draw([],true)}}
}
welcome()
if(location.hash&&moods.includes(location.hash.slice(1)))studio(location.hash.slice(1))
if(location.hash==='#calm')studio('')
if(location.hash==='#cal')studio('thinking')
if(location.hash==='#observers')studio('panic')
}
start().catch(e=>{console.error(e);$('speech').querySelector('span').textContent='The quiz couldn’t load. Please refresh.'})
