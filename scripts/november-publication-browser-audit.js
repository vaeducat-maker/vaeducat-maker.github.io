#!/usr/bin/env node
'use strict';
// NOVEMBER_POSTER_PRESENTATION_BROWSER_AUDIT and NOVEMBER_AUTOPLAY_MAGNET_BROWSER_AUDIT — real-browser result acceptance.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const evidence = path.join(root, 'artifacts/edukass-quality');
const types = {'.mp4':'video/mp4','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 let pathname;
 try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400).end();return}
 let file=path.resolve(root,pathname.replace(/^\/+/,''));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html')}catch{}
 fs.readFile(file,(err,data)=>{
  if(err){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':types[path.extname(file)]||'application/octet-stream'});
  res.end(data);
 });
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],executablePath:process.env.TALV_QA_CHROME||undefined});
 fs.mkdirSync(evidence,{recursive:true});
 try{
  for(const width of [390,844,1440]){
   const height=width===844?390:width===390?844:900;
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
   const page=await context.newPage();
   await page.route(/^https?:/,route=>new URL(route.request().url()).hostname==='127.0.0.1'?route.continue():route.abort());

   await page.goto(origin+'/rahvakalender/november/',{waitUntil:'domcontentloaded'});
   const title=page.locator('h1');
   assert.equal((await title.innerText()).trim(),'Rahvakalender: november');
   assert.equal(await page.locator('.nov-topics, .nov-panel, .nov-hero').count(),0,'Redundant content blocks remain');
   assert.equal(await page.locator('#plakat img[src="./november-plakat.webp"]').count(),1,'Approved poster missing');
   assert.equal(await page.locator('a[download="EDUKASS-Rahvakalender-November.webp"]').count(),1,'Poster save link missing');
   assert.equal(await page.locator('a[href="./esitlus/"]').count()>0,true,'Full-screen presentation link missing');
   assert.equal(await page.locator('#esitlus iframe[data-src="./esitlus/"]').count(),1,'11-screen embedded presentation missing');
   assert.equal(await page.locator('#nov-live-frame').count(),1,'Animation-trigger frame is missing');
   assert(await page.locator('#esitlus').evaluate(el=>el.compareDocumentPosition(document.getElementById('plakat')) & Node.DOCUMENT_POSITION_FOLLOWING),'Presentation should appear before the poster');
   assert.equal(await page.locator('.nov-crumb a[href="/materials/#eesti-keel"]').count(),1,'Wrong category');
   await page.locator('#plakat img').evaluate(img=>img.decode());
   const detail=await page.evaluate(()=>{
    const img=document.querySelector('#plakat img');
    const h=document.querySelector('h1').getBoundingClientRect();
    const p=img.getBoundingClientRect();
    return {naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,posterBelowTitle:p.top>=h.bottom,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   assert.equal(detail.naturalWidth,1024,'Poster image failed to load');
   assert.equal(detail.naturalHeight,1536,'Poster image aspect/asset changed');
   assert(detail.posterBelowTitle,'Poster must follow heading');
   assert(detail.overflow<=2,'November page overflows mobile screen: '+JSON.stringify(detail));
   if(width===390)await page.screenshot({path:path.join(evidence,'november-landing-390.png')});

   await page.locator('#esitlus').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.getElementById('nov-live-frame')?.getAttribute('src')==='./esitlus/',null,{timeout:15000});
   const frame=page.frameLocator('#esitlus iframe');
   await frame.locator('button').first().waitFor({state:'attached',timeout:15000});
   if(width===390)await page.screenshot({path:path.join(evidence,'november-presentation-390.png')});

   await page.goto(origin+'/rahvakalender/detsember/',{waitUntil:'domcontentloaded'});
   const decTitle=page.locator('h1');
   assert.equal((await decTitle.innerText()).trim(),'Rahvakalender: detsember');
   assert.equal(await page.locator('.dec-topics, .dec-panel, .dec-hero').count(),0,'Redundant content blocks remain');
   assert.equal(await page.locator('#plakat img[src="./detsember-plakat.webp"]').count(),1,'Approved poster missing');
   assert.equal(await page.locator('a[download="EDUKASS-Rahvakalender-Detsember.webp"]').count(),1,'Poster save link missing');
   assert.equal(await page.locator('a[href="./esitlus/"]').count()>0,true,'Full-screen presentation link missing');
   assert.equal(await page.locator('#esitlus iframe[data-src="./esitlus/"]').count(),1,'11-screen embedded presentation missing');
   assert.equal(await page.locator('#dec-live-frame').count(),1,'Animation-trigger frame is missing');
   assert(await page.locator('#esitlus').evaluate(el=>el.compareDocumentPosition(document.getElementById('plakat')) & Node.DOCUMENT_POSITION_FOLLOWING),'Presentation should appear before the poster');
   assert.equal(await page.locator('.dec-crumb a[href="/materials/#eesti-keel"]').count(),1,'Wrong category');
   await page.locator('#plakat img').evaluate(img=>img.decode());
   const decDetail=await page.evaluate(()=>{
    const img=document.querySelector('#plakat img');
    const h=document.querySelector('h1').getBoundingClientRect();
    const p=img.getBoundingClientRect();
    return {naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,posterBelowTitle:p.top>=h.bottom,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   assert.equal(decDetail.naturalWidth,1024,'Poster image failed to load');
   assert.equal(decDetail.naturalHeight,1536,'Poster image aspect/asset changed');
   assert(decDetail.posterBelowTitle,'Poster must follow heading');
   assert(decDetail.overflow<=2,'Detsember page overflows mobile screen: '+JSON.stringify(decDetail));
   if(width===390)await page.screenshot({path:path.join(evidence,'detsember-landing-390.png')});

   await page.locator('#esitlus').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.getElementById('dec-live-frame')?.getAttribute('src')==='./esitlus/',null,{timeout:15000});
   const decFrame=page.frameLocator('#esitlus iframe');
   await decFrame.locator('button').first().waitFor({state:'attached',timeout:15000});
   if(width===390)await page.screenshot({path:path.join(evidence,'detsember-presentation-390.png')});

   // Stub the collector before the homepage loads so tests never enter real stats.
   const clicks=[];
   await page.exposeFunction('recordPlausibleTestClick',(name,options)=>{clicks.push([name,options??null]);});
   await page.addInitScript(()=>{
    window.plausible=(name,options)=>{window.recordPlausibleTestClick(name,options);};
    window.plausible.init=()=>{};
   });
   await page.goto(origin+'/',{waitUntil:'domcontentloaded'});
   // TALV_UUS_BROWSER_AUDIT: replace only the old homepage placements.
   const uus=page.locator('main > #uus:first-child');
   const cards=uus.locator('.home-new-grid > article');
   assert.deepEqual(await cards.locator('h3').allTextContents(),[
    'Rahvakalender: jaanuar','Talvepäev pargis','Sõnasalat: Talv','Rahvakalender: detsember','Ümardamine – Kristallirännak',
    'Kirjalik arvutamine'
   ]);
   assert.equal(await page.locator('main > .top-december-promo').count(),0,'December only belongs in its UUS card');
   // PICTURE_BOOK_UUS_BROWSER_AUDIT: genuine silent reel and separate direct play.
   // JANUARY_PUBLICATION_BROWSER_AUDIT
   const january=cards.first();
   await january.locator('.jr-shot.current').waitFor();
   assert.equal(await january.locator('iframe').count(),0);
   assert.equal(await january.locator('[data-jan="uus / presentation"]').getAttribute('href'),'/rahvakalender/jaanuar/esitlus/');
   assert(await january.locator('[data-reel="home"]').evaluate(n=>n.getBoundingClientRect().top<innerHeight));
   const book=cards.nth(1);
   await book.scrollIntoViewIfNeeded();
   const bookReel=book.locator('video');
   const bookPath='/pildiraamatud/talvepaev-pargis/';
   assert.equal(await bookReel.locator('source').getAttribute('src'),bookPath+'ulevaade.mp4');
   assert(await bookReel.evaluate(async v=>{
    const img=new Image();img.src=v.poster;await img.decode();
    return img.naturalWidth>0&&v.getBoundingClientRect().top<innerHeight&&v.controls&&v.muted&&v.playsInline&&!v.autoplay;
   }));
   assert.equal(await book.getByRole('link',{name:/Ava pildiraamat/}).getAttribute('href'),bookPath);
   assert.equal((await page.request.get(origin+bookPath+'ulevaade.mp4')).headers()['content-type'],'video/mp4');
   assert.equal((await page.request.get(origin+'/materials/riimid-preview/')).status(),200);
   const lead=cards.nth(2);
   await page.evaluate(()=>window.scrollTo(0,0));
   const headline=await uus.locator('h1').boundingBox();
   assert(headline&&headline.y<headline.height+height,'UUS should be visible on entry');
   const reel=lead.locator('video.home-talv-reel');
   assert(await reel.evaluate(async v=>{
    const img=new Image();img.src=v.poster;await img.decode();
    return img.naturalWidth===1080&&v.controls&&v.playsInline&&!v.autoplay&&v.preload==='none'&&v.paused;
   }));
   const reelPath='/materials/talv-sonasalat-komplekt/ulevaade.mp4?v=hele';
   assert.equal(await reel.locator('source').getAttribute('src'),reelPath);
   assert.equal(await lead.locator('a[href="/materials/talv-sonasalat-komplekt/plakat.jpg?v=hele"]').count(),1);
   const response=await page.request.get(origin+reelPath);
   assert.equal(response.status(),200);
   assert.equal(response.headers()['content-type'],'video/mp4');
   const reelSha=require('node:crypto').createHash('sha256').update(await response.body()).digest('hex');
   assert.equal(reelSha,'148fe696bbbe92ab258d8c49df7fc69c0bf0762bb7215e9d145a37943b4b1384');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Homepage must fit the viewport');
   const december=cards.nth(3);
   assert.equal(await december.locator('.home-new-card-copy a[href="/rahvakalender/detsember/esitlus/"]').count(),1);
   assert.equal(await december.locator('iframe').count(),0,'December may not load before the visitor activates it');
   await page.emulateMedia({reducedMotion:'reduce'});
   await december.getByRole('link',{name:'Käivita detsembrikuu esitlus'}).click();
   assert.equal(new URL(page.url()).pathname,'/','Starting the December deck must not leave the homepage');
   const embedded=december.locator('iframe.home-december-frame');
   assert(await embedded.evaluate(f=>f.allowFullscreen&&f.getBoundingClientRect().width<=innerWidth));
   const inline=december.frameLocator('iframe.home-december-frame');
   assert.equal(await inline.locator('h1').textContent(),'Detsember');
   assert(await inline.locator('#next').isVisible(),'The embedded deck must expose its real controls');
   await inline.locator('#next').click();
   await inline.getByRole('heading',{name:'Detsembri rahvapärased nimed'}).waitFor({state:'visible'});
   assert.deepEqual(clicks,[['Detsember Presentation Click',{props:{placement:'uus-inline'}}]],
    'Only the actual December launch, not page load or slide navigation, counts');
   await december.locator('.home-new-card-copy a[href="/rahvakalender/detsember/esitlus/"]').evaluate(link=>{
    link.addEventListener('click',event=>event.preventDefault(),{once:true});
    link.click();
   });
   assert.equal(await cards.nth(3).locator('a[href="/rahvakalender/detsember/#plakat"]').count(),1);
   assert.equal(await cards.nth(4).locator('.home-new-card-copy a[href="/games/umardamine/"]').count(),1);
   assert.equal(await cards.nth(5).locator('a[href="kirjalik-arvutamine/"]').count(),1);
   assert.equal(await cards.locator('a[href*="hommikulood"]').count(),0);
   if(width===390)await page.screenshot({path:path.join(evidence,'talv-home-uus-390.png')});
   await lead.getByRole('link',{name:/Vaata komplekti/}).click();
   assert.equal(new URL(page.url()).pathname,'/materials/talv-sonasalat-komplekt/');
   assert.equal(await page.locator('h1').textContent(),'Sõnasalat: Talv');
   assert.deepEqual(clicks,[
    ['Detsember Presentation Click',{props:{placement:'uus-inline'}}],
    ['Detsember Presentation Click',{props:{placement:'uus-fullscreen'}}],
    ['Sonasalat Talv Click',null]
   ], 'UUS buttons send exactly one goal event each, with no visitor data');

   await page.goto(origin+'/materials/#eesti-keel',{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('#eesti-keel #rahvakalender-jaanuar a[href="/rahvakalender/jaanuar/"]').count(),2);
   await page.locator('#rahvakalender-jaanuar .text-link').click();
   await page.locator('[data-jan="product / presentation"]').first().click();
   assert.equal(await page.locator('.copy h1').textContent(),'Jaanuar');
   await page.locator('#next').click();
   await page.getByRole('heading',{name:'Jaanuari rahvapärased nimed'}).waitFor();
   await page.goto(origin+'/materials/#eesti-keel',{waitUntil:'domcontentloaded'});
   assert.equal(await page.locator('#eesti-keel a[href="/rahvakalender/november/"]').count()>=1,true,'Missing in Eesti keel');
   assert.equal(await page.locator('#eesti-keel a[href="/rahvakalender/detsember/"]').count()>=1,true,'December missing in Eesti keel');
   assert.equal(await page.locator('#eesti-keel video source[src="/rahvakalender/detsember/detsember-teaser.mp4"]').count(),1,'December catalog preview missing');
   assert.equal(await page.locator('#kaelised-oskused a[href="loika-kosmoserada/"]').count()>=1,true,'Legacy cutouts must remain in their category');
   await context.close();
  }
  console.log('PASS DECEMBER_PUBLICATION_BROWSER_AUDIT + DECEMBER_HOME_HERO_AUDIT: Talv, December, rounding and arithmetic in UUS order; both months in Eesti keel; 390/844/1440 px');
 }finally{
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
})().catch(err=>{console.error(err);server.close();process.exitCode=1});
