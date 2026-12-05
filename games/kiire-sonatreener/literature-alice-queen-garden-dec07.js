(function(){
'use strict';
const card=document.getElementById('card'),libraryBtn=document.getElementById('libraryBtn'),pill=document.getElementById('pill'),sub=document.getElementById('sub');
if(!card||!libraryBtn)return;
const answers=["metsarada","väravat","aed","roose","kaardid","punaseks","valged","punaseid","vihaseks","trompetihääl","Südamekuninganna","kroon","kroketikurikas","kroketit","siilid","flamingod","kaartidest","Irvik-Kass","jooksis minema","käskude","julgemaks"];
const paragraphs=[
"Pärast teepidu kõndis Alice mööda ___ edasi.",
"Mõne aja pärast märkas ta enda ees kõrget ___. Värava taga oli suur ja ilus ___.",
"Aed oli täis ___. Kõikjal olid punased, valged ja kollased roosid. Alice nägi kolme väikest tegelast. Need olid ___.",
"Nad kandsid valgeid riideid ja värvisid roosipõõsaid ___.",
"Kaardid istutasid kogemata ___ roosid, aga kuninganna tahtis ___ roose.",
"Nad kartsid, et kuninganna saab väga ___. Äkki kostis kaugelt vali ___. Kõik jäid vait.",
"Aeda tuli ___ koos suure rongkäiguga.",
"Kuningannal oli peas suur ___ ja käes väike ___. Kuninganna tahtis hakata mängima ___.",
"Selles kummalises mängus olid pallid elusad ___, kurikad olid ___ ja väravad olid tehtud ___.",
"Alice nägi puu oksal tuttavat nägu. See oli ___. Lõpuks kutsus kuninganna Alice'i endaga mängima.",
"Alice proovis siili lüüa, kuid siil ___.",
"Alice mõistis, et Imedemaal ei pea ta alati teiste ___ järgi tegutsema. Ta tundis, et on muutunud palju ___."];
const retelling=[
["Pärast teepidu läks Alice edasi. Ta nägi suurt aeda. Aias oli palju roose.","После чаепития Алиса пошла дальше. Она увидела большой сад. В саду было много роз."],
["Alice nägi kolme kaarti. Nad värvisid valgeid roose punaseks, sest kuninganna tahtis punaseid roose. Kaardid kartsid kuningannat.","Алиса увидела три карты. Они красили белые розы в красный цвет, потому что королева хотела красные розы. Карты боялись королевы."],
["Aeda tuli Südamekuninganna. Tal oli peas kroon ja käes kroketikurikas.","В сад пришла Королева Червей. На голове у неё была корона, а в руке — молоток для крокета."],
["Kuninganna tahtis mängida kroketit. Pallid olid siilid, kurikad olid flamingod ja väravad olid kaartidest.","Королева хотела играть в крокет. Мячами были ежи, молотками — фламинго, а ворота были сделаны из карт."],
["Alice nägi puu otsas Irvik-Kassi. Kuninganna kutsus Alice'i mängima. Alice proovis siili lüüa, aga siil jooksis minema.","Алиса увидела на дереве Чеширского Кота. Королева пригласила Алису играть. Алиса попыталась ударить ежа, но ёж убежал."],
["Alice sai aru, et ta ei pea alati teiste käske täitma. Ta muutus julgemaks.","Алиса поняла, что ей не всегда нужно выполнять чужие приказы. Она стала смелее."]];
const e=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(){
if(pill)pill.textContent='📖 Eesti kirjandus';
if(sub)sub.textContent='Урок 15 · Südamekuninganna aed';
if(!document.getElementById('aliceDec07Style')){
const style=document.createElement('style');style.id='aliceDec07Style';style.textContent='.alice-dec07{text-align:left;display:grid;gap:14px;color:#21332a}.alice-dec07 section{border:1px solid #dce8df;border-radius:16px;background:white;padding:16px}.alice-dec07 h2,.alice-dec07 h3{margin:0 0 12px;color:#245a3a}.alice-dec07 p{font-size:17px;line-height:1.75;margin:10px 0}.alice-dec07 input{display:inline-block;max-width:100%;font-size:16px;padding:5px 7px;border:1px solid #aebfb4;border-radius:6px;vertical-align:baseline;box-sizing:border-box;background:#fff;color:#20342b}.alice-dec07 input.correct{border:2px solid #22824c;background:#eef9f0}.alice-dec07 input.wrong{border:2px solid #bb4545;background:#fff2f2}.alice-dec07 .dec-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.alice-dec07 .dec-note{font-size:14px;color:#54685c}.alice-dec07 .dec-ru{font-size:15px;line-height:1.55;color:#52675a;margin-bottom:12px}.alice-dec07 [hidden]{display:none!important}.alice-dec07 .dec-bank{line-height:1.7;font-size:16px}.alice-dec07 .dec-answer{color:#177341;font-weight:700}';document.head.appendChild(style);
}
let n=0;
const task=paragraphs.map(p=>'<p lang="et">'+e(p).replace(/___/g,()=>{const i=n++;return '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Lünk '+(i+1)+'" data-blank="'+i+'" style="width:'+Math.min(190,Math.max(92,answers[i].length*9+22))+'px" placeholder="'+(i+1)+'">';})+'</p>').join('');
const filled=paragraphs.map(p=>'<p lang="et">'+e(p)+'</p>').join('');
let k=0;
const solution=filled.replace(/___/g,()=>'<strong class="dec-answer">'+e(answers[k++])+'</strong>');
const bank=answers.map((a,i)=>i===1?'värav':a).map(e).join(' · ');
const story=retelling.map(r=>'<p lang="et">'+e(r[0])+'</p><div class="dec-ru" lang="ru" hidden>'+e(r[1])+'</div>').join('');
card.innerHTML='<div class="alice-dec07"><section><div class="dec-note">📖 Eesti kirjandus · Урок 15 · 07.12.2026</div><h2>Südamekuninganna aed</h2></section><section><h3>1. Täida lüngad</h3><div lang="et">Täida lüngad teksti põhjal sobivate sõnadega.</div><p class="dec-bank"><strong>Sõnad abiks:</strong> '+bank+'</p><div id="aliceDecTask">'+task+'</div><div class="dec-actions"><button type="button" class="secondary" id="aliceDecCheck">Kontrolli</button><button type="button" class="secondary" id="aliceDecShow">Näita vastuseid</button><button type="button" class="secondary" id="aliceDecReset">Alusta uuesti</button></div><div id="aliceDecResult" role="status" aria-live="polite"></div><div id="aliceDecSolution" hidden>'+solution+'</div><p class="dec-note" lang="ru">В исходном задании две неточности: värav → väravat после kõrget; лишнее kass после пропуска Irvik-Kass убрано.</p></section><section><h3>2. Ümberjutustus</h3><button type="button" class="secondary" id="aliceDecTranslate">Показать перевод</button>'+story+'</section><button type="button" class="secondary" id="aliceDecBack">← К предметам</button></div>';
const q=s=>card.querySelector(s), inputs=Array.from(card.querySelectorAll('[data-blank]'));
const normalize=s=>s.trim().replace(/\s+/g,' ').toLocaleLowerCase('et');
inputs.forEach(input=>input.oninput=()=>{input.classList.remove('correct','wrong');q('#aliceDecResult').textContent='';});
q('#aliceDecCheck').onclick=()=>{let score=0;inputs.forEach((input,i)=>{const ok=normalize(input.value)===normalize(answers[i]);input.classList.toggle('correct',ok);input.classList.toggle('wrong',!ok);if(ok)score++;});q('#aliceDecResult').textContent=score+' / '+answers.length+' õiget vastust';};
q('#aliceDecReset').onclick=()=>{inputs.forEach(input=>{input.value='';input.classList.remove('correct','wrong');});q('#aliceDecResult').textContent='';q('#aliceDecSolution').hidden=true;q('#aliceDecShow').textContent='Näita vastuseid';};
q('#aliceDecShow').onclick=()=>{const s=q('#aliceDecSolution');s.hidden=!s.hidden;q('#aliceDecShow').textContent=s.hidden?'Näita vastuseid':'Peida vastused';};
q('#aliceDecTranslate').onclick=()=>{const els=Array.from(card.querySelectorAll('.dec-ru'));const show=els[0].hidden;els.forEach(el=>el.hidden=!show);q('#aliceDecTranslate').textContent=show?'Скрыть перевод':'Показать перевод';};
q('#aliceDecBack').onclick=()=>libraryBtn.click();
}
window.EDUKASS_LESSONS=window.EDUKASS_LESSONS||{};
window.EDUKASS_LESSONS.litAliceQueenGardenDec07=render;
})();