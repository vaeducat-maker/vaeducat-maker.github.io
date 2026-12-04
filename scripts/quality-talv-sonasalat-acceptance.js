#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const http=require('node:http');
const path=require('node:path');
const crypto=require('node:crypto');
const contract=require('../quality/talv-sonasalat-acceptance.json');
const entry='materials/talv-sonasalat/index.html';
const evidence=path.join(__dirname,'../artifacts/edukass-quality');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const sort=s=>[...s.toLowerCase()].sort().join('');
const bytes=fs.readFileSync(path.join(__dirname,'..',entry));
assert.equal(hash(bytes),contract.pageSha256);
const payload=bytes.toString('utf8').match(/<script type="application\/json" id="data">([\s\S]*?)<\/script>/)?.[1];
assert(payload);
assert.equal(hash(payload),contract.approvedPayloadSha256);
const puzzles=JSON.parse(payload);
assert.equal(puzzles.length,contract.themes);
const n=contract.gridSize, unique=new Set();
for (const [j,p] of puzzles.entries()){
 assert.equal(p.num,j+1);assert.equal(p.rows.length,contract.wordsPerTheme);
 assert.equal(p.grid.length,n);assert(p.grid.every(row=>row.length===n));
 assert.match(p.scene,/^data:image\/webp;base64,/);
 for(const [w,clue,anagram] of p.rows){
  assert(!unique.has(w));unique.add(w);assert.equal(sort(w),sort(anagram));assert.equal(clue.split('~').length,2);
  const [r,c,d]=p.key[w];assert(d===0||d===1);
  assert.equal(Array.from({length:w.length},(_,i)=>p.grid[r+(d?i:0)][c+(d?0:i)]).join('').toLowerCase(),w);
 }
}
assert.equal(unique.size,80);
async function audit(){
 const {chromium}=require('playwright');
 const server=http.createServer((req,res)=>{
  if(req.url!==contract.route){res.writeHead(404).end();return}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(bytes)
 });
 await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
 let browser;
 try {
  browser=await chromium.launch({headless:true});fs.mkdirSync(evidence,{recursive:true});
  for(const [width,height] of [[390,844],[844,390],[1440,900]]){
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<900});
   const page=await ctx.newPage(), errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+contract.route+'#teema-02');
   assert.equal(await page.locator('#theme').textContent(),'Talveriided');
   assert.equal(await page.locator('#topics option').count(),10);
   assert.equal(await page.locator('.item').count(),8);
   assert(!(await page.locator('.board').isVisible()));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth));
   const p=puzzles[1];
   const act=locator=>width<900?locator.tap():locator.click();
   await page.locator('#answer-0').fill('vale');
   await act(page.locator('#check'));
   assert.equal(await page.locator('#answer-0').getAttribute('aria-invalid'),'true');
   assert(!(await page.locator('.board').isVisible()));
   await act(page.locator('#mode-grid'));
   assert(await page.locator('.board').isVisible());
   assert.equal(await page.locator('.words li').count(),0);
   const earlyCells=page.locator('.cell');
   assert.equal(await earlyCells.count(),144);
   if(width===390){
    for(const [w] of p.rows){
     const [r,c,d]=p.key[w], a=r*n+c;
     await act(earlyCells.nth(a));await act(earlyCells.nth(a+(w.length-1)*(d?n:1)));
    }
    assert.equal(await page.locator('.words .done').count(),8);
    assert(await page.locator('#finish-words').isVisible());
    assert(!(await page.locator('#reward-next').isVisible()));
    assert.equal(await page.locator('#progress').textContent(),'0 / 10 tehtud');
    await act(page.locator('#finish-words'));
   }else await act(page.locator('#mode-words'));
   assert.equal(await page.locator('#answer-0').inputValue(),'vale');
   assert.equal(await page.locator('#answer-0').getAttribute('inputmode'),'none');
   const keys=await page.locator('#letters button').evaluateAll(bs=>bs.map(b=>b.dataset.key));
   assert.deepEqual(keys.slice().sort(),[...'abcdefghijklmnopqrstuvwxyzõäöüšž','delete','next'].sort());
   await page.locator('#answer-0').fill('');
   for(const [i,[w]] of p.rows.entries()){
    if(i>0)await act(page.locator('#letters [data-key=next]'));
    assert.equal(await page.locator('input:focus').getAttribute('id'),'answer-'+i);
    for(const ch of w)await act(page.locator('#letters [data-key="'+ch+'"]'));
    if(i===0){
     await act(page.locator('#letters [data-key=ž]'));
     await act(page.locator('#letters [data-key=delete]'));
    }
    assert.equal(await page.locator('#answer-'+i).inputValue(),w);
   }
   await act(page.locator('#check'));
   assert(!(await page.locator('#letters').isVisible()));
   const cells=page.locator('.cell');
   assert.equal(await cells.count(),144);assert(!(await page.locator('#word-step').isVisible()));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth===document.documentElement.clientWidth));
   await page.screenshot({path:path.join(evidence,'talv-sonasalat-'+width+'x'+height+'.png')});
   if(width===390){
    await act(cells.nth(143));await act(cells.nth(0));
    assert.match(await page.locator('#gridstatus').textContent(),/Ei klapi/);
    for(const [w] of p.rows){
     const [r,c,d]=p.key[w], a=r*n+c;
     await act(cells.nth(a));await act(cells.nth(a+(w.length-1)*(d?n:1)));
    }
    assert.equal(await page.locator('.words .done').count(),8);
    assert(await page.locator('#reward').isVisible());
    await page.reload();assert(await page.locator('#reward').isVisible());
    await act(page.locator('#mode-words'));
    assert(await page.locator('#word-step').isVisible());
    await act(page.locator('#mode-grid'));await act(page.getByRole('button',{name:'Järgmine teema'}));
    assert.equal(await page.locator('#theme').textContent(),'Talvemängud');
    assert(!(await page.locator('.board').isVisible()));
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
  }
  console.log('PASS student Sõnasalat: 10 themes, 80 unique answers, 3 viewports, mobile touch, 2-stage solving and progress persistence');
 } finally {
  if(browser) await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
}
audit().catch(e=>{console.error(e);process.exitCode=1});
