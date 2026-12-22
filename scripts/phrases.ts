// Собирает все французские фразы приложения для заранее записанной озвучки.
// Ключ файла = fnv1a(текст после ttsText), так же считает приложение.
import { writeFileSync, mkdirSync } from 'node:fs'
import { units } from '../src/data/curriculum'
import { phonemes } from '../src/data/phonetics'
import { readings } from '../src/data/readings'
import { readRules } from '../src/data/reading-rules'
import { songs, modernSongs } from '../src/data/songs'
import { verbs, fullForm } from '../src/data/verbs'
import { fillText, ttsText, head } from '../src/lib/text'
import { wordSets } from '../src/data/sets'
import { functionWords } from '../src/data/function-words'
import { sverbs, subjects } from '../src/lib/sentences'
import { audioHash } from '../src/lib/audiohash'

const set = new Set<string>()
const add = (s?: string) => {
  if (!s) return
  const t = ttsText(s)
  if (t && /[a-zàâçéèêëîïôûùüÿœ]/i.test(t)) set.add(t)
}
const addWithWords = (s?: string) => {
  if (!s) return
  add(s)
  for (const w of s.split(/\s+/)) add(w.replace(/[«»,.!?:;]/g, ''))
}
const addWord = (s: string) => {
  add(s)
  add(head(s))
}

for (const u of units) {
  u.dialogue.lines.forEach((l) => addWithWords(l.fr))
  u.vocab.forEach((w) => {
    addWord(w.fr)
    add(w.ex)
  })
  u.grammar.forEach((g) => g.examples?.forEach((e) => add(e.fr)))
  for (const e of u.exercises) {
    if (e.type === 'choice') {
      add(e.audio)
      e.options.forEach(add)
    } else if (e.type === 'listen') add(e.audio)
    else if (e.type === 'type') (Array.isArray(e.answer) ? e.answer : [e.answer]).forEach(add)
    else if (e.type === 'order') addWithWords(e.answer)
    else if (e.type === 'fill') {
      for (const ans of Array.isArray(e.answer) ? e.answer : [e.answer]) add(fillText(e.sentence, ans))
    }
  }
}
for (const p of phonemes) {
  p.words.forEach((w) => add(w.fr))
  p.pairs?.forEach((x) => {
    add(x.a)
    add(x.b)
  })
  add(p.sentence?.fr)
}
for (const r of readings) {
  r.paragraphs.forEach((p) => addWithWords(p.fr))
  r.glossary.forEach((w) => addWord(w.fr))
  r.questions.forEach((q) => {
    add(q.q)
    q.options.forEach(add)
  })
}
for (const r of readRules) {
  r.words.forEach((w) => add(w[0]))
  r.traps?.forEach((w) => add(w[0]))
  addWithWords(r.read.fr)
}
for (const s of songs) {
  s.lines.forEach((l) => addWithWords(l.fr))
  s.vocab.forEach((w) => addWord(w.fr))
}
modernSongs.forEach((m) => m.words.forEach((w) => addWord(w.fr)))
for (const set of wordSets)
  for (const x of set.words) {
    addWord(x.fr)
    x.fr.split('/').forEach((p) => add(p.trim()))
    addWithWords(x.ex)
  }
for (const v of sverbs) {
  add(v.inf)
  add(v.pp)
  v.present.forEach(add)
  v.comps.forEach((c) => (addWithWords(c.fr), add(c.neg)))
  if (v.aux === 'etre') ['e', 's', 'es'].forEach((x) => add(v.pp + x))
}
subjects.forEach((x) => add(x.fr))
Object.keys(functionWords).filter((x) => x.length > 1 && !['qu', 'parce'].includes(x)).forEach(add)
for (const v of verbs) for (let i = 0; i < 6; i++) add(fullForm(v, i))
;[
  "Petit à petit, l'oiseau fait son nid.", "Vouloir, c'est pouvoir.", "C'est en forgeant qu'on devient forgeron.", "Qui ne tente rien n'a rien.",
  'Après la pluie, le beau temps.', "Il n'est jamais trop tard pour apprendre.", "Rome ne s'est pas faite en un jour.", "L'appétit vient en mangeant.",
  "Bonjour, je m'appelle Anastasiya. J'habite à Tachkent.", "Les enfants mangent du pain et du fromage.", "Ma sœur a deux fleurs bleues.",
  "Bonjour Anastasiya ! Bienvenue dans ton application de français.", "Bonjour Anastasiya ! Aujourd'hui, nous allons apprendre à lire en français.",
].forEach(add)

const map: Record<string, string> = {}
for (const t of set) map[audioHash(t)] = t
mkdirSync('public', { recursive: true })
writeFileSync('scripts/phrases.json', JSON.stringify(map))
console.log(`phrases: ${set.size}, chars: ${[...set].join('').length}`)
