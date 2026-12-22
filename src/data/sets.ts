import { moreSets } from './sets2'
// Интересные слова: тематические наборы для карточек. emoji вместо картинки, пример из жизни, нюанс употребления.
export interface SetWord {
  fr: string
  ru: string
  emoji: string
  ex: string
  exRu: string
  note?: string
}
export interface WordSet {
  id: string
  title: string
  sub: string
  tone: 'green' | 'pink' | 'peach' | 'sky' | 'lilac' | 'lime'
  words: SetWord[]
}

const w = (emoji: string, fr: string, ru: string, ex: string, exRu: string, note?: string): SetWord => ({ emoji, fr, ru, ex, exRu, note })

const baseSets: WordSet[] = [
  {
    id: 'set:cognats',
    title: 'Ты их уже знаешь',
    sub: 'Французские слова, которые живут в русском',
    tone: 'lime',
    words: [
      w('🌫️', 'le parfum', 'духи; аромат', 'J\'adore ton parfum.', 'Обожаю твои духи.', 'Еще это «вкус» мороженого: quel parfum ?'),
      w('🎁', 'le souvenir', 'воспоминание; сувенир', 'C\'est un beau souvenir.', 'Это прекрасное воспоминание.'),
      w('📅', 'le rendez-vous', 'встреча, запись к врачу', 'J\'ai un rendez-vous à midi.', 'У меня встреча в полдень.', 'Не только романтика: и врач, и банк.'),
      w('🖥️', 'le bureau', 'офис; письменный стол', 'Je suis au bureau.', 'Я в офисе.'),
      w('🧥', 'le manteau', 'пальто', 'Mon manteau est noir.', 'Мое пальто черное.', 'Отсюда русское «манто». А paletot во французском почти вышло из моды.'),
      w('🚶', 'le trottoir', 'тротуар', 'Marche sur le trottoir !', 'Иди по тротуару!'),
      w('💡', 'l\'abat-jour', 'абажур', 'L\'abat-jour est vert.', 'Абажур зеленый.', 'Буквально «сбивает свет».'),
      w('🎭', 'le ballet', 'балет', 'On va voir un ballet.', 'Мы идем на балет.'),
      w('🖼️', 'le paysage', 'пейзаж', 'Quel beau paysage !', 'Какой красивый пейзаж!'),
      w('🎒', 'le bagage', 'багаж', 'Où est mon bagage ?', 'Где мой багаж?'),
      w('🤫', 'l\'étiquette', 'этикетка; этикет', 'Regarde l\'étiquette.', 'Посмотри на этикетку.'),
      w('🚕', 'le chauffeur', 'водитель', 'Le chauffeur est là.', 'Водитель здесь.', 'Буквально «тот, кто топит»: первые машины были паровыми.'),
    ],
  },
  {
    id: 'set:beaux',
    title: 'Красивые слова',
    sub: 'Звучат как музыка, а некоторые не перевести одним словом',
    tone: 'pink',
    words: [
      w('🚶‍♀️', 'flâner', 'гулять без цели, наслаждаясь', 'J\'aime flâner à Paris.', 'Люблю бродить по Парижу.', 'Одним русским словом не переводится.'),
      w('🌍', 'le dépaysement', 'чувство чужой страны, смена обстановки', 'J\'aime le dépaysement.', 'Люблю ощущение другой страны.', 'От pays (страна).'),
      w('🤗', 'les retrouvailles', 'радость встречи после разлуки', 'Quelles belles retrouvailles !', 'Какая чудесная встреча!'),
      w('🦋', 'le papillon', 'бабочка', 'Le papillon est bleu.', 'Бабочка синяя.', 'Un nœud papillon это галстук-бабочка.'),
      w('🌺', 'le coquelicot', 'мак', 'Les coquelicots sont rouges.', 'Маки красные.'),
      w('🌆', 'le crépuscule', 'сумерки', 'J\'aime le crépuscule.', 'Люблю сумерки.'),
      w('🤫', 'chuchoter', 'шептать', 'Elle chuchote un secret.', 'Она шепчет секрет.', 'Слово звучит как шепот.'),
      w('🍊', 'le pamplemousse', 'грейпфрут', 'Un jus de pamplemousse !', 'Грейпфрутовый сок!'),
      w('✨', 'l\'étincelle', 'искра', 'Une étincelle dans la nuit.', 'Искра в ночи.'),
      w('🫶', 'le câlin', 'объятие, нежность', 'Fais-moi un câlin.', 'Обними меня.'),
      w('🌊', 'la douceur', 'нежность, мягкость', 'Avec douceur.', 'С нежностью.'),
      w('🐞', 'la coccinelle', 'божья коровка', 'Une petite coccinelle.', 'Маленькая божья коровка.'),
    ],
  },
  {
    id: 'set:parle',
    title: 'Как говорят на самом деле',
    sub: 'Разговорные слова, которых нет в учебнике',
    tone: 'peach',
    words: [
      w('🆗', 'ça marche', 'идет, договорились', 'À huit heures ? Ça marche !', 'В восемь? Договорились!'),
      w('😎', 'sympa', 'классный, приятный', 'Il est très sympa.', 'Он очень приятный.', 'Сокращение от sympathique, не меняется по родам.'),
      w('🦉', 'chouette', 'здорово; буквально «сова»', 'C\'est chouette !', 'Здорово!'),
      w('🛋️', 'la flemme', 'лень', 'J\'ai la flemme.', 'Мне лень.'),
      w('🧩', 'le truc', 'штука', 'C\'est quoi, ce truc ?', 'Что это за штука?', 'Спасает, когда забыла любое слово.'),
      w('💼', 'bosser', 'работать, вкалывать', 'Je bosse demain.', 'Я завтра работаю.', 'Разговорное вместо travailler.'),
      w('🤷', 'bof', 'так себе, не очень', 'Le film ? Bof.', 'Фильм? Так себе.'),
      w('👍', 'ouais', 'ага', 'Ouais, bien sûr.', 'Ага, конечно.', 'Только с друзьями.'),
      w('➡️', 'du coup', 'ну и, в итоге, значит', 'Du coup, on part ?', 'Ну что, идем?', 'Французы вставляют это в каждую вторую фразу.'),
      w('🤩', 'kiffer', 'кайфовать, обожать', 'Je kiffe cette chanson !', 'Обожаю эту песню!', 'Из арабского kif, да, это то самое «кайф».'),
      w('🍽️', 'la bouffe', 'еда, жратва', 'La bouffe est bonne ici.', 'Еда тут вкусная.', 'Фамильярно, в ресторане так не скажи.'),
      w('⏳', 't\'inquiète', 'не переживай', 'T\'inquiète, ça va.', 'Не переживай, все нормально.'),
    ],
  },
  {
    id: 'set:idiomes',
    title: 'Идиомы с историей',
    sub: 'Смешные выражения, которые легко запомнить по картинке',
    tone: 'lilac',
    words: [
      w('⚡', 'le coup de foudre', 'любовь с первого взгляда', 'C\'est le coup de foudre !', 'Это любовь с первого взгляда!', 'Буквально «удар молнии».'),
      w('🐰', 'poser un lapin', 'не прийти на свидание', 'Il m\'a posé un lapin.', 'Он не пришел на свидание.', 'Буквально «поставить кролика».'),
      w('🍎', 'tomber dans les pommes', 'упасть в обморок', 'Elle est tombée dans les pommes.', 'Она упала в обморок.', 'Буквально «упасть в яблоки».'),
      w('👀', 'coûter les yeux de la tête', 'стоить бешеных денег', 'Ça coûte les yeux de la tête.', 'Это стоит бешеных денег.', 'Буквально «стоить глаз с головы».'),
      w('🪳', 'avoir le cafard', 'хандрить', 'J\'ai le cafard aujourd\'hui.', 'Мне сегодня грустно.', 'Буквально «иметь таракана».'),
      w('🛌', 'faire la grasse matinée', 'спать допоздна', 'Dimanche, je fais la grasse matinée.', 'В воскресенье сплю допоздна.', 'Буквально «делать жирное утро».'),
      w('🐑', 'revenons à nos moutons', 'вернемся к нашим баранам', 'Bon, revenons à nos moutons.', 'Ладно, вернемся к делу.', 'Русская фраза пришла именно отсюда.'),
      w('🌊', 'ce n\'est pas la mer à boire', 'это не так уж сложно', 'Allez, ce n\'est pas la mer à boire !', 'Давай, это не так сложно!', 'Буквально «это не море выпить».'),
      w('🐔', 'quand les poules auront des dents', 'когда рак на горе свистнет', 'Oui, quand les poules auront des dents !', 'Ага, когда рак на горе свистнет!', 'Буквально «когда у кур будут зубы».'),
      w('🐸', 'avoir un chat dans la gorge', 'охрипнуть', 'Pardon, j\'ai un chat dans la gorge.', 'Простите, я охрипла.', 'Буквально «иметь кота в горле».'),
    ],
  },
  {
    id: 'set:travail',
    title: 'Моя работа: данные и IT',
    sub: 'Чтобы рассказать, чем ты занимаешься',
    tone: 'sky',
    words: [
      w('📊', 'le tableau de bord', 'дашборд', 'Je crée un tableau de bord.', 'Я делаю дашборд.'),
      w('🗄️', 'la base de données', 'база данных', 'La base de données est prête.', 'База данных готова.'),
      w('🔢', 'les données', 'данные', 'J\'analyse les données.', 'Я анализирую данные.'),
      w('📁', 'le fichier', 'файл', 'Ouvre le fichier.', 'Открой файл.'),
      w('💾', 'enregistrer', 'сохранить; записать', 'N\'oublie pas d\'enregistrer !', 'Не забудь сохранить!'),
      w('⬇️', 'télécharger', 'скачать', 'Je télécharge le fichier.', 'Я скачиваю файл.'),
      w('🧑‍💻', 'le logiciel', 'программа, софт', 'C\'est un logiciel gratuit.', 'Это бесплатная программа.'),
      w('🐛', 'le bogue', 'баг', 'Il y a un bogue ici.', 'Тут баг.', 'В речи чаще говорят bug.'),
      w('👥', 'la réunion', 'совещание', 'La réunion est à dix heures.', 'Совещание в десять.'),
      w('📈', 'le chiffre', 'цифра', 'Regarde ce chiffre.', 'Посмотри на эту цифру.'),
      w('🔑', 'le mot de passe', 'пароль', 'J\'ai oublié mon mot de passe.', 'Я забыла пароль.'),
      w('🔗', 'le lien', 'ссылка; связь', 'Envoie-moi le lien.', 'Пришли мне ссылку.'),
    ],
  },
  {
    id: 'set:immobilier',
    title: 'Недвижимость',
    sub: 'Офисы, аренда, метры',
    tone: 'green',
    words: [
      w('🏢', 'l\'immeuble de bureaux', 'офисное здание', 'C\'est un immeuble de bureaux moderne.', 'Это современное офисное здание.'),
      w('🔑', 'louer', 'снимать; сдавать', 'Nous louons un bureau.', 'Мы арендуем офис.', 'Одно слово для обеих сторон.'),
      w('📝', 'le bail', 'договор аренды', 'Le bail est de trois ans.', 'Договор на три года.'),
      w('💶', 'le loyer', 'арендная плата', 'Le loyer est cher.', 'Аренда дорогая.'),
      w('📐', 'le mètre carré', 'квадратный метр', 'Cent mètres carrés.', 'Сто квадратных метров.'),
      w('📦', 'l\'entrepôt', 'склад', 'L\'entrepôt est grand.', 'Склад большой.'),
      w('🧑‍💼', 'le locataire', 'арендатор', 'Le locataire arrive lundi.', 'Арендатор приезжает в понедельник.'),
      w('🏠', 'le propriétaire', 'владелец', 'Qui est le propriétaire ?', 'Кто владелец?'),
      w('🅿️', 'le parking', 'парковка', 'Il y a un parking.', 'Есть парковка.'),
      w('🛗', 'l\'ascenseur', 'лифт', 'L\'ascenseur est à gauche.', 'Лифт слева.'),
      w('🏗️', 'le chantier', 'стройка', 'Le chantier est fermé.', 'Стройка закрыта.'),
      w('📍', 'l\'emplacement', 'расположение', 'L\'emplacement est idéal.', 'Расположение идеальное.'),
    ],
  },
  {
    id: 'set:gourmand',
    title: 'Вкусно',
    sub: 'Кофейня, пекарня, десерт',
    tone: 'peach',
    words: [
      w('🥐', 'le croissant', 'круассан', 'Un croissant, s\'il vous plaît.', 'Круассан, пожалуйста.'),
      w('🍫', 'le pain au chocolat', 'булочка с шоколадом', 'Je prends un pain au chocolat.', 'Я возьму булочку с шоколадом.', 'На юго-западе ее зовут chocolatine, об этом спорит вся страна.'),
      w('🍮', 'la crème brûlée', 'крем-брюле', 'La crème brûlée est délicieuse.', 'Крем-брюле восхитительно.', 'Буквально «обожженные сливки».'),
      w('🧀', 'le fromage', 'сыр', 'Du fromage et du pain !', 'Сыр и хлеб!'),
      w('🍓', 'la fraise', 'клубника', 'J\'aime les fraises.', 'Я люблю клубнику.'),
      w('🍒', 'la cerise', 'вишня, черешня', 'La cerise sur le gâteau.', 'Вишенка на торте.', 'Та самая «вишенка на торте».'),
      w('☕', 'le café crème', 'кофе с молоком', 'Un café crème, merci.', 'Кофе с молоком, спасибо.'),
      w('🥖', 'la baguette', 'багет', 'Une baguette, c\'est parfait.', 'Багет, отлично.'),
      w('😋', 'délicieux', 'восхитительный на вкус', 'C\'est délicieux !', 'Как вкусно!'),
      w('🍽️', 'bon appétit', 'приятного аппетита', 'Bon appétit !', 'Приятного аппетита!'),
      w('🥞', 'la crêpe', 'блинчик', 'Une crêpe au sucre.', 'Блинчик с сахаром.'),
      w('🍯', 'le miel', 'мед', 'Du thé avec du miel.', 'Чай с медом.'),
    ],
  },
  {
    id: 'set:emotions',
    title: 'Эмоции',
    sub: 'Как сказать, что ты чувствуешь',
    tone: 'pink',
    words: [
      w('😊', 'heureux / heureuse', 'счастливый / счастливая', 'Je suis heureuse.', 'Я счастлива.'),
      w('😴', 'fatigué / fatiguée', 'уставший / уставшая', 'Je suis fatiguée.', 'Я устала.'),
      w('😲', 'surpris / surprise', 'удивленный / удивленная', 'Je suis surprise !', 'Я удивлена!'),
      w('😟', 'inquiet / inquiète', 'обеспокоенный / обеспокоенная', 'Elle est inquiète.', 'Она беспокоится.'),
      w('😡', 'en colère', 'злой, в гневе', 'Il est en colère.', 'Он злится.', 'Не меняется по родам.'),
      w('🥹', 'ému / émue', 'растроганный / растроганная', 'Je suis très émue.', 'Я очень тронута.'),
      w('😌', 'tranquille', 'спокойный', 'Ici, c\'est tranquille.', 'Здесь спокойно.', 'ill читается с «л», это исключение.'),
      w('🫣', 'avoir honte', 'стыдиться', 'J\'ai honte.', 'Мне стыдно.', 'Чувства часто «имеют»: j\'ai peur, j\'ai faim.'),
      w('😱', 'avoir peur', 'бояться', 'Tu as peur ?', 'Тебе страшно?'),
      w('🥰', 'amoureux / amoureuse', 'влюбленный / влюбленная', 'Je suis amoureuse.', 'Я влюблена.'),
      w('🙏', 'la fierté', 'гордость', 'Quelle fierté !', 'Какая гордость!'),
      w('🌞', 'la joie', 'радость', 'Avec joie !', 'С радостью!', 'Joie de vivre это радость жизни.'),
    ],
  },
  {
    id: 'set:voyage',
    title: 'В поездке',
    sub: 'Спасательный набор для Парижа',
    tone: 'sky',
    words: [
      w('🗺️', 'je suis perdue', 'я потерялась', 'Pardon, je suis perdue.', 'Извините, я потерялась.'),
      w('🚇', 'la station de métro', 'станция метро', 'Où est la station de métro ?', 'Где станция метро?'),
      w('🎫', 'le billet', 'билет', 'Un billet pour Lyon.', 'Билет до Лиона.'),
      w('🚻', 'les toilettes', 'туалет', 'Où sont les toilettes ?', 'Где туалет?', 'Всегда во множественном числе.'),
      w('🏨', 'réserver une chambre', 'забронировать номер', 'Je voudrais réserver une chambre.', 'Я бы хотела забронировать номер.'),
      w('🔁', 'vous pouvez répéter ?', 'можете повторить?', 'Pardon, vous pouvez répéter ?', 'Извините, можете повторить?'),
      w('🐢', 'plus lentement', 'помедленнее', 'Plus lentement, s\'il vous plaît.', 'Помедленнее, пожалуйста.'),
      w('🤔', 'je ne comprends pas', 'я не понимаю', 'Désolée, je ne comprends pas.', 'Простите, я не понимаю.'),
      w('💳', 'payer par carte', 'платить картой', 'Je peux payer par carte ?', 'Можно картой?'),
      w('🧾', 'l\'addition', 'счет', 'L\'addition, s\'il vous plaît.', 'Счет, пожалуйста.'),
      w('🧳', 'la valise', 'чемодан', 'Ma valise est lourde.', 'Мой чемодан тяжелый.'),
      w('🛬', 'le vol', 'рейс, полет', 'Le vol est en retard.', 'Рейс задерживается.', 'Еще это «кража»!'),
    ],
  },
]

const by = (...ids: string[]) => ids.map((i) => [...baseSets, ...moreSets].find((s) => s.id === `set:${i}`)!)
/** Наборы по полкам, чтобы не искать глазами среди двадцати пяти */
export const setGroups: { title: string; sets: WordSet[] }[] = [
  { title: 'Живой язык и сленг', sets: by('argot', 'verlan', 'sms', 'reactions', 'parle', 'idiomes', 'connecteurs') },
  { title: 'Каждый день', sets: by('maison', 'gourmand', 'mode', 'corps', 'temps', 'loisirs') },
  { title: 'Люди и чувства', sets: by('amour', 'emotions', 'caractere') },
  { title: 'Город, поездки, работа', sets: by('ville', 'voyage', 'travail', 'immobilier') },
  { title: 'Для удовольствия', sets: by('beaux', 'cognats', 'fauxamis', 'nature', 'animaux') },
]
export const wordSets: WordSet[] = setGroups.flatMap((g) => g.sets)
export const allSetWords = wordSets.flatMap((s) => s.words)
