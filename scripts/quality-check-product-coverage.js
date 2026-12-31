#!/usr/bin/env node
'use strict';
// EDUKASS coverage watchdog. A product without its own independently
// executed acceptance audit is NOT allowed to slip into a release.
const fs=require('node:fs');
const path=require('node:path');
const cp=require('node:child_process');
const assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const registryPath=path.join(ROOT,'quality/product-registry.json');
const registry=JSON.parse(fs.readFileSync(registryPath,'utf8'));
const candidateRoots=new Set(['games','materials','proov','pildiraamatud']);
const crypto=require('node:crypto');
const PUBLIC_ENTRY_APPROVAL='quality/publication-approvals/stolbiki-20261031.json';
const blobHash=body=>crypto.createHash('sha1').update('blob '+body.length).update(Buffer.from([0])).update(body).digest('hex');
const pictureBooksLink='      <a href="/pildiraamatud/">Pildiraamatud</a>\n';
function approvedPictureBooksHomepage(){
  const recordPath=path.join(ROOT,'quality/publication-approvals/pildiraamatud-20261205.json');
  if(!fs.existsSync(recordPath))return null;
  const r=JSON.parse(fs.readFileSync(recordPath,'utf8'));
  const audit='scripts/quality-talvepaev-pildiraamat.js';
  const signed=r.allowedChangedSharedFiles||{};
  const body=fs.readFileSync(path.join(ROOT,'index.html'));
  const hash=blobHash(body);
  const html=body.toString('utf8');
  if(r.schemaVersion!==1||r.ownerApproval!==true||r.status!=='owner-approved-publication'||
     r.changeId!=='pildiraamatud-20261205'||r.publicEntry!=='pildiraamatud/index.html'||r.sourceAudit!==audit||
     Object.keys(signed).length!==1||signed['index.html']!==hash||
     !fs.existsSync(path.join(ROOT,audit))||!fs.readFileSync(path.join(ROOT,audit),'utf8').includes('PICTURE_BOOK_NAVIGATION_AUDIT')||
     html.split(pictureBooksLink).length!==2)return null;
  return {hash,priorHash:blobHash(Buffer.from(html.replace(pictureBooksLink,'')))};
}
function beforeApprovedPictureBookClick(body){
  const p=path.join(ROOT,'quality/publication-approvals/pildiraamat-click-20261205.json');
  if(!fs.existsSync(p))return body;
  const r=JSON.parse(fs.readFileSync(p,'utf8'));
  const audit='scripts/quality-talvepaev-pildiraamat.js';
  const link='<a class="home-text-link" href="/pildiraamatud/talvepaev-pargis/"';
  const tracked=link+` onclick="if(window.plausible)window.plausible('Talvepaev Pargis Click')">`;
  const html=body.toString('utf8');
  if(r.schemaVersion!==1||r.ownerApproval!==true||r.status!=='owner-approved-publication'||
     r.changeId!=='pildiraamat-click-20261205'||r.publicEntry!=='index.html'||r.sourceAudit!==audit||
     Object.keys(r.allowedChangedSharedFiles||{}).length!==1||r.allowedChangedSharedFiles['index.html']!==blobHash(body)||
     html.split(tracked).length!==2||!fs.readFileSync(path.join(ROOT,audit),'utf8').includes('PICTURE_BOOK_CLICK_AUDIT'))return body;
  const prior=Buffer.from(html.replace(tracked,link+'>'));
  return blobHash(prior)===r.priorHomepage?prior:body;
}
function approvedPictureBookUus(){
  const p=path.join(ROOT,'quality/publication-approvals/pildiraamat-uus-20261205.json');
  if(!fs.existsSync(p))return false;
  const r=JSON.parse(fs.readFileSync(p,'utf8'));
  const prior=JSON.parse(fs.readFileSync(path.join(ROOT,'quality/publication-approvals/pildiraamatud-20261205.json'),'utf8'));
  const body=beforeApprovedPictureBookClick(fs.readFileSync(path.join(ROOT,'index.html')));
  const html=body.toString('utf8');
  const scope=/(<section class="home-new" id="uus"[^>]*>)[\s\S]*?(<\/section>)/;
  const outside=html.replace(scope,'$1$2');
  const audit='scripts/november-publication-browser-audit.js';
  return r.schemaVersion===1&&r.ownerApproval===true&&r.status==='owner-approved-publication'&&
    r.changeId==='pildiraamat-uus-20261205'&&r.publicEntry==='index.html'&&r.sourceAudit===audit&&
    prior.ownerApproval===true&&r.priorHomepage===prior.allowedChangedSharedFiles['index.html']&&
    Object.keys(r.allowedChangedSharedFiles||{}).length===1&&r.allowedChangedSharedFiles['index.html']===blobHash(body)&&
    scope.test(html)&&r.unchangedOutsideUusSha256===crypto.createHash('sha256').update(outside).digest('hex')&&
    fs.readFileSync(path.join(ROOT,audit),'utf8').includes('PICTURE_BOOK_UUS_BROWSER_AUDIT');
}
function isAuthorizedSharedPublication(file){
  // Bind the new placement to the exact approved pages and the unchanged refresh script.
  const allowed = ['index.html','materials/index.html','data/catalog.json','home-refresh.js'];
  if (allowed.includes(file)) {
    const record = JSON.parse(fs.readFileSync(path.join(ROOT,'quality/publication-approvals/jaanuar-20261230.json'),'utf8'));
    const audit = 'scripts/november-publication-browser-audit.js';
    if (record.schemaVersion===1 && record.ownerApproval===true &&
        record.status==='owner-approved-publication' && record.changeId==='jaanuar-20261230' &&
        record.publicEntry==='rahvakalender/jaanuar/index.html' && record.catalogId==='rahvakalender-jaanuar' &&
        record.sourceAudit===audit && Object.keys(record.allowedSharedFiles).length===allowed.length &&
        allowed.every(key=>blobHash(fs.readFileSync(path.join(ROOT,key)))===record.allowedSharedFiles[key]) &&
        fs.readFileSync(path.join(ROOT,audit),'utf8').includes('JANUARY_PUBLICATION_BROWSER_AUDIT')) return true;
  }
  // Owner authorized exactly one homepage menu link for the new section.
  const booksHome=approvedPictureBooksHomepage();
  const booksUus=approvedPictureBookUus();
  if(file==='index.html'&&(booksHome||booksUus))return true;
  // Owner approved the curated UUS homepage order, not changes to any kit or game.
  if(['index.html','home-refresh.js','data/catalog.json'].includes(file)){
    const p=path.join(ROOT,'quality/publication-approvals/talv-uus-20261204.json');
    if(fs.existsSync(p)){
      const r=JSON.parse(fs.readFileSync(p,'utf8'));
      const audit='scripts/november-publication-browser-audit.js';
      const signed=r.allowedChangedSharedFiles||{};
      const allowed=['index.html','home-refresh.js','data/catalog.json'];
      if(r.schemaVersion===1&&r.ownerApproval===true&&r.status==='owner-approved-publication'&&
         r.changeId==='talv-uus-20261204'&&r.publicEntry==='index.html'&&r.sourceAudit===audit&&
         Object.keys(signed).length===allowed.length&&
         allowed.every(key=>{
           const body=fs.readFileSync(path.join(ROOT,key));
           return blobHash(body)===signed[key]||(key==='index.html'&&(booksHome?.priorHash===signed[key]||booksUus));
         })&&fs.readFileSync(path.join(ROOT,audit),'utf8').includes('TALV_UUS_BROWSER_AUDIT'))return true;
    }
  }
  // The owner authorized one free study kit in Eesti keel, not homepage or UUS.
  // Both changed catalog entries must match the scoped publication record.
  if(file==='data/catalog.json'){
    const p=path.join(ROOT,'quality/publication-approvals/talv-komplekt-20261204.json');
    if(fs.existsSync(p)){
      const r=JSON.parse(fs.readFileSync(p,'utf8'));
      const a='scripts/quality-talv-komplekt-acceptance.js';
      const signed=r.allowedChangedSharedFiles||{};
      if(r.schemaVersion===1&&r.ownerApproval===true&&r.status==='owner-approved-publication'&&
         r.changeId==='talv-komplekt-20261204'&&r.publicEntry==='materials/talv-sonasalat-komplekt/index.html'&&
         r.catalogId==='sonasalat-talv-komplekt'&&r.sourceAudit===a&&
         Object.keys(signed).length===2&&fs.existsSync(path.join(ROOT,a))&&
         fs.readFileSync(path.join(ROOT,a),'utf8').includes('TALV_KOMPLEKT_EESTI_KEEL')&&
         ['data/catalog.json','materials/index.html'].every(key=>{
           const body=fs.readFileSync(path.join(ROOT,key));
           return crypto.createHash('sha1').update('blob '+body.length).update(Buffer.from([0])).update(body).digest('hex')===signed[key];
         }))return true;
    }
  }
  // Exact winter homepage bytes, retaining the already-approved December catalog unchanged.
  if(['index.html','data/catalog.json'].includes(file)){
    const recordPath=path.join(ROOT,'quality/publication-approvals/winter-home-20261203.json');
    if(fs.existsSync(recordPath)){
      const r=JSON.parse(fs.readFileSync(recordPath,'utf8'));
      const prior=JSON.parse(fs.readFileSync(path.join(ROOT,'quality/publication-approvals/detsember-20261203.json'),'utf8'));
      const audit='scripts/november-publication-browser-audit.js';
      const signed=r.allowedChangedSharedFiles||{};
      const matches=(key,hash)=>{
        const body=fs.readFileSync(path.join(ROOT,key));
        return /^[a-f0-9]{40}$/.test(hash||'')&&
          crypto.createHash('sha1').update('blob '+body.length).update(Buffer.from([0])).update(body).digest('hex')===hash;
      };
      if(r.schemaVersion===1&&r.status==='owner-approved-publication'&&r.ownerApproval===true&&
         r.changeId==='winter-home-20261203'&&r.publicEntry==='index.html'&&r.sourceAudit===audit&&
         Object.keys(signed).length===1&&matches('index.html',signed['index.html'])&&
         prior.ownerApproval===true&&prior.status==='owner-approved-publication'&&
         prior.changeId==='detsember-20261203'&&
         ['data/catalog.json','materials/index.html'].every(k=>matches(k,prior.allowedChangedSharedFiles[k]))&&
         fs.readFileSync(path.join(ROOT,audit),'utf8').includes('DECEMBER_HOME_HERO_AUDIT'))return true;
    }
  }
  // This owner-approved December release uses the same exact-blob mechanism
  // as November. It grants no permissions to different bytes or future releases.
  if(['index.html','data/catalog.json'].includes(file)){
    const p=path.join(ROOT,'quality/publication-approvals/detsember-20261203.json');
    if(fs.existsSync(p)){
      const r=JSON.parse(fs.readFileSync(p,'utf8'));
      const audit='scripts/november-publication-browser-audit.js';
      const signed=r.allowedChangedSharedFiles||{};
      if(r.schemaVersion===1&&r.status==='owner-approved-publication'&&r.ownerApproval===true&&
         r.changeId==='detsember-20261203'&&r.publicEntry==='rahvakalender/detsember/index.html'&&
         r.catalogId==='rahvakalender-detsember'&&r.sourceAudit===audit&&
         Object.keys(signed).length===3&&
         ['index.html','materials/index.html','data/catalog.json'].every(key=>{
           const b=fs.readFileSync(path.join(ROOT,key));
           return crypto.createHash('sha1').update('blob '+b.length).update(Buffer.from([0])).update(b).digest('hex')===signed[key];
         })&&fs.readFileSync(path.join(ROOT,audit),'utf8').includes('DECEMBER_PUBLICATION_BROWSER_AUDIT'))return true;
    }
  }
  // Exact-byte scoped approval for the owner-approved rounding game release.
  if(['index.html','data/catalog.json'].includes(file)){
    const p=path.join(ROOT,'quality/publication-approvals/umardamine-20261125.json');
    if(fs.existsSync(p)){
      const r=JSON.parse(fs.readFileSync(p,'utf8'));
      const a='scripts/quality-umardamine-acceptance.js';
      if(r.schemaVersion===1&&r.ownerApproval===true&&r.status==='owner-approved-publication'&&r.changeId==='umardamine-20261125'&&r.publicEntry==='games/umardamine/index.html'&&r.catalogId==='umardamine'&&r.sourceAudit===a&&Object.keys(r.allowedChangedSharedFiles||{}).length===2&&fs.existsSync(path.join(ROOT,a))&&fs.readFileSync(path.join(ROOT,a),'utf8').includes('UMARDAMINE_PUBLIC_NAVIGATION')){
        const b=fs.readFileSync(path.join(ROOT,file));
        if(crypto.createHash('sha1').update('blob '+b.length).update(Buffer.from([0])).update(b).digest('hex')===r.allowedChangedSharedFiles[file])return true;
      }
    }
  }

  // NOVEMBER_AUTOPLAY_MAGNET_BROWSER_AUDIT — only the newly approved
  // homepage bytes are allowed; all other shared-file revisions remain blocked.
  if(file==='index.html'){
    const recordPath=path.join(ROOT,'quality/publication-approvals/november-autoplay-20261113.json');
    if(fs.existsSync(recordPath)){
      let record;
      try{record=JSON.parse(fs.readFileSync(recordPath,'utf8'))}catch{record=null}
      const auditPath='scripts/november-publication-browser-audit.js';
      const exact=record?.allowedChangedSharedFiles;
      if(record?.schemaVersion===1&&record?.status==='owner-approved-publication'&&
         record?.ownerApproval===true&&record?.changeId==='november-autoplay-20261113'&&
         record?.publicEntry==='rahvakalender/november/index.html'&&
         record?.sourceAudit===auditPath&&exact&&Object.keys(exact).length===1&&
         /^[a-f0-9]{40}$/.test(exact[file]||'')&&
         fs.existsSync(path.join(ROOT,auditPath))&&
         fs.readFileSync(path.join(ROOT,auditPath),'utf8').includes('NOVEMBER_AUTOPLAY_MAGNET_BROWSER_AUDIT')){
        const body=fs.readFileSync(path.join(ROOT,file));
        const sha=crypto.createHash('sha1').update('blob '+body.length)
          .update(Buffer.from([0])).update(body).digest('hex');
        if(sha===exact[file])return true;
      }
    }
  }

  // The user approved this exact short-link/navigation change. It cannot unlock
  // another shared file or even another revision of home-refresh.js.
  if(file==='home-refresh.js'){
    const recordPath=path.join(ROOT,'quality/publication-approvals/korrutustabel-shortlink-20261105.json');
    if(fs.existsSync(recordPath)){
      let r;
      try{r=JSON.parse(fs.readFileSync(recordPath,'utf8'))}catch{r=null}
      const sourceAudit='scripts/korrutustabel-shortlink-browser-audit.js';
      const approved=r?.allowedChangedSharedFiles;
      if(r?.schemaVersion===1&&r?.status==='owner-approved-publication'&&
         r?.ownerApproval===true&&r?.changeId==='korrutustabel-shortlink-20261105'&&
         r?.sourceAudit===sourceAudit&&
         approved&&Object.keys(approved).length===1&&
         /^[a-f0-9]{40}$/.test(approved[file]||'')&&
         fs.existsSync(path.join(ROOT,sourceAudit))&&
         fs.readFileSync(path.join(ROOT,sourceAudit),'utf8').includes('KORRUTUSTABEL_SHORTLINK_BROWSER_AUDIT')){
        const body=fs.readFileSync(path.join(ROOT,file));
        const sha=crypto.createHash('sha1').update('blob '+body.length)
          .update(Buffer.from([0])).update(body).digest('hex');
        if(sha===approved[file])return true;
      }
    }
  }
  // A scoped, owner-approved release may change only the exact approved
  // bytes of homepage/catalog. Other shared files remain BLOCKED as before.
  // EDUKASS owner-approved, exact-blob Facebook header release.
  // This grants access ONLY to two approved shared files. It is not a wildcard.
  if(['index.html','styles.css'].includes(file)){
    const recordPath=path.join(ROOT,'quality/publication-approvals/facebook-follow-20261103.json');
    if(fs.existsSync(recordPath)){
      let r;
      try{r=JSON.parse(fs.readFileSync(recordPath,'utf8'))}catch{r=null}
      const auditPath=path.join(ROOT,'scripts/facebook-follow-browser-audit.js');
      const signed=r?.allowedChangedSharedFiles;
      if(r?.schemaVersion===1&&r?.status==='owner-approved-publication'&&
         r?.ownerApproval===true&&r?.changeId==='facebook-follow-header-20261103'&&
         r?.sourceAudit==='scripts/facebook-follow-browser-audit.js'&&
         signed&&Object.keys(signed).length===2&&
         Object.keys(signed).every(x=>['index.html','styles.css'].includes(x))&&
         typeof signed[file]==='string'&&/^[a-f0-9]{40}$/.test(signed[file])&&
         fs.existsSync(auditPath)&&
         fs.readFileSync(auditPath,'utf8').includes('FACEBOOK_FOLLOW_BROWSER_AUDIT')){
        const body=fs.readFileSync(path.join(ROOT,file));
        const sha=crypto.createHash('sha1').update('blob '+body.length)
          .update(Buffer.from([0])).update(body).digest('hex');
        if(sha===signed[file])return true;
      }
    }
  }
  // NOVEMBER_POSTER_PRESENTATION_BROWSER_AUDIT: narrow owner-approved
  // publication of November in Eesti keel and homepage UUS. This is NOT a
  // wildcard release: only these two exact Git blob fingerprints pass.
  if(['index.html','data/catalog.json','assets/timetable-preview.js'].includes(file)){
    const recordPath=path.join(ROOT,'quality/publication-approvals/november-20261112.json');
    if(fs.existsSync(recordPath)){
      let record;
      try{record=JSON.parse(fs.readFileSync(recordPath,'utf8'))}catch{record=null}
      const auditPath='scripts/november-publication-browser-audit.js';
      const approved=record?.allowedChangedSharedFiles;
      if(record?.schemaVersion===1&&record?.status==='owner-approved-publication'&&
         record?.ownerApproval===true&&record?.changeId==='november-20261112'&&
         record?.publicEntry==='rahvakalender/november/index.html'&&
         record?.catalogId==='rahvakalender-november'&&record?.sourceAudit===auditPath&&
         approved&&Object.keys(approved).length===3&&
         ['index.html','data/catalog.json','assets/timetable-preview.js'].every(key=>/^[a-f0-9]{40}$/.test(approved[key]||''))&&
         fs.existsSync(path.join(ROOT,auditPath))&&
         fs.readFileSync(path.join(ROOT,auditPath),'utf8').includes('NOVEMBER_POSTER_PRESENTATION_BROWSER_AUDIT')){
        const body=fs.readFileSync(path.join(ROOT,file));
        const sha=crypto.createHash('sha1').update('blob '+body.length)
          .update(Buffer.from([0])).update(body).digest('hex');
        if(sha===approved[file])return true;
      }
    }
  }
  if(!['index.html','data/catalog.json'].includes(file))return false;
  const recordPath=path.join(ROOT,PUBLIC_ENTRY_APPROVAL);
  if(!fs.existsSync(recordPath))return false;
  let record;
  try{record=JSON.parse(fs.readFileSync(recordPath,'utf8'))}catch{return false}
  if(record?.schemaVersion!==1||record?.ownerApproval!==true||
     record?.publicEntry!=='kirjalik-arvutamine/index.html'||
     record?.catalogId!=='kirjalik-arvutamine'||
     record?.sourceAudit!=='scripts/stolbiki-prelaunch-audit.js')return false;
  const approved=record.allowedChangedSharedFiles?.[file];
  if(typeof approved!=='string'||!/^[a-f0-9]{40}$/.test(approved))return false;
  const contents=fs.readFileSync(path.join(ROOT,file));
  const blobSha=crypto.createHash('sha1')
    .update('blob '+contents.length).update(Buffer.from([0])).update(contents).digest('hex');
  if(blobSha!==approved)return false;
  const auditPath=path.join(ROOT,record.sourceAudit);
  if(!fs.existsSync(auditPath)||
     !fs.readFileSync(auditPath,'utf8').includes('PUBLIC_LAUNCH_NAVIGATION'))return false;
  return true;
}


function productPrefix(file){
  const parts=String(file).replaceAll('\\','/').split('/');
  if(parts.length<3||!candidateRoots.has(parts[0]))return null;
  return parts[0]+'/'+parts[1]+'/';
}
function validateRegistry(data=registry,{exists=fs.existsSync,read=p=>fs.readFileSync(p,'utf8')}={}){
  const violations=[];
  const check=(good,message)=>{if(!good)violations.push(message)};
  check(data?.schemaVersion===1,'Product registry schema must be version 1');
  check(Array.isArray(data?.products)&&data.products.length>0,'Product registry must list products');
  const seen=new Set(),ids=new Set();
  for(const p of data?.products||[]){
    check(typeof p.id==='string'&&p.id.length>3,'Product missing stable id');
    if(ids.has(p.id))violations.push('Duplicate product id: '+p.id);
    ids.add(p.id);
    check(typeof p.pathPrefix==='string'&&!!productPrefix(p.pathPrefix+'index.html')&&
      p.pathPrefix===productPrefix(p.pathPrefix+'index.html'),
      'Invalid product scope: '+p.pathPrefix);
    if(seen.has(p.pathPrefix))violations.push('Duplicate product scope: '+p.pathPrefix);
    seen.add(p.pathPrefix);
    check(['verified','requires-individual-audit'].includes(p.acceptance),
      p.id+': missing explicit acceptance status');
    if(p.acceptance==='verified'){
      check(typeof p.sourceContract==='string',p.id+': missing approved source contract');
      check(typeof p.visualAudit==='string',p.id+': missing real result audit');
      const contractFile=path.resolve(ROOT,p.sourceContract||'INVALID');
      const auditFile=path.resolve(ROOT,p.visualAudit||'INVALID');
      const inside=abs=>abs.startsWith(ROOT+path.sep);
      check(inside(contractFile)&&exists(contractFile),p.id+': approved source contract not found');
      check(inside(auditFile)&&exists(auditFile),p.id+': independent result audit not found');
      if(inside(contractFile)&&exists(contractFile)){
        try {
          const contract=JSON.parse(read(contractFile));
          check(contract.page===p.pathPrefix+'index.html',
            p.id+': source contract does not describe this product');
        }catch(e){violations.push(p.id+': cannot read approved source contract: '+e.message)}
      }
      if(inside(auditFile)&&exists(auditFile)){
        const text=read(auditFile);
        check(text.includes(p.pathPrefix+'index.html'),
          p.id+': result audit does not reference product page');
      }
    }
  }
  return violations;
}
function checkCoverage(files,{data=registry,inventory=[]}={}){
  const violations=validateRegistry(data);
  const byPrefix=new Map((data.products||[]).map(p=>[p.pathPrefix,p]));
  const watched=new Set(),untested=new Set();
  for(const file of inventory){
    const prefix=productPrefix(file);
    if(prefix&&!byPrefix.has(prefix))violations.push('Unregistered EDUKASS product exists: '+prefix);
  }
  for(const file of files){
    const prefix=productPrefix(file);
    if(prefix){
      const p=byPrefix.get(prefix);
      if(!p){violations.push('Changed unregistered product: '+prefix);continue}
      watched.add(p.id);
      if(p.acceptance!=='verified'){
        untested.add(p.id);
        violations.push('Cannot release untested '+p.id+' ('+file+'). Register approved source and independent result audit first.');
      }
      continue;
    }
    // Unowned shared assets can silently change what is shown in MANY
    // products. Require explicit mapping to the affected product(s) first.
    if(/^(assets\/|downloads\/|data\/catalog\.json$|(?:home\.css|home-refresh\.js|styles\.css|index\.html)$)/.test(file)){
      if(!isAuthorizedSharedPublication(file))
        violations.push('Shared public asset/page changed without owner-scoped result contract: '+file);
    }
  }
  return {passed:violations.length===0,changedFiles:files.length,
    verifiedProducts:[...watched].sort(),untestedProducts:[...untested].sort(),violations:[...new Set(violations)]};
}
function git(args){
  return cp.execFileSync('git',args,{cwd:ROOT,encoding:'utf8',maxBuffer:8*1024*1024});
}
function changedFiles(){
  const eventFile=process.env.GITHUB_EVENT_PATH;
  // PRs must be compared against their target branch, not the previous
  // branch-push commit (which could include a reverted experimental edit).
  let base=process.env.GITHUB_BASE_REF?'origin/'+process.env.GITHUB_BASE_REF:null;
  if(!base&&eventFile&&fs.existsSync(eventFile)){
    try{
      const e=JSON.parse(fs.readFileSync(eventFile,'utf8'));
      if(/^[0-9a-f]{40}$/.test(e.before||'')&&!/^0{40}$/.test(e.before))base=e.before;
    }catch{}
  }
  if(!base&&process.env.GITHUB_BASE_REF){
    base='origin/'+process.env.GITHUB_BASE_REF;
  }
  if(!base)base='HEAD^';
  const changed=git(['diff','--name-only','--diff-filter=ACMRD',base,'HEAD']);
  return changed.trim().split('\n').filter(Boolean);
}
function inventoryFiles(){
  return git(['ls-files','games','materials','proov','pildiraamatud']).trim().split('\n').filter(Boolean);
}
function main(){
  const flags=new Set(process.argv.slice(2));
  const files=flags.has('--all')?[]:changedFiles();
  const report=checkCoverage(files,{inventory:inventoryFiles()});
  const out=path.join(ROOT,'artifacts/edukass-quality');
  fs.mkdirSync(out,{recursive:true});
  const summary={
    ...report,registryCount:registry.products.length,
    individuallyAuditedCount:registry.products.filter(p=>p.acceptance==='verified').length,
    coverageNotes:'Non-audited legacy products are inventoried, not certified. Changes are blocked until individual audit exists.'
  };
  fs.writeFileSync(path.join(out,'product-coverage.json'),JSON.stringify(summary,null,2)+'\n');
  const md='# EDUKASS product scope coverage\n\n'+
    'Registered products: '+summary.registryCount+'\n\n'+
    'Individually audited: '+summary.individuallyAuditedCount+'\n\n'+
    'Changed product(s) with full audit: '+(report.verifiedProducts.join(', ')||'(none)')+'\n\n'+
    (report.passed?'**PASS**':'**BLOCKED**')+'\n\n'+
    report.violations.map(x=>'- '+x).join('\n')+'\n';
  fs.writeFileSync(path.join(out,'product-coverage.md'),md);
  process.stdout.write(md);
  if(!report.passed)process.exitCode=1;
}
if(require.main===module)main();
module.exports={productPrefix,validateRegistry,checkCoverage};
