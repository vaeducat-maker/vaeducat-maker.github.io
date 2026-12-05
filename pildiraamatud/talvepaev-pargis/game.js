const byId=id=>document.getElementById(id);
const stage=byId('stage'), status=byId('status'), progress=byId('progress'), restart=byId('restart'), toggle=byId('toggleWords'), full=byId('full'), current=byId('current'), caption=byId('caption');
const elapsed=byId('elapsed'), cover=byId('cover'), play=byId('play');
const intro=byId('intro'), book=byId('wordBook'), cards=byId('cards');
const order=['ämber',...WORDS.filter(w=>w!=='ämber')];
const ns='http://www.w3.org/2000/svg', found=new Set(), targets=[], missesByWord=new Map();
let queue=order.slice(), missed=[], review=false, lock=false, timer=0, flash=null, stamp=null, verdict=null, started=false, mode=null;
function svg(tag,attrs={},parent){
 const el=document.createElementNS(ns,tag);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 parent?.append(el);return el;
}
for(const word of STACK)REGIONS[word].forEach((shape,i)=>{
 const el=svg('path',{d:shape,class:'target','data-word':word,role:'button','aria-label':word},stage);
 el.addEventListener('click',e=>pick(word,el,e));
 el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pick(word,el,e)}});
 targets.push([el,i]);
});
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)');
const exploreWords=[['koer',0],['kelk',0],['lumememm',0],['pink',2],['ämber',0],['müts',0]];
const stageGlow=makeGlow(stage);
byId('coverSledShape').setAttribute('d',REGIONS.kelk[0]);
function startCoverDemo(){
 if(!cover.hidden)cover.classList.add('demo-ready');
}
if(document.readyState==='complete')startCoverDemo();
else window.addEventListener('load',startCoverDemo,{once:true});
let hasPicked=false, glowMode=null, glowTimer=0, glowIndex=0;
function makeGlow(surface){
 const layer=svg('g',{class:'explore-glow','aria-hidden':'true',hidden:''},surface);
 return {layer,halo:svg('path',{class:'glow-halo'},layer),edge:svg('path',{class:'glow-edge'},layer)};
}
function updateGlow(){
 const next=document.hidden||quietMotion.matches||!cover.hidden?null:
  !book.open&&!lock&&review?'board':
  !book.open&&!lock&&started&&queue.length&&!hasPicked?'start':null;
 if(next===glowMode)return;
 clearTimeout(glowTimer);
 {
  const {layer}=stageGlow;
  layer.setAttribute('hidden','');layer.classList.remove('is-lit');layer.removeAttribute('data-glow-word');
 }
 glowMode=next;glowIndex=0;
 if(!next)return;
 const cue=stageGlow;
 const allowed=next==='start'?exploreWords.filter(([word])=>word!==queue[0]):exploreWords;
 function cycle(){
  const [word,index]=allowed[glowIndex++%allowed.length];
  cue.layer.classList.remove('is-lit');
  cue.halo.setAttribute('d',REGIONS[word][index]);cue.edge.setAttribute('d',REGIONS[word][index]);
  cue.layer.setAttribute('data-glow-word',word);
  cue.layer.removeAttribute('hidden');
  // Restart the fade on the new outline without changing any hit region.
  cue.layer.getBoundingClientRect();
  cue.layer.classList.add('is-lit');
  glowTimer=setTimeout(cycle,2450);
 }
 glowTimer=setTimeout(cycle,350);
}
quietMotion.addEventListener('change',updateGlow);
function draw(){
 updateGlow();
 const active=queue[0];
 elapsed.hidden=!started||review;
 parkUI.runClock(started&&!review&&!book.open&&!document.hidden&&found.size<order.length);
 progress.textContent=found.size+' / '+order.length;progress.hidden=review;
 caption.textContent=!started?'Vaata pilte ja jäta sõnad meelde.':active?'Leia pildilt:':'❄ Tubli!';
 current.textContent=active||'';
 current.hidden=!started||!active;
 intro.hidden=started;byId('showFilm').hidden=!!active||!started;toggle.disabled=!started||lock;
 restart.disabled=lock||review||!started||(!missesByWord.size&&!found.size);
 toggle.textContent=review?'Näita sõna':'Peida sõna';toggle.setAttribute('aria-expanded',String(!review));
 for(const [el,i] of targets){el.classList.toggle('found',!review&&el===flash&&verdict==='ok');el.classList.toggle('wrong',!review&&el===flash&&verdict==='wrong');el.tabIndex=!started||review||i||!active?-1:0;el.setAttribute('aria-disabled',String(!started||review||!active||lock));}
}
function report(text){status.textContent=text;}
function clearFlash(){clearTimeout(timer);lock=false;flash=null;verdict=null;stamp?.remove();stamp=null;}
function effect(el,event,ok){
 const box=el.getBBox();
 let at={x:box.x+box.width/2,y:box.y+box.height/2};
 if(event.type==='click'&&event.detail&&Number.isFinite(event.clientX)&&Number.isFinite(event.clientY)){
  const matrix=stage.getScreenCTM(), pt=stage.createSVGPoint();
  pt.x=event.clientX;pt.y=event.clientY;
  if(matrix)at=pt.matrixTransform(matrix.inverse());
 }
 const x=Math.max(66,Math.min(1056,at.x)), y=Math.max(66,Math.min(1336,at.y));
 stamp=svg('g',{class:'stamp '+(ok?'ok':'wrong'),transform:'translate('+x+' '+y+')','aria-hidden':'true'},stage);
 svg('circle',{r:59},stamp);
 svg('path',{class:'mark',d:ok?'M-26 0 L-8 19 L29 -21':'M-20 -20 L20 20 M20 -20 L-20 20'},stamp);
 if(ok)[[-104,-34],[-65,-99],[46,-105],[103,-42],[106,62],[-80,84]].forEach(([dx,dy],i)=>{
  const flake=svg('text',{class:'flake',style:'--x:'+dx+'px;--y:'+dy+'px;animation-delay:'+i*25+'ms'},stamp);flake.textContent='❄';
 });
}
function pick(word,el,event){
 if(!started||review||lock||book.open||!queue.length)return;
 hasPicked=true;
 const asked=queue[0],ok=word===asked;
 parkUI.play(ok?'ok':'wrong');
 if(ok){found.add(asked);report(found.size===order.length?'Tubli! Leidsid kõik sõnad!':'Õige: '+asked+'!')}
 let needsReview=false;
 if(!ok){
  missed.push(asked);
  const count=(missesByWord.get(asked)||0)+1;
  missesByWord.set(asked,count);
  // A word can only be missed once per pass: misses go into the next pass.
  needsReview=count%2===0;
  report(needsReview?'Ei sobi. Vaata sõna pilti.':'Ei sobi.');
 }
 lock=true;flash=el;verdict=ok?'ok':'wrong';effect(el,event,ok);draw();
 timer=setTimeout(()=>{
  queue.shift();
  if(!queue.length&&missed.length){queue=missed;missed=[];}
  clearFlash();draw();
  if(found.size===order.length)parkUI.celebrate();
  else if(needsReview)openBook('review',asked);
 },ok?900:1050);
}
restart.addEventListener('click',()=>{parkUI.play('tap');parkUI.resetClock();clearFlash();found.clear();missesByWord.clear();queue=order.slice();missed=[];started=false;hasPicked=false;report('');draw();openBook('study')});
function setReview(next){
 if(lock)return;
 clearFlash();review=next;document.body.classList.toggle('review',review);if(next)report('');draw();
}
toggle.addEventListener('click',()=>setReview(!review));
function makeCard(word){
 const figure=document.createElement('figure');figure.className='vocab';
 // The picture dictionary uses its own sheet of whole drawings, never the game scene.
 const box=CARD_VIEWS[word], [x,y,width,height]=box;
 const art=svg('svg',{viewBox:box.join(' '),'aria-hidden':'true',overflow:'hidden'},figure);
 const id='art-'+order.indexOf(word);
 const clip=svg('clipPath',{id},svg('defs',{},art));
 svg('rect',{x,y,width,height},clip);
 svg('image',{href:'sonapildid.webp',width:CARD_SHEET_WIDTH,height:CARD_SHEET_HEIGHT,'clip-path':'url(#'+id+')'},art);
 const label=document.createElement('figcaption');label.textContent=word;figure.append(label);
 return figure;
}
function openBook(nextMode, word){
 if(lock||book.open||review)return;
 if(nextMode==='study'&&started)return;
 mode=nextMode;const single=mode==='review';
 book.classList.toggle('single',single);
 byId('bookTitle').textContent=single?'Vaata pilti':'Vaata sõnu';
 byId('backToGame').textContent=single?'Edasi':'Alusta mängu';
 const words=single?[word]:order;
 cards.replaceChildren(...words.map(makeCard));
 book.showModal();cards.scrollTop=0;draw();
}
intro.addEventListener('click',()=>openBook('study'));
book.addEventListener('cancel',e=>{e.preventDefault()});
byId('backToGame').addEventListener('click',()=>{
 parkUI.play('tap');
 if(mode==='study')started=true;
 book.close();draw();
});
book.addEventListener('close',()=>{mode=null;draw()});
const wide=matchMedia('(min-width:760px) and (orientation:landscape)');
wide.addEventListener('change',()=>{if(!wide.matches&&review)setReview(false)});
if(!document.documentElement.requestFullscreen)full.remove();else{
 full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{report('Täisekraan pole siin saadaval.')}});
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'Välju täisekraanilt':'Täisekraan'});
}
byId('coverStart').addEventListener('click',()=>{parkUI.play('tap');cover.hidden=true;play.hidden=false;openBook('study');});
document.addEventListener('visibilitychange',draw);
draw();
