import type { TenseId } from '../lib/conj'

type Ex = { fr: string; ru: string }
export interface TenseLesson {
  id: TenseId
  lead: string
  /** Ось времени: точка (событие), отрезок (процесс), повтор. 0 прошлое, 50 сейчас, 100 будущее */
  axis: { kind: 'dot' | 'seg' | 'rep'; at: number; to?: number; ref?: boolean }[]
  when: { t: string; ex: Ex }[]
  markers: Ex[]
  formula: string[]
  special?: { title: string; rows: [string, string, string][] } // глагол, форма, перевод
  trap: { bad: string; good: string; why: string }[]
  versus?: { id: TenseId; text: string; pairs: { a: Ex; b: Ex }[] }
  models: string[]
  quiz: { s: string; ru: string; a: string; o: string[]; why: string }[]
}

export const tenseLessons: TenseLesson[] = [
  {
    id: 'pres',
    lead: 'Одно французское настоящее закрывает и «я сейчас ем», и «я ем каждый день».',
    axis: [{ kind: 'seg', at: 36, to: 64 }],
    when: [
      { t: 'Происходит прямо сейчас', ex: { fr: 'Je mange une pomme.', ru: 'Я ем яблоко.' } },
      { t: 'Бывает обычно', ex: { fr: 'Je mange à midi.', ru: 'Я обедаю в полдень.' } },
      { t: 'Началось раньше и длится до сих пор: с depuis', ex: { fr: "J'apprends le français depuis un mois.", ru: 'Я учу французский уже месяц.' } },
      { t: 'Скорое и точное будущее, если есть слово времени', ex: { fr: 'Je pars demain.', ru: 'Я уезжаю завтра.' } },
    ],
    markers: [{ fr: 'maintenant', ru: 'сейчас' }, { fr: 'toujours', ru: 'всегда' }, { fr: 'souvent', ru: 'часто' }, { fr: 'tous les jours', ru: 'каждый день' }, { fr: 'depuis', ru: 'уже (какое-то время)' }],
    formula: ['основа', 'окончание'],
    special: { title: 'Самые частые неправильные', rows: [['être', 'je suis, nous sommes, ils sont', 'быть'], ['avoir', "j'ai, nous avons, ils ont", 'иметь'], ['aller', 'je vais, nous allons, ils vont', 'идти'], ['faire', 'je fais, vous faites, ils font', 'делать']] },
    trap: [
      { bad: 'Je suis mange.', good: 'Je mange.', why: 'Глагол être не нужен. «Я ем» это один глагол.' },
      { bad: "J'ai appris le français depuis un mois.", good: "J'apprends le français depuis un mois.", why: 'Если действие еще идет, с depuis ставим настоящее, как и по-русски: «учу уже месяц».' },
    ],
    models: ['parler', 'finir', 'être', 'avoir', 'aller', 'faire', 'prendre'],
    quiz: [
      { s: 'Nous ___ à Tachkent.', ru: 'Мы живем в Ташкенте.', a: 'habitons', o: ['habitons', 'habitez', 'habitent'], why: 'nous всегда с -ons (кроме sommes).' },
      { s: 'Ils ___ un café.', ru: 'Они берут кофе.', a: 'prennent', o: ['prennent', 'prendent', 'prend'], why: 'prendre: ils prennent, с двойной n и без d.' },
      { s: 'Vous ___ quoi ?', ru: 'Что вы делаете?', a: 'faites', o: ['faites', 'faisez', 'faisons'], why: 'Три особые формы с vous: êtes, faites, dites.' },
      { s: "J'___ ici depuis deux ans.", ru: 'Я живу здесь уже два года.', a: 'habite', o: ['habite', 'ai habité', 'habitais'], why: 'Действие продолжается: depuis и настоящее.' },
      { s: 'Elle ___ son travail à 18 h.', ru: 'Она заканчивает работу в 18.', a: 'finit', o: ['finit', 'finis', 'finisse'], why: 'finir: je finis, il finit.' },
    ],
  },
  {
    id: 'pc',
    lead: 'Главное прошедшее в речи. Отвечает на вопрос «что случилось?» и двигает историю вперед.',
    axis: [{ kind: 'dot', at: 22 }],
    when: [
      { t: 'Что-то произошло и закончилось', ex: { fr: "J'ai mangé une crêpe.", ru: 'Я съела блин.' } },
      { t: 'Цепочка событий: потом, потом, потом', ex: { fr: "Je suis rentrée, j'ai dîné et j'ai dormi.", ru: 'Я пришла, поужинала и уснула.' } },
      { t: 'Известно, сколько раз или как долго', ex: { fr: "J'ai habité deux ans à Lyon.", ru: 'Я прожила два года в Лионе.' } },
    ],
    markers: [{ fr: 'hier', ru: 'вчера' }, { fr: 'soudain', ru: 'вдруг' }, { fr: 'puis', ru: 'потом' }, { fr: 'il y a deux jours', ru: 'два дня назад' }, { fr: 'déjà', ru: 'уже' }, { fr: 'pendant une heure', ru: 'в течение часа' }],
    formula: ['avoir или être в настоящем', 'причастие'],
    special: { title: 'С être: движение и смена состояния, плюс все глаголы с se', rows: [['aller', 'je suis allée', 'сходила'], ['venir', 'je suis venue', 'пришла'], ['partir', 'je suis partie', 'уехала'], ['arriver', 'je suis arrivée', 'приехала'], ['rester', 'je suis restée', 'осталась'], ['naître', 'je suis née', 'родилась'], ['tomber', 'je suis tombée', 'упала'], ['se lever', 'je me suis levée', 'встала']] },
    trap: [
      { bad: "J'ai allé au cinéma.", good: 'Je suis allée au cinéma.', why: 'aller, venir, partir, arriver, rester берут être.' },
      { bad: 'Elle est allé.', good: 'Elle est allée.', why: 'С être причастие согласуется: женщина, значит +e. На слух разницы нет.' },
      { bad: "J'ai pas mangé rien.", good: "Je n'ai rien mangé.", why: 'rien и jamais заменяют pas и стоят перед причастием.' },
    ],
    versus: {
      id: 'imp',
      text: 'Passé composé: событие, у него есть конец. Imparfait: фон, картинка, привычка. Представь фильм: imparfait это декорации, passé composé это то, что в них произошло.',
      pairs: [
        { a: { fr: 'Il a plu hier.', ru: 'Вчера прошел дождь (и все).' }, b: { fr: 'Il pleuvait.', ru: 'Шел дождь (на фоне чего-то).' } },
        { a: { fr: "J'ai lu ce livre.", ru: 'Я прочитала эту книгу.' }, b: { fr: 'Je lisais ce livre.', ru: 'Я читала эту книгу (была в процессе).' } },
        { a: { fr: "J'ai eu peur.", ru: 'Я испугалась.' }, b: { fr: "J'avais peur.", ru: 'Мне было страшно.' } },
      ],
    },
    models: ['parler', 'finir', 'prendre', 'faire', 'aller', 'venir', 'se lever'],
    quiz: [
      { s: 'Hier, elle ___ à Paris.', ru: 'Вчера она поехала в Париж.', a: 'est allée', o: ['est allée', 'a allé', 'est allé'], why: 'aller с être, и она женщина: allée.' },
      { s: 'Nous ___ un film.', ru: 'Мы посмотрели фильм.', a: 'avons vu', o: ['avons vu', 'sommes vus', 'avons voir'], why: 'voir берет avoir, причастие vu.' },
      { s: 'Je ___ à sept heures.', ru: 'Я встала в семь.', a: 'me suis levée', o: ['me suis levée', "m'ai levée", 'suis me levée'], why: 'Глаголы с se всегда с être, местоимение перед être.' },
      { s: "Je n'___ mangé.", ru: 'Я ничего не съела.', a: 'ai rien', o: ['ai rien', 'ai pas rien', 'ai mangé rien'], why: 'rien стоит между avoir и причастием, без pas.' },
      { s: 'Tu ___ mon message ?', ru: 'Ты прочитал мое сообщение?', a: 'as lu', o: ['as lu', 'es lu', 'as lire'], why: 'lire: avoir + lu.' },
      { s: 'Ils ___ en France.', ru: 'Они родились во Франции.', a: 'sont nés', o: ['sont nés', 'ont né', 'sont né'], why: 'naître с être, их много: nés.' },
    ],
  },
  {
    id: 'fp',
    lead: 'Самый простой способ говорить о будущем. Ты уже знаешь aller, значит, уже умеешь.',
    axis: [{ kind: 'dot', at: 64 }],
    when: [
      { t: 'Сейчас или скоро сделаю', ex: { fr: 'Je vais dormir.', ru: 'Я пойду спать.' } },
      { t: 'Есть план', ex: { fr: 'On va partir en juin.', ru: 'Мы собираемся уехать в июне.' } },
      { t: 'По всему видно, что сейчас случится', ex: { fr: 'Attention, tu vas tomber !', ru: 'Осторожно, упадешь!' } },
    ],
    markers: [{ fr: 'demain', ru: 'завтра' }, { fr: 'ce soir', ru: 'сегодня вечером' }, { fr: 'bientôt', ru: 'скоро' }, { fr: 'dans une heure', ru: 'через час' }],
    formula: ['aller в настоящем', 'инфинитив'],
    trap: [
      { bad: 'Je vais mange.', good: 'Je vais manger.', why: 'Второй глагол всегда в инфинитиве.' },
      { bad: 'Je vais ne pas venir.', good: 'Je ne vais pas venir.', why: 'Отрицание обнимает aller, а не второй глагол.' },
    ],
    versus: {
      id: 'fut',
      text: 'Futur proche: связано с настоящим, план уже есть. Futur simple: дальше, официальнее, обещание или прогноз. В разговоре чаще первое.',
      pairs: [{ a: { fr: 'Je vais changer de travail.', ru: 'Я меняю работу (уже решила).' }, b: { fr: 'Un jour, je changerai de travail.', ru: 'Когда-нибудь я сменю работу.' } }],
    },
    models: ['manger', 'partir', 'faire', 'être', 'se lever'],
    quiz: [
      { s: 'Nous ___ au restaurant.', ru: 'Мы пообедаем в ресторане.', a: 'allons manger', o: ['allons manger', 'allons mangeons', 'manger allons'], why: 'aller спрягаем, manger оставляем.' },
      { s: "Il ___ venir demain.", ru: 'Он завтра не придет.', a: 'ne va pas', o: ['ne va pas', 'va ne pas', 'ne pas va'], why: 'ne … pas вокруг aller.' },
      { s: 'Je vais ___ tôt.', ru: 'Я встану рано.', a: 'me lever', o: ['me lever', 'se lever', 'me lève'], why: 'je, значит me. Инфинитив остается.' },
      { s: 'Tu ___ adorer ce film !', ru: 'Тебе очень понравится этот фильм!', a: 'vas', o: ['vas', 'va', 'vais'], why: 'je vais, tu vas, il va.' },
    ],
  },
  {
    id: 'imp',
    lead: 'Прошедшее для фона: как было, что делали обычно, что происходило, когда вдруг.',
    axis: [{ kind: 'seg', at: 8, to: 40 }],
    when: [
      { t: 'Описание: погода, возраст, чувства, обстановка', ex: { fr: 'Il faisait froid et j\'étais fatiguée.', ru: 'Было холодно, и я была уставшая.' } },
      { t: 'Привычка в прошлом', ex: { fr: 'Petite, je dessinais beaucoup.', ru: 'В детстве я много рисовала.' } },
      { t: 'Процесс, который прервали', ex: { fr: 'Je dormais quand tu as appelé.', ru: 'Я спала, когда ты позвонил.' } },
      { t: 'Предложение: а давай?', ex: { fr: 'Et si on allait au cinéma ?', ru: 'А может, в кино?' } },
    ],
    markers: [{ fr: 'avant', ru: 'раньше' }, { fr: "d'habitude", ru: 'обычно' }, { fr: 'souvent', ru: 'часто' }, { fr: 'chaque été', ru: 'каждое лето' }, { fr: 'quand j\'étais petite', ru: 'когда я была маленькой' }, { fr: 'pendant que', ru: 'пока' }],
    formula: ['nous-форма без -ons', '-ais -ais -ait -ions -iez -aient'],
    special: { title: 'Одно исключение на весь язык', rows: [['être', "j'étais, nous étions", 'я была, мы были']] },
    trap: [
      { bad: "Quand j'ai été petite", good: "Quand j'étais petite", why: 'Возраст и состояние это фон, поэтому imparfait.' },
      { bad: "J'habitais trois ans à Paris.", good: "J'ai habité trois ans à Paris.", why: 'Назван точный срок, значит действие закрыто: passé composé.' },
    ],
    versus: {
      id: 'pc',
      text: 'Проверь себя: можно ли вставить «вдруг» или «и потом»? Тогда passé composé. Можно ли вставить «обычно» или «в это время»? Тогда imparfait.',
      pairs: [
        { a: { fr: 'Je prenais une douche.', ru: 'Я принимала душ (в это время).' }, b: { fr: "Le téléphone a sonné.", ru: 'И вдруг зазвонил телефон.' } },
        { a: { fr: 'Le samedi, on allait à la mer.', ru: 'По субботам мы ездили на море.' }, b: { fr: 'Samedi, on est allés à la mer.', ru: 'В субботу мы съездили на море.' } },
      ],
    },
    models: ['parler', 'être', 'avoir', 'faire', 'finir', 'manger'],
    quiz: [
      { s: 'Avant, je ___ beaucoup de café.', ru: 'Раньше я пила много кофе.', a: 'buvais', o: ['buvais', 'ai bu', 'boivais'], why: 'Привычка. nous buvons, значит buv-ais.' },
      { s: "Il ___ quand je suis sortie.", ru: 'Шел дождь, когда я вышла.', a: 'pleuvait', o: ['pleuvait', 'a plu', 'pleut'], why: 'Дождь это фон, выход это событие.' },
      { s: 'Je lisais quand il ___.', ru: 'Я читала, когда он пришел.', a: 'est arrivé', o: ['est arrivé', 'arrivait', 'a arrivé'], why: 'Он пришел один раз и прервал фон: passé composé.' },
      { s: 'Nous ___ jeunes.', ru: 'Мы были молодыми.', a: 'étions', o: ['étions', 'avons été', 'sommions'], why: 'Описание. У être основа ét-.' },
      { s: 'Hier, nous ___ tout le livre.', ru: 'Вчера мы прочитали всю книгу.', a: 'avons lu', o: ['avons lu', 'lisions', 'sommes lus'], why: 'Вся книга, дело сделано: passé composé.' },
      { s: 'Et si on ___ une pause ?', ru: 'А давай сделаем перерыв?', a: 'faisait', o: ['faisait', 'fait', 'fera'], why: 'Et si on + imparfait: мягкое предложение.' },
    ],
  },
  {
    id: 'fut',
    lead: 'Одно слово вместо двух: для обещаний, прогнозов и далеких планов.',
    axis: [{ kind: 'dot', at: 86 }],
    when: [
      { t: 'Обещание', ex: { fr: 'Je t\'appellerai.', ru: 'Я тебе позвоню.' } },
      { t: 'Прогноз', ex: { fr: 'Il fera beau demain.', ru: 'Завтра будет хорошая погода.' } },
      { t: 'После quand, если речь о будущем', ex: { fr: 'Quand je serai à Paris, je t\'écrirai.', ru: 'Когда я буду в Париже, я тебе напишу.' } },
      { t: 'Условие: si + настоящее, потом futur', ex: { fr: 'Si tu viens, je ferai un gâteau.', ru: 'Если ты придешь, я испеку торт.' } },
    ],
    markers: [{ fr: 'un jour', ru: 'когда-нибудь' }, { fr: "l'année prochaine", ru: 'в следующем году' }, { fr: 'dans dix ans', ru: 'через десять лет' }, { fr: 'plus tard', ru: 'позже' }],
    formula: ['инфинитив', '-ai -as -a -ons -ez -ont'],
    special: { title: 'Особые основы: выучи один раз, пригодятся и для «бы»', rows: [['être', 'je serai', 'буду'], ['avoir', "j'aurai", 'у меня будет'], ['aller', "j'irai", 'пойду'], ['faire', 'je ferai', 'сделаю'], ['venir', 'je viendrai', 'приду'], ['voir', 'je verrai', 'увижу'], ['pouvoir', 'je pourrai', 'смогу'], ['vouloir', 'je voudrai', 'захочу'], ['devoir', 'je devrai', 'буду должна'], ['savoir', 'je saurai', 'буду знать'], ['envoyer', "j'enverrai", 'отправлю'], ['falloir', 'il faudra', 'надо будет']] },
    trap: [
      { bad: 'Si tu viendras, je serai contente.', good: 'Si tu viens, je serai contente.', why: 'По-русски «если придешь», а по-французски после si будущее не ставят никогда.' },
      { bad: 'Quand je suis à Paris, je t\'écrirai.', good: 'Quand je serai à Paris, je t\'écrirai.', why: 'После quand, наоборот, будущее нужно, как по-русски.' },
    ],
    models: ['parler', 'finir', 'prendre', 'être', 'avoir', 'aller', 'faire'],
    quiz: [
      { s: 'Demain, il ___ froid.', ru: 'Завтра будет холодно.', a: 'fera', o: ['fera', 'faira', 'fait'], why: 'faire: основа fer-.' },
      { s: "Si j'ai le temps, je ___.", ru: 'Если будет время, я приду.', a: 'viendrai', o: ['viendrai', 'venirai', 'viens'], why: 'venir: viendr- + ai.' },
      { s: 'Si tu ___, on partira ensemble.', ru: 'Если захочешь, поедем вместе.', a: 'veux', o: ['veux', 'voudras', 'voudrais'], why: 'После si настоящее, даже если по-русски будущее.' },
      { s: 'Nous ___ en train.', ru: 'Мы поедем на поезде.', a: 'irons', o: ['irons', 'allerons', 'allons'], why: 'aller: ir-.' },
      { s: "Quand tu ___ là, appelle-moi.", ru: 'Когда будешь на месте, позвони.', a: 'seras', o: ['seras', 'es', 'sera'], why: 'quand о будущем: futur. tu, значит seras.' },
    ],
  },
  {
    id: 'cond',
    lead: 'Русское «бы». И главный секрет вежливости: je voudrais вместо je veux.',
    axis: [{ kind: 'dot', at: 70, ref: true }],
    when: [
      { t: 'Вежливая просьба', ex: { fr: 'Je voudrais un café, s\'il vous plaît.', ru: 'Я бы хотела кофе, пожалуйста.' } },
      { t: 'Мечта, совет', ex: { fr: 'Tu devrais dormir.', ru: 'Тебе бы поспать.' } },
      { t: 'Нереальное условие: si + imparfait, потом conditionnel', ex: { fr: "Si j'avais le temps, je voyagerais.", ru: 'Если бы у меня было время, я бы путешествовала.' } },
    ],
    markers: [{ fr: 'à ta place', ru: 'на твоем месте' }, { fr: 'si', ru: 'если бы' }, { fr: "j'aimerais", ru: 'мне бы хотелось' }, { fr: 'on pourrait', ru: 'можно было бы' }],
    formula: ['основа будущего', '-ais -ais -ait -ions -iez -aient'],
    special: { title: 'Пять форм, которые спасают в любой ситуации', rows: [['vouloir', 'je voudrais', 'я бы хотела'], ['aimer', "j'aimerais", 'мне бы хотелось'], ['pouvoir', 'vous pourriez ?', 'вы не могли бы?'], ['devoir', 'tu devrais', 'тебе стоило бы'], ['falloir', 'il faudrait', 'надо бы']] },
    trap: [
      { bad: "Si j'aurais le temps, je viendrais.", good: "Si j'avais le temps, je viendrais.", why: 'В части с si «бы» не ставят. Французы говорят: les si n\'aiment pas les -rais.' },
      { bad: 'Je veux un café.', good: 'Je voudrais un café.', why: 'Je veux звучит как «хочу!», почти по-детски.' },
    ],
    versus: {
      id: 'fut',
      text: 'Основа одна, разница в окончании: je viendrai (приду) и je viendrais (пришла бы). Звучат почти одинаково, смотри на смысл и на si.',
      pairs: [{ a: { fr: 'Si tu viens, on dansera.', ru: 'Если придешь, потанцуем (реально).' }, b: { fr: 'Si tu venais, on danserait.', ru: 'Если бы ты пришел, мы бы потанцевали.' } }],
    },
    models: ['vouloir', 'pouvoir', 'aimer', 'être', 'avoir', 'devoir'],
    quiz: [
      { s: 'Je ___ une table pour deux.', ru: 'Я бы хотела столик на двоих.', a: 'voudrais', o: ['voudrais', 'voudrai', 'voulais'], why: 'Вежливая просьба, окончание -ais.' },
      { s: "Si j'___ riche, je voyagerais.", ru: 'Если бы я была богатой, я бы путешествовала.', a: 'étais', o: ['étais', 'serais', 'suis'], why: 'После si imparfait, а не conditionnel.' },
      { s: 'Vous ___ répéter ?', ru: 'Вы не могли бы повторить?', a: 'pourriez', o: ['pourriez', 'pouviez', 'pourrez'], why: 'pouvoir: pourr- + iez.' },
      { s: 'À ta place, je ___ non.', ru: 'На твоем месте я бы сказала нет.', a: 'dirais', o: ['dirais', 'dirai', 'disais'], why: 'dire: dir- + ais.' },
      { s: "Si on gagnait, on ___ une maison.", ru: 'Если бы мы выиграли, купили бы дом.', a: 'achèterait', o: ['achèterait', 'achèterions', 'achetait'], why: 'on как il: -ait. acheter получает è.' },
    ],
  },
  {
    id: 'impv',
    lead: 'Просьба, совет, приказ. Всего три формы и никаких местоимений.',
    axis: [{ kind: 'dot', at: 54 }],
    when: [
      { t: 'Другу, на ты', ex: { fr: 'Écoute cette chanson !', ru: 'Послушай эту песню!' } },
      { t: 'На вы или нескольким', ex: { fr: 'Tournez à gauche.', ru: 'Поверните налево.' } },
      { t: 'Давай вместе', ex: { fr: 'Allons au parc !', ru: 'Пойдем в парк!' } },
    ],
    markers: [{ fr: "s'il te plaît", ru: 'пожалуйста (ты)' }, { fr: "s'il vous plaît", ru: 'пожалуйста (вы)' }, { fr: 'vas-y', ru: 'давай!' }],
    formula: ['форма tu, nous или vous', 'без местоимения'],
    special: { title: 'Четыре неправильных', rows: [['être', 'sois, soyons, soyez', 'будь'], ['avoir', 'aie, ayons, ayez', 'имей'], ['savoir', 'sache, sachons, sachez', 'знай'], ['vouloir', 'veuillez', 'будьте добры']] },
    trap: [
      { bad: 'Manges ta soupe !', good: 'Mange ta soupe !', why: 'У глаголов на -er с tu пропадает s. У остальных остается: finis, prends.' },
      { bad: 'Te lève !', good: 'Lève-toi !', why: 'В утверждении местоимение в конце, te становится toi. В отрицании вперед: ne te lève pas.' },
    ],
    models: ['parler', 'aller', 'prendre', 'être', 'se lever', 'faire'],
    quiz: [
      { s: "___ la porte, s'il te plaît.", ru: 'Закрой дверь, пожалуйста.', a: 'Ferme', o: ['Ferme', 'Fermes', 'Fermez'], why: 'te plaît, значит на ты. Глагол на -er, без s.' },
      { s: '___ gentille.', ru: 'Будь доброй.', a: 'Sois', o: ['Sois', 'Es', 'Être'], why: 'être: sois.' },
      { s: "Ne ___ pas !", ru: 'Не волнуйся!', a: "t'inquiète", o: ["t'inquiète", 'inquiète-toi', "t'inquiètes"], why: 'Отрицание: местоимение впереди, s на конце нет.' },
      { s: '___ un taxi.', ru: 'Давай возьмем такси.', a: 'Prenons', o: ['Prenons', 'Prenez', 'Prends'], why: 'Давай вместе: форма nous.' },
    ],
  },
  {
    id: 'pr',
    lead: 'Зеркало ближайшего будущего: «только что». Собирается так же легко.',
    axis: [{ kind: 'dot', at: 42 }],
    when: [
      { t: 'Событие было минуту назад', ex: { fr: 'Je viens de manger.', ru: 'Я только что поела.' } },
      { t: 'Свежая новость', ex: { fr: 'Le film vient de commencer.', ru: 'Фильм только что начался.' } },
    ],
    markers: [{ fr: 'juste', ru: 'только что' }, { fr: "à l'instant", ru: 'сию минуту' }],
    formula: ['venir в настоящем', 'de', 'инфинитив'],
    trap: [
      { bad: 'Je viens manger.', good: 'Je viens de manger.', why: 'Без de это «я пришла поесть». Одно маленькое слово меняет все.' },
      { bad: 'Je suis venue de manger.', good: 'Je viens de manger.', why: 'venir здесь в настоящем времени.' },
    ],
    models: ['manger', 'arriver', 'finir', 'voir', 'se lever'],
    quiz: [
      { s: 'Elle ___ partir.', ru: 'Она только что ушла.', a: 'vient de', o: ['vient de', 'vient', 'est venue de'], why: 'venir + de + инфинитив.' },
      { s: "Nous venons ___ arriver.", ru: 'Мы только что приехали.', a: "d'", o: ["d'", 'de', 'à'], why: 'Перед гласной de становится d\'.' },
      { s: 'Je ___ finir.', ru: 'Я сейчас закончу.', a: 'vais', o: ['vais', 'viens de', 'viens'], why: 'Это будущее: aller. А viens de finir это «только что закончила».' },
    ],
  },
  {
    id: 'subj',
    lead: 'Это не про время, а про отношение: надо, хочу, боюсь, чтобы кто-то сделал.',
    axis: [{ kind: 'dot', at: 68, ref: true }],
    when: [
      { t: 'Надо, чтобы', ex: { fr: 'Il faut que tu viennes.', ru: 'Надо, чтобы ты пришел.' } },
      { t: 'Хочу, чтобы', ex: { fr: 'Je veux que tu sois heureuse.', ru: 'Я хочу, чтобы ты была счастлива.' } },
      { t: 'Чувства: рада, боюсь, жаль', ex: { fr: 'Je suis contente que tu sois là.', ru: 'Я рада, что ты здесь.' } },
      { t: 'После pour que, avant que, bien que', ex: { fr: 'Je parle lentement pour que tu comprennes.', ru: 'Я говорю медленно, чтобы ты понял.' } },
    ],
    markers: [{ fr: 'il faut que', ru: 'надо, чтобы' }, { fr: 'je veux que', ru: 'хочу, чтобы' }, { fr: 'pour que', ru: 'чтобы' }, { fr: 'avant que', ru: 'до того как' }, { fr: 'bien que', ru: 'хотя' }],
    formula: ['que', 'ils-форма без -ent', '-e -es -e -ions -iez -ent'],
    special: { title: 'Неправильные, но самые частые', rows: [['être', 'que je sois', 'чтобы я была'], ['avoir', "que j'aie", 'чтобы у меня было'], ['aller', "que j'aille", 'чтобы я пошла'], ['faire', 'que je fasse', 'чтобы я сделала'], ['pouvoir', 'que je puisse', 'чтобы я могла'], ['savoir', 'que je sache', 'чтобы я знала']] },
    trap: [
      { bad: 'Je veux que je parte.', good: 'Je veux partir.', why: 'Если человек один и тот же, que не нужен, просто инфинитив.' },
      { bad: "J'espère que tu viennes.", good: "J'espère que tu viendras.", why: 'После espérer, penser, croire (в утверждении) обычное время, не subjonctif.' },
    ],
    models: ['parler', 'être', 'avoir', 'aller', 'faire', 'venir', 'pouvoir'],
    quiz: [
      { s: "Il faut que je ___.", ru: 'Мне надо идти.', a: 'parte', o: ['parte', 'pars', 'partir'], why: 'ils partent, значит part- + e.' },
      { s: 'Je veux que tu ___ là.', ru: 'Я хочу, чтобы ты был здесь.', a: 'sois', o: ['sois', 'es', 'seras'], why: 'être: que tu sois.' },
      { s: "J'espère que tu ___ bien.", ru: 'Надеюсь, у тебя все хорошо.', a: 'vas', o: ['vas', 'ailles', 'aller'], why: 'espérer: обычное настоящее.' },
      { s: 'Il faut que nous ___ les courses.', ru: 'Нам надо купить продукты.', a: 'fassions', o: ['fassions', 'faisons', 'ferons'], why: 'faire: fass-.' },
      { s: 'Je veux ___ le français.', ru: 'Я хочу говорить по-французски.', a: 'parler', o: ['parler', 'que je parle', 'parle'], why: 'Хочу я и говорю я: инфинитив.' },
    ],
  },
  {
    id: 'pqp',
    lead: 'Прошлое внутри прошлого: что уже случилось к тому моменту.',
    axis: [{ kind: 'dot', at: 10 }, { kind: 'dot', at: 30, ref: true }],
    when: [
      { t: 'Раньше другого события в прошлом', ex: { fr: "Quand je suis arrivée, le train était parti.", ru: 'Когда я пришла, поезд уже ушел.' } },
      { t: 'Объяснение: потому что до этого', ex: { fr: "J'étais fatiguée, j'avais mal dormi.", ru: 'Я была уставшая, потому что плохо спала.' } },
    ],
    markers: [{ fr: 'déjà', ru: 'уже' }, { fr: 'avant', ru: 'до этого' }, { fr: 'la veille', ru: 'накануне' }],
    formula: ['avoir или être в imparfait', 'причастие'],
    trap: [{ bad: 'Quand je suis arrivée, il est parti.', good: 'Quand je suis arrivée, il était parti.', why: 'Первая фраза значит «я пришла, и он ушел». Вторая: «он ушел еще до меня».' }],
    models: ['parler', 'finir', 'aller', 'partir', 'se lever'],
    quiz: [
      { s: "J'avais faim, je n'___ rien mangé.", ru: 'Я была голодная, я ничего не ела до этого.', a: 'avais', o: ['avais', 'ai', 'aurais'], why: 'До того момента: avoir в imparfait.' },
      { s: 'Elle ___ déjà partie.', ru: 'Она к тому времени уже ушла.', a: 'était', o: ['était', 'avait', 'est'], why: 'partir берет être, в imparfait: était.' },
      { s: "Il a retrouvé la clé qu'il ___.", ru: 'Он нашел ключ, который потерял.', a: 'avait perdue', o: ['avait perdue', 'a perdue', 'perdait'], why: 'Сначала потерял, потом нашел.' },
    ],
  },
  {
    id: 'fa',
    lead: 'Что будет готово к какому-то моменту в будущем.',
    axis: [{ kind: 'dot', at: 70 }, { kind: 'dot', at: 90, ref: true }],
    when: [
      { t: 'Закончу к сроку', ex: { fr: "Demain à midi, j'aurai fini.", ru: 'Завтра к полудню я уже закончу.' } },
      { t: 'Сначала одно, потом другое, и все в будущем', ex: { fr: "Quand tu auras mangé, on sortira.", ru: 'Когда ты поешь, мы выйдем.' } },
    ],
    markers: [{ fr: 'quand', ru: 'когда' }, { fr: 'dès que', ru: 'как только' }, { fr: 'dans un an', ru: 'через год' }],
    formula: ['avoir или être в futur simple', 'причастие'],
    trap: [{ bad: 'Quand tu as fini, appelle-moi demain.', good: 'Quand tu auras fini, appelle-moi.', why: 'Действие в будущем, но завершенное: auras fini.' }],
    models: ['finir', 'manger', 'partir', 'arriver'],
    quiz: [
      { s: "Dès que j'___ fini, je t'appellerai.", ru: 'Как только закончу, позвоню.', a: 'aurai', o: ['aurai', 'ai', 'avais'], why: 'Завершенное в будущем: avoir в futur.' },
      { s: 'Ils ___ arrivés avant nous.', ru: 'Они приедут раньше нас.', a: 'seront', o: ['seront', 'auront', 'sont'], why: 'arriver берет être: seront arrivés.' },
    ],
  },
  {
    id: 'cp',
    lead: 'Сожаление и «если бы тогда»: сделала бы, но уже поздно.',
    axis: [{ kind: 'dot', at: 24, ref: true }],
    when: [
      { t: 'Жаль, что не так', ex: { fr: "J'aurais aimé venir.", ru: 'Я бы хотела прийти (но не вышло).' } },
      { t: 'Упрек или совет задним числом', ex: { fr: 'Tu aurais dû me dire !', ru: 'Тебе надо было мне сказать!' } },
      { t: 'si + plus-que-parfait, потом conditionnel passé', ex: { fr: "Si j'avais su, je serais venue.", ru: 'Если бы я знала, я бы пришла.' } },
    ],
    markers: [{ fr: "j'aurais dû", ru: 'мне надо было' }, { fr: "j'aurais pu", ru: 'я могла бы' }, { fr: 'à ta place', ru: 'на твоем месте' }],
    formula: ['avoir или être в conditionnel', 'причастие'],
    trap: [{ bad: "Si j'aurais su, je serais venue.", good: "Si j'avais su, je serais venue.", why: 'После si снова без «бы»: avais su.' }],
    models: ['devoir', 'pouvoir', 'aimer', 'venir', 'faire'],
    quiz: [
      { s: "J'___ dû étudier.", ru: 'Мне надо было учиться.', a: 'aurais', o: ['aurais', 'aurai', 'avais'], why: 'avoir в conditionnel + dû.' },
      { s: "Si tu m'___ appelée, je serais venue.", ru: 'Если бы ты мне позвонил, я бы пришла.', a: 'avais', o: ['avais', 'aurais', 'as'], why: 'После si plus-que-parfait.' },
    ],
  },
  {
    id: 'ps',
    lead: 'Прошедшее время романов и сказок. Говорить так не нужно, а узнавать полезно.',
    axis: [{ kind: 'dot', at: 14 }],
    when: [
      { t: 'Рассказ в книге', ex: { fr: 'Le roi entra et parla.', ru: 'Король вошел и заговорил.' } },
      { t: 'Биографии, история', ex: { fr: 'Il naquit à Paris.', ru: 'Он родился в Париже.' } },
    ],
    markers: [{ fr: 'il fut', ru: 'он был' }, { fr: 'il eut', ru: 'у него был' }, { fr: 'il fit', ru: 'он сделал' }, { fr: 'il vint', ru: 'он пришел' }],
    formula: ['основа', '-a, -it или -ut (il)', '-èrent, -irent или -urent (ils)'],
    trap: [{ bad: "Hier je mangeai une crêpe.", good: "Hier j'ai mangé une crêpe.", why: 'В разговоре passé simple звучит как «вкушала».' }],
    models: ['parler', 'finir', 'être', 'avoir', 'faire', 'venir'],
    quiz: [
      { s: 'Il fut roi. Il ___ roi.', ru: 'Он был королем (в речи).', a: 'a été', o: ['a été', 'est allé', 'a eu'], why: 'fut это être.' },
      { s: 'Elle fit un gâteau. Elle ___ un gâteau.', ru: 'Она сделала торт (в речи).', a: 'a fait', o: ['a fait', 'a fini', 'est faite'], why: 'fit это faire.' },
      { s: 'Ils vinrent. Ils ___.', ru: 'Они пришли (в речи).', a: 'sont venus', o: ['sont venus', 'ont vu', 'ont vécu'], why: 'vinrent это venir.' },
    ],
  },
]
export const lessonOf = (id: string) => tenseLessons.find((x) => x.id === id)

/** Подсказчик: два вопроса и ответ, какое время взять */
export const chooser: { q: string; sub: { q: string; id: TenseId; ex: Ex }[] }[] = [
  {
    q: 'О прошлом',
    sub: [
      { q: 'Случилось один раз, готово', id: 'pc', ex: { fr: "J'ai acheté du pain.", ru: 'Я купила хлеб.' } },
      { q: 'Так было обычно или на фоне', id: 'imp', ex: { fr: "J'achetais du pain ici.", ru: 'Я покупала здесь хлеб.' } },
      { q: 'Минуту назад', id: 'pr', ex: { fr: "Je viens d'acheter du pain.", ru: 'Я только что купила хлеб.' } },
      { q: 'Еще раньше другого события', id: 'pqp', ex: { fr: "J'avais déjà acheté du pain.", ru: 'Я уже купила хлеб до этого.' } },
    ],
  },
  { q: 'О настоящем', sub: [{ q: 'Сейчас, обычно, уже давно', id: 'pres', ex: { fr: "J'achète du pain.", ru: 'Я покупаю хлеб.' } }] },
  {
    q: 'О будущем',
    sub: [
      { q: 'Скоро, план есть', id: 'fp', ex: { fr: 'Je vais acheter du pain.', ru: 'Я куплю хлеб (собираюсь).' } },
      { q: 'Обещание, прогноз, когда-нибудь', id: 'fut', ex: { fr: "J'achèterai du pain.", ru: 'Я куплю хлеб (обещаю).' } },
      { q: 'Будет готово к сроку', id: 'fa', ex: { fr: "J'aurai acheté du pain avant midi.", ru: 'Я куплю хлеб еще до полудня.' } },
    ],
  },
  {
    q: 'Прошу, хочу, мечтаю',
    sub: [
      { q: 'Сделай! Пойдем!', id: 'impv', ex: { fr: 'Achète du pain !', ru: 'Купи хлеб!' } },
      { q: 'Вежливо или «если бы»', id: 'cond', ex: { fr: "J'achèterais bien du pain.", ru: 'Я бы купила хлеба.' } },
      { q: 'Надо, чтобы; хочу, чтобы', id: 'subj', ex: { fr: "Il faut que j'achète du pain.", ru: 'Мне надо купить хлеб.' } },
      { q: 'Жаль, что тогда не', id: 'cp', ex: { fr: "J'aurais dû acheter du pain.", ru: 'Надо было купить хлеб.' } },
    ],
  },
]
