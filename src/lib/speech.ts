import { ttsText } from './text'

let voices: SpeechSynthesisVoice[] = []
const listeners = new Set<() => void>()

function loadVoices() {
  if (!('speechSynthesis' in window)) return
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('fr'))
  listeners.forEach((l) => l())
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  speechSynthesis.onvoiceschanged = loadVoices
}

export const onVoices = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export const frenchVoices = () => voices

const MALE = /(henri|remy|rémy|paul|thomas|claude|antoine|gerard|gérard|jerome|jérôme|fabrice|alain|yves|mathieu|daniel|nicolas|jean|guillaume|male|homme)/i
const FEMALE = /(denise|eloise|éloïse|vivienne|amelie|amélie|julie|hortense|sylvie|caroline|audrey|marie|aurelie|celine|léa|google français|female|femme|virginie|brigitte|coralie|josephine|yvette)/i

export const voiceGender = (v: SpeechSynthesisVoice): 'male' | 'female' | '?' => (MALE.test(v.name) ? 'male' : FEMALE.test(v.name) ? 'female' : '?')

function rank(v: SpeechSynthesisVoice, gender: 'male' | 'female') {
  let s = 0
  const g = voiceGender(v)
  if (g === gender) s += 100
  else if (g !== '?') s -= 40
  if (/natural/i.test(v.name)) s += 50
  if (/online/i.test(v.name)) s += 20
  if (/google/i.test(v.name)) s += 25
  if (/multilingual/i.test(v.name)) s -= 5
  if (v.lang === 'fr-FR') s += 15
  if (/(CA|BE|CH)/.test(v.lang)) s -= 5
  return s
}

export function bestVoice(uri?: string, gender: 'male' | 'female' = settings.gender) {
  if (uri) {
    const v = voices.find((x) => x.voiceURI === uri)
    if (v) return v
  }
  return [...voices].sort((a, b) => rank(b, gender) - rank(a, gender))[0]
}

export const SPEEDS = { slow: 0.6, normal: 0.9, fast: 1.15 } as const
export type Speed = keyof typeof SPEEDS

let settings: { voiceURI: string; rate: number; gender: 'male' | 'female' } = { voiceURI: '', rate: 0.9, gender: 'male' }
export function setSpeechSettings(s: { voiceURI: string; rate: number; gender: 'male' | 'female' }) {
  settings = s
}

export function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(ttsText(text))
    u.lang = 'fr-FR'
    const v = bestVoice(settings.voiceURI)
    if (v) u.voice = v
    u.rate = opts.rate ?? settings.rate
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

// ---------- Распознавание речи ----------
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const SR: any = typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null
export const canRecognize = !!SR

export function recognize(timeoutMs = 8000): Promise<string[]> {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('unsupported'))
    const r = new SR()
    r.lang = 'fr-FR'
    r.interimResults = false
    r.maxAlternatives = 5
    let done = false
    const t = setTimeout(() => {
      try {
        r.stop()
      } catch {
        /* */
      }
    }, timeoutMs)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.onresult = (e: any) => {
      done = true
      clearTimeout(t)
      const res = e.results[0]
      const alts: string[] = []
      for (let i = 0; i < res.length; i++) alts.push(res[i].transcript)
      resolve(alts)
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    r.onerror = (e: any) => {
      clearTimeout(t)
      if (!done) reject(new Error(e.error || 'error'))
    }
    r.onend = () => {
      clearTimeout(t)
      if (!done) resolve([])
    }
    r.start()
  })
}

// ---------- Запись голоса ----------
export const canRecord = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'

export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const rec = new MediaRecorder(stream)
  const chunks: Blob[] = []
  rec.ondataavailable = (e) => chunks.push(e.data)
  rec.start()
  return () =>
    new Promise<string>((resolve) => {
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        resolve(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })))
      }
      rec.stop()
    })
}
