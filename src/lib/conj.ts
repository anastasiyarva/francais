// Спряжения: 793 глагола, 13 времен, утверждение, отрицание и вопрос
import { useEffect, useState } from 'react'
import { setVerbSound } from './translit'
import { verbG2p } from './verbsound'

export type TenseId = 'pres' | 'pc' | 'fp' | 'imp' | 'fut' | 'cond' | 'impv' | 'pr' | 'subj' | 'pqp' | 'fa' | 'cp' | 'ps'
export type Mode = 'yes' | 'no' | 'ask'
export interface VerbData {
  inf: string
  base: string // без se
  ru: string
  n: number // место среди 3000 слов
  refl: boolean
  aux: 'avoir' | 'être'
  P: string[]
  I: string[]
  F: string[]
  C: string[]
  S: string[]
  J: string[]
  Y: string[]
  K: string[] // причастие: м, мн, ж, ж мн
  G: string
  group: 'er' | 'ir' | 'irr'
}
export interface Form {
  p: number // лицо 0..5
  pre: string // je ne
  stem: string
  end: string // подсвеченное окончание
  post: string // pas mangé
  full: string
}

export const tenseNames: Record<TenseId, { fr: string; ru: string; sense: string }> = {
  pres: { fr: 'Présent', ru: 'настоящее', sense: 'сейчас или обычно' },
  pc: { fr: 'Passé composé', ru: 'прошедшее: случилось', sense: 'сделала, уже произошло' },
  fp: { fr: 'Futur proche', ru: 'ближайшее будущее', sense: 'собираюсь, сейчас буду' },
  imp: { fr: 'Imparfait', ru: 'прошедшее: фон', sense: 'делала раньше, было так' },
  fut: { fr: 'Futur simple', ru: 'будущее', sense: 'сделаю когда-нибудь, обещаю' },
  cond: { fr: 'Conditionnel', ru: 'условное: бы', sense: 'сделала бы, хотела бы' },
  impv: { fr: 'Impératif', ru: 'повелительное', sense: 'сделай! давай сделаем!' },
  pr: { fr: 'Passé récent', ru: 'только что', sense: 'только что сделала' },
  subj: { fr: 'Subjonctif', ru: 'сослагательное', sense: 'надо, чтобы; хочу, чтобы' },
  pqp: { fr: 'Plus-que-parfait', ru: 'предпрошедшее', sense: 'уже сделала до того, как' },
  fa: { fr: 'Futur antérieur', ru: 'будущее завершенное', sense: 'уже сделаю к тому моменту' },
  cp: { fr: 'Conditionnel passé', ru: 'бы в прошлом', sense: 'сделала бы тогда, но нет' },
  ps: { fr: 'Passé simple', ru: 'прошедшее книжное', sense: 'сделала (только в книгах)' },
}
export const tenseGroups: { title: string; ids: TenseId[] }[] = [
  { title: 'Начни с этих', ids: ['pres', 'pc', 'fp', 'imp'] },
  { title: 'Потом', ids: ['fut', 'cond', 'impv', 'pr'] },
  { title: 'Для уверенной речи', ids: ['subj', 'pqp', 'fa', 'cp'] },
  { title: 'Только узнавать в книгах', ids: ['ps'] },
]
export const allTenses = tenseGroups.flatMap((g) => g.ids)

const SUBJ = ['je', 'tu', 'il', 'nous', 'vous', 'ils']
const SUBJF = ['je', 'tu', 'elle', 'nous', 'vous', 'elles']
const REFL = ['me', 'te', 'se', 'nous', 'vous', 'se']
export const personRu = ['я', 'ты', 'он, она', 'мы', 'вы', 'они']
export const personFr = ['je', 'tu', 'il, elle', 'nous', 'vous', 'ils, elles']

const ETRE = { P: 'suis es est sommes êtes sont', I: 'étais étais était étions étiez étaient', F: 'serai seras sera serons serez seront', C: 'serais serais serait serions seriez seraient' }
const AVOIR = { P: 'ai as a avons avez ont', I: 'avais avais avait avions aviez avaient', F: 'aurai auras aura aurons aurez auront', C: 'aurais aurais aurait aurions auriez auraient' }
const ALLER = 'vais vas va allons allez vont'.split(' ')
const VENIR = 'viens viens vient venons venez viennent'.split(' ')

const H_ASP = /^(?:haïr|heurt|hurl|hauss|hiss|harcel|hât|haï|hais|hait)/
export const vowel = (w: string) => /^[aàâeéèêiîïoôuûyœh]/i.test(w) && !H_ASP.test(w)
/** Склеивает слова с апострофами: je + aime = j'aime, que + il = qu'il */
export function join(ws: string[]) {
  let out = ''
  ws.filter(Boolean).forEach((w, i, a) => {
    const nx = a[i + 1]
    const cut = nx && /^(?:je|ne|me|te|se|de|que)$/.test(w) && vowel(nx)
    out += cut ? `${w.slice(0, -1)}'` : nx ? `${w} ` : w
  })
  return out
}

const COMP: TenseId[] = ['pc', 'pqp', 'fa', 'cp']
export const isCompound = (t: TenseId) => COMP.includes(t)
/** В этих временах причастие меняется: allé, allée */
export const agrees = (v: VerbData, t: TenseId) => v.aux === 'être' && COMP.includes(t)

const END: Partial<Record<TenseId, string[]>> = {
  imp: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  cond: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  fut: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
  subj: ['e', 'es', 'e', 'ions', 'iez', 'ent'],
}
function cutEnd(v: VerbData, t: TenseId, form: string, i: number): [string, string] {
  let e = END[t]?.[i]
  if (t === 'pres' || t === 'impv') {
    const er = ['e', 'es', 'e', 'ons', 'ez', 'ent']
    const o = [/[sx]$/, /[sx]$/, /t$/, /ons$/, /ez$/, /ent$/]
    if (/es?$/.test(form) && i < 3) e = form.endsWith('es') ? 'es' : 'e'
    else if (i < 3) e = form.match(o[i])?.[0]
    else e = er[i]
    if (v.base === 'être' || v.base === 'avoir') e = undefined
  }
  return e && form.endsWith(e) && form.length > e.length ? [form.slice(0, -e.length), e] : [form, '']
}

/** Все формы глагола в одном времени. null: формы нет (il faut, но не je faux) */
export function conjugate(v: VerbData, t: TenseId, mode: Mode = 'yes', fem = true): (Form | null)[] {
  if (mode === 'ask' && t === 'subj') mode = 'yes'
  return [0, 1, 2, 3, 4, 5].map((i) => {
    if (v.P[i] === '' && t !== 'impv') return null
    const impers = !v.P[0]
    const s = (fem && agrees(v, t) && !impers ? SUBJF : SUBJ)[i]
    const no = mode === 'no'
    const refl = v.refl ? REFL[i] : ''
    let before: string[] = [] // до личного глагола
    let verb = ''
    let after: string[] = []
    const pp = v.aux === 'être' ? v.K[(i > 2 ? 1 : 0) + (fem ? 2 : 0)] : v.K[0]
    const aux = v.aux === 'être' ? ETRE : AVOIR
    if (t === 'impv') {
      verb = v.Y[i]
      if (!verb) return null
      if (mode === 'ask') return null
      if (v.refl && !no) verb = `${verb}-${i === 1 ? 'toi' : REFL[i]}`
      before = no ? ['ne', refl] : []
      after = no ? ['pas'] : []
    } else {
      before = [t === 'subj' ? 'que' : mode === 'ask' ? 'est-ce que' : '', s, no ? 'ne' : '']
      if (COMP.includes(t)) {
        const k = t === 'pc' ? 'P' : t === 'pqp' ? 'I' : t === 'fa' ? 'F' : 'C'
        before.push(refl)
        verb = aux[k].split(' ')[i]
        after = [no ? 'pas' : '', pp]
      } else if (t === 'fp') {
        verb = ALLER[i]
        after = [no ? 'pas' : '', join([refl, v.base])]
      } else if (t === 'pr') {
        verb = VENIR[i]
        after = [no ? 'pas' : '', join(['de', refl, v.base])]
      } else {
        before.push(refl)
        verb = v[({ pres: 'P', imp: 'I', fut: 'F', cond: 'C', subj: 'S', ps: 'J' } as const)[t as 'pres']][i]
        after = [no ? 'pas' : '']
      }
    }
    if (!verb) return null
    // est-ce que + il = est-ce qu'il
    const bs = before.filter(Boolean)
    let pre = join([...bs, verb]).slice(0, -verb.length)
    if (mode === 'ask' && t !== 'subj') pre = pre.replace(/^est-ce que (?=[iaeé])/, "est-ce qu'")
    const post = after.filter(Boolean).join(' ')
    const compound = COMP.includes(t) || t === 'fp' || t === 'pr'
    const [stem, end] = compound || (t === 'impv' && v.refl && !no) ? [verb, ''] : cutEnd(v, t, verb, i)
    const tail = post ? ` ${post}` : ''
    const mark = mode === 'ask' ? ' ?' : t === 'impv' ? ' !' : ''
    return { p: i, pre, stem, end, post: tail, full: `${pre}${verb}${tail}${mark}` }
  })
}

const futStem = (v: VerbData) => (v.F[2] || '').replace(/a$/, '')
const impStem = (v: VerbData) => (v.I[2] || '').replace(/ait$/, '')

/** Как собрать время именно у этого глагола. **жирное** понимает Md */
export function recipe(v: VerbData, t: TenseId): string {
  const imper = !v.P[0]
  const pp = v.K[0]
  const aux = v.aux
  if (imper && ['pres', 'imp', 'fut', 'cond', 'subj'].includes(t)) return `Безличный глагол: есть только форма с **il**. Запомни ее целиком.`
  switch (t) {
    case 'pres': {
      if (v.base === 'aller') return 'Неправильный, хотя и на -er. Учи наизусть: на нем держится ближайшее будущее.'
      if (v.group === 'er') {
        const st = v.base.slice(0, -2)
        const soft = v.P[3] !== `${st}ons`
        const change = v.P[0] !== `${st}e`
        return `Убери **-er**, останется **${st}-**. Добавь **-e, -es, -e, -ons, -ez, -ent**. Вслух окончания -e, -es, -ent молчат.${soft ? ` С **nous** пишем **${v.P[3]}**, чтобы согласная звучала так же мягко.` : ''}${change ? ` Основа меняется там, где окончание молчит: **${v.P[0]}**, но **${v.P[4]}**.` : ''}`
      }
      if (v.group === 'ir') return `Вторая группа: **-is, -is, -it, -issons, -issez, -issent**. Во множественном числе появляется **-iss-**.`
      const a = v.P[0], b = v.P[3], c = v.P[5]
      return `Неправильный. Выучи три опоры: **${join([SUBJ[0], v.refl ? 'me' : '', a])}**, **nous ${b}**, **ils ${c}**. Остальное рядом: tu ${v.P[1]}, il ${v.P[2]}, vous ${v.P[4]}.`
    }
    case 'imp':
      return v.base === 'être' ? 'Единственное исключение: основа **ét-**. Дальше обычные окончания **-ais, -ais, -ait, -ions, -iez, -aient**.' : `Возьми форму **nous ${v.P[3]}**, убери **-ons**, получится **${impStem(v)}-**. Добавь **-ais, -ais, -ait, -ions, -iez, -aient**.`
    case 'fut': {
      const st = futStem(v)
      const reg = st === v.base || st === v.base.replace(/e$/, '')
      return `${reg ? `Основа: сам инфинитив${v.base.endsWith('e') ? ' без последней e' : ''}, **${st}-**` : `Особая основа, запомни: **${st}-**`}. Добавь **-ai, -as, -a, -ons, -ez, -ont**: это почти глагол avoir.`
    }
    case 'cond':
      return `Основа будущего времени **${futStem(v)}-** плюс окончания imparfait: **-ais, -ais, -ait, -ions, -iez, -aient**.`
    case 'subj': {
      const st = (v.P[5] || '').replace(/ent$/, '')
      const reg = v.S[0] === `${st}e`
      const nv = v.S[3] === v.I[3]
      return `${reg ? `Возьми **ils ${v.P[5]}**, убери **-ent**, получится **${st}-**. Добавь **-e, -es, -e, -ent**.` : `Особая форма, запомни: **que ${join(['je', v.refl ? 'me' : '', v.S[0]])}**.`}${nv ? ` **Nous** и **vous** совпадают с imparfait: ${v.S[3]}, ${v.S[4]}.` : ''}`
    }
    case 'pc':
      return `**${aux}** в настоящем плюс причастие **${pp}**.${aux === 'être' ? ` Причастие согласуется, как прилагательное: он ${pp}, она **${v.K[2]}**, они ${v.K[1]}.` : ''}`
    case 'pqp':
      return `**${aux}** в imparfait плюс причастие **${pp}**.`
    case 'fa':
      return `**${aux}** в futur simple плюс причастие **${pp}**.`
    case 'cp':
      return `**${aux}** в conditionnel плюс причастие **${pp}**.`
    case 'fp':
      return `**aller** в настоящем плюс инфинитив **${v.inf}**.${v.refl ? ' Местоимение меняется по лицу и стоит перед инфинитивом: je vais **me**, tu vas **te**.' : ' Инфинитив не меняется.'}`
    case 'pr':
      return `**venir de** в настоящем плюс инфинитив **${v.inf}**.`
    case 'impv': {
      if (!v.Y[1]) return 'У этого глагола нет повелительной формы.'
      const er = v.group === 'er' || v.base === 'aller'
      return `Формы tu, nous, vous без местоимения.${er ? ` С **tu** буква **s** на конце пропадает: tu ${v.P[1]}, но **${v.Y[1]}**.` : ''}${v.refl ? ' Местоимение уходит в конец: **-toi, -nous, -vous**. В отрицании возвращается вперед.' : ''}`
    }
    case 'ps':
      return 'Говорить так не нужно. Встретишь в романах и сказках, чаще всего форму с il и ils. В речи вместо него passé composé.'
  }
}

/** Пять форм, из которых собирается все остальное */
export function anchors(v: VerbData): { label: string; form: string; why: string }[] {
  if (!v.P[0]) return [{ label: 'сейчас', form: `il ${v.P[2]}`, why: 'présent' }, { label: 'было', form: `il ${v.I[2]}`, why: 'imparfait' }, { label: 'будет', form: `il ${v.F[2]}`, why: 'futur' }, { label: 'случилось', form: `il a ${v.K[0]}`, why: 'passé composé' }]
  const f = (i: number, k: 'P' | 'F') => join([SUBJ[i], v.refl ? REFL[i] : '', v[k][i]])
  return [
    { label: 'je', form: f(0, 'P'), why: 'единственное число' },
    { label: 'nous', form: f(3, 'P'), why: 'дает imparfait' },
    { label: 'ils', form: f(5, 'P'), why: 'дает subjonctif' },
    { label: 'причастие', form: v.K[0], why: `${v.aux} + ${v.K[0]}` },
    { label: 'будущее', form: f(0, 'F'), why: 'дает conditionnel' },
  ]
}

export interface ConjDb {
  list: VerbData[]
  get: (inf: string) => VerbData | undefined
  /** Чья это форма: mangeons: manger, présent, nous */
  find: (word: string) => { v: VerbData; t: TenseId | 'pp' | 'inf'; p: number[] } | undefined
  /** Глаголы, которые спрягаются по тому же образцу */
  family: (v: VerbData) => VerbData[]
}

let db: ConjDb | null = null
let wait: Promise<ConjDb> | null = null
export const loadConj = () =>
  (wait ??= import('../data/conj.json')
    .then((m) => {
      const raw = m.default as unknown as { v: [string, string, number, string, ...string[]][]; ipa: Record<string, string> }
      const sp = (s: string) => s.split(' ').map((x) => (x === '-' ? '' : x))
      const list = raw.v
        .map((r): VerbData => {
          const base = r[0].replace(/^(?:se |s')/, '')
          const P = sp(r[4])
          return { inf: r[0], base, ru: r[1], n: r[2], refl: base !== r[0], aux: r[3] === 'e' ? 'être' : 'avoir', P, I: sp(r[5]), F: sp(r[6]), C: sp(r[7]), S: sp(r[8]), J: sp(r[9]), Y: sp(r[10]), K: sp(r[11]), G: r[12], group: base.endsWith('er') && base !== 'aller' ? 'er' : P[3].endsWith('issons') && base.endsWith('ir') ? 'ir' : 'irr' }
        })
        .sort((a, b) => a.n - b.n)
      const by = new Map(list.map((v) => [v.inf, v]))
      const idx = new Map<string, { v: VerbData; t: TenseId | 'pp' | 'inf'; p: number[] }>()
      const T: [TenseId, 'P' | 'I' | 'F' | 'C' | 'S' | 'J'][] = [['pres', 'P'], ['imp', 'I'], ['fut', 'F'], ['cond', 'C'], ['subj', 'S'], ['ps', 'J']]
      for (const v of list) if (!idx.has(v.base)) idx.set(v.base, { v, t: 'inf', p: [] })
      for (const [t, k] of T)
        for (const v of list)
          v[k].forEach((f, i) => {
            if (!f) return
            const o = idx.get(f)
            if (!o) idx.set(f, { v, t, p: [i] })
            else if (o.v === v && o.t === t) o.p.push(i)
          })
      for (const v of list) for (const f of [...v.K, v.G]) if (f && !idx.has(f)) idx.set(f, { v, t: 'pp', p: [] })
      setVerbSound((w) => raw.ipa[w] ?? (idx.has(w) ? verbG2p(w) : undefined))
      const clean = (w: string) => w.toLowerCase().replace(/’/g, "'").replace(/[«»,.!?:;()…]/g, '').trim()
      db = {
        list,
        get: (inf) => by.get(inf),
        find: (w) => {
          const c = clean(w)
          const v = by.get(c)
          if (v) return { v, t: 'inf', p: [] }
          const own = c.match(/^[mts]'(.+)$/)
          const r = own && idx.get(own[1])
          const self = r && (by.get(`s'${r.v.base}`) ?? by.get(`se ${r.v.base}`))
          if (r && self) return { ...r, v: self }
          return idx.get(c.replace(/^(?:j|n|m|t|s|c|d|l|qu)'/, '').replace(/^(?:se|je|tu|il|elle|on|nous|vous|ils|elles) /, '').replace(/-(?:toi|moi|nous|vous|le|la|les|tu|il|elle|on|je|ce)$/, ''))
        },
        family: (v) => {
          if (v.group !== 'irr') return []
          const same = (a: VerbData, b: VerbData) => {
            const pa = a.base.length, pb = b.base.length
            const [s, l] = pa <= pb ? [a, b] : [b, a]
            if (!l.base.endsWith(s.base.slice(-3))) return false
            // общая «голова» отрезается у обоих, хвосты форм должны совпасть
            let k = 0
            while (k < s.base.length && s.base[s.base.length - 1 - k] === l.base[l.base.length - 1 - k]) k++
            const ha = s.base.slice(0, s.base.length - k), hb = l.base.slice(0, l.base.length - k)
            const cut = (x: VerbData, h: string) => [...x.P, x.K[0], x.F[0]].map((f) => (f.startsWith(h) ? f.slice(h.length) : '?')).join()
            const x = cut(s, ha)
            return !x.includes('?') && x === cut(l, hb)
          }
          return list.filter((o) => o.base !== v.base && o.group === 'irr' && same(v, o)).slice(0, 12)
        },
      }
      return db
    })
    .catch((e) => {
      wait = null
      throw e
    }))

export function useConj() {
  const [d, setD] = useState(db)
  const [err, setErr] = useState(false)
  useEffect(() => {
    if (!d) loadConj().then(setD, () => setErr(true))
  }, [])
  return { db: d, err }
}
export const verbPath = (inf: string) => `/verbes/${encodeURIComponent(inf)}`
