"use strict";
const $=id=>document.getElementById(id);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=$('effects'),ctx=canvas.getContext('2d');
let particles=[],rockets=[],frame=0,showTimers=[];
const palette=['#ffdc86','#ff6eb8','#ffb7e9','#91fff0','#b6a3ff','#83c9ff','#fffaff'];
function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}
resize();addEventListener('resize',resize);
function animate(){if(!frame&&!reduced)frame=requestAnimationFrame(tick)}
function sparkle(x,y,amount=45){
  if(reduced)return;
  for(let i=0;i<amount;i++){const a=Math.random()*Math.PI*2,s=2+Math.random()*9;
    particles.push({x,y,px:x,py:y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-2,color:palette[i%palette.length],life:45+Math.random()*50,max:100,size:2+Math.random()*4,kind:i%6===0?'heart':'confetti',a:Math.random()*6,spin:(Math.random()-.5)*.3})}
  animate()
}
function burst(x,y,theme=0){if(reduced)return;const col=palette[theme%palette.length],alt=palette[(theme+2)%palette.length];const count=72;
  for(let i=0;i<count;i++){const ang=i/count*Math.PI*2+(Math.random()-.5)*.07,s=2+Math.random()*5.8;
    particles.push({x,y,px:x,py:y,vx:Math.cos(ang)*s,vy:Math.sin(ang)*s,color:i%4?col:alt,life:38+Math.random()*44,max:82,size:1.4+Math.random()*1.4,kind:'firework',a:0,spin:0})}
  for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2;particles.push({x,y,px:x,py:y,vx:Math.cos(a)*(1+Math.random()*3),vy:Math.sin(a)*(1+Math.random()*3),color:'#fff6d8',life:20+Math.random()*40,max:60,size:1.2,kind:'firework',a:0,spin:0})}animate()
}
function launch(x,y,theme=Math.floor(Math.random()*palette.length)){if(reduced)return;rockets.push({x:Math.min(innerWidth-10,Math.max(10,x+(Math.random()-.5)*70)),y:innerHeight+12,tx:x,ty:y,theme});animate()}
function show(){if(reduced)return;showTimers.forEach(clearTimeout);showTimers=[];const positions=[[.17,.26],[.74,.23],[.47,.36],[.86,.45],[.29,.48],[.52,.16],[.11,.5],[.67,.55]];positions.forEach(([x,y],i)=>showTimers.push(setTimeout(()=>launch(innerWidth*x,innerHeight*y,i),i*270)))}
function tick(){
  ctx.clearRect(0,0,innerWidth,innerHeight);
  for(let i=rockets.length-1;i>=0;i--){let r=rockets[i],dx=r.tx-r.x,dy=r.ty-r.y,d=Math.hypot(dx,dy);
    if(d<15){rockets.splice(i,1);burst(r.tx,r.ty,r.theme);continue}
    const nx=r.x+dx/d*15,ny=r.y+dy/d*15;ctx.strokeStyle=palette[r.theme];ctx.lineWidth=2.5;ctx.shadowBlur=12;ctx.shadowColor=palette[r.theme];ctx.beginPath();ctx.moveTo(r.x,r.y+15);ctx.lineTo(nx,ny);ctx.stroke();ctx.shadowBlur=0;r.x=nx;r.y=ny;
  }
  particles=particles.filter(p=>p.life-->0&&p.y<innerHeight+80);
  if(particles.length>1700)particles=particles.slice(-1700);
  for(const p of particles){p.px=p.x;p.py=p.y;p.x+=p.vx;p.y+=p.vy;p.vy+=p.kind==='firework'?.045:.15;p.vx*=p.kind==='firework'?.985:.99;p.vy*=p.kind==='firework'?.987:1;p.a+=p.spin;ctx.save();ctx.globalAlpha=Math.min(1,p.life/25);ctx.fillStyle=p.color;
    if(p.kind==='firework'){ctx.strokeStyle=p.color;ctx.lineWidth=p.size;ctx.shadowColor=p.color;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(p.px-p.vx*1.4,p.py-p.vy*1.4);ctx.lineTo(p.x,p.y);ctx.stroke()}
    else{ctx.translate(p.x,p.y);ctx.rotate(p.a);if(p.kind==='heart'){ctx.font=p.size*3+'px sans-serif';ctx.fillText('♥',-p.size/2,0)}else ctx.fillRect(-p.size,0,p.size*2,p.size)}ctx.restore()
  }
  if(particles.length||rockets.length)frame=requestAnimationFrame(tick);else{frame=0;ctx.clearRect(0,0,innerWidth,innerHeight)}
}
function effectFrom(el,n=45){const r=el.getBoundingClientRect();sparkle(r.left+r.width/2,r.top+r.height/2,n)}
// Initialize the game controls for each chapter as its view is opened.
let pageCleanup=[];
function cleanupPage(){pageCleanup.forEach(fn=>fn());pageCleanup=[];showTimers.forEach(clearTimeout);showTimers=[]}
function setupPage(){
// Keep the active chapter visible in the horizontally scrollable mobile navigation.
const current=document.querySelector('.chapter.active');if(current){const nav=current.parentElement;nav.scrollLeft=Math.max(0,current.offsetLeft-nav.offsetLeft-(nav.clientWidth-current.offsetWidth)/2)}
// Star catch: eight generous, keyboard-accessible targets.
if($('star-game')){
 const notes=['May happiness always find you.','May your smile brighten your own days, too.','May your wishes turn into beautiful realities.','May Allah bless you with peace and good health.','May every new day bring a reason to smile.','May you find the courage to follow your dreams.','May you feel deeply loved and appreciated.','May your next chapter be full of blessings.'];
 const stars=[...document.querySelectorAll('.catch-star')];const caught=new Set();
 function update(){ $('star-count').innerHTML=caught.size+' <small>/ 8</small>';$('star-meter').style.width=caught.size/8*100+'%';$('star-status').textContent=caught.size===8?'The constellation is complete! ♡':caught.size+' of 8 stars collected';$('star-feedback').textContent=caught.size===8?'You collected all eight birthday stars! Every wish is yours.':'Find all 8 stars to complete the constellation.'}
 for(const star of stars)star.addEventListener('click',()=>{const id=+star.dataset.wish;if(caught.has(id)){ $('star-message').textContent=notes[id];return }caught.add(id);star.classList.add('caught');star.textContent='✓';star.setAttribute('aria-label','Read wish '+(id+1)+' again');$('star-icon').textContent='✦';$('star-message').textContent=notes[id];effectFrom(star,33);update();if(caught.size===8)show()});
 $('stars-reset').addEventListener('click',()=>{caught.clear();stars.forEach((s,i)=>{s.classList.remove('caught');s.textContent=i===1||i===4||i===6?'✧':'✦';s.setAttribute('aria-label','Catch star '+(i+1))});$('star-message').textContent='The sky is waiting for you...';$('star-icon').textContent='✧';update();$('star-status').textContent='Choose any star to begin'});
}
// Memory Match, with randomized six pairs and safe mismatch timing.
if($('memory-board')){
 const faces=['🎂','💝','🌟','🌸','🎈','🌙'],board=$('memory-board');let selected=[],pairs=0,moves=0,locked=false,mismatchTimer=0;
 function ui(){$('pair-count').innerHTML=pairs+' <small>/ 6</small>';$('move-count').textContent=moves}
 function reveal(button){button.classList.add('flipped');button.querySelector('.tile-face').textContent=button.dataset.face;button.setAttribute('aria-label','Revealed '+button.dataset.face+' card, position '+button.dataset.pos)}
 function hide(button){button.classList.remove('flipped');button.querySelector('.tile-face').textContent='✦';button.setAttribute('aria-label','Flip hidden card '+button.dataset.pos)}
 function clickTile(button){
   if(locked||button.classList.contains('matched')||selected.includes(button))return;
   reveal(button);selected.push(button);
   if(selected.length===1){$('memory-status').textContent='Now find its matching card.';return}
   moves++;ui();const [a,b]=selected;
   if(a.dataset.face===b.dataset.face){
     pairs++;[a,b].forEach(t=>{t.classList.add('matched');t.disabled=true;t.setAttribute('aria-label','Matched '+t.dataset.face+' card')});effectFrom(b,35);selected=[];ui();
     if(pairs===6){$('memory-status').textContent='You found every pair! You made the little moments shine. ♡';show()}else $('memory-status').textContent='A perfect pair! Keep going.'
   }else{locked=true;$('memory-status').textContent='Not quite — try another pair.';mismatchTimer=setTimeout(()=>{hide(a);hide(b);selected=[];locked=false;$('memory-status').textContent='Choose another card.'},850)}
 }
 pageCleanup.push(()=>clearTimeout(mismatchTimer));
 function start(){clearTimeout(mismatchTimer);selected=[];pairs=0;moves=0;locked=false;const deck=[...faces,...faces];for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}board.replaceChildren();deck.forEach((face,i)=>{const b=document.createElement('button');b.type='button';b.className='memory-tile';b.dataset.face=face;b.dataset.pos=i+1;b.setAttribute('aria-label','Flip hidden card '+(i+1));const inner=document.createElement('span');inner.className='tile-face';inner.textContent='✦';b.append(inner);b.addEventListener('click',()=>clickTile(b));board.append(b)});ui();$('memory-status').textContent='Choose a card to reveal its surprise.'}
 $('memory-reset').addEventListener('click',start);start()
}
// Balloon messages, each unique.
if($('balloon-board')){
 const word=['Joy','Success','Peace','Love','Hope','Dreams'];
 const notes=['May you laugh so much that your cheeks hurt, and smile for no reason at all.','May the year ahead bring every success you’ve worked and prayed for.','May your heart always find rest, even when life feels busy.','May you be surrounded by people who understand and appreciate you.','May you always see the little beautiful things waiting for you.','May your wildest dreams become memories you treasure.'];
 const balloons=[...document.querySelectorAll('.balloon-wrap')],popped=new Set();
 function update(){$('balloon-count').innerHTML=popped.size+' <small>/ 6</small>';$('balloon-meter').style.width=popped.size/6*100+'%';$('balloon-feedback').textContent=popped.size===6?'Six wishes, all for you! ♡':'There is magic in each little balloon.'}
 for(const b of balloons)b.addEventListener('click',()=>{const i=+b.dataset.balloon;$('balloon-word').textContent=word[i]+' is yours. ♡';$('balloon-message').textContent=notes[i];if(popped.has(i))return;effectFrom(b,55);popped.add(i);b.classList.add('popped');b.querySelector('.balloon-reveal').hidden=false;b.setAttribute('aria-label','Read '+word[i]+' wish again');update();if(popped.size===6)show()});
 $('balloons-reset').addEventListener('click',()=>{popped.clear();for(const b of balloons){b.classList.remove('popped');b.querySelector('.balloon-reveal').hidden=true;b.setAttribute('aria-label','Pop balloon '+(+b.dataset.balloon+1))}$('balloon-word').textContent='A little surprise awaits...';$('balloon-message').textContent='Pop a balloon to reveal a message.';update()})
}
if($('blow-candles')){
 $('blow-candles').addEventListener('click',()=>{$('cake-visual').classList.add('out');$('cake-visual').setAttribute('aria-label','Birthday cake with all candles blown out');$('blow-candles').disabled=true;$('blow-candles').textContent='Wish made! ♡';$('candle-result').textContent='May it come true, InshaAllah!';$('relight-candles').hidden=false;show();$('firework-status').textContent='Happy Birthday, Nittasha!'})
 $('relight-candles').addEventListener('click',()=>{$('cake-visual').classList.remove('out');$('cake-visual').setAttribute('aria-label','Birthday cake with three lit candles');$('blow-candles').disabled=false;$('blow-candles').textContent='Blow out the candles ♡';$('candle-result').textContent='Keep it close to your heart.';$('relight-candles').hidden=true})
 $('firework-sky').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();const x=e.detail?e.clientX:r.left+r.width/2,y=e.detail?e.clientY:r.top+r.height/2;launch(x,y);$('firework-status').textContent='Your sky is sparkling! ✦'})
 $('launch-show').addEventListener('click',()=>{show();$('firework-status').textContent='A birthday celebration under the stars! ✦'})
}
if($('open-final')){
 $('open-final').addEventListener('click',()=>{$('open-final').setAttribute('aria-expanded','true');$('open-final').hidden=true;$('final-letter').hidden=false;show();const heading=$('final-letter').querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true})})
 $('final-fireworks').addEventListener('click',()=>{show();sparkle(innerWidth/2,innerHeight/3,100)})
}

}

// The soundtrack remains mounted while chapter views change. Playback is
// requested synchronously from the first genuine visitor click.
const birthdayMusic=$('birthday-music'),musicToggle=$('music-toggle');
let soundtrackStarted=false, musicEnabled=false;
birthdayMusic.volume=.38;
function syncMusic(){
 const playing=musicEnabled&&!birthdayMusic.paused;
 $('music-label').textContent=playing?'Music on':'Music off';
 $('music-icon').textContent=playing?'♫':'♪';
 musicToggle.setAttribute('aria-pressed',String(playing));
 musicToggle.setAttribute('aria-label',playing?'Pause birthday music':'Play birthday music');
 musicToggle.classList.toggle('playing',playing);
}
function startMusic(){
 soundtrackStarted=true;
 musicEnabled=true;
 const request=birthdayMusic.play();
 if(request&&typeof request.then==='function')request.then(syncMusic).catch(()=>{musicEnabled=false;soundtrackStarted=false;syncMusic()});
 syncMusic();
}
function stopMusic(){musicEnabled=false;birthdayMusic.pause();syncMusic()}
musicToggle.addEventListener('click',()=>{if(musicEnabled&&!birthdayMusic.paused)stopMusic();else startMusic()});
birthdayMusic.addEventListener('play',syncMusic);
birthdayMusic.addEventListener('pause',syncMusic);
document.addEventListener('click',event=>{
 if(!soundtrackStarted&&!event.target.closest('#music-toggle'))startMusic()
},true);

// Keep six distinct chapter views and working browser history without
// destroying the audio element. Embedded content works from a file:// ZIP
// just as well as it does on a website; no fetch or server is required.
const chapters=window.BIRTHDAY_CHAPTERS;
const chapterKeys=['index.html','stars.html','memory.html','balloons.html','fireworks.html','wish.html'];
const initialChapter=chapterKeys[Number(document.body.dataset.stage)]||'index.html';
let activeChapter=initialChapter;
function getChapter(){
 const raw=location.hash.slice(1);
 const name=raw==='welcome'?'index.html':raw+'.html';
 return chapters[name]?name:initialChapter;
}
function routeChapter(name,updateHistory=true){
 if(!chapters[name]||name===activeChapter)return;
 cleanupPage();
 const page=chapters[name];
 document.title=page.title;
 document.body.className=page.bodyClass;
 document.body.dataset.stage=page.stage;
 document.querySelector('.site-header').outerHTML=page.header;
 document.querySelector('main').outerHTML=page.main;
 activeChapter=name;
 setupPage();
 if(updateHistory){
  const hash='#'+(name==='index.html'?'welcome':name.replace('.html',''));
  try{history.pushState({chapter:name},'',hash)}catch(_){location.hash=hash}
 }
 window.scrollTo({top:0,behavior:'instant'});
}
document.addEventListener('click',event=>{
 if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 const link=event.target.closest('a[href]');
 if(!link||link.target==='_blank'||link.hasAttribute('download'))return;
 const target=link.getAttribute('href');
 if(!chapterKeys.includes(target))return;
 event.preventDefault();
 routeChapter(target);
});
window.addEventListener('popstate',()=>routeChapter(getChapter(),false));
window.addEventListener('hashchange',()=>routeChapter(getChapter(),false));
setupPage();
routeChapter(getChapter(),false);
syncMusic();
