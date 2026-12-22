import { AddBtn, FrText, Tr } from '../components/Fr'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { unitById, units } from '../data/curriculum'
import { useStore } from '../lib/store'
import { unitExercises } from '../lib/gen'
import { toast as alertToast } from '../lib/fx'
import { speak, prefetch } from '../lib/speech'
import { MicIcon, NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Md } from '../components/Md'
import { ShapeN } from '../components/Shapes'

const steps = ['Диалог', 'Слова', 'Грамматика', 'Упражнения']

export default function UnitPage() {
  const { id } = useParams()
  const u = unitById(id!)
  const st = useStore()
  const saved = u ? st.units[u.id] : undefined
  const [step, setStep] = useState(0)
  const [showRu, setShowRu] = useState(true)
  const [shadow, setShadow] = useState<number | null>(null)
  const [playing, setPlaying] = useState(-1)
  const [runKey, setRunKey] = useState(0)
  const [finished, setFinished] = useState(false)
  const exercises = useMemo(() => (u ? unitExercises(u) : []), [u, runKey])
  useEffect(() => {
    if (!u) return
    if (step === 0) prefetch(u.dialogue.lines.map((l) => l.fr))
    if (step === 1) prefetch(u.vocab.map((w) => w.fr))
    if (step === 2) prefetch(u.grammar.flatMap((g) => (g.examples ?? []).map((e) => e.fr)))
  }, [u, step])
  if (!u) return <div className="page">Урок не найден</div>
  const nextU = units[units.indexOf(u) + 1]

  const go = (n: number) => {
    setStep(n)
    st.setUnitStep(u.id, n)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const playAll = async () => {
    for (let i = 0; i < u.dialogue.lines.length; i++) {
      setPlaying(i)
      await speak(u.dialogue.lines[i].fr)
      await new Promise((r) => setTimeout(r, 350))
    }
    setPlaying(-1)
  }

  return (
    <div className="page unit">
      <header className="unit-head">
        <Link to="/carte" className="back">
          ‹ Карта
        </Link>
        <div className="row gap">
          <ShapeN n={u.n} size={72} spin />
          <div>
            <p className="eyebrow">
              {u.level} · Урок {u.n}
            </p>
            <h1>{u.title}</h1>
            <p className="lead">{u.titleRu}</p>
          </div>
        </div>
        <ul className="goals">
          {u.goals.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <div className="steps">
          {steps.map((s, i) => (
            <button key={s} className={`step ${i === step ? 'on' : ''} ${(saved?.step ?? 0) > i || saved?.score ? 'seen' : ''}`} onClick={() => go(i)}>
              <span>{i + 1}</span> {s}
            </button>
          ))}
        </div>
      </header>

      {step === 0 && (
        <section>
          <div className="card">
            <div className="row between wrap gap">
              <div>
                <h2 className="fr">{u.dialogue.title}</h2>
                <p className="muted">{u.dialogue.scene}</p>
              </div>
              <div className="row gap">
                <button className="btn primary" onClick={playAll}>
                  ▶ Весь диалог
                </button>
                <button className="btn ghost" onClick={() => setShowRu((x) => !x)}>
                  {showRu ? 'Скрыть перевод' : 'Перевод'}
                </button>
              </div>
            </div>
            <p className="tip">Метод Assimil: 1) послушай весь диалог 2) прочитай с переводом 3) повтори каждую реплику вслух (shadowing) 4) прослушай без текста.</p>
            <div className="dialogue">
              {u.dialogue.lines.map((l, i) => (
                <div key={i} className={`line ${playing === i ? 'playing' : ''} ${l.who === 'Anastasiya' ? 'me' : ''}`}>
                  <div className="who">{l.who}</div>
                  <div className="bubble">
                    <div className="row gap-s top">
                      <p className="grow">
                        <FrText text={l.fr} ru={l.ru} />
                      </p>
                      <SpeakBtn text={l.fr} small />
                      <SpeakBtn text={l.fr} small slow />
                      <button className="speak sm" title="Повторить вслух" onClick={() => setShadow(shadow === i ? null : i)}>
                        <MicIcon />
                      </button>
                    </div>
                    {showRu && <p className="ru">{l.ru}</p>}
                    {shadow === i && <SpeechCheck text={l.fr} compact />}
                  </div>
                </div>
              ))}
            </div>
          </div>
          {u.culture && (
            <div className="card culture">
              <p className="eyebrow">Культура</p>
              <p>{u.culture}</p>
            </div>
          )}
          <div className="next-row">
            <button className="btn primary big" onClick={() => go(1)}>
              Дальше: слова
            </button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section>
          <div className="card">
            <div className="row between wrap gap">
              <h2>Слова урока</h2>
              <button
                className="btn primary"
                onClick={() => {
                  const n = st.addWords(u.vocab, u.id)
                  alertToast(n ? `Добавлено ${n} слов в повтор` : 'Все слова уже в колоде')
                }}
              >
                + В интервальный повтор
              </button>
            </div>
            <p className="tip">Метод Fluent Forever: сначала послушай слово и посмотри, как оно звучит русскими буквами, потом скажи вслух. Существительные учи вместе с артиклем.</p>
            <div className="vocab">
              {u.vocab.map((w) => (
                <div key={w.fr} className="vcard" onClick={() => speak(w.fr)}>
                  <div className="row between top">
                    <div>
                      <p className="fr">{w.fr}</p>
                      <Tr text={w.fr} syll />
                    </div>
                    <span className="row gap-s">
                      <SpeakBtn text={w.fr} small />
                      <AddBtn word={w.fr} ru={w.ru} ex={w.ex} exRu={w.exRu} source={u.id} />
                    </span>
                  </div>
                  <p className="ru">{w.ru}</p>
                  <NativeLinks word={w.fr} />
                  {w.ex && (
                    <p className="small">
                      <span className="fr-em">{w.ex}</span> <span className="muted">{w.exRu}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="next-row">
            <button
              className="btn primary big"
              onClick={() => {
                st.addWords(u.vocab, u.id)
                go(2)
              }}
            >
              Дальше: грамматика
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section>
          {u.grammar.map((g) => (
            <div key={g.title} className="card grammar">
              <h2>{g.title}</h2>
              <Md text={g.body} />
              {g.table && (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        {g.table.head.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {g.table.rows.map((r, i) => (
                        <tr key={i} onClick={() => speak(r.filter((c) => !c.startsWith('[')).join(' '))}>
                          {r.map((c, j) => (
                            <td key={j} className={c.startsWith('[') ? 'ipa' : j > 0 ? 'fr' : ''}>
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="small muted">Нажми на строку, чтобы услышать</p>
                </div>
              )}
              {g.examples && (
                <div className="examples">
                  {g.examples.map((e) => (
                    <div key={e.fr} className="example">
                      <SpeakBtn text={e.fr} small />
                      <span className="grow">
                        <FrText text={e.fr} ru={e.ru} />
                        <span className="muted small">{e.ru}</span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {g.source && <p className="source">📖 {g.source}</p>}
            </div>
          ))}
          <div className="next-row">
            <button className="btn primary big" onClick={() => go(3)}>
              Дальше: упражнения
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section>
          <div className="card">
            <Runner
              key={runKey}
              items={exercises}
              title={`${u.title} · упражнения`}
              onFinish={(score) => {
                st.completeUnit(u.id, score)
                st.markDone('lesson')
                st.addWords(u.vocab, u.id)
                setFinished(true)
              }}
            />
            {finished && (
              <div className="row gap center wrap">
                <button
                  className="btn ghost"
                  onClick={() => {
                    setFinished(false)
                    setRunKey((k) => k + 1)
                  }}
                >
                  Пройти еще раз
                </button>
                {nextU && (
                  <Link className="btn primary" to={`/lecon/${nextU.id}`} onClick={() => setStep(0)}>
                    Следующий урок: {nextU.title}
                  </Link>
                )}
                <Link className="btn ghost" to="/mots/revision">
                  Повторить слова
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  )
}

export { toast as alertToast } from '../lib/fx'
