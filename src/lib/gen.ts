import { agrees, allTenses, conjugate, personRu, recipe, tenseNames, type Form, type TenseId, type VerbData } from './conj'
import type { ReadRule } from '../data/reading-rules'
import type { Song } from '../data/songs'
import { build, phraseSteps, randomSpec, type PhraseStep, type Spec } from './sentences'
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
  // Правило урока в деле: сборка, поиск ошибки, своя фраза
  const ps = phraseSteps[(UNIT_STEP[u.n] ?? 9) - 1]
  const [p1, p2, p3, p4] = specs(ps, 4)
  const phr: Exercise[] = [{ type: 'build', spec: p1 }, { type: 'spot', spec: p2 }, transformOf(ps, p3), { type: 'say', spec: p4 }]
  const dict = sample(lines, 2).map<Exercise>((l) => ({ type: 'dictation', audio: l.fr, ru: l.ru }))
  const speakEx = sample(lines, 2).map<Exercise>((l) => ({ type: 'speak', text: l.fr, ru: l.ru }))
  return [...out, ...grammar.slice(0, 6), ...phr, ...order.slice(0, 1), ...grammar.slice(6), ...dict, ...speakEx]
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

// ---------- Спряжения: вспоминание вперемешку. Глаголы и времена чередуются ----------
export function conjExercises(vs: VerbData[], ts: TenseId[], n = 16): Exercise[] {
  const out: Exercise[] = []
  const seen = new Set<string>()
  for (let k = 0, guard = 0; out.length < n && guard < 400; guard++) {
    const v = vs[guard % vs.length]
    const t = ts[Math.floor(guard / vs.length) % ts.length]
    const forms = conjugate(v, t).filter((x): x is Form => !!x)
    if (!forms.length) continue
    const f = sample(forms, 1)[0]
    const id = `${v.inf}${t}${f.p}`
    if (seen.has(id) && guard < 200) continue
    seen.add(id)
    const bare = f.full.replace(/ !$/, '')
    const own = `${f.stem}${f.end}${f.post}`
    const who = t === 'impv' ? ['', 'на ты', '', 'давай вместе', 'на вы', ''][f.p] : agrees(v, t) && f.p === 0 ? 'я (женщина)' : personRu[f.p]
    const name = tenseNames[t].fr
    const why = recipe(v, t).replace(/\*\*/g, '')
    const kind = k++ % 4
    if (kind === 0 || kind === 2) {
      // варианты: то же лицо в других временах и то же время в других лицах, самые похожие ошибки
      const others = [...allTenses.filter((x) => x !== t && x !== 'ps').map((x) => conjugate(v, x)[f.p]), ...forms]
      const pool = [...new Set(others.filter((x): x is Form => !!x).filter((x) => x.pre === f.pre || !f.pre.endsWith("'")).map((x) => `${x.stem}${x.end}${x.post}`))].filter((x) => x !== own)
      const options = shuffle([own, ...sample(pool, 3)])
      if (kind === 0 && options.length > 2) out.push({ type: 'fill', sentence: `${f.pre}___`, ru: `${v.inf} (${v.ru}). ${name}: ${who}`, answer: own, options, explain: why })
      else out.push({ type: 'type', prompt: `${v.inf} (${v.ru}). ${name}: ${who}`, answer: [bare, own], explain: why })
    } else if (kind === 1) out.push({ type: 'type', prompt: `${v.inf} (${v.ru}). ${name}: ${who}`, answer: [bare, own], explain: why })
    else if (ts.length > 1 && f.p !== 0) out.push({ type: 'choice', prompt: `Какое это время? «${bare}»`, audio: bare, options: shuffle([name, ...sample(ts.filter((x) => x !== t && !conjugate(v, x).some((y) => y?.full === f.full)).map((x) => tenseNames[x].fr), 3)]), answer: name, explain: `${name}: ${tenseNames[t].sense}` })
    else out.push({ type: 'speak', text: bare, ru: `Скажи: ${v.inf} (${v.ru}), ${name}, ${who}`, hide: true })
  }
  return out
}

// ---------- Фразы: правило -> сборка -> найди ошибку -> преобразуй -> скажи сама ----------
// какой шаг курса «Фразы» закрепляет грамматику урока
const UNIT_STEP: Record<number, number> = { 1: 2, 2: 2, 3: 2, 4: 1, 5: 3, 6: 2, 7: 4, 8: 1, 9: 4, 10: 7, 11: 8, 12: 6 }

/** n разных фраз: глаголы идут по кругу, чтобы не повторялись */
export function specs(st: PhraseStep, n: number): Spec[] {
  const out: Spec[] = []
  const seen = new Set<string>()
  let vs = shuffle(st.verbs)
  for (let i = 0, guard = 0; out.length < n && guard < 200; guard++) {
    if (i >= vs.length) {
      vs = shuffle(st.verbs)
      i = 0
    }
    const sp = randomSpec(st, vs[i++])
    const k = build(sp).fr
    if (seen.has(k)) continue
    seen.add(k)
    out.push(sp)
  }
  return out
}

const WHO: Record<string, string> = { je: 'про себя (je)', tu: 'про подругу на «ты» (tu)', il: 'про него (il)', elle: 'про нее (elle)', nous: 'про нас (nous)', vous: 'на «вы» (vous)', ils: 'про них (ils)', elles: 'про подруг (elles)' }

function transformOf(st: PhraseStep, sp: Spec): Exercise {
  const base: Spec = { ...sp, t: 'present', neg: false, q: false }
  if (sp.t === 'pc') return { type: 'transform', from: base, spec: sp, task: `Скажи это в прошлом${sp.neg ? ', с отрицанием' : ''}` }
  if (sp.t === 'fp') return { type: 'transform', from: base, spec: sp, task: `Сделай из этого план на будущее${sp.neg ? ', с отрицанием' : ''}` }
  if (sp.neg) return { type: 'transform', from: base, spec: sp, task: 'Сделай отрицание' }
  if (sp.q) return { type: 'transform', from: base, spec: sp, task: 'Сделай вопрос' }
  const others = ['je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils'].filter((x) => x !== sp.s && (st.subj ? st.subj.includes(x) : true))
  const from = { ...base, s: sample(others, 1)[0] }
  return { type: 'transform', from, spec: sp, task: `Скажи то же самое ${WHO[sp.s]}` }
}

export function phraseExercises(st: PhraseStep): Exercise[] {
  const s = specs(st, 12)
  const oral = build(s[11])
  return [
    { type: 'build', spec: s[0] },
    { type: 'build', spec: s[1] },
    { type: 'spot', spec: s[2] },
    { type: 'build', spec: s[3] },
    transformOf(st, s[4]),
    { type: 'spot', spec: s[5] },
    transformOf(st, s[6]),
    { type: 'say', spec: s[7] },
    { type: 'say', spec: s[8] },
    transformOf(st, s[9]),
    { type: 'say', spec: s[10] },
    { type: 'speak', text: oral.fr, ru: oral.ru, readFirst: true },
  ]
}
