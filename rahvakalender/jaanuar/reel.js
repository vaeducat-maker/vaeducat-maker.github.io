// Use the same images, titles, dates and sentences as the interactive deck.
(()=>{
 const base='/rahvakalender/jaanuar/esitlus/',atlas=base+'assets/january-film-scenes.webp';
 const order=[0,2,3,4,5,6,7];
 const make=(tag,cls,t)=>{const el=document.createElement(tag);el.className=cls;if(t)el.textContent=t;return el};
 document.querySelectorAll('[data-reel]').forEach(a=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const host=make('div','jr-host'),screen=make('div','jr-screen'),track=make('div','jr-track'),btn=make('button','jr-toggle');
  screen.setAttribute('aria-hidden','true');btn.type='button';
  let n=0,visible=false,paused=reduced.matches,timer,ready=false,dead=false;
  const shots=order.map((idx,i)=>{
   const s=slides[idx],art=make('div','jr-art'),shot=make('div','jr-shot'),copy=make('div','jr-copy');
   art.style.backgroundImage='url("'+(s.photo?base+s.photo:atlas)+'")';
   if(s.photo)art.style.backgroundSize='cover';
   else art.style.backgroundPosition=(s.art%3)*50+'% '+Math.floor(s.art/3)*50+'%';
   copy.append(make('small','',s.tag),make('strong','',s.title),make('em','',s.lines[0]));
   shot.append(art,make('div','jr-shade'),copy);screen.append(shot);track.append(make('i',''));
   return shot;
  });
  screen.append(track);
  function show(){
   shots.forEach((s,i)=>{s.classList.toggle('current',i===n);track.children[i].classList.toggle('lit',i===n)});
  }
  function schedule(){
   clearTimeout(timer);
   if(dead||!visible||document.hidden||paused||!ready)return;
   timer=setTimeout(()=>{n=(n+1)%shots.length;show();schedule()},n===0?3000:4300);
  }
  function controls(){
   btn.setAttribute('aria-label',paused?'Esita eelvaade':'Peata eelvaade');
   btn.innerHTML='<svg aria-hidden="true" viewBox="0 0 18 18"><path d="'+(paused?'M4 2L16 9L4 16Z':'M3 2H7V16H3ZM11 2H15V16H11Z')+'"/></svg>';
   schedule();
  }
  function reset(){paused=reduced.matches;controls()}
  const io=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.15;
   schedule()
  },{threshold:[0,.15]});
  a.addEventListener('reelstop',()=>{
   dead=true;clearTimeout(timer);io.disconnect();btn.remove();
   document.removeEventListener('visibilitychange',schedule);reduced.removeEventListener('change',reset);
  },{once:true});
  Promise.all([atlas,base+slides[4].photo].map(src=>{let img=new Image();img.src=src;return img.decode()})).then(()=>{
   if(dead||!a.isConnected)return;
   a.before(host);host.append(a,btn);a.append(screen);show();ready=true;controls();
   btn.onclick=()=>{paused=!paused;controls()};
   io.observe(host);document.addEventListener('visibilitychange',schedule);reduced.addEventListener('change',reset);
  }).catch(()=>{}); // Keep the original poster and link if assets are unavailable.
 });
})();
