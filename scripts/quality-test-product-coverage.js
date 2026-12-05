#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict');
const {checkCoverage,validateRegistry}=require('./quality-check-product-coverage');
const data=require('../quality/product-registry.json');
const audit='proov/stolbiki-mosaic-7q4m9k/index.html';
assert.deepEqual(validateRegistry(data),[],'Product registry must be valid');
const good=checkCoverage([audit],{data});
assert(good.passed,'Accepted Stolbiki regression must be allowed: '+good.violations);
const doc=checkCoverage(['docs/ADAPTIVE_LEARNING_VISION.md'],{data});
assert(doc.passed,'Docs-only changes are allowed');
const auditedTrainer=checkCoverage(['games/kiire-sonatreener/index.html'],{data});
assert(auditedTrainer.passed&&auditedTrainer.verifiedProducts.includes('games-kiire-sonatreener'),
 'POSITIVE CONTROL: individually audited Sõnatreener change must be allowed');
const unaudited=checkCoverage(['games/koolikott/index.html'],{data});
assert(!unaudited.passed&&unaudited.untestedProducts.includes('games-koolikott'),
 'NEGATIVE CONTROL: untested legacy game must still block release');
const unknown=checkCoverage(['games/new-game/index.html'],{data});
assert(!unknown.passed&&unknown.violations.some(x=>x.includes('unregistered')),
 'NEGATIVE CONTROL: unregistered new game must block release');
const inventory=checkCoverage([], {data,inventory:['materials/future-material/index.html']});
assert(!inventory.passed&&inventory.violations.some(x=>x.includes('Unregistered')),
 'NEGATIVE CONTROL: hidden new material must block release');
// A catalog-only release makes the prior combined homepage/catalog
// fingerprint obsolete. Exercise the active owner-approved release instead.
const winter=data.products.find(p=>p.id==='materials-talv-sonasalat-komplekt');
if(winter){
 const released=checkCoverage(['materials/index.html','data/catalog.json',winter.pathPrefix+'index.html'],{data});
 assert(released.passed&&released.verifiedProducts.includes(winter.id),
  'POSITIVE CONTROL: exact owner-approved Eesti keel catalog release must pass: '+released.violations);
 const record=require('../quality/publication-approvals/talv-komplekt-20261204.json');
 assert.deepEqual(Object.keys(record.allowedChangedSharedFiles).sort(),['data/catalog.json','materials/index.html'],
  'NEGATIVE CONTROL: winter catalog authorization cannot include homepage, UUS or shared styles');
}else{
 const released=checkCoverage(['index.html','data/catalog.json'],{data});
 assert(released.passed,
  'POSITIVE CONTROL: owner-signed, exact-fingerprint homepage/catalog public launch must pass: '+released.violations);
 const facebookFollow=checkCoverage(['index.html','styles.css'],{data});
 assert(facebookFollow.passed,
  'POSITIVE CONTROL: owner-approved exact-fingerprint Facebook header change must pass: '+facebookFollow.violations);
}
const pictureBook=checkCoverage(['index.html','pildiraamatud/talvepaev-pargis/index.html'],{data});
assert(pictureBook.passed&&pictureBook.verifiedProducts.includes('pildiraamatud-talvepaev-pargis'),pictureBook.violations.join('\n'));
assert(!checkCoverage([], {data,inventory:['pildiraamatud/unknown/index.html']}).passed,
 'NEGATIVE CONTROL: new picture books require their own audit');
const talvUus=checkCoverage(['index.html','home-refresh.js','data/catalog.json'],{data});
assert(talvUus.passed,'Owner-approved curated UUS placement must pass: '+talvUus.violations);
const shortlink=checkCoverage(['home-refresh.js'],{data});
assert(shortlink.passed,
 'POSITIVE CONTROL: exact, owner-approved shortlink navigation must pass: '+shortlink.violations);
const unrelatedShared=checkCoverage(['home.css'],{data});
assert(!unrelatedShared.passed&&unrelatedShared.violations.some(x=>x.includes('Shared')),
 'NEGATIVE CONTROL: approving shortlink must not unlock unrelated shared JS/CSS');
const asset=checkCoverage(['downloads/unknown-poster.pdf'],{data});
assert(!asset.passed&&asset.violations.some(x=>x.includes('Shared')),
 'NEGATIVE CONTROL: unowned printable/PDF must block release');
const bypass=JSON.parse(JSON.stringify(data));
bypass.products.find(x=>x.id==='games-koolikott').acceptance='verified';
assert(validateRegistry(bypass).some(x=>x.includes('missing approved source contract')),
 'NEGATIVE CONTROL: unverified products cannot be labelled verified without evidence');
console.log('PASS EDUKASS product change coverage: verified trainer allowed');
console.log('PASS independently audited Sõnatreener edit accepted');
console.log('PASS unaudited legacy edit remains blocked');
console.log('PASS unregistered game + material blocked');
console.log('PASS owner-approved exact-fingerprint public launch allowed; unrelated shared files still blocked');
console.log('PASS unowned shared PDF blocked');
console.log('PASS false verified label blocked');
