import type { Level, Unit } from './types'
import { unitsA1a } from './units-a1a'
import { unitsA1b } from './units-a1b'
import { unitsA2 } from './units-a2'

export const units: Unit[] = [...unitsA1a, ...unitsA1b, ...unitsA2]

export const unitById = (id: string) => units.find((u) => u.id === id)

export const levels: { level: Level; name: string; desc: string; planned?: string[] }[] = [
  { level: 'A1', name: 'Découverte', desc: 'Выживание: знакомство, числа, город, еда, распорядок, прошедшее и ближайшее будущее.' },
  { level: 'A2', name: 'Survie', desc: 'Повседневная жизнь: жилье, воспоминания, здоровье, работа, будущее, досуг.' },
  {
    level: 'B1',
    name: 'Seuil',
    desc: 'Самостоятельность: выражать мнение, рассказывать истории, понимать новости.',
    planned: ['Subjonctif présent', 'Conditionnel и гипотезы', 'Plus-que-parfait', 'Сложные относительные (dont, où, lequel)', 'Косвенная речь', 'Gérondif', 'Пассивный залог', 'Медиа и новости'],
  },
  {
    level: 'B2',
    name: 'Avancé',
    desc: 'Свобода: аргументация, работа, сложные тексты, литература в оригинале.',
    planned: ['Subjonctif passé', 'Conditionnel passé', 'Concordance des temps', 'Логические связки (bien que, pourvu que…)', 'Passé simple для чтения', 'Номинализация', 'Деловое письмо', 'DELF B2: эссе и дебаты'],
  },
]

export const method = [
  { book: 'Édito / Alter Ego+ (Didier, Hachette)', role: 'Порядок тем и коммуникативные цели каждого урока, как на курсах Alliance Française.' },
  { book: 'Grammaire progressive du français (CLE International)', role: 'Объяснение грамматики маленькими шагами: правило, таблица, примеры, упражнения.' },
  { book: 'Assimil «Le nouveau français sans peine»', role: 'Живые диалоги с переводом, слушание и повтор вслух (shadowing) каждой реплики.' },
  { book: 'Phonétique progressive du français (CLE)', role: 'Звуки по одному, минимальные пары, ритм и интонация с самого начала.' },
  { book: 'Fluent Forever, Gabriel Wyner', role: 'Сначала звуки, потом слова. Интервальное повторение, личные примеры, IPA.' },
  { book: 'Алгоритм FSRS (как в Anki)', role: 'Современный планировщик повторений: показывает слово ровно тогда, когда ты начинаешь его забывать.' },
]
