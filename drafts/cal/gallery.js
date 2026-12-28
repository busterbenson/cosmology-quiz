const designs=[
['Eye contact','#ff603b','#221524','#221524','What do you think is going on here?','I mean, <em>here</em> here. The whole universe.','Take the quiz','A curious little observer follows your pointer.'],
['Night sky','#080e22','#fff4e4','#ffdb87','What universe do you live in?','10 questions. 107 worldviews. Where do you land?','Find my stars','The original constellation takes over the page.'],
['Field guide','#f3f1dc','#193e31','#193e31','A field guide to the universe you live in.','I collected 107 ways of making sense of all this. Which ones sound like you?','Take the quiz','A naturalist’s collection of possible worlds.'],
['Dinner party','#fff7ee','#272232','#6333cb','Wanna compare universes?','Take the quiz. Then ask someone you know really well.','I’ll go first','An invitation to play with someone else.'],
['Big type','#e4ff43','#161718','#161718','Why is there anything?','And 9 other small questions.','Let’s play','A poster you can answer. Change the opening question.'],
['Event horizon','#20152b','#fff6e4','#ffce93','How big is your “we”?','You and me? All living things? Everything?','Take the quiz','A landscape puts a small question on a cosmic scale.'],
['A note from Buster','#fbf8ee','#202462','#2333c2','Hey,','Can I guess what you believe about the universe in 10 questions?<br><br>Wanna try?<br><br>— Buster','Ask away','A personal invitation, with a doodle in the margin.'],
['Try one on','#f5cce0','#351939','#351939','What if the universe is awake?','Try on a belief. See how it fits.','Take the quiz','Browse speculative questions before committing to ten.'],
['The crowd','#97dbf9','#102545','#102545','107 ways to see it.','Which ones have you been walking around with?','Take the quiz','A crowd of very different observers, all looking at you.'],
['Signal','#071d19','#bbffd6','#bfff70','Hello, universe.','Can you hear me?','Take the quiz','A tiny conversation with the universe. Send a signal.'],
['A little experiment','#eddfff','#261b3c','#432483','Does the universe have a favorite color?','A warm-up question.','Take the quiz','An unscored warm-up gives the page its color.'],
['Other worlds','#192266','#ffdabe','#ff957e','Where do your beliefs overlap?','How many different things can you believe at once?','Find out','Layered orbits make room for more than one answer.']
];
let saved=[];try{saved=JSON.parse(localStorage.cosmicPicks||'[]')}catch{}
let phone=false,only=false,idx=-1,variant=0,scrollPos=0;
const url='https://cosmology-quiz.com/',link=(t,h='')=>'<a target="_blank" rel="noopener" href="'+url+h+'">'+t+'</a>',num=i=>String(i+1).padStart(2,'0'),fav=i=>'<button class="fav" aria-label="Favorite '+designs[i][0]+'" aria-pressed="'+saved.includes(i)+'" onclick="favorite('+i+')">'+(saved.includes(i)?'♥':'♡')+'</button>';
function page(i){let [name,bg,fg,ac,h,p,b]=designs[i],extra='',after='',v=variant;
if(i===4){h=[h,'What is time?','Are we alone?'][v%3];after='<button class="switch" onclick="change()">Another question</button>'}
if(i===7){h=[h,'What if time goes both ways?','What if everything is made of mind?','What if we’re all one thing?'][v%4];extra='<button class="switch" onclick="change()">Try another belief</button><br>'}
if(i===9){p=['Can you hear me?','Oh good. You’re here.','I’ve got 10 questions for you.'][Math.min(2,v)];if(v<2)extra='<button class="switch" onclick="change()">'+(v?'Hi. What’s up?':'Loud and clear')+'</button><br>'}
if(i===10){bg=[bg,'#ffb691','#aaddff','#ceee98','#eddfff'][v];if(v)p=['','I had a feeling about orange.','I was hoping you’d say blue.','Even the plants agree.','Fair. Let’s ask something easier.'][v];else extra='<div class="choices">'+['Orange','Blue','Green','Ask it'].map((x,j)=>'<button onclick="change('+(j+1)+')">'+x+'</button>').join('')+'</div>'}
if(i===1)extra='<button class="switch" onclick="change()">'+['Poetic Naturalism','Idealism','Panpsychism','Physicalism'][v%4]+' ✧</button><br>';
return '<div class="stage"><div class="page c'+i+'" style="background:'+bg+';color:'+fg+';--accent:'+ac+';--ink:'+bg+'"><canvas aria-hidden="true"></canvas><div class="top"><b>Cosmology Quiz</b>'+link('Compare worldviews','#atlas')+'</div><div class="intro '+([1,3,5,8,10].includes(i)?'center':'')+'"><h1>'+h+'</h1><p>'+p+'</p>'+extra+((i===10&&!v)?'':'<a class="cta" target="_blank" rel="noopener" href="'+url+'">'+b+'</a>')+(after?' &nbsp; '+after:'')+'</div><div class="bottom"><span>By Buster Benson</span><span>'+(i===1?'':i===8?'10 questions':i===4?'107 worldviews':'10 questions · 107 worldviews')+'</span></div></div></div>'}
function change(v){variant=v||variant+1;show()}
function favorite(i){saved=saved.includes(i)?saved.filter(j=>j!==i):[...saved,i];try{localStorage.cosmicPicks=JSON.stringify(saved)}catch{}if(!saved.length)only=false;show()}
function enter(i){if(idx<0)scrollPos=scrollY;idx=i;variant=0;show();scrollTo(0,idx<0?scrollPos:0)}
function step(n){let list=designs.map((_,i)=>i).filter(i=>!only||saved.includes(i));enter(list[(list.indexOf(idx)+n+list.length)%list.length])}
function show(){
if(idx<0){bar.innerHTML='<strong>Cosmology Quiz / 12 homepages</strong><nav><a href="round2.html">Round 2 ↗</a> <button onclick="only=!only;show()" '+(!saved.length?'disabled':'')+'>'+(only?'Show all':'Favorites · '+saved.length)+'</button></nav>';
main.innerHTML='<div id="grid">'+designs.map(([n],i)=>only&&!saved.includes(i)?'':'<div class="tile" data-i="'+i+'"><div inert>'+page(i)+'</div><button class="open" aria-label="Open '+n+'" onclick="enter('+i+')"></button><div class="cap"><b><span>'+num(i)+'</span>'+n+'</b>'+fav(i)+'</div></div>').join('')+'</div>'}
else{bar.innerHTML='<nav><button onclick="enter(-1)">All designs</button><strong>'+num(idx)+' / '+designs[idx][0]+'</strong></nav><nav><button class="device" onclick="phone=!phone;show()">'+(phone?'Desktop':'Phone')+'</button>'+fav(idx)+'<button onclick="step(-1)">Prev</button><button onclick="step(1)">Next</button></nav>';
main.innerHTML='<div id="single" class="'+(phone?'phone':'')+'" data-i="'+idx+'">'+page(idx)+'<div class="note"><span>'+designs[idx][7]+'</span><small>Quiz links open the live homepage.</small></div></div>'}
paint()}
function paint(){document.querySelectorAll('canvas').forEach(c=>draw(c,+c.closest('[data-i]').dataset.i,variant))}
window.onresize=paint;window.onkeydown=e=>{if(idx<0)return;if(e.key==='Escape')enter(-1);if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
show()
