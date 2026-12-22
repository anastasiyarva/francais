import { Tr } from '../components/Fr'
import { useMemo, useState } from 'react'
import { verbs, pronouns, pronounsRu, fullForm, type Verb } from '../data/verbs'
import { useStore } from '../lib/store'
import { verbExercises } from '../lib/gen'
import { speak } from '../lib/speech'
import { NativeLinks, SpeakBtn } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Gear } from '../components/Shapes'

// Тренажер окончаний: retrieval practice (вспоминание, а не перечитывание), чередование глаголов (interleaving),
// устные паттерн-дриллы как в Pimsleur.
export default function Verbs() {
  const st = useStore()
  const [sel, setSel] = useState<string[]>(['être', 'avoir', 'parler'])
  const [open, setOpen] = useState<Verb | null>(verbs[0])
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(false)
  const chosen = verbs.filter((v) => sel.includes(v.inf))
  const ex = useMemo(() => (run ? verbExercises(chosen, 18) : []), [run])
  const toggle = (inf: string) => setSel((s) => (s.includes(inf) ? s.filter((x) => x !== inf) : [...s, inf]))

  if (run)
    return (
      <div className="page">
        <button className="back" onClick={() => setRun(0)}>
          ‹ Глаголы
        </button>
        <div className="card">
          <Runner
            key={run}
            items={ex}
            title={`Спряжения: ${chosen.map((v) => v.inf).join(', ')}`}
            onFinish={(score) => {
              chosen.forEach((v) => st.completeItem(`verb:${v.inf}`, score, 10))
              st.markDone('verbs')
              setDone(true)
            }}
          />
          {done && (
            <div className="row center gap">
              <button
                className="btn primary"
                onClick={() => {
                  setDone(false)
                  setRun((r) => r + 1)
                }}
              >
                Еще серия
              </button>
              <button className="btn ghost" onClick={() => setRun(0)}>
                Выбрать другие
              </button>
            </div>
          )}
        </div>
      </div>
    )

  return (
    <div className="page">
      <header className="page-head row between wrap gap">
        <div>
          <p className="eyebrow">Conjugaison</p>
          <h1>Спряжения</h1>
          <p className="lead">Окончания запоминаются, когда их вспоминаешь, а не перечитываешь. Выбери 2–4 глагола, тренажер их перемешает: письменно, выбором и вслух.</p>
        </div>
        <Gear size={90} spin />
      </header>

      <div className="card">
        <h2>Главное правило</h2>
        <div className="table-wrap">
          <table className="endings">
            <thead>
              <tr>
                <th></th>
                <th>-er (parler)</th>
                <th>Слышно?</th>
              </tr>
            </thead>
            <tbody>
              {pronouns.map((p, i) => (
                <tr key={p} onClick={() => speak(fullForm(verbs[2], i))}>
                  <td>{p}</td>
                  <td className="fr">
                    parl<b className="end">{['e', 'es', 'e', 'ons', 'ez', 'ent'][i]}</b>
                  </td>
                  <td>{i === 3 || i === 4 ? '✓ да' : 'нет, звучит [paʁl]'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">4 формы из 6 звучат одинаково. Значит, на слух нужно запомнить только 3 варианта: [paʁl], [paʁlɔ̃], [paʁle].</p>
      </div>

      <div className="card">
        <div className="row between wrap gap">
          <h2>Выбери глаголы ({sel.length})</h2>
          <button className="btn primary big" disabled={!sel.length} onClick={() => setRun(1)}>
            Тренировать
          </button>
        </div>
        <div className="verb-grid">
          {verbs.map((v) => {
            const p = st.progress[`verb:${v.inf}`]
            return (
              <div key={v.inf} className={`verb ${sel.includes(v.inf) ? 'sel' : ''}`}>
                <button className="verb-main" onClick={() => toggle(v.inf)}>
                  <span className="fr">{v.inf}</span>
                  <span className="small muted">{v.ru}</span>
                  {p && <span className="pill good">{Math.round(p.score * 100)}%</span>}
                </button>
                <button className="verb-eye" title="Таблица" onClick={() => setOpen(v)}>
                  ⓘ
                </button>
              </div>
            )
          })}
        </div>
      </div>

      {open && (
        <div className="card">
          <div className="row between wrap gap">
            <h2 className="fr">
              {open.inf} <span className="muted small">{open.ru}</span> <NativeLinks word={open.inf} />
            </h2>
            <button className="btn ghost sm" onClick={async () => {
              for (let i = 0; i < 6; i++) await speak(fullForm(open, i))
            }}>
              ▶ Прослушать все формы
            </button>
          </div>
          {open.tip && <p className="tip">{open.tip}</p>}
          <div className="conj">
            {open.present.map((_f, i) => (
              <div key={i} className="conj-row" onClick={() => speak(fullForm(open, i))}>
                <span className="muted small">{pronounsRu[i]}</span>
                <span className="grow">
                  <span className="fr">{fullForm(open, i)}</span> <Tr text={fullForm(open, i)} />
                </span>
                <SpeakBtn text={fullForm(open, i)} small />
              </div>
            ))}
          </div>
          {open.pc && (
            <p className="small">
              Прошедшее (passé composé): <span className="fr-em">{open.pc}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
