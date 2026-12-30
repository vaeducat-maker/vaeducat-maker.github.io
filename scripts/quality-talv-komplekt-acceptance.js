#!/usr/bin/env node
'use strict';
// TALV_KOMPLEKT_EESTI_KEEL: the published teacher kit, not the locked learner or presentation surfaces.
const os=require('node:os'), cp=require('node:child_process'), fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'), page='materials/talv-sonasalat-komplekt/index.html';
const prefix='/'+path.posix.dirname(page)+'/', c=require('../quality/talv-komplekt-acceptance.json');
const read=f=>fs.readFileSync(path.join(root,f));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(c.page,page);
for(const [f,digest] of Object.entries(c.assets)){
 const b=read(f);assert.equal(sha(b),digest,f);
 if(f.endsWith('.pdf'))assert.equal(b.subarray(0,5).toString(),'%PDF-');
}
const catalog=JSON.parse(read('data/catalog.json'));
const kit=catalog.products.filter(p=>p.id===c.catalogId);
assert.equal(kit.length,1);assert.equal(kit[0].priceType,'free');assert.equal(kit[0].category,'eesti-keel');
assert.equal(kit[0].page,prefix);assert.equal(kit[0].preview,prefix+'plakat.jpg');
assert.deepEqual(kit[0].downloads.map(f=>path.posix.basename(f)).sort(),Object.keys(c.printPages).sort());

(async()=>{
 // Cloudflare adds Riimikaardid after the normal whitelist build.
 // Audit that actual late-stage output, not merely the source catalogue.
 const late=fs.mkdtempSync(path.join(os.tmpdir(),'talv-public-catalog-'));
 let publicCatalog;
 try{
  fs.mkdirSync(path.join(late,'scripts'));
  fs.mkdirSync(path.join(late,'dist/materials'),{recursive:true});
  for(const file of ['materials/index.html','index.html','home-refresh.js']){
   fs.copyFileSync(path.join(root,file),path.join(late,'dist',file));
  }
  fs.copyFileSync(path.join(root,'scripts/publish-riimikaardid.js'),path.join(late,'scripts/publish-riimikaardid.js'));
  cp.execFileSync(process.execPath,[path.join(late,'scripts/publish-riimikaardid.js')]);
  publicCatalog=fs.readFileSync(path.join(late,'dist/materials/index.html'));
  const home=fs.readFileSync(path.join(late,'dist/index.html'),'utf8');
  assert(home.includes('data-edukass-curated-uus'));
  assert(home.includes(prefix+'plakat.jpg?v=hele'));
  assert(home.includes('home-refresh.js?v=talv-uus-3'),'Cloudflare must preserve the curated release version');
 }finally{fs.rmSync(late,{recursive:true,force:true})}
 const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1');
  if(u.pathname==='/materials/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(publicCatalog);return}
  let file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(!file.startsWith(root+path.sep)&&file!==root){res.writeHead(404).end();return}
  if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.existsSync(file)){res.writeHead(404).end();return}
  const ext=path.extname(file), ct={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.pdf':'application/pdf','.jpg':'image/jpeg','.mp4':'video/mp4'};
  res.writeHead(200,{'Content-Type':ct[ext]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let b;
 try{
  const args=process.env.TALV_QA_CHROME?{executablePath:process.env.TALV_QA_CHROME,args:['--no-sandbox']}:{headless:true};
  b=await require('playwright').chromium.launch(args);
  const local='http://127.0.0.1:'+server.address().port;
  const evidence=path.join(root,'artifacts/edukass-quality');fs.mkdirSync(evidence,{recursive:true});
  for(const [width,height] of [[390,844],[1440,900]]){
   const p=await b.newPage({viewport:{width,height},acceptDownloads:true});
   await p.route('**/*',r=>r.request().url().startsWith(local)?r.continue():r.abort());
   const got=await p.goto(local+'/materials/#eesti-keel');assert.equal(got.status(),200);
   const tiles=p.locator('#eesti-keel .category-material-grid > article');
   assert.equal(await tiles.first().locator('h3').textContent(),'Rahvakalender: jaanuar');
   const card=tiles.nth(1);
   assert.equal(await card.locator('h3').textContent(),'Sõnasalat: Talv');assert.match(await card.textContent(),/TASUTA/);
   assert.equal(await p.locator('#sonasalat-talv-komplekt').count(),1);
   await card.locator('.talv-catalog-media').scrollIntoViewIfNeeded();
   const catalogVideo=card.locator('video'),catalogPoster=card.locator('img');
   assert(await catalogVideo.isVisible()&&await catalogPoster.isVisible());
   assert(await catalogVideo.evaluate(v=>v.controls&&v.playsInline&&!v.autoplay&&v.preload==='none'));
   assert(await catalogPoster.evaluate(async n=>{await n.decode();return n.naturalWidth===1080&&n.naturalHeight===1350}));
   const expectedMedia=prefix+'ulevaade.mp4?v=hele';
   assert.equal(new URL(await catalogVideo.locator('source').getAttribute('src'),p.url()).pathname+new URL(await catalogVideo.locator('source').getAttribute('src'),p.url()).search,expectedMedia);
   const [cardPosterTab]=await Promise.all([p.context().waitForEvent('page'),card.getByRole('link',{name:'Vaata plakatit',exact:true}).click()]);
   await cardPosterTab.waitForLoadState();assert(new URL(cardPosterTab.url()).pathname.endsWith('/plakat.jpg'));await cardPosterTab.close();
   assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   await card.screenshot({path:path.join(evidence,'talv-komplekt-catalog-'+width+'.png')});
   assert.equal(await p.locator('#eesti-keel .category-material-grid > article').nth(2).locator('h3').textContent(),'Riimikaardid');
   await card.getByRole('link',{name:/Vaata materjali/}).click();
   assert.equal(new URL(p.url()).pathname,prefix);
   assert.equal(await p.locator('main h1').textContent(),'Sõnasalat: Talv');
   assert.match(await p.locator('.talv-hero .meta').textContent(),/TASUTA/);
   assert.deepEqual(await p.locator('.talv-option h3').allTextContents(),['Töölehed','Pildikaardid','Tahvlivaade','Veebimäng']);
   const photo=p.locator('.talv-media img'),video=p.locator('.talv-media video');
   assert(await photo.evaluate(async n=>{await n.decode();return n.naturalWidth===1080&&n.naturalHeight===1350}));
   assert(await video.evaluate(v=>v.controls&&v.playsInline&&!v.autoplay&&v.getBoundingClientRect().bottom<=innerHeight));
   assert(await photo.evaluate(n=>n.getBoundingClientRect().bottom<=innerHeight));
   assert.equal(await video.locator('source').getAttribute('src'),'ulevaade.mp4?v=hele');
   const [posterTab]=await Promise.all([p.context().waitForEvent('page'),p.getByRole('link',{name:'Vaata plakatit suurelt'}).click()]);
   await posterTab.waitForLoadState();assert(new URL(posterTab.url()).pathname.endsWith('/plakat.jpg'));await posterTab.close();
   const mp4=await p.request.get(local+prefix+'ulevaade.mp4');
   assert.equal(mp4.headers()['content-type'],'video/mp4');
   assert.equal(sha(await mp4.body()),c.assets[prefix.slice(1)+'ulevaade.mp4']);
   await p.screenshot({path:path.join(evidence,'talv-komplekt-hero-'+width+'.png')});
   assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   await p.getByRole('link',{name:'Vaata materjale'}).click();assert.equal(new URL(p.url()).hash,'#kasutusviisid');
   await p.screenshot({path:path.join(evidence,'talv-komplekt-'+width+'.png'),fullPage:true});
   for(const link of await p.locator('a[download]').all()){
    const [download]=await Promise.all([p.waitForEvent('download'),link.click()]);
    const file=download.suggestedFilename();
    assert(c.printPages[file]);assert.equal(sha(fs.readFileSync(await download.path())),c.assets[prefix.slice(1)+file]);
   }
   for(const [id,dest,ready] of [['tahvlivaade','/materials/talv-pildid/','#art'],['veebimang','/materials/talv-sonasalat/','#cover-start']]){
    await p.locator('#'+id+' a').click();assert.equal(new URL(p.url()).pathname,dest);assert(await p.locator(ready).isVisible());await p.goBack();
   }
   await p.getByText('Tagasi eesti keele materjalide juurde',{exact:false}).click();
   assert.equal(new URL(p.url()).hash,'#eesti-keel');await p.close();
  }
  console.log('PASS: January, Talv and Riimikaardid order, free label, 3 exact PDF downloads, board and game, and back link, each on phone and desktop');
 }finally{if(b)await b.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
