// Все короткие фразы приложения с переводом: из них берутся примеры для 3000 слов
import { writeFileSync } from 'node:fs'
import { units } from '../../src/data/curriculum'
import { wordSets } from '../../src/data/sets'
import { audioHash } from '../../src/lib/audiohash'
import { ttsText } from '../../src/lib/text'
const out: [string, string, number][] = []
const add = (fr?: string, ru?: string, p = 0) => fr && ru && out.push([fr, ru, p])
wordSets.forEach((s) => s.words.forEach((w) => add(w.ex, w.exRu, s.id === 'set:argot' || s.id === 'set:verlan' ? 40 : 0)))
units.forEach((u) => {
  u.vocab.forEach((w) => add(w.ex, w.exRu))
  u.grammar.forEach((g) => g.examples?.forEach((e) => add(e.fr, e.ru)))
  u.dialogue.lines.forEach((l) => add(l.fr, l.ru, 10))
})
writeFileSync(process.argv[2], JSON.stringify(out))
console.log(out.length, audioHash(ttsText('le chat')))
