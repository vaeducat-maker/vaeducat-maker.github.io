#!/usr/bin/env node
'use strict';
// TALV_PILDID_CLASSROOM_AUDIT
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const contract=require('../quality/talv-pildid-acceptance.json');
const entry='materials/talv-pildid/index.html';
const evidence=path.join(root,'artifacts/edukass-quality');
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const example='Märjad kindad kuivavad radiaatoril.';
function readThemes(bytes){
 const match=bytes.toString('utf8').match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/);
 assert(match,'Missing classroom picture data');
 return JSON.parse(match[1]);
}
function verify(data){
 assert.equal(data.length,10,'Wrong theme count');
 const hashes=new Set();
 data.forEach((theme,i)=>{
  const approved=contract.themes[i];
  assert.equal(theme.title,approved.title,'Theme title or order changed');
  assert.equal(theme.cards.length,8,'Wrong picture count');
  theme.cards.forEach((card,j)=>{
   const a=approved.cards[j];
   assert.equal(card.word,a.word,'Approved answer changed');
   assert.equal(card.template,a.template,'Approved sentence changed');
   assert.match(card.image,/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/);
   const img=Buffer.from(card.image.split(',')[1],'base64');
   assert.equal(img.toString('ascii',8,12),'WEBP');
   const hash=checksum(img);
   assert.equal(hash,a.imageSha256,'Approved illustration changed');
   assert(!hashes.has(hash),'Duplicated illustration');
   hashes.add(hash);
  });
 });
 assert.equal(hashes.size,80);
}
const bytes=fs.readFileSync(path.join(root,entry));
assert.equal(contract.page,entry);
assert.equal(checksum(bytes),contract.pageSha256,'Candidate HTML is not the verified release file');
const data=readThemes(bytes);
verify(data);
for(const modify of [
 data=>data[0].cards[0].word='külm',
 data=>delete data[1].cards[2].image,
 data=>data[1].cards[2].image=data[0].cards[0].image,
]){
 const negative=structuredClone(data);
 modify(negative);
 assert.throws(()=>verify(negative),'Negative control did not fail');
}
if(process.argv.includes('--source-only')){
 console.log('PASS 10 themes, 80 approved illustrations and sentences; 3 negative controls detected.');
}else{
 const {chromium}=require('playwright');
 const server=http.createServer((req,res)=>{
  if(new URL(req.url,'http://127.0.0.1').pathname!==contract.route){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(bytes);
 });
 (async()=>{
  fs.mkdirSync(evidence,{recursive:true});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
   browser=await chromium.launch({headless:true,args:['--no-sandbox']});
   const origin='http://127.0.0.1:'+server.address().port;
   for(const [width,height] of contract.viewports){
    const viewport={width,height};
    const context=await browser.newContext({viewport,deviceScaleFactor:1});
    await context.route(/^https?:/,route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const locator=s=>page.locator(s);
    await page.goto(origin+contract.route+'#teema-02',{waitUntil:'domcontentloaded'});
    assert.equal(await locator('#theme').textContent(),'Talveriided');
    assert.equal(await locator('#themes option').count(),10);
    assert.equal(await locator('#pick button').count(),8);
    await page.getByRole('button',{name:'Pilt 3',exact:true}).click();
    await locator('#image').evaluate(img=>img.decode());
    const dimensions=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,natural:document.querySelector('#image').naturalWidth}));
    assert(dimensions.natural>160&&dimensions.scroll<=dimensions.w+1,'Missing illustration or horizontal overflow');
    assert.equal(await locator('#word').isVisible(),false);
    assert.equal(await locator('#sentence').isVisible(),false);
    if(width===1440)await page.screenshot({path:path.join(evidence,'talv-board-image-only.png')});
    await locator('#art').click();
    assert.equal(await locator('#word').innerText(),'kindad');
    assert.equal(await locator('#sentence').isVisible(),false);
    await locator('#art').press('Space');
    assert.equal(await locator('#sentence').innerText(),example);
    await page.screenshot({path:path.join(evidence,'talv-board-'+width+'.png')});
    await locator('#next').press('ArrowRight');
    assert.equal(await locator('#counter').innerText(),'Pilt 4 / 8');
    assert.equal(await locator('#sentence').isVisible(),false);
    await locator('#themes').selectOption({label:'Talvehommik linnas'});
    assert.equal(await locator('#counter').innerText(),'Pilt 1 / 8');
    assert.equal(await locator('#prev').isDisabled(),true);
    await page.getByRole('button',{name:'Pilt 8',exact:true}).click();
    assert.equal(await locator('#next').isDisabled(),true);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await locator('#theme').textContent(),'Talvehommik linnas');
    assert.equal(await locator('#word').isVisible(),false);
    assert.deepEqual(errors,[]);
    await context.close();
    console.log('PASS Talv board '+width+'×'+height);
   }
  }finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
 })().catch(e=>{console.error(e);process.exitCode=1});
}
