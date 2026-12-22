// Словарь из всего, что есть в приложении: нажала на слово, увидела перевод
import { units } from '../data/curriculum'
import { readings } from '../data/readings'
import { readRules } from '../data/reading-rules'
import { phonemes } from '../data/phonetics'
import { songs, modernSongs } from '../data/songs'
import { verbs, pronounsRu } from '../data/verbs'
import { wordSets } from '../data/sets'
import { functionWords } from '../data/function-words'
import { sverbs } from './sentences'
import { stripAccents } from './text'

export interface Entry {
  fr: string // как хранить в карточке (с артиклем)
  ru: string
  info?: string // «форма глагола parler (мы)»
  emoji?: string
  ex?: string
  exRu?: string
}

const ART = /^(?:le|la|les|un|une|des|du|se)\s+|^(?:l'|s'|d')/i
const key = (s: string) => s.toLowerCase().replace(/’/g, "'").replace(/\(.*?\)/g, '').replace(ART, '').trim()

let D: Map<string, Entry> | null = null
let T = new Map<string, Entry>()
/** Подключает 3000 частых слов вместе с формами: mange, mangeons, belles */
export function addTop(list: { word: { fr: string; ru: string; ex?: string; exRu?: string; note?: string }; forms: string[] }[]) {
  const m = new Map<string, Entry>()
  for (const { word: w } of list) for (const k of [w.fr.toLowerCase(), key(w.fr)]) if (!m.has(k)) m.set(k, { fr: w.fr, ru: w.ru, ex: w.ex, exRu: w.exRu, info: w.note })
  for (const { word: w, forms } of list) for (const f of forms) if (!m.has(f)) m.set(f, { fr: w.fr, ru: w.ru, info: `форма слова «${w.fr}»` })
  T = m
}
function dict() {
  if (D) return D
  const m = new Map<string, Entry>()
  const put = (k: string, e: Entry) => k && !m.has(k) && m.set(k, e)
  const word = (w: { fr: string; ru: string; ex?: string; exRu?: string; emoji?: string }) => {
    const parts = w.fr.split(' / ')
    const rus = w.ru.split(' / ')
    parts.forEach((p, i) => put(key(p), { fr: parts.length > 1 && rus.length === parts.length ? p.trim() : w.fr, ru: rus.length === parts.length ? rus[i].trim() : w.ru, ex: w.ex, exRu: w.exRu, emoji: w.emoji }))
  }
  wordSets.forEach((s) => s.words.forEach(word))
  units.forEach((u) => u.vocab.filter((w) => !w.fr.includes(',')).forEach(word))
  readings.forEach((r) => r.glossary.forEach(word))
  songs.forEach((s) => s.vocab.forEach(word))
  modernSongs.forEach((s) => s.words.forEach(word))
  readRules.forEach((r) => [...r.words, ...(r.traps ?? [])].forEach((w) => word({ fr: w[0], ru: w[1] })))
  phonemes.forEach((p) => p.words.forEach(word))
  for (const v of verbs) {
    put(key(v.inf), { fr: v.inf, ru: v.ru })
    v.present.forEach((f, i) => put(key(f.split(' ').pop()!), { fr: v.inf, ru: v.ru, info: `форма для «${pronounsRu[i]}» от глагола ${v.inf}` }))
    const pp = v.pc?.replace(/\(e\)/, '').split(' ').pop()
    if (pp) for (const e of ['', 'e', 's', 'es']) put(pp + e, { fr: v.inf, ru: v.ru, info: `прошедшее время от глагола ${v.inf}` })
  }
  for (const v of sverbs) {
    put(v.inf, { fr: v.inf, ru: v.ru.inf })
    v.present.forEach((f) => put(f, { fr: v.inf, ru: v.ru.inf, info: `форма глагола ${v.inf}` }))
    if (v.pp) for (const e of ['', 'e', 's', 'es']) put(v.pp + e, { fr: v.inf, ru: v.ru.inf, info: `прошедшее время от глагола ${v.inf}` })
  }
  return (D = m)
}

export function lookup(raw: string): Entry | undefined {
  const w = raw.replace(/[«»,.!?:;()…]/g, '').replace(/’/g, "'").trim()
  const low = w.toLowerCase()
  const fw = functionWords[low]
  if (fw) return { fr: low, ru: fw }
  const m = dict()
  const k = key(w)
  const base = m.get(low) ?? m.get(k)
  if (base) return base
  const top = T.get(low) ?? T.get(k)
  if (top) return top
  // j'habite, qu'elle, n'aime
  const el = low.match(/^(?:j|n|m|t|s|c|d|l|qu)'(.+)$/)
  if (el) return lookup(el[1])
  if (functionWords[k]) return { fr: k, ru: functionWords[k] }
  // множественное число и женский род
  for (const cut of [/s$/, /x$/, /e$/, /es$/]) if (cut.test(k) && m.has(k.replace(cut, ''))) return m.get(k.replace(cut, ''))
  const plain = stripAccents(k)
  for (const [q, e] of m) if (stripAccents(q) === plain) return e
  return undefined
}
