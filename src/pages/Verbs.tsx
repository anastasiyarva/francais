import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AddBtn, Tr } from '../components/Fr'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { Axis, PersonTable, Seg, TenseTable } from '../components/Conj'
import { Runner } from '../components/Exercises'
import { Md } from '../components/Md'
import { agrees, allTenses, anchors, conjugate, personFr, recipe, tenseGroups, tenseNames, useConj, verbPath, type Mode, type TenseId, type VerbData } from '../lib/conj'
import { chooser, lessonOf } from '../data/tenses'
import { conjExercises } from '../lib/gen'
import { useStore } from '../lib/store'
import { speak } from '../lib/speech'
import { stripAccents } from '../lib/text'
import { plural } from './Words'

type Kind = 'top' | 'er' | 'ir' | 'irr' | 'etre' | 'refl'
const KINDS: [Kind, string, (v: VerbData) => boolean][] = [
  ['top', 'Самые частые', () => true],
  ['er', 'На -er', (v) => v.group === 'er'],
  ['ir', 'Как finir', (v) => v.group === 'ir'],
  ['irr', 'Неправильные', (v) => v.group === 'irr'],
  ['etre', 'С être', (v) => v.aux === 'être' && !v.refl],
  ['refl', 'С se', (v) => v.refl],
]

export const LoadNote = ({ err }: { err: boolean }) => <p className="muted">{err ? 'Не получилось загрузить формы. Проверь интернет и обнови страницу.' : 'Загружаю формы'}</p>

/** Какое время взять: два нажатия и ответ с примером */
function Chooser() {
  const [a, setA] = useState(0)
  return (
    <section className="card">
      <h2>Какое время взять?</h2>
      <p className="muted small">Один и тот же хлеб, разные времена. Выбери, о чем говоришь.</p>
      <div className="pick-o mt-s" role="group" aria-label="О чем говоришь">
        {chooser.map((c, i) => (
          <button key={c.q} type="button" className={a === i ? 'on' : ''} aria-pressed={a === i} onClick={() => setA(i)}>
            {c.q}
          </button>
        ))}
      </div>
      <ul className="ch-list">
        {chooser[a].sub.map((x) => (
          <li key={x.id}>
            <span className="ch-q">{x.q}</span>
            <span className="ch-ex">
              <button type="button" className="fr" lang="fr" onClick={() => speak(x.ex.fr)}>
                {x.ex.fr}
              </button>
              <span className="muted small">{x.ex.ru}</span>
            </span>
            <Link to={`/temps/${x.id}`} className="btn sm">
              {tenseNames[x.id].fr}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function VerbsHome() {
  const { db, err } = useConj()
  const st = useStore()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<Kind>('top')
  const [max, setMax] = useState(24)
  const [sel, setSel] = useState<string[]>(['être', 'avoir', 'aller', 'faire'])
  const [ts, setTs] = useState<TenseId[]>(['pres', 'pc'])
  const [pick, setPick] = useState(false)
  const [run, setRun] = useState(0)
  const nq = stripAccents(q.trim().toLowerCase())
  const list = useMemo(() => {
    if (!db) return []
    if (nq) {
      const by = db.find(q)?.v
      const l = db.list.filter((v) => stripAccents(v.inf).includes(nq) || v.ru.toLowerCase().includes(q.trim().toLowerCase()))
      l.sort((a, b) => Number(stripAccents(b.base).startsWith(nq)) - Number(stripAccents(a.base).startsWith(nq)))
      return by ? [by, ...l.filter((v) => v !== by)] : l
    }
    return db.list.filter(KINDS.find((k) => k[0] === kind)![2])
  }, [db, nq, kind])
  const ex = useMemo(() => (run && db ? conjExercises(sel.map((x) => db.get(x)!).filter(Boolean), ts) : []), [run])
  const flip = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x])

  if (run)
    return (
      <div className="page">
        <button className="back" onClick={() => setRun(0)}>
          ‹ Глаголы и времена
        </button>
        <div className="card">
          <Drill key={run} items={ex} title={sel.join(', ')} onAgain={() => setRun((r) => r + 1)} onExit={() => setRun(0)} onFinish={(s) => sel.forEach((x) => st.completeItem(`verb:${x}`, s, 10))} />
        </div>
      </div>
    )

  return (
    <div className="page">
      <header className="page-head">
        <h1>Глаголы и времена</h1>
        <p className="lead">Открой любой глагол и посмотри все лица и времена. Или начни со времени: когда оно нужно и как собирается.</p>
      </header>

      <section className="card">
        <div className="row between wrap gap">
          <h2>Найти глагол</h2>
          {db && <span className="muted small">{plural(db.list.length, 'глагол', 'глагола', 'глаголов')}</span>}
        </div>
        <input className="inp mt-s" type="search" value={q} onChange={(e) => (setQ(e.target.value), setMax(24))} placeholder="prendre, брать или форма: prennent" aria-label="Найти глагол" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
        {!nq && (
          <div className="pick-o mt-s" role="group" aria-label="Какие глаголы">
            {KINDS.map(([id, t]) => (
              <button key={id} type="button" className={kind === id ? 'on' : ''} aria-pressed={kind === id} onClick={() => (setKind(id), setMax(24))}>
                {t}
              </button>
            ))}
          </div>
        )}
        {!db ? (
          <LoadNote err={err} />
        ) : (
          <>
            {pick && <p className="tip">Нажимай на глаголы, которые хочешь тренировать. Выбрано: {sel.length}.</p>}
            <div className="verb-grid">
              {list.slice(0, max).map((v) => {
                const p = st.progress[`verb:${v.inf}`]
                const inner = (
                  <>
                    <span className="fr" lang="fr">
                      {v.inf}
                    </span>
                    <span className="small muted">{v.ru}</span>
                    {p && <span className="pill good">{Math.round(p.score * 100)}%</span>}
                  </>
                )
                return pick ? (
                  <button key={v.inf} type="button" className={`verb ${sel.includes(v.inf) ? 'sel' : ''}`} aria-pressed={sel.includes(v.inf)} onClick={() => setSel((s) => flip(s, v.inf))}>
                    {inner}
                  </button>
                ) : (
                  <Link key={v.inf} to={verbPath(v.inf)} className="verb">
                    {inner}
                  </Link>
                )
              })}
            </div>
            {!list.length && <p className="muted mt-s">Такого глагола среди частых нет. Проверь написание или введи начало слова.</p>}
            {list.length > max && (
              <button className="btn wide" onClick={() => setMax((m) => m + 48)}>
                Показать еще
              </button>
            )}
          </>
        )}
      </section>

      <Chooser />

      <h2 className="mt">Времена по порядку</h2>
      <p className="muted small">Учи сверху вниз. С первыми четырьмя уже можно рассказать почти все.</p>
      {tenseGroups.map((g) => (
        <section key={g.title} className="tn-group">
          <h3>{g.title}</h3>
          <div className="tn-grid">
            {g.ids.map((id) => {
              const l = lessonOf(id)!
              const p = st.progress[`temps:${id}`]
              return (
                <Link key={id} to={`/temps/${id}`} className="tn-card">
                  <span className="row between gap-s">
                    <b lang="fr">{tenseNames[id].fr}</b>
                    {p && <span className="pill good">{Math.round(p.score * 100)}%</span>}
                  </span>
                  <span className="muted small">{tenseNames[id].sense}</span>
                  <Axis of={l.axis} label={tenseNames[id].ru} />
                  <span className="small">
                    <span className="fr" lang="fr">
                      {l.when[0].ex.fr}
                    </span>
                    <br />
                    <span className="muted">{l.when[0].ex.ru}</span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      ))}

      <section className="card mt">
        <h2>Тренажер вперемешку</h2>
        <p className="muted small">Формы запоминаются, когда их вспоминаешь. Выбери глаголы и времена, остальное перемешаю я.</p>
        <div className="sb-ctl mt-s">
          <div className="pick">
            <span className="pick-l">Глаголы</span>
            <span className="pick-o">
              {sel.map((x) => (
                <button key={x} type="button" className="on" aria-label={`${x}: убрать`} onClick={() => setSel((s) => s.filter((y) => y !== x))}>
                  {x} <small>×</small>
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setPick((p) => !p)
                  if (!pick) window.scrollTo({ top: 0 })
                }}
              >
                {pick ? 'Готово' : '+ выбрать в списке'}
              </button>
            </span>
          </div>
          <div className="pick">
            <span className="pick-l">Времена</span>
            <span className="pick-o">
              {allTenses
                .filter((t) => t !== 'ps')
                .map((t) => (
                  <button key={t} type="button" className={ts.includes(t) ? 'on' : ''} aria-pressed={ts.includes(t)} onClick={() => setTs((s) => flip(s, t))}>
                    {tenseNames[t].fr}
                  </button>
                ))}
            </span>
          </div>
        </div>
        <button className="btn primary wide" disabled={!db || !sel.length || !ts.length} onClick={() => setRun(1)}>
          Тренировать
        </button>
      </section>
    </div>
  )
}

export function Drill({ items, title, onFinish, onAgain, onExit }: { items: ReturnType<typeof conjExercises>; title: string; onFinish: (score: number) => void; onAgain: () => void; onExit: () => void }) {
  const [done, setDone] = useState(false)
  const mark = useStore((s) => s.markDone)
  return (
    <>
      <Runner
        items={items}
        title={title}
        onFinish={(s) => {
          onFinish(s)
          mark('verbs')
          setDone(true)
        }}
      />
      {done && (
        <div className="row center gap wrap">
          <button className="btn" onClick={onExit}>
            К таблице
          </button>
          <button className="btn primary" onClick={onAgain}>
            Еще серия
          </button>
        </div>
      )}
    </>
  )
}

export function VerbPage() {
  const inf = decodeURIComponent(useParams().id ?? '')
  const { db, err } = useConj()
  const v = db?.get(inf) ?? db?.find(inf)?.v
  if (!v)
    return (
      <div className="page">
        <Link to="/verbes" className="back">
          ‹ Глаголы и времена
        </Link>
        {db ? <p>Глагола «{inf}» в базе нет.</p> : <LoadNote err={err} />}
      </div>
    )
  return <VerbView v={v} family={db!.family(v)} />
}

function VerbView({ v, family }: { v: VerbData; family: VerbData[] }) {
  const st = useStore()
  const [sp, setSp] = useSearchParams()
  const t0 = sp.get('t') as TenseId | null
  const t: TenseId = t0 && allTenses.includes(t0) ? t0 : 'pres'
  const setT = (x: TenseId) => (setSp({ t: x }, { replace: true, preventScrollReset: true }), setView('tense'))
  const [view, setView] = useState<'tense' | 'person'>('tense')
  const impers = !v.P[0]
  const [p, setP] = useState(impers ? 2 : 0)
  const [mode, setMode] = useState<Mode>('yes')
  const [who, setWho] = useState<'f' | 'm'>('f')
  const [hide, setHide] = useState(false)
  const [run, setRun] = useState<{ ts: TenseId[]; k: number } | null>(null)
  const ex = useMemo(() => (run ? conjExercises([v], run.ts, run.ts.length > 1 ? 14 : 8) : []), [run])
  const fem = who === 'f'
  const nav = useRef<HTMLElement>(null)
  // на телефоне времена идут лентой: выбранное должно быть видно
  useEffect(() => {
    const on = nav.current?.querySelector<HTMLElement>('.on')
    if (on) nav.current!.scrollLeft = on.offsetLeft - 60
  }, [t, p, view, run])
  const playAll = async () => {
    for (const f of conjugate(v, t, mode, fem)) if (f) await speak(f.full)
  }
  if (run)
    return (
      <div className="page">
        <button className="back" onClick={() => setRun(null)}>
          ‹ {v.inf}
        </button>
        <div className="card">
          <Drill key={run.k} items={ex} title={v.inf} onExit={() => setRun(null)} onAgain={() => setRun({ ...run, k: run.k + 1 })} onFinish={(s) => st.completeItem(`verb:${v.inf}`, s, 15)} />
        </div>
      </div>
    )
  return (
    <div className="page vp">
      <Link to="/verbes" className="back">
        ‹ Глаголы и времена
      </Link>
      <header className="vp-head">
        <div>
          <h1 lang="fr">{v.inf}</h1>
          <p className="vp-tr">
            <Tr text={v.inf} syll force />
          </p>
          <p className="lead">{v.ru}</p>
          <p className="muted small">
            {v.group === 'er' ? 'Правильный, на -er' : v.group === 'ir' ? 'Вторая группа, как finir' : 'Неправильный'}. В прошлом с {v.aux}, причастие{' '}
            <b className="fr" lang="fr">
              {v.K[0]}
            </b>
            .
          </p>
        </div>
        <div className="row gap-s wrap">
          <SpeakBtn text={v.inf} />
          <SpeakBtn text={v.inf} slow />
          <AddBtn word={v.inf} ru={v.ru} source="freq" label />
          <NativeLinks word={v.base} />
        </div>
      </header>

      <section className="card g-green">
        <h2>{impers ? 'Главные формы' : 'Пять опор'}</h2>
        <p className="small">{impers ? 'Этот глагол бывает только с il, «оно».' : 'Выучи их, и остальные времена соберешь сама.'}</p>
        <div className="anc">
          {anchors(v).map((a) => (
            <button key={a.label} type="button" onClick={() => speak(a.form)}>
              <small>{a.label}</small>
              <b className="fr" lang="fr">
                {a.form}
              </b>
              <Tr text={a.form} />
              <small>{a.why}</small>
            </button>
          ))}
        </div>
      </section>

      <div className="vp-ctl">
        <Seg label="Как смотреть" value={view} onChange={setView} options={[['tense', 'По времени'], ['person', 'По лицу']]} />
        <Seg label="Вид фразы" value={mode} onChange={setMode} options={[['yes', 'Да'], ['no', 'Нет'], ['ask', 'Вопрос']]} />
        {v.aux === 'être' && (view === 'person' || agrees(v, t)) && <Seg label="О ком" value={who} onChange={setWho} options={[['f', 'Она'], ['m', 'Он']]} />}
        <button type="button" className="switch vp-hide" role="switch" aria-checked={hide} onClick={() => setHide((h) => !h)}>
          Проверить себя <i />
        </button>
      </div>

      <div className="vp-body">
        {view === 'tense' ? (
          <nav ref={nav} className="tn" aria-label="Время">
            {tenseGroups.map((g) => (
              <div key={g.title}>
                <p>{g.title}</p>
                {g.ids.map((id) => (
                  <button key={id} type="button" className={id === t ? 'on' : ''} aria-pressed={id === t} onClick={() => setT(id)}>
                    <b lang="fr">{tenseNames[id].fr}</b>
                    <small>{tenseNames[id].ru}</small>
                  </button>
                ))}
              </div>
            ))}
          </nav>
        ) : (
          <nav ref={nav} className="tn" aria-label="Лицо">
            <div>
              <p>Кто делает</p>
              {personFr.map((x, i) =>
                impers && i !== 2 ? null : (
                  <button key={x} type="button" className={i === p ? 'on' : ''} aria-pressed={i === p} onClick={() => setP(i)}>
                    <b lang="fr">{x}</b>
                    <small>{['я', 'ты', 'он, она', 'мы', 'вы', 'они'][i]}</small>
                  </button>
                ),
              )}
            </div>
          </nav>
        )}
        <section className="card vp-main">
          {view === 'tense' ? (
            <>
              <div className="row between wrap gap">
                <div>
                  <h2 lang="fr">{tenseNames[t].fr}</h2>
                  <p className="muted small">{tenseNames[t].sense}</p>
                </div>
                <button type="button" className="btn sm" onClick={playAll}>
                  Прослушать все
                </button>
              </div>
              <TenseTable v={v} t={t} mode={mode} fem={fem} hide={hide} />
              <div className="tip">
                <b>Как собрать.</b> <Md text={recipe(v, t)} />
              </div>
              <div className="row gap wrap">
                {t !== 'ps' && (
                  <button type="button" className="btn primary" onClick={() => setRun({ ts: [t], k: 1 })}>
                    Тренировать это время
                  </button>
                )}
                <Link className="btn" to={`/temps/${t}`}>
                  Когда его использовать
                </Link>
              </div>
            </>
          ) : (
            <>
              <h2 lang="fr">{personFr[p]}</h2>
              <p className="muted small">Одно лицо во всех временах. Нажми на название времени, чтобы увидеть остальные лица.</p>
              <PersonTable v={v} p={p} mode={mode} fem={fem} hide={hide} onPick={setT} />
            </>
          )}
        </section>
      </div>

      <section className="card center">
        <h2>Закрепить</h2>
        <p className="muted">Четыре главных времени вперемешку: выбрать, вписать, узнать, сказать.</p>
        <button type="button" className="btn primary big" onClick={() => setRun({ ts: ['pres', 'pc', 'fp', 'imp'], k: 1 })}>
          Тренировать {v.inf}
        </button>
        {!impers && <SpeechCheck text={conjugate(v, 'pres')[0]!.full} compact />}
      </section>

      {family.length > 0 && (
        <section className="mt">
          <h2>Спрягаются так же</h2>
          <p className="muted small">Знаешь один, знаешь все.</p>
          <div className="pick-o mt-s">
            {family.map((x) => (
              <Link key={x.inf} to={verbPath(x.inf)} className="chip">
                <span lang="fr">{x.inf}</span> <small className="muted">{x.ru.split(/[,;(]/)[0].trim()}</small>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
