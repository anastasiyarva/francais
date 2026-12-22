// Конструктор французских предложений: собирает фразу по правилам, объясняет каждый кирпичик,
// генерирует бесконечные задания и понимает, КАКУЮ именно ошибку сделал ученик.
import { normalize, sample, shuffle, stripAccents } from './text'

export type Tense = 'present' | 'pc' | 'fp'
export interface Subject {
  id: string
  fr: string
  ru: string
  p: 0 | 1 | 2 | 3 | 4 | 5
  g: 'm' | 'f' | 'pl'
  hint?: string
}
export interface Comp {
  fr: string
  ru: string
  neg?: string // форма после отрицания: un/une/du/de la/des превращаются в de
  ruNeg?: string
}
export interface SVerb {
  inf: string
  present: [string, string, string, string, string, string]
  pp?: string
  aux?: 'avoir' | 'etre'
  er?: boolean
  ru: { inf: string; present: [string, string, string, string, string, string]; past?: { m: string; f: string; pl: string } }
  comps: Comp[]
  only?: Tense[]
}
export interface Spec {
  s: string
  v: string
  c: number
  t: Tense
  neg?: boolean
  q?: boolean
}
export type Role = 'q' | 'subj' | 'ne' | 'aux' | 'verb' | 'pas' | 'comp'
export interface Token {
  t: string
  role: Role
  why: string
}
export interface Built {
  fr: string
  ru: string
  tokens: Token[]
  accept: string[]
  hint?: string
}

export const subjects: Subject[] = [
  { id: 'je', fr: 'je', ru: 'я', p: 0, g: 'f' },
  { id: 'tu', fr: 'tu', ru: 'ты', p: 1, g: 'f' },
  { id: 'il', fr: 'il', ru: 'он', p: 2, g: 'm' },
  { id: 'elle', fr: 'elle', ru: 'она', p: 2, g: 'f' },
  { id: 'nous', fr: 'nous', ru: 'мы', p: 3, g: 'pl' },
  { id: 'vous', fr: 'vous', ru: 'вы', p: 4, g: 'pl' },
  { id: 'ils', fr: 'ils', ru: 'они', p: 5, g: 'pl' },
  { id: 'elles', fr: 'elles', ru: 'они', p: 5, g: 'pl', hint: 'они = подруги, elles' },
]

const AVOIR = ['ai', 'as', 'a', 'avons', 'avez', 'ont']
const ETRE = ['suis', 'es', 'est', 'sommes', 'êtes', 'sont']
const ALLER = ['vais', 'vas', 'va', 'allons', 'allez', 'vont']
const BUDU = ['буду', 'будешь', 'будет', 'будем', 'будете', 'будут']
const ENDINGS = ['e', 'es', 'e', 'ons', 'ez', 'ent']

const past = (m: string, f: string, pl: string) => ({ m, f, pl })
type Six = [string, string, string, string, string, string]
const er = (stem: string, nous?: string): Six => [`${stem}e`, `${stem}es`, `${stem}e`, nous ?? `${stem}ons`, `${stem}ez`, `${stem}ent`]

export const sverbs: SVerb[] = [
  { inf: 'parler', er: true, present: er('parl'), pp: 'parlé', aux: 'avoir', ru: { inf: 'говорить', present: ['говорю', 'говоришь', 'говорит', 'говорим', 'говорите', 'говорят'], past: past('говорил', 'говорила', 'говорили') }, comps: [{ fr: 'français', ru: 'по-французски' }, { fr: 'avec Julie', ru: 'с Жюли' }, { fr: 'très vite', ru: 'очень быстро' }] },
  { inf: 'aimer', er: true, present: er('aim'), pp: 'aimé', aux: 'avoir', only: ['present'], ru: { inf: 'любить', present: ['люблю', 'любишь', 'любит', 'любим', 'любите', 'любят'] }, comps: [{ fr: 'le café', ru: 'кофе' }, { fr: 'la musique', ru: 'музыку' }, { fr: 'les croissants', ru: 'круассаны' }] },
  { inf: 'habiter', er: true, present: er('habit'), pp: 'habité', aux: 'avoir', ru: { inf: 'жить', present: ['живу', 'живешь', 'живет', 'живем', 'живете', 'живут'], past: past('жил', 'жила', 'жили') }, comps: [{ fr: 'à Paris', ru: 'в Париже' }, { fr: 'ici', ru: 'здесь' }, { fr: 'dans une maison', ru: 'в доме' }] },
  { inf: 'travailler', er: true, present: er('travaill'), pp: 'travaillé', aux: 'avoir', ru: { inf: 'работать', present: ['работаю', 'работаешь', 'работает', 'работаем', 'работаете', 'работают'], past: past('работал', 'работала', 'работали') }, comps: [{ fr: 'au bureau', ru: 'в офисе' }, { fr: 'à la maison', ru: 'дома' }, { fr: 'avec Marc', ru: 'с Марком' }] },
  { inf: 'regarder', er: true, present: er('regard'), pp: 'regardé', aux: 'avoir', ru: { inf: 'смотреть', present: ['смотрю', 'смотришь', 'смотрит', 'смотрим', 'смотрите', 'смотрят'], past: past('смотрел', 'смотрела', 'смотрели') }, comps: [{ fr: 'un film', neg: 'de film', ru: 'фильм' }, { fr: 'la télé', ru: 'телевизор' }, { fr: 'des photos', neg: 'de photos', ru: 'фотографии' }] },
  { inf: 'manger', er: true, present: er('mang', 'mangeons'), pp: 'mangé', aux: 'avoir', ru: { inf: 'есть', present: ['ем', 'ешь', 'ест', 'едим', 'едите', 'едят'], past: past('ел', 'ела', 'ели') }, comps: [{ fr: 'du pain', neg: 'de pain', ru: 'хлеб' }, { fr: 'de la salade', neg: 'de salade', ru: 'салат' }, { fr: 'une pomme', neg: 'de pomme', ru: 'яблоко' }] },
  { inf: 'acheter', er: true, present: ['achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent'], pp: 'acheté', aux: 'avoir', ru: { inf: 'покупать', present: ['покупаю', 'покупаешь', 'покупает', 'покупаем', 'покупаете', 'покупают'], past: past('покупал', 'покупала', 'покупали') }, comps: [{ fr: 'des fleurs', neg: 'de fleurs', ru: 'цветы' }, { fr: 'un livre', neg: 'de livre', ru: 'книгу' }, { fr: 'du fromage', neg: 'de fromage', ru: 'сыр' }] },
  { inf: 'écouter', er: true, present: er('écout'), pp: 'écouté', aux: 'avoir', ru: { inf: 'слушать', present: ['слушаю', 'слушаешь', 'слушает', 'слушаем', 'слушаете', 'слушают'], past: past('слушал', 'слушала', 'слушали') }, comps: [{ fr: 'une chanson', neg: 'de chanson', ru: 'песню' }, { fr: 'la radio', ru: 'радио' }, { fr: 'le professeur', ru: 'преподавателя' }] },
  { inf: 'être', present: ETRE as Six, only: ['present'], ru: { inf: 'быть', present: ['', '', '', '', '', ''] }, comps: [{ fr: 'à la maison', ru: 'дома' }, { fr: 'au bureau', ru: 'в офисе' }, { fr: 'à Paris', ru: 'в Париже' }, { fr: 'en retard', ru: '' }] },
  { inf: 'avoir', present: AVOIR as Six, only: ['present'], ru: { inf: 'иметь', present: ['', '', '', '', '', ''] }, comps: [{ fr: 'un chat', neg: 'de chat', ru: 'кот', ruNeg: 'кота' }, { fr: 'une idée', neg: "d'idée", ru: 'идея', ruNeg: 'идеи' }, { fr: 'des amis', neg: "d'amis", ru: 'друзья', ruNeg: 'друзей' }, { fr: 'du temps', neg: 'de temps', ru: 'время', ruNeg: 'времени' }] },
  { inf: 'aller', present: ALLER as Six, pp: 'allé', aux: 'etre', ru: { inf: 'идти', present: ['иду', 'идешь', 'идет', 'идем', 'идете', 'идут'], past: past('ходил', 'ходила', 'ходили') }, comps: [{ fr: 'au cinéma', ru: 'в кино' }, { fr: 'à la gare', ru: 'на вокзал' }, { fr: 'au marché', ru: 'на рынок' }], only: ['present', 'pc'] },
  { inf: 'faire', present: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], pp: 'fait', aux: 'avoir', ru: { inf: 'делать', present: ['делаю', 'делаешь', 'делает', 'делаем', 'делаете', 'делают'], past: past('делал', 'делала', 'делали') }, comps: [{ fr: 'un gâteau', neg: 'de gâteau', ru: 'торт' }, { fr: 'une pause', neg: 'de pause', ru: 'перерыв' }, { fr: 'les exercices', ru: 'упражнения' }] },
  { inf: 'prendre', present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], pp: 'pris', aux: 'avoir', only: ['present', 'pc'], ru: { inf: 'брать', present: ['беру', 'берешь', 'берет', 'берем', 'берете', 'берут'], past: past('брал', 'брала', 'брали') }, comps: [{ fr: 'un café', neg: 'de café', ru: 'кофе' }, { fr: 'le menu', ru: 'меню' }, { fr: 'un taxi', neg: 'de taxi', ru: 'такси' }] },
  { inf: 'boire', present: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'], pp: 'bu', aux: 'avoir', ru: { inf: 'пить', present: ['пью', 'пьешь', 'пьет', 'пьем', 'пьете', 'пьют'], past: past('пил', 'пила', 'пили') }, comps: [{ fr: "de l'eau", neg: "d'eau", ru: 'воду' }, { fr: 'du thé', neg: 'de thé', ru: 'чай' }, { fr: 'du lait', neg: 'de lait', ru: 'молоко' }] },
  { inf: 'lire', present: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'], pp: 'lu', aux: 'avoir', ru: { inf: 'читать', present: ['читаю', 'читаешь', 'читает', 'читаем', 'читаете', 'читают'], past: past('читал', 'читала', 'читали') }, comps: [{ fr: 'un roman', neg: 'de roman', ru: 'роман' }, { fr: 'le journal', ru: 'газету' }, { fr: 'des livres', neg: 'de livres', ru: 'книги' }] },
  { inf: 'vouloir', present: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], only: ['present'], ru: { inf: 'хотеть', present: ['хочу', 'хочешь', 'хочет', 'хотим', 'хотите', 'хотят'] }, comps: [{ fr: 'un café', neg: 'de café', ru: 'кофе' }, { fr: 'dormir', ru: 'спать' }, { fr: 'partir', ru: 'уехать' }] },
  { inf: 'arriver', er: true, present: er('arriv'), pp: 'arrivé', aux: 'etre', ru: { inf: 'приезжать', present: ['приезжаю', 'приезжаешь', 'приезжает', 'приезжаем', 'приезжаете', 'приезжают'], past: past('приехал', 'приехала', 'приехали') }, comps: [{ fr: 'à midi', ru: 'в полдень' }, { fr: 'en train', ru: 'на поезде' }], only: ['present', 'pc'] },
  { inf: 'rester', er: true, present: er('rest'), pp: 'resté', aux: 'etre', ru: { inf: 'оставаться', present: ['остаюсь', 'остаешься', 'остается', 'остаемся', 'остаетесь', 'остаются'], past: past('остался', 'осталась', 'остались') }, comps: [{ fr: 'à la maison', ru: 'дома' }, { fr: 'ici', ru: 'здесь' }], only: ['present', 'pc'] },
  { inf: 'partir', present: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'], pp: 'parti', aux: 'etre', ru: { inf: 'уезжать', present: ['уезжаю', 'уезжаешь', 'уезжает', 'уезжаем', 'уезжаете', 'уезжают'], past: past('уехал', 'уехала', 'уехали') }, comps: [{ fr: 'à Lyon', ru: 'в Лион' }, { fr: 'avec Marc', ru: 'с Марком' }], only: ['present', 'pc'] },
]
// «en retard» и «avec moi» по-русски строятся иначе, поэтому держим словарь простым
sverbs.find((v) => v.inf === 'être')!.comps.pop()

export const verbOf = (inf: string) => sverbs.find((v) => v.inf === inf)!
export const subjOf = (id: string) => subjects.find((s) => s.id === id)!
const vowel = (s: string) => /^[aeiouyhàâéèêëîïôœùû]/i.test(s)
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const allowedTenses = (v: SVerb): Tense[] => v.only ?? ['present', 'pc', 'fp']

function agree(pp: string, s: Subject) {
  if (s.id === 'elles') return `${pp}es`
  if (s.id === 'je' || s.id === 'tu' || s.id === 'elle') return `${pp}e`
  if (s.p >= 3) return `${pp}s`
  return pp
}
const join = (ts: string[]) => ts.join(' ').replace(/' /g, "'")

const HAVE_RU = ['у меня', 'у тебя', 'у него', 'у нас', 'у вас', 'у них']

function russian(sp: Spec, s: Subject, v: SVerb, c: Comp) {
  const ne = sp.neg ? 'не ' : ''
  let out: string
  if (v.inf === 'avoir') {
    const who = s.id === 'elle' ? 'у нее' : HAVE_RU[s.p]
    out = sp.neg ? `${who} нет ${c.ruNeg}` : `${who} есть ${c.ru}`
  } else if (v.inf === 'être') out = `${s.ru} ${ne}${c.ru}`
  else if (sp.t === 'present') out = `${s.ru} ${ne}${v.ru.present[s.p]} ${c.ru}`
  else if (sp.t === 'fp') out = `${s.ru} ${ne}${BUDU[s.p]} ${v.ru.inf} ${c.ru}`
  else out = `${s.ru} ${ne}${v.ru.past![s.g]} ${c.ru}`
  return cap(out) + (sp.q ? '?' : '.')
}

export function build(sp: Spec): Built {
  const s = subjOf(sp.s)
  const v = verbOf(sp.v)
  const c = v.comps[sp.c % v.comps.length]
  const form = v.present[s.p]
  const tokens: Token[] = []
  // то, что стоит сразу после подлежащего (нужно для je/j', ne/n')
  const main = sp.t === 'present' ? form : sp.t === 'fp' ? ALLER[s.p] : (v.aux === 'etre' ? ETRE : AVOIR)[s.p]
  if (sp.q) {
    const el = vowel(s.fr)
    tokens.push({ t: el ? "est-ce qu'" : 'est-ce que', role: 'q', why: `Превращает любую фразу в вопрос, порядок слов дальше не меняется${el ? '. Перед гласной que = qu\'' : ''}` })
  }
  const jElide = s.id === 'je' && !sp.neg && vowel(main)
  tokens.push({ t: jElide ? "j'" : s.fr, role: 'subj', why: jElide ? 'je перед гласной сокращается до j\'' : `${s.ru}` })
  if (sp.neg) tokens.push({ t: vowel(main) ? "n'" : 'ne', role: 'ne', why: vowel(main) ? 'Первая половина «не». Перед гласной ne = n\'' : 'Первая половина «не», стоит перед глаголом' })
  if (sp.t === 'present') {
    const why = v.er ? `${v.inf} без -er, плюс окончание -${v.inf === 'manger' && s.p === 3 ? 'eons' : ENDINGS[s.p]} для ${s.fr}` : `${v.inf} неправильный: ${s.fr} ${form}`
    tokens.push({ t: form, role: 'verb', why })
  } else {
    const auxName = sp.t === 'fp' ? 'aller' : v.aux === 'etre' ? 'être' : 'avoir'
    tokens.push({ t: main, role: 'aux', why: sp.t === 'fp' ? `aller в настоящем: ${s.fr} ${main}. Как «собираюсь»` : `Помощник ${auxName}: ${s.fr} ${main}${v.aux === 'etre' ? '. Глаголы движения берут être' : ''}` })
  }
  if (sp.neg) tokens.push({ t: 'pas', role: 'pas', why: sp.t === 'present' ? 'Вторая половина «не», сразу после глагола' : 'Вторая половина «не», после помощника, а не после главного глагола' })
  if (sp.t === 'fp') tokens.push({ t: v.inf, role: 'verb', why: 'Главный глагол в начальной форме, окончания не меняем' })
  if (sp.t === 'pc') {
    const pp = v.aux === 'etre' ? agree(v.pp!, s) : v.pp!
    tokens.push({ t: pp, role: 'verb', why: v.aux === 'etre' ? `Форма прошедшего от ${v.inf}. С être согласуется с подлежащим: ${s.id === 'il' ? 'он, без добавок' : pp === `${v.pp}e` ? 'женский род +e' : 'много людей +s'}` : `Форма прошедшего от ${v.inf}, с avoir не меняется` })
  }
  const useNeg = sp.neg && c.neg
  tokens.push({ t: useNeg ? c.neg! : c.fr, role: 'comp', why: useNeg ? `После отрицания «${c.fr}» превращается в «${c.neg}»: un, une, du, de la, des становятся de` : c.ru })

  const plain = join(tokens.map((x) => x.t))
  const fr = cap(plain) + (sp.q ? ' ?' : '.')
  const accept = [fr]
  if (sp.q) accept.push(join(tokens.slice(1).map((x) => x.t)))
  if (sp.t === 'pc' && v.aux === 'etre') {
    const pp = v.pp!
    const alts = s.p === 5 ? [] : s.id === 'il' || s.id === 'elle' ? [] : s.p < 2 ? [pp, `${pp}e`] : [pp, `${pp}e`, `${pp}s`, `${pp}es`]
    const list = s.id === 'nous' ? alts.slice(2) : alts
    for (const a of list) accept.push(join(tokens.map((x) => (x.role === 'verb' ? a : x.t))))
  }
  return { fr, ru: russian(sp, s, v, c), tokens, accept, hint: s.hint }
}

/** Проверка с объяснением конкретной ошибки */
export function diagnose(input: string, sp: Spec): { ok: boolean; accents?: boolean; tip?: string } {
  const b = build(sp)
  const n = normalize(input)
  const acc = b.accept.map(normalize)
  if (acc.includes(n)) return { ok: true }
  const N = stripAccents(n)
  if (acc.map(stripAccents).includes(N)) return { ok: true, accents: true }

  const s = subjOf(sp.s)
  const v = verbOf(sp.v)
  const c = v.comps[sp.c % v.comps.length]
  const toks = N.replace(/'/g, "' ").split(' ').filter(Boolean)
  const has = (w: string) => toks.includes(stripAccents(normalize(w)))
  const main = b.tokens.find((t) => t.role === (sp.t === 'present' ? 'verb' : 'aux'))!.t

  if (sp.s === 'je' && !sp.neg && vowel(main) && has('je')) return { ok: false, tip: `Перед гласной je сокращается: j'${main}` }
  if (sp.neg && !has('ne') && !has("n'")) return { ok: false, tip: 'Не хватает первой половины отрицания: ne перед глаголом (n\' перед гласной)' }
  if (sp.neg && !has('pas')) return { ok: false, tip: 'Не хватает второй половины отрицания: pas после глагола' }
  if (sp.neg && has('ne') && vowel(main)) return { ok: false, tip: `Перед гласной ne сокращается: n'${main}` }
  if (sp.neg && c.neg && N.includes(stripAccents(normalize(c.fr)))) return { ok: false, tip: `После отрицания «${c.fr}» превращается в «${c.neg}»` }
  if (!sp.neg && has('pas')) return { ok: false, tip: 'Здесь нет отрицания, pas не нужно' }
  if (!has(main)) {
    const table = sp.t === 'present' ? v.present : sp.t === 'fp' ? ALLER : v.aux === 'etre' ? ETRE : AVOIR
    const other = table.findIndex((f) => has(f))
    if (sp.t === 'pc') {
      const wrongAux = (v.aux === 'etre' ? AVOIR : ETRE).some((f) => has(f))
      if (wrongAux) return { ok: false, tip: v.aux === 'etre' ? `${v.inf} это глагол движения или состояния, ему нужен помощник être: ${s.fr} ${main}` : `Здесь нужен помощник avoir: ${s.fr} ${main}` }
    }
    if (other >= 0) return { ok: false, tip: `«${table[other]}» это форма для «${['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'][other]}». Для «${s.fr}» нужно «${main}»` }
    if (sp.t === 'pc') return { ok: false, tip: `В прошедшем нужен помощник: ${s.fr} ${main} + ${v.pp}` }
    if (sp.t === 'fp') return { ok: false, tip: `Для планов нужен глагол aller: ${s.fr} ${main} + ${v.inf}` }
    if (has(v.inf)) return { ok: false, tip: `«${v.inf}» это начальная форма. Для «${s.fr}» меняем окончание: ${main}` }
    return { ok: false, tip: `Глагол для «${s.fr}»: ${main}` }
  }
  const verbTok = b.tokens.find((t) => t.role === 'verb')!.t
  if (sp.t === 'pc' && !b.accept.some((a) => normalize(a).split(' ').some((w) => stripAccents(w) === stripAccents(verbTok) && has(w)))) return { ok: false, tip: `После помощника нужна форма прошедшего: ${verbTok}` }
  if (sp.t === 'fp' && !has(v.inf)) return { ok: false, tip: `После ${main} глагол стоит в начальной форме: ${v.inf}` }
  const sortWords = (x: string) => stripAccents(normalize(x)).replace(/'/g, "' ").split(' ').sort().join(' ')
  if (b.accept.some((a) => sortWords(a) === sortWords(input))) return { ok: false, tip: 'Слова верные, но порядок другой: ' + (sp.neg ? 'кто + ne + глагол + pas + что' : 'кто + глагол + что') }
  if (!has(s.fr) && !has("j'")) return { ok: false, tip: `Кто делает? Нужно «${s.fr}»` }
  return { ok: false, tip: `Проверь конец фразы: «${b.tokens[b.tokens.length - 1].t}»` }
}

/** Плитки для сборки: правильные кирпичики + 2–3 правдоподобные ловушки на само правило */
export function tilesFor(sp: Spec) {
  const b = build(sp)
  const s = subjOf(sp.s)
  const v = verbOf(sp.v)
  const c = v.comps[sp.c % v.comps.length]
  const right = b.tokens.map((t) => t.t)
  const traps: string[] = []
  if (sp.t === 'present') traps.push(...sample(Array.from(new Set(v.present)).filter((f) => !right.includes(f)), 2))
  if (sp.t === 'fp') traps.push(...sample(ALLER.filter((f) => !right.includes(f)), 1), v.present[s.p])
  if (sp.t === 'pc') traps.push((v.aux === 'etre' ? AVOIR : ETRE)[s.p], v.inf)
  if (sp.neg && c.neg) traps.push(c.fr)
  else if (sp.neg) traps.push(right.includes("n'") ? 'ne' : 'non')
  return { right, tiles: shuffle([...right, ...Array.from(new Set(traps)).filter((x) => !right.includes(x)).slice(0, 3)]) }
}

/** Фраза с одной ошибкой на правило: найди, что не так */
export function spoil(sp: Spec): { tokens: string[]; bad: number; fix: string; why: string } {
  const b = build(sp)
  const s = subjOf(sp.s)
  const v = verbOf(sp.v)
  const c = v.comps[sp.c % v.comps.length]
  const tokens = b.tokens.map((t) => t.t)
  const opts: { i: number; w: string }[] = []
  const at = (r: Role) => b.tokens.findIndex((t) => t.role === r)
  if (sp.neg && c.neg) opts.push({ i: at('comp'), w: c.fr })
  if (sp.t === 'present') {
    const w = sample(Array.from(new Set(v.present)).filter((f) => f !== tokens[at('verb')] && vowel(f) === vowel(tokens[at('verb')])), 1)[0]
    if (w) opts.push({ i: at('verb'), w })
  }
  if (sp.t === 'fp') opts.push({ i: at('verb'), w: v.present[s.p] })
  if (sp.t === 'pc') opts.push({ i: at('verb'), w: v.inf })
  const o = opts[Math.floor(Math.random() * opts.length)] ?? { i: at('verb'), w: v.inf }
  tokens[o.i] = o.w
  return { tokens, bad: o.i, fix: b.tokens[o.i].t, why: b.tokens[o.i].why }
}

// ---------- Курс «Фразы» ----------
export interface PhraseStep {
  id: string
  n: number
  title: string
  formula: { role: Role; label: string }[]
  rule: string
  why: string
  verbs: string[]
  tense: Tense[]
  neg: boolean | 'mix'
  q: boolean | 'mix'
  onlyNegComp?: boolean
  subj?: string[]
}

export const phraseSteps: PhraseStep[] = [
  { id: 'ph-1', n: 1, title: 'Кто что делает', formula: [{ role: 'subj', label: 'кто' }, { role: 'verb', label: 'глагол с окончанием' }, { role: 'comp', label: 'что / где' }], rule: 'Убери **-er** и добавь окончание под того, кто делает: je **-e**, tu **-es**, il **-e**, nous **-ons**, vous **-ez**, ils **-ent**.', why: 'Так спрягается около 90% французских глаголов. Одно правило, тысячи фраз.', verbs: ['parler', 'aimer', 'habiter', 'travailler', 'regarder', 'manger', 'écouter', 'acheter'], tense: ['present'], neg: false, q: false },
  { id: 'ph-2', n: 2, title: 'Быть, иметь, идти, делать', formula: [{ role: 'subj', label: 'кто' }, { role: 'verb', label: 'неправильный глагол' }, { role: 'comp', label: 'что / где' }], rule: 'Четыре главных глагола не подчиняются правилу, их формы запоминают: **être** (быть), **avoir** (иметь), **aller** (идти), **faire** (делать).', why: 'По-русски «я дома», а по-французски глагол обязателен: je **suis** à la maison.', verbs: ['être', 'avoir', 'aller', 'faire'], tense: ['present'], neg: false, q: false },
  { id: 'ph-3', n: 3, title: 'Отрицание: ne… pas', formula: [{ role: 'subj', label: 'кто' }, { role: 'ne', label: 'ne' }, { role: 'verb', label: 'глагол' }, { role: 'pas', label: 'pas' }, { role: 'comp', label: 'что / где' }], rule: 'Глагол обнимают с двух сторон: **ne** перед ним, **pas** после. Перед гласной ne сокращается до **n\'**.', why: 'В живой речи ne часто глотают, но писать его нужно.', verbs: ['parler', 'aimer', 'habiter', 'travailler', 'être', 'aller'], tense: ['present'], neg: true, q: false },
  { id: 'ph-4', n: 4, title: 'После «не» артикль исчезает', formula: [{ role: 'subj', label: 'кто' }, { role: 'ne', label: 'ne' }, { role: 'verb', label: 'глагол' }, { role: 'pas', label: 'pas' }, { role: 'comp', label: 'de + что' }], rule: 'После отрицания **un, une, du, de la, des** превращаются в **de** (d\' перед гласной). А **le, la, les** остаются.', why: 'Je mange **du** pain, но je ne mange pas **de** pain.', verbs: ['manger', 'boire', 'avoir', 'acheter', 'lire', 'prendre', 'regarder'], tense: ['present'], neg: true, q: false, onlyNegComp: true },
  { id: 'ph-5', n: 5, title: 'Вопрос: est-ce que', formula: [{ role: 'q', label: 'est-ce que' }, { role: 'subj', label: 'кто' }, { role: 'verb', label: 'глагол' }, { role: 'comp', label: 'что / где' }], rule: 'Поставь **est-ce que** перед обычной фразой, и она станет вопросом. Порядок слов не меняется.', why: 'Самый простой и самый безопасный способ спросить что угодно.', verbs: ['parler', 'habiter', 'aimer', 'vouloir', 'avoir', 'aller', 'prendre'], tense: ['present'], neg: false, q: true, subj: ['tu', 'vous', 'il', 'elle', 'ils'] },
  { id: 'ph-6', n: 6, title: 'Планы: aller + глагол', formula: [{ role: 'subj', label: 'кто' }, { role: 'aux', label: 'aller' }, { role: 'verb', label: 'начальная форма' }, { role: 'comp', label: 'что / где' }], rule: 'Меняем только **aller**: je vais, tu vas, il va, nous allons, vous allez, ils vont. Второй глагол остается в **начальной форме**.', why: 'Чтобы говорить о будущем, достаточно выучить один глагол.', verbs: ['parler', 'manger', 'regarder', 'travailler', 'lire', 'boire', 'faire', 'habiter'], tense: ['fp'], neg: 'mix', q: false },
  { id: 'ph-7', n: 7, title: 'Прошлое с avoir', formula: [{ role: 'subj', label: 'кто' }, { role: 'aux', label: 'avoir' }, { role: 'verb', label: 'форма прошедшего' }, { role: 'comp', label: 'что / где' }], rule: 'Помощник **avoir** + форма прошедшего. У глаголов на -er она на **-é**: parlé, mangé. Остальные запоминаем: **fait, pris, bu, lu**.', why: 'Буквально «я имею съеденным». Русскому это странно, зато форма одна для всех.', verbs: ['parler', 'manger', 'regarder', 'acheter', 'faire', 'prendre', 'boire', 'lire'], tense: ['pc'], neg: 'mix', q: false },
  { id: 'ph-8', n: 8, title: 'Прошлое с être', formula: [{ role: 'subj', label: 'кто' }, { role: 'aux', label: 'être' }, { role: 'verb', label: 'форма + род и число' }, { role: 'comp', label: 'куда / где' }], rule: 'Глаголы движения (aller, arriver, partir, rester) берут **être**. Окончание согласуется: elle est allé**e**, ils sont allé**s**, elles sont allé**es**.', why: 'Представь дверь: пришел, ушел, остался, уехал. Все, что «про дверь», берет être.', verbs: ['aller', 'arriver', 'partir', 'rester'], tense: ['pc'], neg: 'mix', q: false },
  { id: 'ph-9', n: 9, title: 'Все вместе', formula: [{ role: 'subj', label: 'кто' }, { role: 'ne', label: '(ne)' }, { role: 'verb', label: 'любое время' }, { role: 'pas', label: '(pas)' }, { role: 'comp', label: 'что / где' }], rule: 'Настоящее, прошлое, планы, вопросы и отрицания вперемешку. Сначала реши: **когда** это происходит, потом **кто**, потом строй.', why: 'Смешанная практика труднее, зато учит выбирать нужное правило самой.', verbs: sverbs.map((v) => v.inf), tense: ['present', 'pc', 'fp'], neg: 'mix', q: 'mix' },
]

const flip = (x: boolean | 'mix') => (x === 'mix' ? Math.random() < 0.35 : x)

export function randomSpec(st: PhraseStep, verb?: string): Spec {
  const v = verbOf(verb ?? sample(st.verbs, 1)[0])
  const tenses = st.tense.filter((t) => allowedTenses(v).includes(t))
  const t = tenses.length ? sample(tenses, 1)[0] : 'present'
  const q = flip(st.q)
  const neg = !q && flip(st.neg)
  const subs = (q ? st.subj ?? ['tu', 'vous', 'il', 'elle', 'ils'] : st.subj ?? subjects.map((x) => x.id)) as string[]
  const idx = v.comps.map((_, i) => i).filter((i) => !st.onlyNegComp || v.comps[i].neg)
  return { s: sample(subs, 1)[0], v: v.inf, c: sample(idx, 1)[0], t, neg, q }
}
