// Оставляет только те формы, где правила чтения g2p расходятся с espeak, и пишет src/data/conj.json
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { ipaToRu } from '../../src/lib/translit'
import { verbG2p } from '../../src/lib/verbsound'
const ipa: Record<string, string> = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const fix: Record<string, string> = {}
let n = 0
const show: string[] = []
for (const [w, raw] of Object.entries(ipa)) {
  n++
  const p = raw.replace(/ː/g, '').replace(/-/g, '')
  if (/[ðɹɜɒʊɪ ]/.test(p)) continue
  if (ipaToRu(p, true) !== ipaToRu(verbG2p(w), true)) {
    fix[w] = p
    if (show.length < 40 && Math.random() < 0.05) show.push(`${w}: ${ipaToRu(p)} / g2p ${ipaToRu(verbG2p(w))}`)
  }
}
writeFileSync('src/data/conj.json', JSON.stringify({ v: JSON.parse(readFileSync('src/data/conj.raw.json', 'utf8')), ipa: fix }))
rmSync('src/data/conj.raw.json')
console.log(n, 'форм, исправлений', Object.keys(fix).length, '\n' + show.join('\n'))
