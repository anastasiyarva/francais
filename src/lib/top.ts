// 3000 самых частых слов. Файл большой, поэтому грузится отдельно, после первого экрана
import { useEffect, useState } from 'react'
import { addIpa } from './translit'
import { addTop } from './dict'

export type Pos = 'n' | 'v' | 'a' | 'o'
export interface TopWord {
  n: number // место по частоте
  fr: string
  ru: string
  pos: Pos
  g: '' | 'm' | 'f'
  fem?: string
  ex?: string
  exRu?: string
  note?: string
}
export interface Top {
  words: TopWord[]
  cov: number[] // cov[i]: какую долю речи покрывают первые (i + 1) * 100 слов, %
}
export const PACK = 100

let data: Top | null = null
let wait: Promise<Top> | null = null
export const loadTop = () =>
  (wait ??= import('../data/top3000.json')
    .then((m) => {
      const raw = m.default as unknown as { cov: number[]; ex: [string, string][]; w: [string, string, string, string, string, number, string][] }
      const words = raw.w.map(([fr, ru, p, fem, , e], i): TopWord => ({
        n: i + 1,
        fr,
        ru,
        pos: p[0] as Pos,
        g: (p[1] ?? '') as TopWord['g'],
        fem: fem || undefined,
        ex: raw.ex[e]?.[0],
        exRu: raw.ex[e]?.[1],
        note: fem ? `О женщине или в женском роде: ${fem}` : undefined,
      }))
      addIpa(raw.w.map((w) => [w[0], w[4]]))
      addTop(raw.w.map((w, i) => ({ word: words[i], forms: w[6] ? w[6].split(' ') : [] })))
      return (data = { words, cov: raw.cov })
    })
    .catch((e) => {
      wait = null
      throw e
    }))

export function useTop() {
  const [top, setTop] = useState(data)
  const [err, setErr] = useState(false)
  useEffect(() => {
    if (!top) loadTop().then(setTop, () => setErr(true))
  }, [])
  return { top, err }
}
