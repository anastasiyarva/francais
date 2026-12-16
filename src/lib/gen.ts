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
