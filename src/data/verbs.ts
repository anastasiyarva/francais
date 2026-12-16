// Тренажер спряжений. Порядок: от самых частых и правильных к неправильным.
export interface Verb {
  inf: string
  ru: string
  group: 'er' | 'ir' | 'irr'
  present: [string, string, string, string, string, string]
  pc?: string // passé composé: форма je
  unit?: number // с какого урока встречается
  tip?: string
}

export const pronouns = ['je', 'tu', 'il / elle', 'nous', 'vous', 'ils / elles'] as const
export const pronounsRu = ['я', 'ты', 'он / она', 'мы', 'вы', 'они']

export const verbs: Verb[] = [
  { inf: 'être', ru: 'быть', group: 'irr', present: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'], pc: "j'ai été", unit: 1, tip: 'Самый важный глагол. Учи как стишок: suis, es, est, sommes, êtes, sont.' },
  { inf: 'avoir', ru: 'иметь', group: 'irr', present: ['ai', 'as', 'a', 'avons', 'avez', 'ont'], pc: "j'ai eu", unit: 3, tip: "j'ai, nous‿avons, ils‿ont (связывание [z])." },
  { inf: 'parler', ru: 'говорить', group: 'er', present: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'], pc: "j'ai parlé", unit: 4, tip: 'Образец для 90% глаголов: -e, -es, -e, -ons, -ez, -ent.' },
  { inf: 'habiter', ru: 'жить', group: 'er', present: ['habite', 'habites', 'habite', 'habitons', 'habitez', 'habitent'], pc: "j'ai habité", unit: 1 },
  { inf: 'aimer', ru: 'любить', group: 'er', present: ['aime', 'aimes', 'aime', 'aimons', 'aimez', 'aiment'], pc: "j'ai aimé", unit: 4 },
  { inf: 'travailler', ru: 'работать', group: 'er', present: ['travaille', 'travailles', 'travaille', 'travaillons', 'travaillez', 'travaillent'], pc: "j'ai travaillé", unit: 1 },
  { inf: "s'appeler", ru: 'называться', group: 'er', present: ["m'appelle", "t'appelles", "s'appelle", 'nous appelons', 'vous appelez', "s'appellent"], unit: 1, tip: 'Двойная ll там, где окончание не слышно.' },
  { inf: 'regarder', ru: 'смотреть', group: 'er', present: ['regarde', 'regardes', 'regarde', 'regardons', 'regardez', 'regardent'], pc: "j'ai regardé", unit: 5 },
  { inf: 'manger', ru: 'есть', group: 'er', present: ['mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent'], pc: "j'ai mangé", unit: 7, tip: 'nous mangEons: e сохраняет звук [ʒ].' },
  { inf: 'préférer', ru: 'предпочитать', group: 'er', present: ['préfère', 'préfères', 'préfère', 'préférons', 'préférez', 'préfèrent'], pc: "j'ai préféré", unit: 5, tip: 'é → è там, где окончание не слышно.' },
  { inf: 'acheter', ru: 'покупать', group: 'er', present: ['achète', 'achètes', 'achète', 'achetons', 'achetez', 'achètent'], pc: "j'ai acheté", unit: 12 },
  { inf: 'aller', ru: 'идти', group: 'irr', present: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'], pc: 'je suis allé(e)', unit: 6, tip: 'Неправильный, хотя на -er! Passé composé с être.' },
  { inf: 'faire', ru: 'делать', group: 'irr', present: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'], pc: "j'ai fait", unit: 8, tip: 'vous faites (не «faisez»!), nous faisons [fəzɔ̃].' },
  { inf: 'prendre', ru: 'брать', group: 'irr', present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'], pc: "j'ai pris", unit: 7, tip: 'ils prennent: двойная n.' },
  { inf: 'vouloir', ru: 'хотеть', group: 'irr', present: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'], pc: "j'ai voulu", unit: 9 },
  { inf: 'pouvoir', ru: 'мочь', group: 'irr', present: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'], pc: "j'ai pu", unit: 9 },
  { inf: 'venir', ru: 'приходить', group: 'irr', present: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'], pc: 'je suis venu(e)', unit: 12 },
  { inf: 'finir', ru: 'заканчивать', group: 'ir', present: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'], pc: "j'ai fini", unit: 8, tip: '2-я группа: -is, -is, -it, -issons, -issez, -issent.' },
  { inf: 'dormir', ru: 'спать', group: 'irr', present: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'], pc: "j'ai dormi", unit: 10 },
  { inf: 'lire', ru: 'читать', group: 'irr', present: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'], pc: "j'ai lu", unit: 10 },
  { inf: 'boire', ru: 'пить', group: 'irr', present: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'], pc: "j'ai bu", unit: 10 },
  { inf: 'voir', ru: 'видеть', group: 'irr', present: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'], pc: "j'ai vu", unit: 10 },
  { inf: 'savoir', ru: 'знать', group: 'irr', present: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'], pc: "j'ai su", unit: 12 },
  { inf: 'partir', ru: 'уезжать', group: 'irr', present: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'], pc: 'je suis parti(e)', unit: 11 },
  { inf: 'écrire', ru: 'писать', group: 'irr', present: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'], pc: "j'ai écrit", unit: 10 },
  { inf: 'dire', ru: 'говорить, сказать', group: 'irr', present: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'], pc: "j'ai dit", unit: 12, tip: 'vous dites, как vous faites и vous êtes.' },
]

// Полная фраза для озвучки
export function fullForm(v: Verb, i: number) {
  const form = v.present[i]
  if (v.inf.startsWith("s'")) {
    const p = ['je', 'tu', 'il', '', '', 'ils'][i]
    return p ? `${p} ${form}` : form
  }
  const p = ['je', 'tu', 'il', 'nous', 'vous', 'ils'][i]
  if (i === 0 && /^[aeéèêiouh]/i.test(form)) return `j'${form}`
  return `${p} ${form}`
}
