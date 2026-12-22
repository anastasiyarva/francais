export type Level = 'A1' | 'A2' | 'B1' | 'B2'

export interface Word {
  fr: string
  ru: string
  ipa?: string
  ex?: string // пример во фр.
  exRu?: string
}

export interface DialogueLine {
  who: string
  fr: string
  ru: string
}

export interface GrammarBlock {
  title: string
  // Простой markdown-лайт: абзацы, **жирный**, списки "- "
  body: string
  table?: { head: string[]; rows: string[][] }
  examples?: { fr: string; ru: string }[]
  source?: string
}

import type { Spec } from '../lib/sentences'

export type Exercise =
  | { type: 'build'; spec: Spec }
  | { type: 'say'; spec: Spec }
  | { type: 'transform'; spec: Spec; from: Spec; task: string }
  | { type: 'spot'; spec: Spec }
  | { type: 'choice'; prompt: string; audio?: string; options: string[]; answer: string; explain?: string }
  | { type: 'listen'; audio: string; options: string[]; answer: string; explain?: string }
  | { type: 'type'; prompt: string; answer: string | string[]; hint?: string; explain?: string }
  | { type: 'fill'; sentence: string; ru?: string; answer: string | string[]; options?: string[]; explain?: string }
  | { type: 'order'; prompt: string; answer: string }
  | { type: 'dictation'; audio: string; ru?: string; hint?: boolean }
  | { type: 'speak'; text: string; ru?: string; hide?: boolean; readFirst?: boolean }
  | { type: 'match'; pairs: [string, string][] }
  | { type: 'minimal'; pair: [string, string]; ipa: [string, string] }
  | { type: 'readpick'; word: string; options: string[]; ru?: string; pattern?: string }
  | { type: 'soundpick'; word: string; pattern: string; options: string[]; answer: string; ru?: string }

export interface Unit {
  id: string
  level: Level
  n: number
  title: string
  titleRu: string
  goals: string[] // коммуникативные цели (как в Édito)
  dialogue: { title: string; scene: string; lines: DialogueLine[] }
  vocab: Word[]
  grammar: GrammarBlock[]
  exercises: Exercise[]
  culture?: string
}

export interface Phoneme {
  id: string
  group: 'base' | 'voyelles' | 'nasales' | 'semi' | 'consonnes' | 'liaison'
  title: string
  ipa: string
  spellings: string[]
  how: string
  ruHint: string
  words: { fr: string; ipa: string; ru: string }[]
  pairs?: { a: string; b: string; ipaA: string; ipaB: string }[]
  sentence?: { fr: string; ru: string }
}

export interface Reading {
  id: string
  level: Level
  title: string
  topic: string
  paragraphs: { fr: string; ru: string }[]
  glossary: Word[]
  questions: { q: string; options: string[]; answer: string }[]
}
