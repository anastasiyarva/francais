import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from 'ts-fsrs'
import { today } from './text'
import type { Word } from '../data/types'

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true })

export interface StoredCard {
  id: string
  fr: string
  ru: string
  ipa?: string
  ex?: string
  exRu?: string
  source: string
  emoji?: string
  note?: string // личная ассоциация
  deck?: string // своя колода; если нет, колода определяется по источнику
  card: Card
}

export type NewWord = Word & { emoji?: string; note?: string }
export interface Deck {
  name: string
  tone: string
}

interface DayLog {
  xp: number
  minutes: number
  reviews: number
  done?: string[]
}

interface Settings {
  voiceURI: string
  rate: number
  goalMinutes: number
  newCardsPerDay: number
  name: string
  theme: 'auto' | 'light' | 'dark'
  gender: 'male' | 'female'
  engine: 'studio' | 'neural' | 'system' | 'google'
  googleKey?: string
  googleVoice?: string
  studioVoice?: string
  sfx?: boolean
  showTr?: boolean
}

interface S {
  xp: number
  days: Record<string, DayLog>
  units: Record<string, { score: number; date: string; step?: number }>
  phonemes: Record<string, { score: number; date: string }>
  readings: Record<string, { score: number; date: string }>
  cards: Record<string, StoredCard>
  progress: Record<string, { score: number; date: string }>
  decks: Record<string, Deck>
  known: Record<string, 1> // частые слова, про которые она сказала «знаю»
  settings: Settings
  markDone: (key: string) => void
  completeItem: (id: string, score: number, xp?: number) => void
  addXp: (n: number) => void
  addMinutes: (m: number) => void
  completeUnit: (id: string, score: number) => void
  setUnitStep: (id: string, step: number) => void
  completePhoneme: (id: string, score: number) => void
  completeReading: (id: string, score: number) => void
  markKnown: (fr: string, yes: boolean) => void
  addWords: (words: NewWord[], source: string, deck?: string) => number
  updateCard: (id: string, patch: Partial<Pick<StoredCard, 'ru' | 'emoji' | 'note' | 'deck' | 'ex' | 'exRu'>>) => void
  addDeck: (name: string) => string
  removeDeck: (id: string) => void
  review: (id: string, grade: Grade) => void
  removeCard: (id: string) => void
  setSettings: (s: Partial<Settings>) => void
  importState: (json: string) => void
  reset: () => void
}

const day = (s: S, d = today()): DayLog => s.days[d] ?? { xp: 0, minutes: 0, reviews: 0 }

export const cardId = (fr: string) => fr.toLowerCase().trim()

const initial = {
  xp: 0,
  days: {},
  units: {},
  phonemes: {},
  readings: {},
  cards: {},
  progress: {},
  decks: {},
  known: {},
  settings: { voiceURI: '', rate: 0.9, goalMinutes: 120, newCardsPerDay: 25, name: 'Настя', theme: 'auto' as const, gender: 'male' as const, engine: 'system' as const },
}

export const useStore = create<S>()(
  persist(
    (set, get) => ({
      ...initial,
      addXp: (n) =>
        set((s) => {
          const d = day(s)
          return { xp: s.xp + n, days: { ...s.days, [today()]: { ...d, xp: d.xp + n } } }
        }),
      addMinutes: (m) =>
        set((s) => {
          const d = day(s)
          return { days: { ...s.days, [today()]: { ...d, minutes: d.minutes + m } } }
        }),
      markDone: (key) =>
        set((s) => {
          const d = day(s)
          const done = d.done ?? []
          if (done.includes(key)) return {}
          return { days: { ...s.days, [today()]: { ...d, done: [...done, key] } } }
        }),
      completeItem: (id, score, xp = 30) => {
        const prev = get().progress[id]
        set((s) => ({ progress: { ...s.progress, [id]: { score: Math.max(score, prev?.score ?? 0), date: today() } } }))
        get().addXp(prev ? Math.round(xp / 3) : xp)
      },
      completeUnit: (id, score) => {
        const prev = get().units[id]
        set((s) => ({ units: { ...s.units, [id]: { score: Math.max(score, prev?.score ?? 0), date: today(), step: 4 } } }))
        get().addXp(prev ? 20 : 100)
      },
      setUnitStep: (id, step) =>
        set((s) => ({ units: { ...s.units, [id]: { score: s.units[id]?.score ?? 0, date: s.units[id]?.date ?? '', step: Math.max(step, s.units[id]?.step ?? 0) } } })),
      completePhoneme: (id, score) => {
        const prev = get().phonemes[id]
        set((s) => ({ phonemes: { ...s.phonemes, [id]: { score: Math.max(score, prev?.score ?? 0), date: today() } } }))
        get().addXp(prev ? 10 : 40)
      },
      completeReading: (id, score) => {
        const prev = get().readings[id]
        set((s) => ({ readings: { ...s.readings, [id]: { score: Math.max(score, prev?.score ?? 0), date: today() } } }))
        get().addXp(prev ? 10 : 50)
      },
      markKnown: (fr, yes) =>
        set((s) => {
          const known = { ...s.known }
          if (yes) known[cardId(fr)] = 1
          else delete known[cardId(fr)]
          return { known }
        }),
      addWords: (words, source, deck) => {
        let added = 0
        set((s) => {
          const cards = { ...s.cards }
          for (const w of words) {
            const id = cardId(w.fr)
            if (cards[id]) continue
            cards[id] = { id, fr: w.fr, ru: w.ru, ipa: w.ipa, ex: w.ex, exRu: w.exRu, emoji: w.emoji, note: w.note, deck, source, card: createEmptyCard(new Date()) }
            added++
          }
          return { cards }
        })
        return added
      },
      updateCard: (id, patch) => set((s) => (s.cards[id] ? { cards: { ...s.cards, [id]: { ...s.cards[id], ...patch } } } : {})),
      addDeck: (name) => {
        const id = `deck:${Date.now().toString(36)}`
        const tones = ['green', 'pink', 'sky', 'peach', 'lilac', 'lime']
        set((s) => ({ decks: { ...s.decks, [id]: { name: name.trim(), tone: tones[Object.keys(s.decks).length % tones.length] } } }))
        return id
      },
      removeDeck: (id) =>
        set((s) => {
          const decks = { ...s.decks }
          delete decks[id]
          const cards = Object.fromEntries(Object.entries(s.cards).map(([k, c]) => [k, c.deck === id ? { ...c, deck: undefined, source: 'me' } : c]))
          return { decks, cards }
        }),
      review: (id, grade) =>
        set((s) => {
          const c = s.cards[id]
          if (!c) return {}
          const card = reviveCard(c.card)
          const next = scheduler.next(card, new Date(), grade).card
          const d = day(s)
          const xpGain = grade === Rating.Again ? 1 : 3
          return {
            cards: { ...s.cards, [id]: { ...c, card: next } },
            xp: s.xp + xpGain,
            days: { ...s.days, [today()]: { ...d, reviews: d.reviews + 1, xp: d.xp + xpGain } },
          }
        }),
      removeCard: (id) =>
        set((s) => {
          const cards = { ...s.cards }
          delete cards[id]
          return { cards }
        }),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      importState: (json) => {
        const data = JSON.parse(json)
        set({ ...initial, ...(data.state ?? data) })
      },
      reset: () => set({ ...initial }),
    }),
    {
      name: 'francais-v1',
      version: 6,
      migrate: (old, from) => {
        const o = old as Record<string, unknown> & { settings?: Record<string, unknown> }
        return { ...initial, ...o, progress: (o.progress as object) ?? {}, decks: (o.decks as object) ?? {}, settings: { ...initial.settings, ...(o.settings ?? {}), ...(from < 4 && o.settings?.engine !== 'google' ? { engine: 'system' } : {}) } } as unknown as S
      },
    },
  ),
)

/** В какой колоде лежит карточка */
export function deckOf(c: StoredCard): string {
  if (c.deck) return c.deck
  if (c.source.startsWith('set:') || c.source === 'freq') return c.source
  return c.source === 'me' ? 'me' : 'lessons'
}

export function reviveCard(c: Card): Card {
  return { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined }
}

export function previewIntervals(c: Card) {
  const rec = scheduler.repeat(reviveCard(c), new Date())
  const fmt = (d: Date) => {
    const m = Math.round((d.getTime() - Date.now()) / 60000)
    if (m < 60) return `${Math.max(1, m)} мин`
    const h = Math.round(m / 60)
    if (h < 24) return `${h} ч`
    const dd = Math.round(h / 24)
    if (dd < 31) return `${dd} дн`
    return `${Math.round(dd / 30)} мес`
  }
  return {
    [Rating.Again]: fmt(rec[Rating.Again].card.due),
    [Rating.Hard]: fmt(rec[Rating.Hard].card.due),
    [Rating.Good]: fmt(rec[Rating.Good].card.due),
    [Rating.Easy]: fmt(rec[Rating.Easy].card.due),
  }
}

export function dueCards(cards: Record<string, StoredCard>, newLimit: number, newDoneToday: number) {
  const now = Date.now()
  const all = Object.values(cards)
  const due = all.filter((c) => c.card.state !== State.New && new Date(c.card.due).getTime() <= now)
  const fresh = all.filter((c) => c.card.state === State.New).slice(0, Math.max(0, newLimit - newDoneToday))
  return [...due.sort((a, b) => +new Date(a.card.due) - +new Date(b.card.due)), ...fresh]
}

export function newLearnedToday(cards: Record<string, StoredCard>) {
  const t = today()
  return Object.values(cards).filter((c) => {
    if (c.card.state === State.New || !c.card.last_review) return false
    const lr = new Date(c.card.last_review)
    const key = `${lr.getFullYear()}-${String(lr.getMonth() + 1).padStart(2, '0')}-${String(lr.getDate()).padStart(2, '0')}`
    return key === t && c.card.reps === 1
  }).length
}

export function streak(days: Record<string, DayLog>) {
  let n = 0
  const d = new Date()
  const key = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
  if (!(days[key(d)]?.xp > 0)) d.setDate(d.getDate() - 1)
  while (days[key(d)]?.xp > 0) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export { Rating, State }
