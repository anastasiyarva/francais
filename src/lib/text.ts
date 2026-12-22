export const stripAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/œ/g, 'oe')
    .replace(/[?!.,;:«»"…()\-–—]/g, ' ')
    .replace(/\s*'\s*/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export type Verdict = 'exact' | 'accents' | 'wrong'

export function check(input: string, answers: string | string[]): Verdict {
  const list = Array.isArray(answers) ? answers : [answers]
  const n = normalize(input)
  if (list.some((a) => normalize(a) === n)) return 'exact'
  if (list.some((a) => stripAccents(normalize(a)) === stripAccents(n))) return 'accents'
  return 'wrong'
}

export const words = (s: string) => normalize(s).split(' ').filter(Boolean)

// Пословное сравнение через LCS: возвращает, какие слова эталона совпали
export function wordDiff(target: string, said: string) {
  const a = words(target)
  const b = words(said)
  const A = a.map((w) => stripAccents(w))
  const B = b.map((w) => stripAccents(w))
  const dp: number[][] = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const ok: boolean[] = Array(a.length).fill(false)
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (A[i] === B[j]) {
      ok[i] = true
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const matched = ok.filter(Boolean).length
  const score = a.length ? matched / Math.max(a.length, b.length || 1) : 0
  return { tokens: a.map((w, k) => ({ w, ok: ok[k] })), score }
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const sample = <T,>(arr: T[], n: number) => shuffle(arr).slice(0, n)

// Текст для озвучки: убираем (e), слэши, пометки (m), (f)
export function ttsText(s: string) {
  return s
    .replace(/\((m|f|m pl|f pl)\)/g, '')
    .replace(/\(([a-zé]{1,4})\)/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\+ inf\./g, '')
    .replace(/…/g, '')
    .trim()
}

// Готовая фраза из задания с пропуском: без подсказок в скобках, со слитным апострофом
export const fillText = (sentence: string, w: string) =>
  sentence.replace(/\s*\([^)]*\)/g, '').replace('___', w).replace(/' /g, "'").replace(/\s+/g, ' ').trim()

// Короткая форма слова для упражнений: первая часть до слэша
export const head = (s: string) => s.split('/')[0].replace(/\(([^)]*)\)/g, '').trim()

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
