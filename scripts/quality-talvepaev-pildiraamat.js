#!/usr/bin/env node
'use strict';
// PICTURE_BOOK_NAVIGATION_AUDIT
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const contract=require('../quality/talvepaev-pildiraamat.json');
const entry='pildiraamatud/talvepaev-pargis/index.html';
const section='/pildiraamatud/', route=contract.route;
const read=file=>fs.readFileSync(path.join(root,file));
const home=read('index.html').toString('utf8');
assert.match(home, /<nav[^>]*>[^]*?<a href="\/pildiraamatud\/">Pildiraamatud<\/a>[^]*?<\/nav>/);
assert(!read('materials/index.html').includes(Buffer.from('talvepaev-pargis/')),'The picture book is not a materials listing');
assert.equal(contract.page,entry);
for(const [file, hash] of Object.entries(contract.files)){
 assert.equal(crypto.createHash('sha256').update(read(file)).digest('hex'),hash,file+' differs from the accepted artwork or source');
}
if(process.argv.includes('--source-only')){console.log('PASS picture-book source contract');process.exit(0);}
const {chromium}=require('playwright');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.mp4':'video/mp4'};
const server=http.createServer((req,res)=>{
 let name=new URL(req.url,'http://127.0.0.1').pathname;
 if(name.endsWith('/'))name+='index.html';
 const file=path.resolve(root,'.'+name);
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
 fs.createReadStream(file).pipe(res);
});
const coords={ämber:[414,782],koer:[330,372],lumememm:[290,700],kelk:[849,455],müts:[193,933],sall:[205,1081],kinnas:[328,1017],saapad:[214,1331],mantel:[255,1158],labidas:[186,824],pink:[685,870],kuusk:[460,235],lind:[258,181],porgand:[356,543],jäljed:[702,1096]};
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch();
 try{
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await phone.route(url=>url.origin!==origin,r=>r.abort());
  const errors=[];phone.on('pageerror',err=>errors.push(err.message));
  // PICTURE_BOOK_CLICK_AUDIT: replace the analytics collector in the browser.
  const analytics=[], opts=[];
  await phone.exposeFunction('recordBookClick',(name)=>analytics.push(name));
  await phone.exposeFunction('recordAnalyticsInit',(settings)=>opts.push(settings??null));
  await phone.addInitScript(()=>{
   window.plausible=(name)=>window.recordBookClick(name);
   window.plausible.init=settings=>window.recordAnalyticsInit(settings);
  });
  await phone.goto(origin+'/');
  await phone.locator('#uus').getByRole('link',{name:'Ava pildiraamat'}).click();
  assert.equal(new URL(phone.url()).pathname,route);
  assert.deepEqual(analytics.splice(0),['Talvepaev Pargis Click']);
  await phone.goto(origin+'/');
  await phone.getByRole('navigation',{name:'Põhinavigatsioon'}).getByRole('link',{name:'Pildiraamatud'}).click();
  assert.equal(new URL(phone.url()).pathname,section);
  const film=phone.locator('#talvepaev-reel');
  assert(await film.isVisible());
  assert.equal(await film.getAttribute('poster'),'talvepaev-pargis/video-kaas.webp');
  const filmSrc=await film.locator('source').getAttribute('src');
  const media=await phone.request.get(new URL(filmSrc,phone.url()).href);
  assert(media.ok()&&media.headers()['content-type']==='video/mp4');
  assert((await media.body()).length>100000);
  assert.deepEqual(analytics,[],'Loading the collection or its video must not send a custom event');
  assert.deepEqual(opts.at(-1),{autoCapturePageviews:false});
  await phone.getByRole('link',{name:'Ava pildiraamat',exact:true}).click();
  assert.deepEqual(analytics,['Talvepaev Pargis Click']);
  assert.equal(new URL(phone.url()).pathname,route);
  assert(await phone.locator('#coverStart').isVisible());
  assert(!(await phone.locator('#wordBook').isVisible()));
  const cueAt=(page,where)=>page.locator(where+' .explore-glow');
  await phone.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.demo-hand')).opacity)>.6);
  await phone.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.demo-word')).opacity)>.85);
  const demo = await phone.locator('#coverStage .demo-word text').evaluate(el=>{
   const b=el.getBoundingClientRect(), art=document.querySelector('#coverStage').getBoundingClientRect();
   return {text:el.textContent,fits:b.left>=art.left&&b.right<=art.right&&b.top>=art.top&&b.bottom<=art.bottom,pixels:b.height};
  });
  assert.equal(demo.text,'kelk');
  assert(demo.fits&&demo.pixels>=17,JSON.stringify(demo));
  assert.equal(await phone.locator('#coverStage #coverSledShape').evaluate(el=>el.getAttribute('d')===REGIONS.kelk[0]),true);
  assert.equal(await phone.locator('#coverStage .cover-demo').getAttribute('aria-hidden'),'true');
  await phone.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.demo-word')).opacity)===0);
  assert.equal(await phone.locator('#cover .demo-word').evaluate(el=>getComputedStyle(el).animationIterationCount),'1');
  await phone.locator('#cover [data-sound]').click();
  await phone.locator('#coverStart').click();
  assert.equal(await phone.locator('#cards figcaption').count(),15);
  await phone.locator('#backToGame').click();
  const tap=async word=>{
   await phone.locator('#stage').scrollIntoViewIfNeeded();
   const r=await phone.locator('#stage').boundingBox();
   const [x,y]=coords[word];
   await phone.touchscreen.tap(r.x+r.width*x/1122,r.y+r.height*y/1402);
  };
  const waitWord=word=>phone.waitForFunction(w=>document.querySelector('#current').textContent===w,word);
  await waitWord('ämber');
  const startCue=cueAt(phone,'#stage');
  await startCue.locator('xpath=self::*[@data-glow-word="koer"]').waitFor({state:'attached'});
  assert.equal(await startCue.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
  assert.equal(await phone.locator('#progress').textContent(),'0 / 15');
  await tap('kuusk');
  assert.equal(await startCue.getAttribute('data-glow-word'),null);
  assert.equal(await phone.locator('.stamp.wrong').count(),1);
  assert.equal(await phone.locator('#progress').textContent(),'0 / 15');
  for(const word of Object.keys(coords).slice(1)){
   await waitWord(word);await tap(word);assert.equal(await phone.locator('.stamp.ok').count(),1,word);
  }
  await waitWord('ämber');
  await tap('kuusk');
  await phone.locator('#wordBook[open]').waitFor();
  assert.deepEqual(await phone.locator('#cards figcaption').allTextContents(),['ämber']);
  await phone.locator('#backToGame').click();
  await tap('ämber');
  await phone.locator('#victory[open]').waitFor();
  assert.equal(await phone.locator('#progress').textContent(),'15 / 15');
  assert((await phone.locator('.spark').count())>0);
  assert.match(await phone.locator('#finalTime').textContent(),/^\d{2}:\d{2}$/);
  await phone.locator('#viewPark').click();
  await phone.locator('#showFilm').click();
  assert(await phone.locator('#victory').isVisible());
  assert.deepEqual(analytics,['Talvepaev Pargis Click'],'No event on game start, hints or answers');
  assert.deepEqual(errors,[]);
  const board=await browser.newPage({viewport:{width:1440,height:900}});
  await board.emulateMedia({reducedMotion:'reduce'});
  await board.goto(origin+route);
  assert.equal(await board.locator('.demo-hand').evaluate(el=>getComputedStyle(el).animationName),'none');
  await board.emulateMedia({reducedMotion:'no-preference'});
  await board.locator('#coverStart').click();
  await board.locator('#backToGame').click();
  assert(await board.locator('#full').isVisible());
  const art=await board.locator('#stage').boundingBox(),word=await board.locator('#current').boundingBox();
  assert(word.x>art.x+art.width,'Board prompts should be to the right of the poster');
  await board.locator('#toggleWords').click();
  assert(!(await board.locator('#current').isVisible()));
  const boardCue=cueAt(board,'#stage');
  await boardCue.locator('xpath=self::*[@data-glow-word="koer"]').waitFor({state:'attached'});
  await boardCue.locator('xpath=self::*[@data-glow-word="kelk"]').waitFor({state:'attached'});
  assert.equal(await board.locator('#progress').textContent(),'0 / 15');
  await board.emulateMedia({reducedMotion:'reduce'});
  await board.waitForFunction(()=>!document.querySelector('#stage .explore-glow').hasAttribute('data-glow-word'));
  await board.emulateMedia({reducedMotion:'no-preference'});
  await boardCue.locator('xpath=self::*[@data-glow-word="koer"]').waitFor({state:'attached'});
  await board.locator('#toggleWords').click();
  assert(await board.locator('#current').isVisible());
  assert.notEqual(await boardCue.getAttribute('data-glow-word'),'ämber');
  console.log('PASS public navigation, 15 words, targeted help, victory replay, and classroom layout');
 }finally{await browser.close();server.close();}
})().catch(err=>{server.close();console.error(err);process.exitCode=1;});
