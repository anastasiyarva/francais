import type { ReadRule } from '../data/reading-rules'
import type { Song } from '../data/songs'
import { pronouns, pronounsRu, fullForm, type Verb } from '../data/verbs'
import type { Exercise, Phoneme, Unit } from '../data/types'
import { units } from '../data/curriculum'
import { readings } from '../data/readings'
import { head, sample, shuffle, words } from './text'

const short = (s: string, max = 10) => words(s).length <= max

// Генерация упражнений урока: словарь (Fluent Forever) + диалог (Assimil) + грамматика (Grammaire progressive)
export function unitExercises(u: Unit): Exercise[] {
  const v = u.vocab
  const out: Exercise[] = []
  const pairs = sample(v, 5).map((w) => [head(w.fr), w.ru] as [string, string])
  out.push({ type: 'match', pairs })
  for (const w of sample(v, 3)) {
    const others = sample(v.filter((x) => x !== w), 3).map((x) => x.ru)
    out.push({ type: 'listen', audio: head(w.fr), options: shuffle([w.ru, ...others]), answer: w.ru })
  }
  for (const w of sample(v, 2)) {
    const others = sample(v.filter((x) => x !== w), 3).map((x) => head(x.fr))
    out.push({ type: 'choice', prompt: `Как по-французски «${w.ru}»?`, options: shuffle([head(w.fr), ...others]), answer: head(w.fr) })
  }
  const grammar = shuffle(u.exercises)
  const lines = u.dialogue.lines.filter((l) => short(l.fr, 9))
  const order = sample(lines, 2).map<Exercise>((l) => ({ type: 'order', prompt: l.ru, answer: l.fr }))
  const dict = sample(lines, 2).map<Exercise>((l) => ({ type: 'dictation', audio: l.fr, ru: l.ru }))
  const speakEx = sample(lines, 2).map<Exercise>((l) => ({ type: 'speak', text: l.fr, ru: l.ru }))
  return [...out, ...grammar.slice(0, 6), ...order, ...grammar.slice(6), ...dict, ...speakEx]
}

export function phonemeExercises(p: Phoneme): Exercise[] {
  const out: Exercise[] = []
  for (const pr of p.pairs ?? []) {
    out.push({ type: 'minimal', pair: [pr.a, pr.b], ipa: [pr.ipaA, pr.ipaB] })
    out.push({ type: 'minimal', pair: [pr.a, pr.b], ipa: [pr.ipaA, pr.ipaB] })
  }
  for (const w of sample(p.words, 3)) {
    const others = sample(p.words.filter((x) => x !== w), 2).map((x) => x.fr)
    if (others.length >= 2) out.push({ type: 'listen', audio: w.fr, options: shuffle([w.fr, ...others]), answer: w.fr })
  }
  for (const w of sample(p.words, 3)) out.push({ type: 'speak', text: w.fr, ru: `${w.ipa} ${w.ru}` })
  if (p.sentence) {
    out.push({ type: 'dictation', audio: p.sentence.fr, ru: p.sentence.ru })
    out.push({ type: 'speak', text: p.sentence.fr, ru: p.sentence.ru })
  }
  return out
}

// Банк фраз для диктантов: диалоги пройденных уроков + тексты
export function dictationPool(doneUnits: string[]) {
  const pool: { fr: string; ru: string; src: string }[] = []
  const us = units.filter((u) => doneUnits.includes(u.id))
  const base = us.length ? us : units.slice(0, 2)
  for (const u of base) for (const l of u.dialogue.lines) if (short(l.fr, 14)) pool.push({ fr: l.fr, ru: l.ru, src: u.title })
  for (const r of readings) for (const p of r.paragraphs) if (short(p.fr, 14) && words(p.fr).length > 3) pool.push({ fr: p.fr, ru: p.ru, src: r.title })
  return pool
}

export function dictationSession(doneUnits: string[], n = 10): Exercise[] {
  return sample(dictationPool(doneUnits), n).map((p) => ({ type: 'dictation', audio: p.fr, ru: p.ru }))
}

// Устный тренажер (shadowing): фразы из диалогов
export function speakingSession(doneUnits: string[], n = 8): Exercise[] {
  return sample(dictationPool(doneUnits), n).map((p) => ({ type: 'speak', text: p.fr, ru: p.ru }))
}

// ---------- Чтение с нуля ----------

// Порядок от узнавания к воспроизведению: правило -> слух -> чтение вслух -> письмо
export function readRuleExercises(r: ReadRule): Exercise[] {
  const all = [...r.words, ...(r.traps ?? []).map((t) => [t[0], t[1]] as [string, string])]
  const out: Exercise[] = []
  // 1. Как читается выделенное (проверяет само правило)
  if (r.map) {
    const re = new RegExp(r.pattern, 'i')
    const keys = Object.keys(r.map)
    const cands = r.words
      .map(([fr, ru]) => {
        const m = fr.match(re)
        const k = m && keys.find((x) => x.toLowerCase() === m[0].toLowerCase().trim())
        return k ? { fr, ru, ans: r.map![k] } : null
      })
      .filter(Boolean) as { fr: string; ru: string; ans: string }[]
    for (const c of sample(cands, 3)) {
      const pool = Array.from(new Set([...(r.naive ?? []), ...Object.values(r.map)])).filter((x) => x !== c.ans)
      out.push({ type: 'soundpick', word: c.fr, pattern: r.pattern, answer: c.ans, ru: c.ru, options: shuffle([c.ans, ...sample(pool, 2)]) })
    }
  }
  // 2. Слушаю и узнаю написание
  for (const [fr] of sample(r.words, 3)) {
    const others = sample(all.filter((w) => w[0] !== fr), 3).map((w) => w[0])
    out.push({ type: 'listen', audio: fr, options: shuffle([fr, ...others]), answer: fr })
  }
  // 3. Читаю сама, потом проверяю
  for (const [fr, ru] of sample(all, 2)) out.push({ type: 'speak', text: fr, ru, readFirst: true })
  // 4. Пишу на слух: сначала слова
  for (const [fr, ru] of sample(r.words, 2)) out.push({ type: 'dictation', audio: fr, ru })
  // 5. Фраза: прочитать и записать
  out.push({ type: 'speak', text: r.read.fr, ru: r.read.ru, readFirst: true })
  out.push({ type: 'dictation', audio: r.read.fr, ru: r.read.ru })
  return out
}

// ---------- Песни ----------
export function songExercises(s: Song): Exercise[] {
  const out: Exercise[] = []
  const lines = s.lines.filter((l, i, a) => a.findIndex((x) => x.fr === l.fr) === i)
  const allWords = Array.from(new Set(lines.flatMap((l) => l.fr.replace(/[,.;!?:]/g, '').split(/\s+/)).filter((w) => w.length > 3 && !w.includes("'"))))
  for (const l of sample(lines, Math.min(5, lines.length))) {
    const ws = l.fr.replace(/[,.;!?:]/g, '').split(/\s+/).filter((w) => w.length > 3 && !w.includes("'"))
    if (!ws.length) continue
    const w = ws[Math.floor(Math.random() * ws.length)]
    const opts = shuffle([w, ...sample(allWords.filter((x) => x.toLowerCase() !== w.toLowerCase()), 3)])
    out.push({ type: 'fill', sentence: l.fr.replace(new RegExp(`(^|[\\s,])${w}(?=[\\s,.;!?:]|$)`), '$1___'), ru: l.ru, answer: w, options: opts })
  }
  for (const l of sample(lines.filter((l) => words(l.fr).length >= 3 && words(l.fr).length <= 8), 2)) out.push({ type: 'order', prompt: l.ru, answer: l.fr })
  const v = s.vocab.slice(0, 6)
  if (v.length >= 4) out.push({ type: 'match', pairs: sample(v, 4).map((w) => [head(w.fr), w.ru]) })
  for (const l of sample(lines, 2)) out.push({ type: 'dictation', audio: l.fr, ru: l.ru })
  for (const l of sample(lines, 2)) out.push({ type: 'speak', text: l.fr, ru: l.ru })
  return out
}

// ---------- Спряжения: retrieval practice + interleaving ----------
export function verbExercises(vs: Verb[], n = 18): Exercise[] {
  const out: Exercise[] = []
  for (let k = 0; k < n; k++) {
    const v = vs[k % vs.length]
    const i = Math.floor(Math.random() * 6)
    const full = fullForm(v, i)
    const kind = k % 3
    if (kind === 0) {
      out.push({ type: 'type', prompt: `${pronouns[i]} + ${v.inf} (${v.ru})`, answer: [v.present[i], full], hint: i >= 3 ? 'Окончание слышно' : undefined })
    } else if (kind === 1) {
      const wrong = sample(Array.from(new Set(v.present)).filter((f) => f !== v.present[i]), 3)
      out.push({ type: 'fill', sentence: `${pronouns[i].split(' / ')[0] === 'je' && /^[aeéèêiouh]/i.test(v.present[i]) ? "j'" : pronouns[i].split(' / ')[0] + ' '}___`, ru: `${pronounsRu[i]}: ${v.ru}`, answer: v.present[i], options: shuffle([v.present[i], ...wrong]) })
    } else {
      out.push({ type: 'speak', text: full, ru: `Скажи по-французски: ${pronounsRu[i]} (${v.ru})`, hide: true })
    }
  }
  return shuffle(out)
}
