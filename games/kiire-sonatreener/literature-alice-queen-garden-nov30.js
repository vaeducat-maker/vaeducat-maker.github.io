(function(){
'use strict';
const card=document.getElementById('card'),libraryBtn=document.getElementById('libraryBtn'),pill=document.getElementById('pill'),sub=document.getElementById('sub');
if(!card||!libraryBtn)return;
const truth=[["Alice leidis suure värava.","Õige"],["Värava taga oli mets.","Vale"],["Aias kasvasid roosid.","Õige"],["Kaardid värvisid valgeid roose punaseks.","Õige"],["Kuninganna oli rooside üle väga õnnelik.","Vale"],["Kuninganna kandis krooni.","Õige"],["Kuninganna tahtis mängida jalgpalli.","Vale"],["Kroketimängus olid pallide asemel siilid.","Õige"],["Kroketikurikate asemel kasutati keppe.","Vale"],["Alice nägi mängu ajal Cheshire'i kassi.","Õige"],["Kuninganna otsustas, kes on süüdi.","Õige"],["Alice kartis kuningannat rohkem kui varem.","Vale"]];
const corrections=[["Alice läks väravast välja.","Alice läks väravast sisse."],["Aias kasvasid ainult sinised roosid.","Aias kasvasid punased, valged ja kollased roosid."],["Kaardid tahtsid roose valgeks värvida.","Kaardid tahtsid roose punaseks värvida."],["Kuninganna kandis peas mütsi.","Kuninganna kandis peas krooni."],["Kroketis olid pallide asemel jänesed.","Kroketis olid pallide asemel siilid."],["Alice ei näinud mängu ajal kedagi.","Alice nägi mängu ajal Cheshire'i kassi."],["Kuninganna ei otsustanud kunagi, kes oli süüdi.","Kuninganna otsustas, kes oli süüdi."],["Alice muutus järjest arglikumaks.","Alice muutus järjest julgemaks."]];
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if(!document.getElementById('aliceQueenGardenStyle')){
 const style=document.createElement('style');style.id='aliceQueenGardenStyle';
 style.textContent='.alice-queen-garden{display:grid;gap:15px;text-align:left}.alice-queen-garden .qg-sheet,.alice-queen-garden .qg-head{background:#fff;border:1px solid #dce8df;border-radius:16px;padding:17px}.alice-queen-garden .qg-head{background:#edf7f0}.alice-queen-garden h2{margin:4px 0 7px;font-size:23px}.alice-queen-garden h3{margin:0 0 12px;color:#245a3a;font-size:20px}.alice-queen-garden .qg-task{display:flex;gap:9px;padding:10px 0;border-bottom:1px solid #edf2ee;font-size:17px;line-height:1.55}.alice-queen-garden .qg-task:last-child{border-bottom:0}.alice-queen-garden .qg-idx{min-width:24px;color:#66786b;font-weight:800}.alice-queen-garden .qg-answer{display:block;color:#177341;font-weight:800}.alice-queen-garden .qg-false{color:#a53632}.alice-queen-garden .qg-muted{color:#64776a;font-size:14px}.alice-queen-garden .qg-source{display:block;color:#495b50}.alice-queen-garden .qg-note{font-size:13px;color:#64776a;margin-top:8px}@media(max-width:540px){.alice-queen-garden .qg-sheet,.alice-queen-garden .qg-head{padding:14px}.alice-queen-garden .qg-task{font-size:16px}}';
 document.head.appendChild(style);
}
function render(){
 if(pill)pill.textContent='📖 Eesti kirjandus';
 if(sub)sub.textContent='Урок 14 · Südamekuninganna aed';
 const t=truth.map((r,i)=>'<div class="qg-task"><span class="qg-idx">'+(i+1)+'.</span><div lang="et">'+e(r[0])+'<span class="qg-answer'+(r[1]==='Vale'?' qg-false':'')+'">'+e(r[1])+(i===0?'*':'')+'</span></div></div>').join('');
 const c=corrections.map((r,i)=>'<div class="qg-task"><span class="qg-idx">'+(i+1)+'.</span><div lang="et"><span class="qg-source">'+e(r[0])+'</span><span class="qg-answer">'+e(r[1])+'</span></div></div>').join('');
 card.innerHTML='<div class="alice-queen-garden"><section class="qg-head"><div class="qg-muted">📖 Eesti kirjandus · Урок 14</div><h2 lang="et">Südamekuninganna aed</h2><div class="qg-muted">30. november · Kodutöö</div></section><section class="qg-sheet"><h3 lang="et">1. Õige või vale?</h3><div class="qg-muted" lang="et">Kirjalikult vihikusse.</div>'+t+'<div class="qg-note" lang="ru">* В тексте: kõrge värav (высокие ворота), в задании: suur värav (большие ворота). Ответ Õige предполагается по смыслу.</div></section><section class="qg-sheet"><h3 lang="et">2. Igas lauses on üks viga. Paranda need (kirjalikult).</h3>'+c+'<div class="qg-note" lang="ru">В № 8 слово järjest сохранено из задания; в тексте сказано, что Алиса стала гораздо смелее.</div></section><button type="button" class="secondary" id="aliceQueenGardenBack">← К предметам</button></div>';
 card.querySelector('#aliceQueenGardenBack').onclick=()=>libraryBtn.click();
}
window.EDUKASS_LESSONS=window.EDUKASS_LESSONS||{};
window.EDUKASS_LESSONS.litAliceQueenGardenNov30=render;
})();
