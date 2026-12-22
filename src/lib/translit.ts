// Русская транскрипция: французские звуки русскими буквами.
// Источник звуков: ipa.json (espeak-ng) для всех фраз приложения, для новых слов правила чтения g2p().
import ipaMap from '../data/ipa.json'
import { audioHash } from './audiohash'
import { ttsText } from './text'

const MAP = ipaMap as Record<string, string>
/** Дополнительные слова (3000 частых) приходят позже, отдельным файлом */
export function addIpa(list: [string, string][]) {
  for (const [w, ipa] of list) if (ipa) MAP[audioHash(ttsText(w))] ??= ipa
  cache.clear()
}
const V = 'aɑeɛəiouyøœɔ'
const NASAL = '\u0303'

/** Звуки одного слова в виде массива фонем, ударение отмечено знаком ˈ перед гласной */
type Ph = { c: string; stress: boolean; glide?: boolean }
const isV = (p?: Ph) => !!p && V.includes(p.c[0]) && !p.glide
function phonemes(word: string): Ph[] {
  const out: Ph[] = []
  let stress = false
  for (const ch of word) {
    if (ch === 'ˈ') stress = true
    else if (ch === 'ˌ' || ch === '-') continue
    else if (ch === NASAL && out.length) out[out.length - 1].c += NASAL
    else {
      out.push({ c: ch, stress: stress && V.includes(ch) })
      if (V.includes(ch)) stress = false
    }
  }
  // huit, nuit, je suis: ю тут скользит в следующую гласную, это один слог
  out.forEach((p, i) => (p.glide = p.c === 'y' && !!out[i + 1] && V.includes(out[i + 1].c[0])))
  // в одном слове одно ударение, последнее
  const last = out.reduce((a, p, i) => (p.stress && !p.glide ? i : a), -1)
  out.forEach((p, i) => (p.stress = i === last))
  return out
}

const VOW: Record<string, string> = { a: 'а', ɑ: 'а', e: 'э', ɛ: 'э', ə: 'ё', i: 'и', o: 'о', ɔ: 'о', u: 'у', y: 'ю', ø: 'ё', œ: 'ё' }
const NAS: Record<string, string> = { ɑ: 'аⁿ', ɔ: 'оⁿ', ɛ: 'эⁿ', œ: 'эⁿ' }
const CON: Record<string, string> = { b: 'б', d: 'д', f: 'ф', ɡ: 'г', g: 'г', k: 'к', l: 'л', m: 'м', n: 'н', p: 'п', ʁ: 'р', r: 'р', s: 'с', t: 'т', v: 'в', z: 'з', ʃ: 'ш', ʒ: 'ж', ɲ: 'нь', ŋ: 'нг', x: 'х', w: 'у', ɥ: 'ю' }

/** Слоги: по одной гласной, согласная уходит к следующей гласной (как делят французы) */
function wordToRu(word: string, syll: boolean) {
  const ph = phonemes(word)
  const nV = ph.filter(isV).length
  const cells: { s: string; v: boolean; glide: boolean; onset: boolean }[] = []
  ph.forEach((p, i) => {
    const next = ph[i + 1]
    const prev = ph[i - 1]
    if (isV(p)) {
      const nas = p.c.includes(NASAL)
      let s = nas ? NAS[p.c[0]] ?? VOW[p.c[0]] + 'ⁿ' : VOW[p.c[0]]
      if (p.stress && nV > 1) s = s[0] + '\u0301' + s.slice(1)
      cells.push({ s, v: true, glide: false, onset: false })
    } else if (p.c === 'j') {
      const soft = isV(next) && prev && !isV(prev) && prev.c !== 'j'
      cells.push({ s: soft ? 'ь' : prev?.c === 'j' ? '' : 'й', v: false, glide: isV(next), onset: isV(next) })
    } else if ((p.c === 'y' || p.c === 'w' || p.c === 'ɥ') && isV(next)) cells.push({ s: p.c === 'w' ? 'у' : 'ю', v: false, glide: true, onset: true })
    else cells.push({ s: CON[p.c] ?? '', v: false, glide: false, onset: isV(next) })
  })
  if (!syll || nV < 2) return cells.map((c) => c.s).join('')
  // граница слога перед последней согласной, стоящей перед гласной (с учетом групп br, tr, pl и полугласных)
  let out = ''
  let seen = false
  for (let i = 0; i < cells.length; i++) {
    if (seen && !cells[i].v) {
      let j = i
      while (j < cells.length && !cells[j].v) j++
      if (j < cells.length) {
        const run = cells.slice(i, j)
        let cut = run.length - 1
        while (cut > 0 && run[cut].glide) cut--
        if (cut > 0 && /^[рл]$/.test(run[cut].s) && /^[бпдтгкфв]$/.test(run[cut - 1].s)) cut--
        out += run.slice(0, cut).map((c) => c.s).join('') + '·' + run.slice(cut).map((c) => c.s).join('') + cells[j].s
        i = j
        continue
      }
      out += cells.slice(i).map((c) => c.s).join('')
      break
    }
    if (seen && cells[i].v) out += '·'
    out += cells[i].s
    if (cells[i].v) seen = true
  }
  return out
}

/** Вся запись IPA -> русские буквы. Связывание слов показываем дужкой ‿ */
export function ipaToRu(ipa: string, syll = false) {
  const ws = ipa
    .replace(/-(?=\s|$)/g, '')
    .replace(/[^\sa-zɑɛəøœɔɡʁɲŋʃʒɥˈˌ\u0303-]/g, '')
    .split(/\s+/)
    .filter((x) => /[a-zɑɛəøœɔ]/.test(x))
  return ws
    .map((x, i) => {
      const r = wordToRu(x, syll)
      const last = phonemes(x).slice(-1)[0]
      const nx = ws[i + 1] && phonemes(ws[i + 1])[0]
      return r + (nx ? (last && !isV(last) && last.c !== 'j' && isV(nx) ? '‿' : ' ') : '')
    })
    .join('')
}

// ---------- Правила чтения для слов, которых нет в базе ----------
const EXC: Record<string, string> = {
  femme: 'fam', femmes: 'fam', monsieur: 'məsjø', messieurs: 'mesjø', madame: 'madam', est: 'ɛ', et: 'e', les: 'le', des: 'de', mes: 'me', tes: 'te', ses: 'se', ces: 'se', un: 'ɛ̃', six: 'sis', dix: 'dis', huit: 'yit', sept: 'sɛt', neuf: 'nœf', cinq: 'sɛ̃k', vingt: 'vɛ̃', temps: 'tɑ̃', corps: 'kɔʁ', pays: 'pei', fils: 'fis', ville: 'vil', mille: 'mil', tranquille: 'tʁɑ̃kil', village: 'vilaʒ', eu: 'y', œufs: 'ø', œil: 'œj', yeux: 'jø', aout: 'ut', août: 'ut', second: 'səɡɔ̃', oignon: 'ɔɲɔ̃', automne: 'otɔn', examen: 'ɛɡzamɛ̃', chœur: 'kœʁ', plus: 'ply', tous: 'tu', bus: 'bys', mer: 'mɛʁ', hiver: 'ivɛʁ', hier: 'jɛʁ', cher: 'ʃɛʁ', fier: 'fjɛʁ', amer: 'amɛʁ', enfer: 'ɑ̃fɛʁ', fer: 'fɛʁ', ver: 'vɛʁ', club: 'klœb', weekend: 'wikɛnd', 'week-end': 'wikɛnd', parking: 'paʁkiŋ', faisons: 'fəzɔ̃', poele: 'pwal', chocolat: 'ʃɔkɔla', sms: 'ɛsɛmɛs', ouais: 'wɛ', bof: 'bɔf', donc: 'dɔ̃k', os: 'ɔs', sens: 'sɑ̃s', ours: 'uʁs', mars: 'maʁs', net: 'nɛt', but: 'byt', est_: '',
}
const VL = 'aàâeéèêëiîïoôuùûüyœ'
const rules: [RegExp, string, number?][] = [
  // [что, звук]
  [/^eaux?$/, 'o'], [/^eaux?/, 'o'],
  [/^(?:aill)/, 'aj'], [/^ail$/, 'aj'], [/^ails$/, 'aj'], [/^eill/, 'ɛj'], [/^eils?$/, 'ɛj'], [/^euill/, 'œj'], [/^ouill/, 'uj'],
  [/^(?:œu|eu)(?=[rlnfv])/, 'œ'], [/^(?:œu|eu|eû)/, 'ø'],
  [/^oin/, 'wɛ̃'], [/^(?:oi|oî)/, 'wa'], [/^oy(?=[aàâeéèêiou])/, 'waj'], [/^ay(?=[aâeéèiou])/, 'ɛj'], [/^uy(?=[aeéèiou])/, 'yij'],
  [/^(?:ou|où|oû)(?=[aeéèi])/, 'w'], [/^(?:ou|où|oû)/, 'u'],
  [/^(?:ain|aim|ein|eim)(?![aàâeéèêiouyhnm#])/, 'ɛ̃'], [/^(?:in|im|yn|ym|în)(?![aàâeéèêiîouyhnm#])/, 'ɛ̃'],
  [/^(?:an|am|en|em|ean)(?![aàâeéèêiîouyhnm#])/, 'ɑ̃'], [/^(?:on|om)(?![aàâeéèêiîouyhnm#])/, 'ɔ̃'], [/^(?:un|um)(?![aàâeéèêiouyhnm#])/, 'ɛ̃'],
  [/^(?:ai|aî|ei|è|ê|ë)/, 'ɛ'], [/^(?:au|aû|ô)/, 'o'], [/^é/, 'e'],
  [/^(?:a|à|â)/, 'a'], [/^(?:u|û|ù|ü)(?=[iîeéa])/, 'y'], [/^(?:u|û|ù|ü)/, 'y'],
  [/^o(?=$|s$|t$|ts$|se)/, 'o'], [/^o/, 'ɔ'],
]

function g2pWord(raw: string): string {
  let s = raw.toLowerCase().replace(/[’']/g, '')
  if (EXC[s]) return EXC[s]
  const verb3 = /[a-zé]ent$/.test(s) && /(?:[bcdfglmnprstvz]|ss|ll|nn|qu|ch|i|o)ent$/.test(s) && !/(?:ment|cent|vent|dent|gent|lent|rent|cident|quent|tient|vient)$/.test(s)
  if (verb3) s = s.slice(0, -3)
  const mono = s.replace(new RegExp(`[^${VL}]`, 'g'), '').length <= 1
  if (!verb3) {
    if (/er$/.test(s) && !mono) s = s.slice(0, -2) + 'é'
    else if (/ez$/.test(s)) s = s.slice(0, -2) + 'é'
    else if (/et$/.test(s) && !mono) s = s.slice(0, -2) + 'è'
    else if (/ets$/.test(s)) s = s.slice(0, -3) + 'è'
    else if (/es$/.test(s) && !mono) s = s.slice(0, -2) + '_'
    else if (/[^aeéioué]e$/.test(s) && !mono) s = s.slice(0, -1) + '_'
    else if (/[iéuao]e$/.test(s) && s.length > 2) s = s.slice(0, -1)
    if (/[^_]$/.test(s)) s = s.replace(/(?<=.[^]*?)(?:ps|ts|ds|cs|[stdxzp])$/, (m, off: number) => (off > 0 ? '' : m)).replace(/(?<=.r)(?:t|d)$/, '')
  } else s += '_'
  s = s.replace(/_$/, '#')
  let out = ''
  let i = 0
  while (i < s.length) {
    const rest = s.slice(i)
    const prev = s[i - 1]
    const c = s[i]
    if (c === '#') break
    let m: RegExpMatchArray | null
    if (/^tion/.test(rest) && prev !== 's') { out += 'sjɔ̃'; i += 4; continue }
    if (/^ill/.test(rest) && i > 0 && !VL.includes(prev)) { out += 'ij'; i += 3; continue }
    if (/^i?en(?=$|#|s$)/.test(rest) && (c === 'i' || prev === 'é')) { out += c === 'i' ? 'jɛ̃' : 'ɛ̃'; i += c === 'i' ? 3 : 2; continue }
    if (/^enn|^emm/.test(rest)) { out += 'ɛ' + (c === 'e' ? s[i + 1] : ''); i += 3; continue }
    const hit = rules.find(([re]) => (m = rest.match(re)) && (m as RegExpMatchArray)[0].length > 0)
    if (hit && VL.includes(c)) { m = rest.match(hit[0]); out += hit[1]; i += m![0].length; continue }
    if (c === 'e') {
      const nx = rest.slice(1).replace('#', '')
      if (!nx) out += rest.includes('#') ? 'ɛ' : 'ə'
      else if (/^(?:ll|ss|tt|rr|ff|nn|mm|cc|x)/.test(nx) || (/^[^aàâeéèêiîouyœh][^aàâeéèêiîouylrœh]/.test(nx) && !/^(?:ch|ph|th|gn)/.test(nx)) || /^[^aeéèiouy]$/.test(nx)) out += 'ɛ'
      else if (VL.includes(nx[0])) out += ''
      else out += 'ə'
      i++
      continue
    }
    if (c === 'i' || c === 'î' || c === 'ï' || c === 'y') { out += i + 1 < s.length && VL.includes(s[i + 1]) ? 'j' : 'i'; i++; continue }
    const two = rest.slice(0, 2)
    if (two === 'ch') { out += 'ʃ'; i += 2; continue }
    if (two === 'ph') { out += 'f'; i += 2; continue }
    if (two === 'th') { out += 't'; i += 2; continue }
    if (two === 'gn') { out += 'ɲ'; i += 2; continue }
    if (two === 'qu') { out += 'k'; i += 2; continue }
    if (two === 'gu' && /[eéèêi#]/.test(s[i + 2] ?? '')) { out += 'ɡ'; i += 2; continue }
    if (two === 'ge' && /[aoâô]/.test(s[i + 2] ?? '')) { out += 'ʒ'; i += 2; continue }
    if (two === 'sc' && /[eéèêiy]/.test(s[i + 2] ?? '')) { out += 's'; i += 2; continue }
    if (c === 'c') { out += /[eéèêiîy#]/.test(s[i + 1] ?? '') ? 's' : 'k'; if (s[i + 1] === 'c' && !/[eéi]/.test(s[i + 2] ?? '')) i++; i++; continue }
    if (c === 'g') { out += /[eéèêiîy#]/.test(s[i + 1] ?? '') ? 'ʒ' : 'ɡ'; if (s[i + 1] === 'g') i++; i++; continue }
    if (c === 's') { if (s[i + 1] === 's') { out += 's'; i += 2 } else { out += i > 0 && VL.includes(prev) && (VL.includes(s[i + 1] ?? '-') || s[i + 1] === '#') ? 'z' : 's'; i++ } continue }
    if (c === 'x') { out += i > 0 && /^(?:e|he)$/.test(s.slice(0, i)) && VL.includes(s[i + 1] ?? '-') ? 'ɡz' : 'ks'; i++; continue }
    if (c === 'h' || c === '-') { i++; continue }
    const map: Record<string, string> = { ç: 's', j: 'ʒ', r: 'ʁ', q: 'k' }
    out += map[c] ?? (/[bdfklmnptvwz]/.test(c) ? c : '')
    i += s[i + 1] === c ? 2 : 1
  }
  // ударение на последнюю звучащую гласную
  const idx = [...out].reduce((a, ch, k) => (V.includes(ch) && ch !== 'ə' ? k : a), -1)
  const arr = [...out]
  if (idx >= 0) arr.splice(idx, 0, 'ˈ')
  return arr.join('')
}

let verbSound: ((w: string) => string | undefined) | null = null
/** Глагольные формы читает отдельный помощник, когда загружена база спряжений */
export function setVerbSound(f: (w: string) => string | undefined) {
  verbSound = f
  cache.clear()
}

const LINK: Record<string, string> = { les: 'z', des: 'z', mes: 'z', tes: 'z', ses: 'z', ces: 'z', nos: 'z', vos: 'z', leurs: 'z', nous: 'z', vous: 'z', ils: 'z', elles: 'z', deux: 'z', trois: 'z', très: 'z', dans: 'z', chez: 'z', sans: 'z', aux: 'z', un: 'n', mon: 'n', ton: 'n', son: 'n', on: 'n', en: 'n', est: 't', sont: 't', ont: 't', vont: 't', pas: '' }
const known = (t: string) => {
  const r = MAP[audioHash(t)]
  return r && !/[ðɹɜɒʊɪː]/.test(r) ? r : undefined
}

/** Звуки любого текста: сначала база, потом слова по одному со связыванием */
export function toIpa(text: string): string {
  const t = ttsText(text)
  const full = known(t) ?? known(t.replace(/[.!?]$/, '').trim()) ?? known(`${t}.`)
  if (full) return full
  const ws = t.replace(/[«»,.!?:;()…]/g, ' ').replace(/'/g, "' ").split(/\s+/).filter(Boolean)
  const out: string[] = []
  ws.forEach((x, i) => {
    const el = x.endsWith("'")
    const lower = x.toLowerCase()
    let p: string
    if (el) p = ({ "qu'": 'k', "j'": 'ʒ', "c'": 's', "jusqu'": 'ʒysk', "lorsqu'": 'lɔʁsk' } as Record<string, string>)[lower] ?? lower[0]
    else p = known(x) ?? known(lower) ?? verbSound?.(lower) ?? g2pWord(x)
    const nx = ws[i + 1]
    const link = LINK[lower]
    if (!el && link && nx && /^[aàâeéèêiîoôuœh]/i.test(nx) && !/[zntk]$/.test(p)) p += link
    out.push(p)
    out.push(el ? '' : ' ')
  })
  return out.join('').trim()
}

const cache = new Map<string, string>()
export function translit(text: string, syll = false): string {
  const key = (syll ? '1' : '0') + text
  let r = cache.get(key)
  if (r === undefined) {
    r = ttsText(text).split(',').length > 1 && !known(ttsText(text))
      ? ttsText(text).split(',').map((p) => ipaToRu(toIpa(p.trim()), syll)).join(', ')
      : ipaToRu(toIpa(text), syll)
    if (cache.size > 4000) cache.clear()
    cache.set(key, r)
  }
  return r
}
export { g2pWord }
