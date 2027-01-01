(() => {
  const sections = [
    ['Lugemispäevik', 'Читательский дневник', [
      ['Autor', 'Автор', 'Aino Pervik', 'Айно Первик'],
      ['Pealkiri', 'Название', 'Arabella, mereröövli tütar', 'Арабелла, дочь пирата'],
      ['Alustasin lugemist', 'Начал читать', '__.__.____', ''],
      ['Lõpetasin lugemise', 'Закончил читать', '__.__.____', ''],
      ['Peategelane', 'Главный герой', 'Arabella on üheksa aastat vana. Ta elab koos isaga laeval. Kõik mehed kardavad kaptenit. Arabella aga ei kuula alati isa sõna.', 'Арабелле девять лет. Она живёт с отцом на корабле. Все моряки боятся капитана. А вот Арабелла не всегда слушается папу.']
    ]],
    ['3–5 tähtsat tegelast', 'Важные герои', [
      ['Taaniel Tina', 'Тааниэль Тина', 'Ta on Arabella isa ja laeva kapten. Tema laeva nimi on Skorpion.', 'Он отец Арабеллы и капитан корабля. Его корабль называется «Скорпион».'],
      ['Hassan', 'Хассан', 'Hassan on rändaja. Temast saab Arabella sõber.', 'Хассан — путешественник. Он становится другом Арабеллы.'],
      ['Raudpats', 'Раудпатс', 'Ta on ka mereröövel. Ta on Taanieli vaenlane.', 'Он тоже пират. Он враг Тааниэля.']
    ]],
    ['Mis juhtus loos?', 'Что произошло в книге?', [
      ['1', '', 'Algas torm. Arabella seisis isa kõrval ja vaatas läbi pikksilma merele.', 'Начался шторм. Арабелла стояла рядом с отцом и смотрела в подзорную трубу на море.'],
      ['2', '', 'Arabella nägi meres meest. Ta käskis mehe laevale tõmmata. See oli Hassan.', 'Арабелла увидела в море мужчину. Она велела поднять его на корабль. Это был Хассан.'],
      ['3', '', 'Hassan jäi laevale. Ta rääkis Arabellaga palju. Nad said sõpradeks.', 'Хассан остался на корабле. Он много разговаривал с Арабеллой. Они подружились.'],
      ['4', '', 'Raudpats röövis Arabella. Ta tahtis tüdruku eest Taanieli varandust.', 'Раудпатс похитил Арабеллу. За девочку он хотел получить сокровища Тааниэля.'],
      ['5', '', 'Taaniel kutsus Hassani oma kajutisse. Neil oli plaan. Hassan läks Arabellat päästma.', 'Тааниэль позвал Хассана к себе в каюту. У них был план. Хассан отправился спасать Арабеллу.'],
      ['6', '', 'Arabella ja Hassan pääsesid. Mõlemad laevad lendasid õhku. Arabella isa hukkus. Hassan ja Arabella jõudsid kaldale.', 'Арабелла и Хассан спаслись. Оба корабля взлетели на воздух. Отец Арабеллы погиб. Хассан и Арабелла добрались до берега.']
    ]],
    ['Minu vastused', 'Мои ответы', [
      ['Kõige huvitavam koht', 'Самый интересный момент', 'Mulle meeldis salauks aardekambris. Seinal olid kalade pildid. Taaniel rääkis Hassanile, kuidas ust avada. Ühe kala juures tuli väike kühm üles lükata. Mina otsiksin ust vist põrandast.', 'Мне понравилась потайная дверь в сокровищнице. На стене были рисунки рыб. Тааниэль рассказал Хассану, как открыть дверь. Возле одной рыбы надо было сдвинуть маленький выступ вверх. Я бы, наверное, искал дверь в полу.'],
      ['Kõige naljakam või kummalisem koht', 'Самый смешной или странный момент', 'Mereröövlid tahtsid Hassani tappa. Arabella ostis Hassani ühe kalli pärli eest. Isa imestas, aga Arabella ütles, et tal on pärleid küll. Minu meelest oli see imelik. Tüdruk ostis endale inimese!', 'Пираты хотели убить Хассана. Арабелла купила Хассана за одну дорогую жемчужину. Отец удивился, а Арабелла сказала, что жемчуга у неё хватает. По-моему, это было странно. Девочка купила себе человека!'],
      ['Minu lemmiktegelane', 'Мой любимый герой', 'Minu lemmiktegelane on Hassan. Talle meeldivad keerulised mehhanismid. Mulle ka.', 'Мой любимый герой — Хассан. Ему нравятся сложные механизмы. Мне тоже.'],
      ['Miks?', 'Почему?', 'Taaniel joonistas paberile mehhanismi. Seal oli mitu hooba. Hassan sai kohe aru, kuidas kõik töötab. Siis põletas Taaniel paberi ära. Aga kui mõni hoob läheb meelest?', 'Тааниэль нарисовал на бумаге механизм. Там было несколько рычагов. Хассан сразу понял, как всё работает. Потом Тааниэль сжёг бумагу. А если забудешь про какой-нибудь рычаг?'],
      ['Minu arvamus raamatust', 'Моё мнение о книге', 'Raamat meeldis mulle. Lõpp oli kurb. Mul oli Arabellast kahju. Aga see salauks jäi mulle meelde. Ma tahan ka Minecraftis sellise ukse teha. Mul on vaja kolbe ja ühte kangi. Kuhu ma kangi peidan?', 'Мне понравилась книга. Конец был грустный. Мне было жалко Арабеллу. А вот та потайная дверь мне запомнилась. Я тоже хочу сделать такую дверь в Minecraft. Мне нужны поршни и один рычаг. Куда я спрячу рычаг?']
    ]]
  ];

  window.EDUKASS_LESSONS.litArabellaDiary = () => {
    const card = document.getElementById('card');
    document.getElementById('pill').textContent = '📖 Eesti kirjandus';
    document.getElementById('sub').textContent = 'Урок 16 · Lugemispäevik';
    card.innerHTML = `<article id="arabella" class="text-lesson" lang="et">
      <style>
        #arabella{min-width:0;overflow-wrap:anywhere}
        #arabella .topic-intro{padding:0;min-height:0;gap:6px}
        #arabella h2{font-size:clamp(22px,5vw,32px);margin:4px 0}
        #arabella .lesson-ru{margin:5px 0 0;font-size:14px}
        #arabella .et{font-size:17px;font-weight:650;line-height:1.55}
        #arabella strong{color:#2f6f58}
        #arabella.no-ru [data-ru]{display:none}
      </style>
      <header class="topic-intro"><div class="topic-kicker">Aino Pervik</div>
        <h2>Arabella, mereröövli tütar</h2>
        <div class="tiny" lang="ru" data-ru>Пример дневника. Впиши свои даты в тетрадь. В последнем разделе оставь то, с чем согласен.</div>
      </header>
      <button class="secondary" type="button" lang="ru" id="arabellaRu" aria-pressed="false">Скрыть перевод</button>
      ${sections.map(([title,ru,rows]) => `<section class="text-lesson-section">
        <h3>${title}<span class="lesson-ru" lang="ru" data-ru> · ${ru}</span></h3>
        ${rows.map(([label,hint,et,translation]) => `<div class="lesson-pair">
          <strong>${label}</strong>${hint ? `<span class="lesson-ru" lang="ru" data-ru> · ${hint}</span>` : ''}
          <div class="et">${et}</div>
          ${translation ? `<div class="lesson-ru" lang="ru" data-ru>${translation}</div>` : ''}
        </div>`).join('')}</section>`).join('')}
      <button type="button" class="secondary" lang="ru" id="arabellaBack">← К предметам</button>
    </article>`;
    const toggle = card.querySelector('#arabellaRu');
    toggle.onclick = () => {
      const hidden = card.querySelector('#arabella').classList.toggle('no-ru');
      toggle.textContent = hidden ? 'Показать перевод' : 'Скрыть перевод';
      toggle.setAttribute('aria-pressed', String(hidden));
    };
    card.querySelector('#arabellaBack').onclick = () => document.getElementById('libraryBtn').click();
    window.scrollTo(0, 0);
  };
})();
