import type { Level, Word } from './types'

// Народные и классические песни XVIII–XIX веков (общественное достояние): полный текст с переводом.
export interface Song {
  id: string
  title: string
  year: string
  level: Level
  about: string
  learn: string // что учим на этой песне
  lines: { fr: string; ru: string }[]
  vocab: Word[]
}

// Современные песни: только ссылка, тема и ключевые слова (тексты защищены авторским правом)
export interface ModernSong {
  artist: string
  title: string
  year: number
  level: Level
  about: string
  words: Word[]
  grammar: string
}

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`
const lyr = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q + ' paroles traduction russe')}`
export const songLinks = { yt, lyr }

export const songs: Song[] = [
  {
    id: 's-jacques',
    title: 'Frère Jacques',
    year: 'XVIII век',
    level: 'A1',
    about: 'Самая известная французская песенка-канон. Отличная разминка для носовых и вопроса с инверсией.',
    learn: 'Вопрос с инверсией (dormez-vous ?), повелительное наклонение (sonnez).',
    lines: [
      { fr: 'Frère Jacques, frère Jacques,', ru: 'Брат Жак, брат Жак,' },
      { fr: 'Dormez-vous ? Dormez-vous ?', ru: 'Вы спите? Вы спите?' },
      { fr: 'Sonnez les matines, sonnez les matines,', ru: 'Звоните к заутрене, звоните к заутрене,' },
      { fr: 'Ding, dang, dong. Ding, dang, dong.', ru: 'Динь, дан, дон. Динь, дан, дон.' },
    ],
    vocab: [
      { fr: 'le frère', ru: 'брат; монах', ipa: '[lə fʁɛʁ]' },
      { fr: 'dormir', ru: 'спать', ipa: '[dɔʁmiʁ]' },
      { fr: 'sonner', ru: 'звонить', ipa: '[sɔne]' },
      { fr: 'les matines', ru: 'утренняя служба', ipa: '[le matin]' },
    ],
  },
  {
    id: 's-lune',
    title: 'Au clair de la lune',
    year: 'XVIII век',
    level: 'A1',
    about: 'Колыбельная о Пьеро, у которого погасла свеча. Первая в истории записанная на звук мелодия (1860).',
    learn: 'Повелительное с местоимением (prête-moi, ouvre-moi), отрицание ne… plus.',
    lines: [
      { fr: 'Au clair de la lune,', ru: 'При свете луны,' },
      { fr: 'Mon ami Pierrot,', ru: 'Мой друг Пьеро,' },
      { fr: 'Prête-moi ta plume', ru: 'Одолжи мне свое перо,' },
      { fr: 'Pour écrire un mot.', ru: 'Чтобы написать записку.' },
      { fr: 'Ma chandelle est morte,', ru: 'Моя свеча погасла,' },
      { fr: 'Je n\'ai plus de feu ;', ru: 'У меня больше нет огня;' },
      { fr: 'Ouvre-moi ta porte', ru: 'Открой мне свою дверь' },
      { fr: 'Pour l\'amour de Dieu.', ru: 'Ради Бога.' },
    ],
    vocab: [
      { fr: 'la lune', ru: 'луна', ipa: '[la lyn]' },
      { fr: 'prêter', ru: 'одалживать', ipa: '[pʁɛte]' },
      { fr: 'la plume', ru: 'перо', ipa: '[la plym]' },
      { fr: 'écrire', ru: 'писать', ipa: '[ekʁiʁ]' },
      { fr: 'le mot', ru: 'слово; записка', ipa: '[lə mo]' },
      { fr: 'la chandelle', ru: 'свеча', ipa: '[la ʃɑ̃dɛl]' },
      { fr: 'le feu', ru: 'огонь', ipa: '[lə fø]' },
      { fr: 'ouvrir', ru: 'открывать', ipa: '[uvʁiʁ]' },
      { fr: 'la porte', ru: 'дверь', ipa: '[la pɔʁt]' },
    ],
  },
  {
    id: 's-avignon',
    title: 'Sur le pont d\'Avignon',
    year: 'XV–XIX век',
    level: 'A1',
    about: 'Песня о знаменитом мосту Сен-Бенезе в Авиньоне. Танцуют на ней в хороводе.',
    learn: 'Il y a / on y (y = там), faire comme ça, beau/belle.',
    lines: [
      { fr: 'Sur le pont d\'Avignon,', ru: 'На мосту в Авиньоне' },
      { fr: 'L\'on y danse, l\'on y danse,', ru: 'Там танцуют, там танцуют,' },
      { fr: 'Sur le pont d\'Avignon', ru: 'На мосту в Авиньоне' },
      { fr: 'L\'on y danse tous en rond.', ru: 'Там все танцуют в кругу.' },
      { fr: 'Les beaux messieurs font comme ça,', ru: 'Красивые господа делают так,' },
      { fr: 'Et puis encore comme ça.', ru: 'А потом еще вот так.' },
      { fr: 'Les belles dames font comme ça,', ru: 'Красивые дамы делают так,' },
      { fr: 'Et puis encore comme ça.', ru: 'А потом еще вот так.' },
    ],
    vocab: [
      { fr: 'le pont', ru: 'мост', ipa: '[lə pɔ̃]' },
      { fr: 'danser', ru: 'танцевать', ipa: '[dɑ̃se]' },
      { fr: 'en rond', ru: 'в кругу', ipa: '[ɑ̃ ʁɔ̃]' },
      { fr: 'comme ça', ru: 'вот так', ipa: '[kɔm sa]' },
      { fr: 'et puis', ru: 'а потом', ipa: '[e pɥi]' },
      { fr: 'encore', ru: 'еще', ipa: '[ɑ̃kɔʁ]' },
    ],
  },
  {
    id: 's-alouette',
    title: 'Alouette',
    year: 'XIX век',
    level: 'A1',
    about: 'Шуточная песня-цепочка, популярна во Франции и Квебеке. Учит части тела.',
    learn: 'Futur simple (je te plumerai), части тела с артиклем.',
    lines: [
      { fr: 'Alouette, gentille alouette,', ru: 'Жаворонок, милый жаворонок,' },
      { fr: 'Alouette, je te plumerai.', ru: 'Жаворонок, я тебя ощиплю.' },
      { fr: 'Je te plumerai la tête,', ru: 'Я ощиплю тебе голову,' },
      { fr: 'Je te plumerai la tête,', ru: 'Я ощиплю тебе голову,' },
      { fr: 'Et la tête, et la tête,', ru: 'И голову, и голову,' },
      { fr: 'Je te plumerai le bec,', ru: 'Я ощиплю тебе клюв,' },
      { fr: 'Et le bec, et la tête,', ru: 'И клюв, и голову,' },
      { fr: 'Alouette, alouette, oh !', ru: 'Жаворонок, жаворонок, ох!' },
    ],
    vocab: [
      { fr: 'l\'alouette (f)', ru: 'жаворонок', ipa: '[lalwɛt]' },
      { fr: 'gentil / gentille', ru: 'милый, добрый', ipa: '[ʒɑ̃ti / ʒɑ̃tij]' },
      { fr: 'la tête', ru: 'голова', ipa: '[la tɛt]' },
      { fr: 'le bec', ru: 'клюв', ipa: '[lə bɛk]' },
      { fr: 'le cou', ru: 'шея', ipa: '[lə ku]' },
      { fr: 'les ailes', ru: 'крылья', ipa: '[lezɛl]' },
    ],
  },
  {
    id: 's-bergere',
    title: 'Il pleut, il pleut, bergère',
    year: '1780',
    level: 'A1',
    about: 'Фабр д\'Эглантин. Пастух зовет пастушку укрыться от грозы.',
    learn: 'Погода (il pleut), voici/voilà, повелительное (presse, allons).',
    lines: [
      { fr: 'Il pleut, il pleut, bergère,', ru: 'Идет дождь, идет дождь, пастушка,' },
      { fr: 'Presse tes blancs moutons,', ru: 'Гони скорее своих белых овечек,' },
      { fr: 'Allons sous ma chaumière,', ru: 'Пойдем в мою хижину,' },
      { fr: 'Bergère, vite, allons.', ru: 'Пастушка, скорее, пойдем.' },
      { fr: 'J\'entends sur le feuillage', ru: 'Я слышу, как по листве' },
      { fr: 'L\'eau qui tombe à grand bruit ;', ru: 'С шумом падает вода;' },
      { fr: 'Voici, voici l\'orage,', ru: 'Вот, вот и гроза,' },
      { fr: 'Voilà l\'éclair qui luit.', ru: 'Вот сверкает молния.' },
    ],
    vocab: [
      { fr: 'il pleut', ru: 'идет дождь', ipa: '[il plø]' },
      { fr: 'la bergère', ru: 'пастушка', ipa: '[la bɛʁʒɛʁ]' },
      { fr: 'le mouton', ru: 'овца', ipa: '[lə mutɔ̃]' },
      { fr: 'vite', ru: 'быстро', ipa: '[vit]' },
      { fr: 'entendre', ru: 'слышать', ipa: '[ɑ̃tɑ̃dʁ]' },
      { fr: 'tomber', ru: 'падать', ipa: '[tɔ̃be]' },
      { fr: 'le bruit', ru: 'шум', ipa: '[lə bʁɥi]' },
      { fr: 'l\'orage (m)', ru: 'гроза', ipa: '[lɔʁaʒ]' },
      { fr: 'l\'éclair (m)', ru: 'молния', ipa: '[leklɛʁ]' },
    ],
  },
  {
    id: 's-fontaine',
    title: 'À la claire fontaine',
    year: 'XVII век',
    level: 'A2',
    about: 'Одна из самых любимых старинных французских песен, неофициальный гимн Квебека. Красивая и грустная.',
    learn: 'Passé composé с être и возвратные (je me suis baigné), il y a longtemps que, futur (je t\'oublierai).',
    lines: [
      { fr: 'À la claire fontaine', ru: 'У чистого родника,' },
      { fr: 'M\'en allant promener,', ru: 'Отправившись на прогулку,' },
      { fr: 'J\'ai trouvé l\'eau si belle', ru: 'Я нашел воду такой прекрасной,' },
      { fr: 'Que je m\'y suis baigné.', ru: 'Что искупался в ней.' },
      { fr: 'Il y a longtemps que je t\'aime,', ru: 'Я давно тебя люблю,' },
      { fr: 'Jamais je ne t\'oublierai.', ru: 'Никогда тебя не забуду.' },
      { fr: 'Sous les feuilles d\'un chêne', ru: 'Под листьями дуба' },
      { fr: 'Je me suis fait sécher,', ru: 'Я обсох,' },
      { fr: 'Sur la plus haute branche', ru: 'На самой высокой ветке' },
      { fr: 'Un rossignol chantait.', ru: 'Пел соловей.' },
      { fr: 'Il y a longtemps que je t\'aime,', ru: 'Я давно тебя люблю,' },
      { fr: 'Jamais je ne t\'oublierai.', ru: 'Никогда тебя не забуду.' },
    ],
    vocab: [
      { fr: 'clair(e)', ru: 'чистый, ясный', ipa: '[klɛʁ]' },
      { fr: 'la fontaine', ru: 'родник, фонтан', ipa: '[la fɔ̃tɛn]' },
      { fr: 'se promener', ru: 'гулять', ipa: '[sə pʁɔmne]' },
      { fr: 'trouver', ru: 'находить', ipa: '[tʁuve]' },
      { fr: 'se baigner', ru: 'купаться', ipa: '[sə beɲe]' },
      { fr: 'il y a longtemps', ru: 'давно', ipa: '[ilja lɔ̃tɑ̃]' },
      { fr: 'oublier', ru: 'забывать', ipa: '[ublije]' },
      { fr: 'le chêne', ru: 'дуб', ipa: '[lə ʃɛn]' },
      { fr: 'la branche', ru: 'ветка', ipa: '[la bʁɑ̃ʃ]' },
      { fr: 'le rossignol', ru: 'соловей', ipa: '[lə ʁɔsiɲɔl]' },
    ],
  },
  {
    id: 's-plaisir',
    title: 'Plaisir d\'amour',
    year: '1784',
    level: 'A2',
    about: 'Романс Мартини на стихи Флориана. Его мелодию позже взял Элвис для «Can\'t Help Falling in Love».',
    learn: 'ne… que (только), passé composé, contrast plaisir / chagrin.',
    lines: [
      { fr: 'Plaisir d\'amour ne dure qu\'un moment,', ru: 'Радость любви длится лишь мгновение,' },
      { fr: 'Chagrin d\'amour dure toute la vie.', ru: 'Печаль любви длится всю жизнь.' },
      { fr: 'J\'ai tout quitté pour l\'ingrate Sylvie,', ru: 'Я все оставил ради неблагодарной Сильвии,' },
      { fr: 'Elle me quitte et prend un autre amant.', ru: 'Она меня бросает и берет другого возлюбленного.' },
      { fr: 'Plaisir d\'amour ne dure qu\'un moment,', ru: 'Радость любви длится лишь мгновение,' },
      { fr: 'Chagrin d\'amour dure toute la vie.', ru: 'Печаль любви длится всю жизнь.' },
    ],
    vocab: [
      { fr: 'le plaisir', ru: 'удовольствие, радость', ipa: '[lə plɛziʁ]' },
      { fr: 'l\'amour (m)', ru: 'любовь', ipa: '[lamuʁ]' },
      { fr: 'durer', ru: 'длиться', ipa: '[dyʁe]' },
      { fr: 'ne… que', ru: 'только', ipa: '[nə kə]' },
      { fr: 'le chagrin', ru: 'печаль, горе', ipa: '[lə ʃaɡʁɛ̃]' },
      { fr: 'toute la vie', ru: 'всю жизнь', ipa: '[tut la vi]' },
      { fr: 'quitter', ru: 'покидать, бросать', ipa: '[kite]' },
    ],
  },
  {
    id: 's-cerises',
    title: 'Le Temps des cerises',
    year: '1866',
    level: 'A2',
    about: 'Жан-Батист Клеман. Песня о любви и весне, позже стала символом Парижской коммуны. Ее пели Ив Монтан и Жюльет Греко.',
    learn: 'Futur simple (nous chanterons, seront, sifflera), сравнение bien mieux.',
    lines: [
      { fr: 'Quand nous chanterons le temps des cerises,', ru: 'Когда мы будем петь о поре вишен,' },
      { fr: 'Et gai rossignol et merle moqueur', ru: 'И веселый соловей, и дрозд-насмешник' },
      { fr: 'Seront tous en fête !', ru: 'Будут праздновать!' },
      { fr: 'Les belles auront la folie en tête', ru: 'У красавиц закружится голова,' },
      { fr: 'Et les amoureux du soleil au cœur !', ru: 'А у влюбленных будет солнце в сердце!' },
      { fr: 'Quand nous chanterons le temps des cerises,', ru: 'Когда мы будем петь о поре вишен,' },
      { fr: 'Sifflera bien mieux le merle moqueur !', ru: 'Дрозд-насмешник будет свистеть куда лучше!' },
    ],
    vocab: [
      { fr: 'le temps', ru: 'время, пора', ipa: '[lə tɑ̃]' },
      { fr: 'la cerise', ru: 'вишня, черешня', ipa: '[la səʁiz]' },
      { fr: 'gai(e)', ru: 'веселый', ipa: '[ɡe]' },
      { fr: 'le merle', ru: 'дрозд', ipa: '[lə mɛʁl]' },
      { fr: 'moqueur', ru: 'насмешливый', ipa: '[mɔkœʁ]' },
      { fr: 'la folie', ru: 'безумие', ipa: '[la fɔli]' },
      { fr: 'les amoureux', ru: 'влюбленные', ipa: '[lezamuʁø]' },
      { fr: 'le cœur', ru: 'сердце', ipa: '[lə kœʁ]' },
      { fr: 'siffler', ru: 'свистеть', ipa: '[sifle]' },
    ],
  },
]

export const modernSongs: ModernSong[] = [
  {
    artist: 'Joe Dassin',
    title: 'Les Champs-Élysées',
    year: 1969,
    level: 'A1',
    about: 'Простой и бесконечно повторяющийся припев о Париже. Идеальна для первого раза.',
    words: [
      { fr: 'la rue', ru: 'улица' }, { fr: 'le soleil', ru: 'солнце' }, { fr: 'la pluie', ru: 'дождь' }, { fr: 'midi', ru: 'полдень' }, { fr: 'minuit', ru: 'полночь' }, { fr: 'inconnu(e)', ru: 'незнакомец' },
    ],
    grammar: 'Il y a, предлоги времени (à midi, à minuit), passé composé.',
  },
  {
    artist: 'Zaz',
    title: 'Je veux',
    year: 2010,
    level: 'A1',
    about: 'Песня о том, что счастье не в деньгах. Четкая дикция, много повторов.',
    words: [
      { fr: 'vouloir', ru: 'хотеть' }, { fr: 'l\'argent', ru: 'деньги' }, { fr: 'le bonheur', ru: 'счастье' }, { fr: 'la limousine', ru: 'лимузин' }, { fr: 'l\'amour', ru: 'любовь' }, { fr: 'la joie', ru: 'радость' },
    ],
    grammar: 'je veux / je ne veux pas, ce n\'est pas…, разговорное отрицание без ne.',
  },
  {
    artist: 'Indila',
    title: 'Dernière danse',
    year: 2013,
    level: 'A2',
    about: 'Медленная и мелодичная, хорошо слышно каждое слово. Об одиночестве в Париже.',
    words: [
      { fr: 'dernier / dernière', ru: 'последний' }, { fr: 'la danse', ru: 'танец' }, { fr: 'la douleur', ru: 'боль' }, { fr: 'tourner', ru: 'кружиться' }, { fr: 'le cœur', ru: 'сердце' }, { fr: 'la tempête', ru: 'буря' },
    ],
    grammar: 'Повторяющиеся конструкции с je, oh ma douce souffrance (притяжательные).',
  },
  {
    artist: 'Christophe Maé',
    title: 'Il est où le bonheur',
    year: 2016,
    level: 'A2',
    about: 'Вопрос «где счастье?» в разговорной форме. Отлично для живой речи.',
    words: [
      { fr: 'le bonheur', ru: 'счастье' }, { fr: 'où', ru: 'где' }, { fr: 'chercher', ru: 'искать' }, { fr: 'trouver', ru: 'находить' }, { fr: 'la vie', ru: 'жизнь' }, { fr: 'petit', ru: 'маленький' },
    ],
    grammar: 'Разговорный вопрос с вопросительным словом в конце: il est où ?',
  },
  {
    artist: 'Stromae',
    title: 'Papaoutai',
    year: 2013,
    level: 'A2',
    about: 'Бельгийский артист о детях и отцах. Название = «Papa, où t\'es ?».',
    words: [
      { fr: 'le papa', ru: 'папа' }, { fr: 'où t\'es ?', ru: 'где ты? (разг.)' }, { fr: 'savoir', ru: 'знать' }, { fr: 'faire', ru: 'делать' }, { fr: 'l\'enfant', ru: 'ребенок' }, { fr: 'tout le monde', ru: 'все' },
    ],
    grammar: 'Разговорные сокращения: t\'es = tu es. Вопросы без инверсии.',
  },
  {
    artist: 'Édith Piaf',
    title: 'Non, je ne regrette rien',
    year: 1960,
    level: 'A2',
    about: 'Классика шансона. Мощная артикуляция и раскатистое «р».',
    words: [
      { fr: 'regretter', ru: 'сожалеть' }, { fr: 'rien', ru: 'ничего' }, { fr: 'le passé', ru: 'прошлое' }, { fr: 'payé', ru: 'оплачено' }, { fr: 'oublier', ru: 'забывать' }, { fr: 'aujourd\'hui', ru: 'сегодня' },
    ],
    grammar: 'ne… rien, passé composé (c\'est payé, j\'ai oublié).',
  },
  {
    artist: 'Louane',
    title: 'Avenir',
    year: 2015,
    level: 'A2',
    about: 'О любви и будущем. Четкое произношение, современный язык.',
    words: [
      { fr: 'l\'avenir', ru: 'будущее' }, { fr: 'ensemble', ru: 'вместе' }, { fr: 'le temps', ru: 'время' }, { fr: 'promettre', ru: 'обещать' }, { fr: 'toujours', ru: 'всегда' }, { fr: 'demain', ru: 'завтра' },
    ],
    grammar: 'Futur simple и futur proche рядом.',
  },
]
