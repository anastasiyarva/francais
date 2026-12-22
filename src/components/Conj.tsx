import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { allTenses, conjugate, personFr, personRu, tenseNames, useConj, verbPath, type Form, type Mode, type TenseId, type VerbData } from '../lib/conj'
import type { TenseLesson } from '../data/tenses'
import { speak } from '../lib/speech'
import { SpeakBtn } from './Audio'
import { Tr } from './Fr'

const mark = (mode: Mode, t: TenseId) => (mode === 'ask' && t !== 'subj' ? ' ?' : t === 'impv' ? ' !' : '')

export function FormText({ f, end }: { f: Form; end?: string }) {
  return (
    <span className="fr cj-f" lang="fr">
      <span className="cj-pre">{f.pre}</span>
      {f.stem}
      {f.end && <b className="end">{f.end}</b>}
      {f.post}
      {end}
    </span>
  )
}

function Row({ f, label, sub, end, hide }: { f: Form | null; label: ReactNode; sub?: string; end: string; hide: boolean }) {
  const [open, setOpen] = useState(false)
  const covered = hide && !open
  return (
    <li className={`cj ${f ? '' : 'none'}`}>
      <span className="cj-who">
        {label}
        {sub && <small>{sub}</small>}
      </span>
      {!f ? (
        <span className="muted small">такой формы нет</span>
      ) : covered ? (
        <button type="button" className="cj-cover" onClick={() => (setOpen(true), speak(f.full))}>
          Скажи вслух и нажми
        </button>
      ) : (
        <button type="button" className="cj-main" onClick={() => speak(f.full)}>
          <FormText f={f} end={end} />
          <Tr text={f.full.replace(/ [?!]$/, '')} />
        </button>
      )}
      {f && !covered && <SpeakBtn text={f.full} small slow />}
    </li>
  )
}

/** Одно время, все лица */
export function TenseTable({ v, t, mode = 'yes', fem = true, hide = false }: { v: VerbData; t: TenseId; mode?: Mode; fem?: boolean; hide?: boolean }) {
  const forms = conjugate(v, t, mode, fem)
  const some = forms.some(Boolean)
  if (!some) return <p className="muted">{mode === 'ask' ? 'Вопроса в этом времени не бывает.' : 'У этого глагола нет таких форм.'}</p>
  const rows = forms.map((f, i) => ({ f, i })).filter(({ f, i }) => (t === 'impv' || !v.P[0] ? !!f : i < 6))
  return (
    <ul className="cj-list">
      {rows.map(({ f, i }) => (
        <Row key={`${v.inf}${t}${mode}${fem}${hide}${i}`} f={f} label={t === 'impv' ? ['', 'на ты', '', 'давай вместе', 'на вы'][i] : personRu[i]} end={mark(mode, t)} hide={hide} />
      ))}
    </ul>
  )
}

/** Одно лицо, все времена */
export function PersonTable({ v, p, mode, fem, hide, onPick }: { v: VerbData; p: number; mode: Mode; fem: boolean; hide: boolean; onPick: (t: TenseId) => void }) {
  return (
    <ul className="cj-list">
      {allTenses.map((t) => {
        const f = conjugate(v, t, mode, fem)[p]
        if (!f) return null
        return (
          <Row
            key={`${v.inf}${t}${p}${mode}${fem}${hide}`}
            f={f}
            label={
              <button type="button" className="linkish" onClick={() => onPick(t)}>
                {tenseNames[t].fr}
              </button>
            }
            sub={tenseNames[t].sense}
            end={mark(mode, t)}
            hide={hide}
          />
        )
      })}
    </ul>
  )
}

export function Seg<T extends string>({ value, options, onChange, label }: { value: T; options: [T, string][]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([id, t]) => (
        <button key={id} type="button" className={value === id ? 'on' : ''} aria-pressed={value === id} onClick={() => onChange(id)}>
          {t}
        </button>
      ))}
    </div>
  )
}

/** Где время живет на оси: точка, отрезок или пунктир */
export function Axis({ of, label }: { of: TenseLesson['axis']; label: string }) {
  const x = (n: number) => 6 + n * 2.88
  return (
    <svg className="axis" viewBox="0 0 300 40" role="img" aria-label={label}>
      <path d="M6 20H290M284 15l7 5-7 5" className="ax-l" />
      <path d={`M${x(50)} 13v14`} className="ax-now" />
      {of.map((a, i) =>
        a.kind === 'dot' ? <circle key={i} cx={x(a.at)} cy="20" r="7" className={a.ref ? 'ax-ref' : 'ax-m'} /> : <rect key={i} x={x(a.at)} y="14" width={x(a.to!) - x(a.at)} height="12" rx="6" className="ax-m" />,
      )}
    </svg>
  )
}

/** Из любого места: слово это глагол или его форма, значит можно открыть все формы */
export function VerbLink({ word, onGo, full }: { word: string; onGo?: () => void; full?: boolean }) {
  const { db } = useConj()
  const r = db?.find(word)
  if (!r) return null
  return (
    <div className={full ? 'vl' : 'vl-s'}>
      {full && r.t !== 'inf' && (
        <span className="small">
          {r.t === 'pp' ? 'причастие' : `${tenseNames[r.t].fr}, ${r.p.map((i) => personFr[i]).join(' и ')}`}: форма глагола <b lang="fr">{r.v.inf}</b>
        </span>
      )}
      <Link to={verbPath(r.v.inf)} className={full ? 'btn sm' : 'linkish small'} onClick={onGo}>
        {full ? 'Все формы и времена' : 'Все формы'}
      </Link>
    </div>
  )
}
