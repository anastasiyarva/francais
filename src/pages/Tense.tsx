import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Axis, TenseTable } from '../components/Conj'
import { SpeakBtn } from '../components/Audio'
import { FrText } from '../components/Fr'
import { Md } from '../components/Md'
import { allTenses, recipe, tenseNames, useConj, verbPath, type TenseId, type VerbData } from '../lib/conj'
import { lessonOf } from '../data/tenses'
import { conjExercises } from '../lib/gen'
import { shuffle } from '../lib/text'
import { useStore } from '../lib/store'
import type { Exercise } from '../data/types'
import { Drill, LoadNote } from './Verbs'

const Ex = ({ fr, ru }: { fr: string; ru: string }) => (
  <div className="example">
    <SpeakBtn text={fr} small />
    <span className="grow">
      <FrText text={fr} ru={ru} />
      <span className="ru small">{ru}</span>
    </span>
  </div>
)

export function TensePage() {
  const id = useParams().id as TenseId
  const l = lessonOf(id)
  const st = useStore()
  const { db, err } = useConj()
  const [mode, setMode] = useState<'when' | 'form' | 'drill'>('when')
  const [m, setM] = useState(l?.models[0] ?? '')
  const [k, setK] = useState(0)
  const items = useMemo<Exercise[]>(() => {
    if (!l || !db) return []
    const quiz = shuffle(l.quiz).map((q): Exercise => ({ type: 'fill', sentence: q.s, ru: q.ru, answer: q.a, options: q.o, explain: q.why }))
    const vs = shuffle(l.models.map((x) => db.get(x)).filter((x): x is VerbData => !!x))
    return id === 'ps' ? quiz : [...quiz, ...conjExercises(vs, [id], 8)]
  }, [l, db, k])
  if (!l)
    return (
      <div className="page">
        <Link to="/verbes" className="back">‹ Глаголы и времена</Link>
        <p>Такого времени нет.</p>
      </div>
    )
  const n = tenseNames[id]
  const i = allTenses.indexOf(id)
  const next = allTenses[i + 1]
  const v = db?.get(m)
  return (
    <div className="page">
      <Link to="/verbes" className="back">
        ‹ Глаголы и времена
      </Link>
      <header className="page-head">
        <p className="eyebrow">
          Время {i + 1} из {allTenses.length}: {n.ru}
        </p>
        <h1 lang="fr">{n.fr}</h1>
        <p className="lead">{l.lead}</p>
        <div className="steps">
          {([['when', 'Когда'], ['form', 'Как собрать'], ['drill', 'Тренировка']] as const).map(([x, t], j) => (
            <button key={x} className={`step ${mode === x ? 'on' : ''}`} onClick={() => setMode(x)}>
              <span>{j + 1}</span> {t}
            </button>
          ))}
        </div>
      </header>

      {mode === 'when' && (
        <>
          <section className="card">
            <Axis of={l.axis} label={`${n.ru} на оси времени`} />
            <div className="ax-cap small muted" aria-hidden>
              <span>раньше</span>
              <span>сейчас</span>
              <span>потом</span>
            </div>
            <ol className="wh">
              {l.when.map((w) => (
                <li key={w.t}>
                  <h3>{w.t}</h3>
                  <Ex {...w.ex} />
                </li>
              ))}
            </ol>
          </section>
          <section className="card">
            <h2>Слова-подсказки</h2>
            <p className="muted small">Видишь такое слово, скорее всего нужно {n.fr}.</p>
            <div className="chips mt-s">
              {l.markers.map((x) => (
                <span key={x.fr} className="chip static">
                  <b className="fr" lang="fr">{x.fr}</b> <span className="muted">{x.ru}</span>
                </span>
              ))}
            </div>
          </section>
          {l.versus && (
            <section className="card g-sky">
              <h2>
                {n.fr} или {tenseNames[l.versus.id].fr}?
              </h2>
              <p>{l.versus.text}</p>
              <div className="vs">
                <b lang="fr">{n.fr}</b>
                <b lang="fr">{tenseNames[l.versus.id].fr}</b>
                {l.versus.pairs.flatMap((x) => [<Ex key={x.a.fr} {...x.a} />, <Ex key={x.b.fr} {...x.b} />])}
              </div>
              <Link className="btn sm" to={`/temps/${l.versus.id}`}>
                Открыть {tenseNames[l.versus.id].fr}
              </Link>
            </section>
          )}
          <section className="card">
            <h2>Где обычно ошибаются</h2>
            <ul className="traps">
              {l.trap.map((x) => (
                <li key={x.bad}>
                  <span className="tr-bad" lang="fr">
                    <span className="sr">Неправильно: </span>
                    {x.bad}
                  </span>
                  <span className="tr-good">
                    <span className="sr">Правильно: </span>
                    <FrText text={x.good} tr={false} />
                    <SpeakBtn text={x.good} small />
                  </span>
                  <span className="small">{x.why}</span>
                </li>
              ))}
            </ul>
          </section>
          <div className="next-row">
            <button className="btn primary big" onClick={() => (setMode('form'), window.scrollTo({ top: 0 }))}>
              Дальше: как собрать
            </button>
          </div>
        </>
      )}

      {mode === 'form' && (
        <>
          <section className="card">
            <div className="bricks formula-big">
              {l.formula.map((f, j) => (
                <span key={f} className={`brick ${['r-verb', 'r-aux', 'r-comp'][j]}`}>
                  <b>{f}</b>
                </span>
              ))}
            </div>
            <div className="pick-o mt" role="group" aria-label="Глагол для примера">
              {l.models.map((x) => (
                <button key={x} type="button" lang="fr" className={m === x ? 'on' : ''} aria-pressed={m === x} onClick={() => setM(x)}>
                  {x}
                </button>
              ))}
            </div>
            {v ? (
              <>
                <div className="tip">
                  <Md text={recipe(v, id)} />
                </div>
                <TenseTable v={v} t={id} />
                <Link className="btn sm mt-s" to={`${verbPath(v.inf)}?t=${id}`}>
                  Все времена глагола {v.inf}
                </Link>
              </>
            ) : (
              <LoadNote err={err} />
            )}
          </section>
          {l.special && (
            <section className="card">
              <h2>{l.special.title}</h2>
              <ul className="sp-list">
                {l.special.rows.map(([a, b, c]) => (
                  <li key={a}>
                    <Link to={`${verbPath(a)}?t=${id}`} className="linkish" lang="fr">
                      {a}
                    </Link>
                    <FrText text={b} ru={c} />
                    <span className="muted small">{c}</span>
                    <SpeakBtn text={b} small />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="next-row">
            <button className="btn primary big" onClick={() => (setMode('drill'), window.scrollTo({ top: 0 }))}>
              К тренировке
            </button>
          </div>
        </>
      )}

      {mode === 'drill' && (
        <div className="card">
          {items.length ? (
            <Drill key={k} items={items} title={n.fr} onAgain={() => setK((x) => x + 1)} onExit={() => setMode('form')} onFinish={(s) => st.completeItem(`temps:${id}`, s, 40)} />
          ) : (
            <LoadNote err={err} />
          )}
        </div>
      )}

      {mode !== 'drill' && next && (
        <p className="center">
          <Link className="linkish" to={`/temps/${next}`}>
            Следующее время: {tenseNames[next].fr}
          </Link>
        </p>
      )}
    </div>
  )
}
