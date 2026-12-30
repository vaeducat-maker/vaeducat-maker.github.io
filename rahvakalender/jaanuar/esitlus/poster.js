/* A single illustrated poster layout, with all copy drawn from the slideshow. */
function posterNode(tag, cls, value){
 const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;
}
const POSTER_WIDTH=1120;
function posterArt(tile,alt,extra=''){
 const art=posterNode('div','poster-art '+extra);
 art.style.setProperty('--tile-x',(tile%3)*50+'%');
 art.style.setProperty('--tile-y',Math.floor(tile/3)*50+'%');
 art.setAttribute('role','img');art.setAttribute('aria-label',alt);
 return art;
}
function posterLines(s,cls='poster-facts'){
 const list=posterNode('ul',cls);
 s.lines.forEach(line=>list.append(posterNode('li','poster-fact',line)));
 return list;
}
function posterInfo(s,kind,tile,alt){
 const section=posterNode('section','poster-panel poster-'+kind);
 section.append(posterNode('h2','poster-topic',s.title));
 const content=posterNode('div','poster-info-content');
 if(kind==='names'){
  const copy=posterNode('div','poster-names-copy');
  s.lines.forEach((v,i)=>copy.append(posterNode(i<2?'strong':'p',i<2?'poster-name poster-fact':'poster-name-note poster-fact',v)));
  content.append(copy,posterArt(tile,alt));
 }else{
  content.append(posterArt(tile,alt),posterLines(s));
 }
 section.append(content);return section;
}
function buildPoster({mini=false}={}){
 const sheet=posterNode('article','poster-sheet');
 if(mini)sheet.setAttribute('aria-hidden','true');
 else sheet.setAttribute('aria-label','Jaanuari rahvakalendri õppeplakat');
 const cover=slides[0], hero=posterNode('header','poster-hero');
 const title=posterNode('h1','poster-title');
 title.append(posterNode('span','poster-title-prefix','RAHVAKALENDER:'),posterNode('span','poster-month',cover.title.toLocaleUpperCase('et')));
 const sub=posterNode('div','poster-subtitle');
 sub.append(posterNode('span','poster-fact',cover.lines[0]));
 hero.append(title,sub);sheet.append(hero);
 const content=posterNode('div','poster-body');
 const top=posterNode('div','poster-top');
 top.append(posterInfo(slides[1],'names',6,'Härmas kadakaoksad ja käbid'),posterInfo(slides[8],'nature',7,'Hobusega veetakse palke lumisel taliteel'));
 content.append(top);
 const holidays=posterNode('section','poster-panel poster-holidays');
 holidays.append(posterNode('h2','poster-topic','Jaanuari tähtpäevad'));
 const timeline=posterNode('div','poster-timeline');
 const illustrations=[
 [0,'Näärisokk külastab taluperet',''],
 [1,'Jõulupuu ehete mahavõtmine','poster-art-kings'],
 [2,'Kaks meest õlgedest nuudiga','poster-art-nuut'],
 [3,'Päike lumise kuusemetsa kohal',''],
 [4,'Siga ja söödakott talvises laudas',''],
 [5,'Päikeseline talveilm lumisel põllul','']
 ];
 for(let col=0;col<2;col++){
  const column=posterNode('section','poster-date-column');
  column.append(posterNode('h3','poster-period',col===0?'Jõuluaja lõpp':'Südatalv'));
  slides.slice(2+col*3,5+col*3).forEach((s,i)=>{
   const [tile,alt,extra]=illustrations[col*3+i];
   const row=posterNode('article','poster-holiday');
   const visual=posterNode('div','poster-date-visual');
   visual.append(posterNode('p','poster-date',s.tag),posterArt(tile,alt,extra));
   const words=posterNode('div','poster-date-words');
   words.append(posterNode('h3','poster-holiday-name',s.title));
   const paragraphs=posterNode('p','poster-holiday-copy');
   s.lines.forEach((line,j)=>{if(j)paragraphs.append(document.createTextNode(' '));paragraphs.append(posterNode('span','poster-fact',line))});
   words.append(paragraphs);
   row.append(visual,words);column.append(row);
  });timeline.append(column);
 }
 holidays.append(timeline);content.append(holidays);
 sheet.append(content);
 const footer=posterNode('footer','poster-foot');
 const brand=posterNode('div','poster-signature');
 const logo=posterNode('img','poster-logo');logo.src='assets/edukass-logo.png';logo.alt='EDUKASS';
 brand.append(logo,posterNode('strong','poster-brand','edukass.ee'));
 const footCopy=posterNode('div','poster-foot-copy');
 footCopy.append(posterNode('p','poster-source','Allikad: Eesti rahvakalender ja BERTA (folklore.ee).'));
 footer.append(brand,footCopy,posterArt(6,'','poster-foot-decoration'));sheet.append(footer);
 return sheet;
}
function buildPosterViewer(host){
 const controls=posterNode('div','poster-view-controls');
 const minus=posterNode('button','poster-view-button','−'),fit=posterNode('button','poster-view-button','Mahuta'),plus=posterNode('button','poster-view-button','+');
 minus.type=fit.type=plus.type='button';minus.setAttribute('aria-label','Vähenda plakatit');plus.setAttribute('aria-label','Suurenda plakatit');
 const status=posterNode('span','poster-view-status');
 status.setAttribute('aria-live','polite');
 controls.append(minus,fit,plus,status);
 const viewport=posterNode('div','poster-viewport'),frame=posterNode('div','poster-frame'),sheet=buildPoster();
 frame.append(sheet);viewport.append(frame);host.append(controls,viewport);
 let multiplier=1;
 function resize(){
  const available=viewport.clientWidth;if(!available)return;
  const base=Math.min(available/POSTER_WIDTH,1);
  // Drop zoom steps beyond the last visible step after a viewport change.
  multiplier=Math.min(multiplier,1.5**Math.ceil(Math.log(2/base)/Math.log(1.5)));
  const scale=Math.min(2,base*multiplier);
  const width=sheet.offsetWidth*scale, height=sheet.offsetHeight*scale;
  sheet.style.transform='scale('+scale+')';frame.style.width=width+'px';frame.style.height=height+'px';
  status.textContent=Math.round(scale*100)+'%';
  minus.disabled=multiplier<=1.001;
  plus.disabled=scale>=1.99;
 }
 plus.onclick=()=>{multiplier*=1.5;resize()};
 minus.onclick=()=>{multiplier=Math.max(1,multiplier/1.5);resize()};
 fit.onclick=()=>{multiplier=1;viewport.scrollLeft=0;resize()};
 if('ResizeObserver' in window){new ResizeObserver(resize).observe(viewport);new ResizeObserver(resize).observe(sheet)}
 window.addEventListener('resize',resize);
 requestAnimationFrame(resize);
 return {resize};
}
