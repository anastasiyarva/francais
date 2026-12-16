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

type Engine = 'neural' | 'system'
let settings: { voiceURI: string; rate: number; gender: 'male' | 'female'; engine: Engine } = { voiceURI: '', rate: 0.9, gender: 'male', engine: 'neural' }
export function setSpeechSettings(s: { voiceURI: string; rate: number; gender: 'male' | 'female'; engine?: Engine }) {
  const prev = settings
  settings = { ...s, engine: s.engine ?? 'neural' }
  if (settings.engine === 'neural' && (prev.gender !== settings.gender || neural.status === 'idle')) ensureNeural()
}

// ---------- Нейросетевой голос (Piper, работает прямо в браузере, офлайн после загрузки) ----------
export const NEURAL_VOICES = { male: 'fr_FR-tom-medium', female: 'fr_FR-siwis-medium' } as const
type NeuralId = (typeof NEURAL_VOICES)[keyof typeof NEURAL_VOICES]
type NeuralState = { status: 'idle' | 'downloading' | 'ready' | 'error'; progress: number; voice: NeuralId | null; error?: string }
export const neural: NeuralState = { status: 'idle', progress: 0, voice: null }
const neuralListeners = new Set<() => void>()
export const onNeural = (fn: () => void) => {
  neuralListeners.add(fn)
  return () => {
    neuralListeners.delete(fn)
  }
}
const emit = () => neuralListeners.forEach((l) => l())
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let tts: any = null
const loadLib = async () => (tts ??= await import('@mintplex-labs/piper-tts-web'))
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let session: any = null
let ensuring: Promise<void> | null = null

export function ensureNeural(): Promise<void> {
  const id = NEURAL_VOICES[settings.gender]
  if (neural.voice === id && (neural.status === 'ready' || neural.status === 'downloading') && ensuring) return ensuring
  ensuring = (async () => {
    try {
      const lib = await loadLib()
      const have: string[] = await lib.stored()
      neural.voice = id
      if (!have.includes(id)) {
        neural.status = 'downloading'
        neural.progress = 0
        emit()
        await lib.download(id, (p: { loaded: number; total: number; url: string }) => {
          if (p.total && p.url.endsWith('.onnx')) {
            neural.progress = p.loaded / p.total
            emit()
          }
        })
      }
      // Одна сессия ONNX на голос: модель грузится в память один раз, дальше фразы синтезируются быстро
      if (!session || session.voiceId !== id) {
        lib.TtsSession._instance = null
        session = await lib.TtsSession.create({ voiceId: id })
      }
      neural.status = 'ready'
      neural.progress = 1
      emit()
    } catch (e) {
      neural.status = 'error'
      neural.error = (e as Error).message
      emit()
    }
  })()
  return ensuring
}

// ---- Генерация с кэшем и очередью: сначала то, что нажали, потом фоновая подготовка ----
const urls = new Map<string, Promise<string | null>>()
type Job = { key: string; text: string; resolve: (u: string | null) => void; prio: number }
const queue: Job[] = []
let working = false
const CACHE = 'tts-v1'

async function fromCache(key: string): Promise<string | null> {
  try {
    const c = await caches.open(CACHE)
    const r = await c.match(new Request('/tts/' + encodeURIComponent(key)))
    if (r) return URL.createObjectURL(await r.blob())
  } catch {
    /* нет Cache API */
  }
  return null
}
async function toCache(key: string, blob: Blob) {
  try {
    const c = await caches.open(CACHE)
    await c.put(new Request('/tts/' + encodeURIComponent(key)), new Response(blob, { headers: { 'Content-Type': 'audio/wav' } }))
  } catch {
    /* */
  }
}

async function work() {
  if (working) return
  working = true
  while (queue.length) {
    queue.sort((x, y) => y.prio - x.prio)
    const job = queue.shift()!
    try {
      const cached = await fromCache(job.key)
      if (cached) {
        job.resolve(cached)
        continue
      }
      if (neural.status !== 'ready' || !session) {
        job.resolve(null)
        continue
      }
      const blob: Blob = await session.predict(job.text)
      toCache(job.key, blob)
      job.resolve(URL.createObjectURL(blob))
    } catch {
      job.resolve(null)
    }
  }
  working = false
}

function getAudio(text: string, prio: number): Promise<string | null> {
  const key = `${NEURAL_VOICES[settings.gender]}|${text}`
  const existing = urls.get(key)
  if (existing) {
    const job = queue.find((j) => j.key === key)
    if (job) job.prio = Math.max(job.prio, prio)
    return existing
  }
  const p = new Promise<string | null>((resolve) => queue.push({ key, text, resolve, prio }))
  p.then((u) => {
    if (!u) urls.delete(key)
  })
  urls.set(key, p)
  work()
  return p
}

/** Заранее подготовить озвучку фраз, которые скоро понадобятся */
export function prefetch(texts: (string | undefined)[]) {
  if (settings.engine !== 'neural') return
  if (neural.status === 'idle') ensureNeural()
  if (neural.status !== 'ready') {
    ensureNeural().then(() => prefetch(texts))
    return
  }
  for (const t of texts) if (t && t.trim()) getAudio(ttsText(t), 0)
}

let current: HTMLAudioElement | null = null
let seq = 0
export const isNeuralReady = () => neural.status === 'ready'

async function speakNeural(text: string, rate: number, my: number): Promise<boolean> {
  if (neural.status !== 'ready' || neural.voice !== NEURAL_VOICES[settings.gender]) return false
  const url = await getAudio(text, 10)
  if (!url) return false
  if (my !== seq) return true // уже запросили другую фразу
  return new Promise((resolve) => {
    const a = new Audio(url)
    // Piper говорит в естественном темпе ~ как rate 0.95; скорость меняем без изменения высоты голоса
    a.playbackRate = Math.min(1.6, Math.max(0.5, rate / 0.95))
    a.preservesPitch = true
    current = a
    a.onended = () => resolve(true)
    a.onerror = () => resolve(false)
    a.play().catch(() => resolve(false))
  })
}

function stopAll() {
  if (current) {
    current.pause()
    current = null
  }
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

function speakSystem(text: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'fr-FR'
    const v = bestVoice(settings.voiceURI)
    if (v) u.voice = v
    u.rate = rate
    u.onend = () => resolve()
    u.onerror = () => resolve()
    speechSynthesis.speak(u)
  })
}

export async function speak(text: string, opts: { rate?: number } = {}): Promise<void> {
  const clean = ttsText(text)
  const rate = opts.rate ?? settings.rate
  const my = ++seq
  stopAll()
  if (settings.engine === 'neural') {
    if (neural.status === 'idle') ensureNeural()
    const ok = await speakNeural(clean, rate, my)
    if (ok || my !== seq) return
  }
  if (my !== seq) return
  await speakSystem(clean, rate)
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
