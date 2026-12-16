import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { dictationSession, speakingSession } from '../lib/gen'
import { Runner } from '../components/Exercises'
import { Poly, Star } from '../components/Shapes'
import { units } from '../data/curriculum'
import type { Exercise } from '../data/types'
import { shuffle } from '../lib/text'

type Kind = 'dictee' | 'oral' | 'mix'

export default function Practice() {
  const st = useStore()
  const done = Object.keys(st.units).filter((k) => st.units[k].score > 0)
  const [kind, setKind] = useState<Kind | null>(null)
  const [k, setK] = useState(0)
  const items = useMemo<Exercise[]>(() => {
    if (kind === 'dictee') return dictationSession(done, 10)
    if (kind === 'oral') return speakingSession(done, 8)
    if (kind === 'mix') {
      const pool = units.filter((u) => done.includes(u.id))
      const src = pool.length ? pool : units.slice(0, 2)
      return shuffle(src.flatMap((u) => u.exercises)).slice(0, 15)
    }
    return []
  }, [kind, k])

  if (kind)
    return (
      <div className="page">
        <button className="back" onClick={() => setKind(null)}>
          ‹ Практика
        </button>
        <div className="card">
          <Runner key={k} items={items} title={kind === 'dictee' ? 'Dictée' : kind === 'oral' ? 'Expression orale' : 'Révision grammaire'} onFinish={() => st.markDone('practice')} />
          <div className="row center gap">
            <button className="btn ghost" onClick={() => setK((x) => x + 1)}>
              Новая серия
            </button>
          </div>
        </div>
      </div>
    )

  const cards: { k: Kind; title: string; sub: string; c: string }[] = [
    { k: 'dictee', title: 'Диктант', sub: '10 фраз из пройденных уроков и текстов. Слушаешь, пишешь, видишь ошибки по словам.', c: 'var(--blue)' },
    { k: 'oral', title: 'Говорение (shadowing)', sub: 'Слушай фразу, повторяй вслух, распознавание речи покажет, какие слова звучат правильно.', c: 'var(--red)' },
    { k: 'mix', title: 'Грамматика вперемешку', sub: '15 случайных упражнений из всех пройденных уроков: интервальная практика правил.', c: 'var(--green)' },
  ]
  return (
    <div className="page">
      <header className="page-head row between wrap gap">
        <div>
          <p className="eyebrow">Pratique</p>
          <h1>Практика</h1>
          <p className="lead">Каждый день: немного диктанта и немного говорения. Банк фраз растет вместе с пройденными уроками.</p>
        </div>
        <div className="row">
          <Poly size={70} spin />
          <Star size={60} spin />
        </div>
      </header>
      <div className="plan">
        {cards.map((c, i) => (
          <button key={c.k} className="plan-card" style={{ ['--c' as string]: c.c }} onClick={() => setKind(c.k)}>
            <div className="plan-body">
              <h3>{c.title}</h3>
              <p className="muted">{c.sub}</p>
            </div>
            <span className="plan-n">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      <p className="muted small">Подсказка: в диктанте сначала слушай на обычной скорости, потом медленно. Ошибки вернутся в конце серии.</p>
    </div>
  )
}
