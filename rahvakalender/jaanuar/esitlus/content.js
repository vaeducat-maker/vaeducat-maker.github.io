// Single source of truth for the presentation and full poster.
const slides=[
{title:'Jaanuar',tag:'Rahvakalender',art:1,lines:['Jõuluajast südatalveni']},
{title:'Jaanuari rahvapärased nimed',tag:'Üks kuu, mitu nime',art:1,position:'70% center',list:2,lines:['näärikuu','harvem südakuu','Südakuuks nimetati vahel ka veebruari.']},
{title:'Uusaasta ehk nääripäev',tag:'1. jaanuar',art:2,lines:['Uusaastal soovivad inimesed üksteisele head uut aastat.','Vanasti käisid Lääne-Eestis ja saartel näärisokud talust tallu.','Näärisokk oli isaseks kitseks maskeerunud inimene, kes soovis head uut aastat.']},
{title:'Kolmekuningapäev',tag:'6. jaanuar',art:3,lines:['Kristliku pärimuse järgi juhatas hele täht kolm tarka Jeesuslapse juurde.','Eestis on kolmekuningapäeva peetud jõuluaja lõpuks.','Sel päeval viiakse sageli kuusk toast välja.']},
{title:'Nuudipäev',tag:'7. jaanuar',art:4,photo:'assets/nuudipaev.webp',lines:['Trükikalendrites on nuudipäev ka 13. jaanuaril.','Saartel ja rannikul käisid mehed perest peresse.','Nuut on õlgedest keeratud piits. Sellega saadeti jõulud sümboolselt ära.']},
{title:'Taliharjapäev',tag:'14. jaanuar',art:5,lines:['Taliharjapäev tähistas rahvapärimuses talve keskpaika.','Rahvakalendris peeti talve poolitajaks mitut tähtpäeva.','Üks neist on ka tõnisepäev.']},
{title:'Tõnisepäev',tag:'17. jaanuar',art:6,lines:['Vanasti arvati, et tõnisepäevaks on pool talve möödas.','Alles pidi olema pool inimeste toidust ja loomade söödast.','Tõnisepäeva kombed olid seotud ka sigade hea käekäiguga.']},
{title:'Paavlipäev',tag:'25. jaanuar',art:7,lines:['Saartel ning paiguti Lääne- ja Harjumaal jälgiti paavlipäeva ilma.','Vanasti uskusid inimesed, et päikesepaisteline päev ennustab sooja suve ja head saaki.','Ilmaended on rahvapärased märgid, mille järgi ennustati ilma.']},
{title:'Jaanuari loodus ja taluelu',tag:'Südatalv',art:0,lines:['Päevad on lühikesed, kuid muutuvad tasapisi pikemaks.','Vanasti tehti jaanuaris metsatöid ja veeti kaupa, näiteks palke.','Talvel tuli jälgida, kas varusid jätkub kevadeni.']},
{title:'Jaanuari plakat',tag:'Rahvakalender',art:1,poster:true,lines:[]}
];
const sources=[
 {name:'Eesti rahvakalender: Jaanuar',url:'https://www.folklore.ee/erk/exhibits/show/jaanuar'},
 {name:'BERTA: Näärid',url:'https://folklore.ee/Berta/tahtpaev-naaripaev.php'},
 {name:'BERTA: Kolmekuningapäev',url:'https://www.folklore.ee/Berta/tahtpaev-kolmekungingapaev.php'},
 {name:'BERTA: Nuudipäev',url:'https://www.folklore.ee/Berta/tahtpaev-nuudipaev.php'},
 {name:'Eesti rahvakalender: Nuudipäev',url:'https://www.folklore.ee/erk/exhibits/show/nuudipaev'},
 {name:'Eesti rahvakalender: Taliharjapäev',url:'https://folklore.ee/erk/exhibits/show/taliharjapaev'},
 {name:'Eesti rahvakalender: Tõnisepäev',url:'https://folklore.ee/erk/exhibits/show/tonisepaev'},
 {name:'BERTA: Tõnisepäev',url:'https://www.folklore.ee/Berta/tahtpaev-tonisepaev.php'},
 {name:'BERTA: Paavlipäev',url:'https://folklore.ee/Berta/tahtpaev-paavlipaev.php'},
 {name:'Eesti rahvakalender: Paavlipäev',url:'https://www.folklore.ee/erk/exhibits/show/paavlipaev'}];
