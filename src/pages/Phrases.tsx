import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { allowedTenses, build, phraseSteps, randomSpec, subjects, sverbs, verbOf, type Spec, type Tense } from '../lib/sentences'
import { phraseExercises, specs } from '../lib/gen'
import { useStore } from '../lib/store'
import { speak } from '../lib/speech'
import { SpeakBtn, SpeechCheck } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Formula, Parse } from '../components/Sentence'
import { Tr, AddBtn } from '../components/Fr'
import { Md } from '../components/Md'

const TENSE_RU: Record<Tense, string> = { present: 'сейчас', pc: 'в прошлом', fp: 'в планах' }
type Mode = 'yes' | 'no' | 'q'

/** Живой конструктор: меняешь один кирпичик и видишь, как перестраивается вся фраза */
function Sandbox() {
  const [sp, setSp] = useState<Spec>({ s: 'je', v: 'boire', c: 0, t: 'present' })
  const v = verbOf(sp.v)
  const b = build(sp)
  const mode: Mode = sp.q ? 'q' : sp.neg ? 'no' : 'yes'
  const upd = (p: Partial<Spec>) => {
    const n = { ...sp, ...p }
    const nv = verbOf(n.v)
    if (!allowedTenses(nv).includes(n.t)) n.t = 'present'
    if (n.c >= nv.comps.length) n.c = 0
    setSp(n)
    speak(build(n).fr)
  }
  return (
    <section className="card sandbox">
      <div className="row between wrap gap">
        <div>
          <h2>Живой конструктор</h2>
          <p className="muted small">Меняй что угодно и смотри, как перестраивается вся фраза. Ошибиться здесь нельзя.</p>
        </div>
        <button type="button" className="btn ghost sm" onClick={() => upd(randomSpec(phraseSteps[8]))}>
          Удиви меня
        </button>
      </div>

      <div className="sb-out">
        <p className="sb-ru">{b.ru}</p>
        <Parse key={b.fr} spec={sp} />
        <div className="row gap-s center">
          <AddBtn word={b.fr} ru={b.ru} source="me" label />
        </div>
      </div>

      <div className="sb-ctl">
        <Pick label="Кто" value={sp.s} opts={subjects.map((s) => ({ id: s.id, a: s.fr, b: s.id === 'elles' ? 'они (ж)' : s.ru }))} on={(s) => upd({ s })} fr />
        <Pick label="Что делает" value={sp.v} opts={sverbs.map((x) => ({ id: x.inf, a: x.inf, b: x.ru.inf }))} on={(x) => upd({ v: x })} fr />
        <Pick label="Дополнение" value={String(sp.c)} opts={v.comps.map((c, i) => ({ id: String(i), a: c.fr, b: c.ru }))} on={(c) => upd({ c: Number(c) })} fr />
        <Pick label="Когда" value={sp.t} opts={allowedTenses(v).map((t) => ({ id: t, a: TENSE_RU[t] }))} on={(t) => upd({ t: t as Tense })} />
        <Pick label="Как" value={mode} opts={[{ id: 'yes', a: 'утверждаю' }, { id: 'no', a: 'отрицаю' }, { id: 'q', a: 'спрашиваю' }]} on={(m) => upd({ neg: m === 'no', q: m === 'q' })} />
      </div>
    </section>
  )
}

function Pick({ label, value, opts, on, fr }: { label: string; value: string; opts: { id: string; a: string; b?: string }[]; on: (id: string) => void; fr?: boolean }) {
  return (
    <div className="pick" role="group" aria-label={label}>
      <span className="pick-l">{label}</span>
      <div className="pick-o">
        {opts.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => on(o.id)}>
            <span lang={fr ? 'fr' : undefined}>{o.a}</span>
            {o.b && <small>{o.b}</small>}
          </button>
        ))}
      </div>
    </div>
  )
}

export function PhrasesHome() {
  const progress = useStore((s) => s.progress)
  const next = phraseSteps.find((x) => !progress[x.id])
  return (
    <div className="page">
      <header className="page-head">
        <h1>Строю предложения</h1>
        <p className="lead">Девять правил, из которых складывается почти любая простая фраза. Каждое: схема, примеры, потом строишь сама.</p>
      </header>
      <Sandbox />
      <div className="fold-grid">
        {phraseSteps.map((x) => {
          const p = progress[x.id]
          return (
            <Link key={x.id} to={`/phrases/${x.id}`} className={`folder ${p ? 'done' : ''} ${next?.id === x.id ? 'current' : ''}`}>
              <span className="folder-tab">
                {x.n}. {p ? `${Math.round(p.score * 100)}%` : next?.id === x.id ? 'дальше' : 'правило'}
              </span>
              <h3>{x.title}</h3>
              <Formula parts={x.formula} />
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function PhraseStepPage() {
  const { id } = useParams()
  const x = phraseSteps.find((s) => s.id === id)
  const st = useStore()
  const [mode, setMode] = useState<'learn' | 'drill' | 'own'>('learn')
  const [k, setK] = useState(0)
  const [done, setDone] = useState(false)
  const demo = useMemo(() => (x ? specs(x, 3) : []), [x])
  const ex = useMemo(() => (x ? phraseExercises(x) : []), [x, k])
  if (!x) return <div className="page">Такого правила нет. <Link to="/phrases">Все правила</Link></div>
  const next = phraseSteps[x.n]
  return (
    <div className="page">
      <Link to="/phrases" className="back">
        ‹ Все правила
      </Link>
      <header className="page-head">
        <p className="eyebrow">Правило {x.n} из {phraseSteps.length}</p>
        <h1>{x.title}</h1>
        <div className="steps">
          <button className={`step ${mode === 'learn' ? 'on' : ''}`} onClick={() => setMode('learn')}>
            <span>1</span> Понять
          </button>
          <button className={`step ${mode === 'drill' ? 'on' : ''}`} onClick={() => setMode('drill')}>
            <span>2</span> Построить
          </button>
          <button className={`step ${mode === 'own' ? 'on' : ''}`} onClick={() => setMode('own')}>
            <span>3</span> Сказать про себя
          </button>
        </div>
      </header>

      {mode === 'learn' && (
        <>
          <section className="card rule-card">
            <Formula parts={x.formula} />
            <Md text={x.rule} />
            <div className="tip">
              <Md text={x.why} />
            </div>
          </section>
          <h2>Посмотри, как это работает</h2>
          {demo.map((sp, i) => (
            <section key={i} className="card demo">
              <p className="ask">{build(sp).ru}</p>
              <Parse spec={sp} start={build(sp).tokens.findIndex((t) => t.role === (x.onlyNegComp ? 'comp' : x.q ? 'q' : x.neg === true ? 'ne' : sp.t === 'fp' || sp.t === 'pc' ? 'aux' : 'verb'))} />
            </section>
          ))}
          <div className="next-row">
            <button className="btn primary big" onClick={() => setMode('drill')}>
              Теперь построю сама
            </button>
          </div>
        </>
      )}

      {mode === 'drill' && (
        <div className="card">
          <Runner
            key={k}
            items={ex}
            title={x.title}
            onFinish={(s) => {
              st.completeItem(x.id, s, 50)
              st.markDone('phrases')
              setDone(true)
            }}
          />
          {done && (
            <div className="row gap center wrap">
              <button className="btn ghost" onClick={() => (setDone(false), setK((n) => n + 1))}>
                Еще 12 новых фраз
              </button>
              <button className="btn primary" onClick={() => setMode('own')}>
                Сказать про себя
              </button>
              {next && (
                <Link className="btn ghost" to={`/phrases/${next.id}`}>
                  Правило {next.n}: {next.title}
                </Link>
              )}
            </div>
          )}
        </div>
      )}

      {mode === 'own' && <Own stepN={x.n} next={next} />}
    </div>
  )
}

/** Фразы о себе: выбираешь, что правда, и говоришь вслух. Правда о себе запоминается лучше чужих примеров */
function Own({ stepN, next }: { stepN: number; next?: (typeof phraseSteps)[number] }) {
  const x = phraseSteps[stepN - 1]
  const list = useMemo(() => {
    const st2 = { ...x, subj: x.q ? ['tu', 'vous'] : ['je'] }
    return specs(st2, 5)
  }, [x])
  const [i, setI] = useState(0)
  const [truth, setTruth] = useState<null | boolean>(null)
  const sp = list[i]
  if (!sp)
    return (
      <div className="card center">
        <h2>Пять фраз сказаны</h2>
        <p className="muted">Попробуй вспомнить хотя бы две из них вечером, без подсказок.</p>
        <div className="row gap center wrap">
          <button className="btn ghost" onClick={() => setI(0)}>
            Сначала
          </button>
          {next && (
            <Link className="btn primary" to={`/phrases/${next.id}`}>
              Следующее правило: {next.title}
            </Link>
          )}
        </div>
      </div>
    )
  const canFlip = !sp.q
  const shown: Spec = truth === false && canFlip ? { ...sp, neg: !sp.neg } : sp
  const b = build(shown)
  return (
    <div className="card own">
      <p className="muted small">Фраза {i + 1} из {list.length}</p>
      <p className="ask">{build(sp).ru}</p>
      {!sp.q && truth === null ? (
        <>
          <p>Это правда про тебя?</p>
          <div className="row gap center">
            <button className="btn ghost" onClick={() => setTruth(true)}>
              Да
            </button>
            <button className="btn ghost" onClick={() => setTruth(false)}>
              Нет, не так
            </button>
          </div>
        </>
      ) : (
        <>
          {truth === false && canFlip && <p className="small muted">Тогда скажем как есть: {b.ru}</p>}
          <p className="fr sentence">{b.fr}</p>
          <p><Tr text={b.fr} syll /></p>
          <div className="row gap-s center">
            <SpeakBtn text={b.fr} />
            <SpeakBtn text={b.fr} slow />
            <AddBtn word={b.fr} ru={b.ru} source="me" label />
          </div>
          <SpeechCheck key={b.fr} text={b.fr} />
          <button className="btn primary wide" onClick={() => (setI(i + 1), setTruth(null))}>
            Дальше
          </button>
        </>
      )}
    </div>
  )
}
