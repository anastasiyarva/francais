import { g2pWord } from './translit'

/** Глагольные окончания читаются иначе, чем такие же буквы в других словах: -ent молчит, e в arriverai выпадает */
export function verbSpelling(w: string) {
  let x = w
  if (/aient$/.test(x)) x = x.replace(/aient$/, 'ait')
  else if (/ent$/.test(x)) x = x.replace(/nt$/, '')
  // беглое e выпадает, если перед ним одна согласная: arriv(e)rai, но parlerai
  x = x.replace(/([aeiouyéèêëïîôûâ])(qu|gu|ch|ss|ll|nn|mm|pp|tt|rr|cc|ff|[bcdfgjklmnprstvz])er(ai|as|a|ons|ez|ont|ais|ait)$/, (_, v, c, e) => {
    const cc = c === 'c' && /^[ao]/.test(e) ? 'ç' : c
    return `${v}${cc}\u0001r${e}`
  })
  return x
}
/** \u0001: место выпавшей гласной, чтобы согласные прочитались каждая сама по себе */
export function verbG2p(w: string) {
  const [a, b] = verbSpelling(w).split('\u0001')
  if (b === undefined) return g2pWord(a)
  return g2pWord(`${a}e`).replace(/ˈ/g, '').replace(/ə$/, '') + g2pWord(b)
}
