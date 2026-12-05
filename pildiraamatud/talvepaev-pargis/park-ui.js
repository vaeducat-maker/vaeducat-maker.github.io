const parkUI=(()=>{
 const clock=document.getElementById('elapsed'), win=document.getElementById('victory'), panel=document.getElementById('sharePanel');
 const sounds=[...document.querySelectorAll('[data-sound]')];
 let elapsed=0, activeSince=null, muted=false, audio, bus, noticeTimer;
 const winNotes=new Set();
 function stopWin(){for(const note of winNotes){try{note.stop()}catch{}}winNotes.clear();}
 try{muted=localStorage.getItem('edukass-talvepaev-muted')==='1'}catch{}
 function soundButtons(){
  sounds.forEach(btn=>{
   btn.textContent=muted?'🔇':'🔊';const label=muted?'Lülita heli sisse':'Lülita heli välja';
   btn.title=label;btn.setAttribute('aria-label',label);
  });
 }
 function play(kind){
  if(muted)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   if(!audio){audio=new Audio();bus=audio.createGain();bus.gain.value=1;bus.connect(audio.destination);}
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const notes={tap:[[510,0,.065,.044]],ok:[[640,0,.09,.052],[810,.07,.12,.044]],wrong:[[330,0,.10,.040]],win:[[523,0,.19,.042],[659,.16,.19,.044],[784,.32,.22,.043],[659,.56,.14,.037],[784,1.08,.24,.046],[988,1.29,.21,.043],[1046,1.56,.45,.048],[784,1.56,.48,.025],[1318,2.1,.38,.034]]}[kind];
   for(const [hz,offset,duration,volume] of notes){
    const t=audio.currentTime+offset+.008, o=audio.createOscillator(), g=audio.createGain();
    o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(volume,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
    o.connect(g);g.connect(bus);if(kind==='win'){winNotes.add(o);o.onended=()=>winNotes.delete(o);}o.start(t);o.stop(t+duration+.01);
   }
  }catch{}
 }
 for(const btn of sounds)btn.addEventListener('click',()=>{
  muted=!muted;
  try{localStorage.setItem('edukass-talvepaev-muted',muted?'1':'0')}catch{}
  if(bus)bus.gain.setTargetAtTime(muted?0:1,audio.currentTime,.015);
  soundButtons();if(!muted)play('tap');
 });
 soundButtons();
 function duration(){
  const s=Math.floor((elapsed+(activeSince===null?0:performance.now()-activeSince))/1000);
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
 }
 function refresh(){clock.textContent=duration();}
 function runClock(run){
  if(run&&activeSince===null)activeSince=performance.now();
  if(!run&&activeSince!==null){elapsed+=performance.now()-activeSince;activeSince=null;}
  refresh();
 }
 function resetClock(){elapsed=0;activeSince=null;refresh();}
 setInterval(()=>{if(activeSince!==null)refresh();},200);
 const film=document.getElementById('winterFilm');
 function drawFireworks(){
  const host=document.getElementById('fireworks');
  host.replaceChildren();
  const palette=['#ffe289','#def4ff','#f0a8e7','#86f4d0','#ff956e'];
  for(const [j,[x,y,delay]] of [[22,33,.52],[79,28,1.16],[50,24,1.85],[12,57,2.38],[85,55,2.72],[39,37,3.16],[64,33,3.36]].entries()){
   for(let i=0;i<13;i++){
    const a=2*Math.PI*i/13, r=i%2?54:81;
    const spark=document.createElement('span');spark.className='spark';
    Object.entries({'--ax':x+'%','--ay':y+'%','--dx':Math.cos(a)*r+'px','--dy':Math.sin(a)*r+'px','--delay':delay+'s','--spark':palette[(i+j)%palette.length],'--size':(i%3===0?8:5)+'px'}).forEach(([k,v])=>spark.style.setProperty(k,v));
    host.append(spark);
   }
  }
  for(let i=0;i<11;i++){
   const flake=document.createElement('span');flake.className='film-flake';flake.textContent='❄';
   flake.style.setProperty('--fx',(9+(i*29)%82)+'%');flake.style.setProperty('--fd',(1.1+(i%6)*.22)+'s');host.append(flake);
  }
 }
 function startFilm(){
  stopWin();film.classList.remove('is-playing');drawFireworks();
  void film.offsetWidth;
  film.classList.add('is-playing');play('win');
 }
 function celebrate(){
  runClock(false);document.getElementById('finalTime').textContent=duration();
  if(!win.open)win.showModal();
  startFilm();
 }
 document.getElementById('replayFilm').addEventListener('click',startFilm);
 document.getElementById('showFilm').addEventListener('click',celebrate);
 win.addEventListener('close',()=>{stopWin();film.classList.remove('is-playing');});
 document.getElementById('viewPark').addEventListener('click',()=>{play('tap');win.close();});
 document.getElementById('again').addEventListener('click',()=>{win.close();document.getElementById('restart').click();});
 function copied(btn){
  const n=btn.closest('dialog')?.querySelector('[data-share-feedback]')||document.getElementById('shareNotice');
  n.textContent='Link kopeeritud';n.hidden=false;
  clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{n.hidden=true;},2200);
 }
 async function share(event){
  const btn=event.currentTarget, url=new URL(location.pathname,location.origin).href;
  play('tap');
  if(typeof navigator.share==='function'){
   try{await navigator.share({title:'Talvepäev pargis',url});return;}catch(err){if(err?.name==='AbortError')return;}
  }
  try{await navigator.clipboard.writeText(url);copied(btn);return;}catch{}
  const field=document.getElementById('shareLink');field.value=url;panel.showModal();field.focus();field.select();
 }
 document.querySelectorAll('[data-share]').forEach(btn=>btn.addEventListener('click',share));
 document.getElementById('closeShare').addEventListener('click',()=>panel.close());
 return {play,runClock,resetClock,celebrate};
})();
