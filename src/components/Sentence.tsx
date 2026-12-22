import { useEffect, useMemo, useState } from 'react'
import type { Exercise } from '../data/types'
import { build, diagnose, spoil, tilesFor, verbOf, type Role, type Spec } from '../lib/sentences'
import { speak } from '../lib/speech'
import { SpeakBtn } from './Audio'
import { AccentBar, useInput, type ExProps } from './Exercises'
import { Tr } from './Fr'

export const ROLE_RU: Record<Role, string> = { q: 'вопрос', subj: 'кто', ne: 'не, часть 1', aux: 'помощник', verb: 'глагол', pas: 'не, часть 2', comp: 'что / где' }

/** Разбор фразы по кирпичикам: нажми на любой, увидишь, почему он такой */
export function Parse({ spec, start = -1 }: { spec: Spec; start?: number }) {
  const b = useMemo(() => build(spec), [spec])
  const [sel, setSel] = useState(start)
  return (
    <div className="parse">
      <div className="bricks" lang="fr">
        {b.tokens.map((t, i) => (
          <button key={i} type="button" className={`brick r-${t.role} ${sel === i ? 'on' : ''}`} aria-pressed={sel === i} onClick={() => (setSel(i), speak(t.t.replace(/'$/, '')))}>
            <b>{t.t}</b>
            <small lang="ru">{ROLE_RU[t.role]}</small>
          </button>
        ))}
      </div>
      <div className="row gap-s center parse-snd">
        <Tr text={b.fr} />
        <SpeakBtn text={b.fr} small />
        <SpeakBtn text={b.fr} small slow />
      </div>
      <p className="parse-why" aria-live="polite">{sel >= 0 ? b.tokens[sel].why : 'Нажми на кирпичик, объясню, почему он такой'}</p>
    </div>
  )
}

export function Formula({ parts }: { parts: { role: Role; label: string }[] }) {
  return (
    <div className="bricks formula">
      {parts.map((p, i) => (
        <span key={i} className={`brick r-${p.role}`}>
          <b>{p.label}</b>
        </span>
      ))}
    </div>
  )
}

const roleOrder = (sp: Spec) => build(sp).tokens.map((t) => ({ role: t.role, label: ROLE_RU[t.role] }))

/** Материал для фразы: глагол и дополнение даны, думать нужно только о правиле */
function Kit({ spec }: { spec: Spec }) {
  const v = verbOf(spec.v)
  const c = v.comps[spec.c % v.comps.length]
  return (
    <div className="kit small">
      <span className="muted">Тебе пригодится:</span>
      <button type="button" className="chip static" onClick={() => speak(v.inf)}>
        <b lang="fr">{v.inf}</b> {v.ru.inf}
      </button>
      <button type="button" className="chip static" onClick={() => speak(c.fr)}>
        <b lang="fr">{c.fr}</b> {spec.v === 'avoir' && spec.neg ? c.ruNeg : c.ru}
      </button>
    </div>
  )
}

export function BuildEx({ ex, onDone, locked }: ExProps) {
  const e = ex as Extract<Exercise, { type: 'build' }>
  const b = useMemo(() => build(e.spec), [e])
  const tiles = useMemo(() => tilesFor(e.spec).tiles, [e])
  const [on, setOn] = useState<number[]>([])
  const [tip, setTip] = useState('')
  const [tries, setTries] = useState(0)
  useEffect(() => {
    setOn([])
    setTip('')
    setTries(0)
  }, [e])
  const said = on.map((i) => tiles[i]).join(' ').replace(/' /g, "'")
  const submit = () => {
    const d = diagnose(said, e.spec)
    if (d.ok || tries) {
      onDone({ ok: d.ok, answer: b.fr, note: d.ok ? undefined : d.tip })
      speak(b.fr)
    } else {
      setTries(1)
      setTip(d.tip ?? 'Проверь порядок слов')
    }
  }
  return (
    <div>
      <h3 className="q">Собери предложение</h3>
      <p className="ask">{b.ru}</p>
      {b.hint && <p className="small muted">{b.hint}</p>}
      <div className="built" lang="fr">
        {on.map((i) => (
          <button key={i} type="button" className="tile on" disabled={locked} aria-label={`Убрать ${tiles[i]}`} onClick={() => setOn((x) => x.filter((y) => y !== i))}>
            {tiles[i]}
          </button>
        ))}
        {!on.length && <span className="muted small" lang="ru">Нажимай на слова по порядку. Есть лишние!</span>}
      </div>
      {!locked && (
        <div className="bank" lang="fr">
          {tiles.map((t, i) => (
            <button key={i} type="button" className="tile" disabled={on.includes(i)} onClick={() => (setOn((x) => [...x, i]), setTip(''), speak(t.replace(/'$/, ''), { rate: 1 }))}>
              {t}
            </button>
          ))}
        </div>
      )}
      {tip && !locked && <Tip text={tip} />}
      {locked ? (
        <Parse spec={e.spec} />
      ) : (
        <button type="button" className="btn primary wide" disabled={!on.length} onClick={submit}>
          {tries ? 'Проверить еще раз' : 'Проверить'}
        </button>
      )}
    </div>
  )
}

function Tip({ text }: { text: string }) {
  return (
    <div className="retry-box" role="status">
      <b>Почти.</b> {text}. Исправь и проверь еще раз.
    </div>
  )
}

function Typed({ spec, head, onDone, locked }: { spec: Spec; head: React.ReactNode } & Pick<ExProps, 'onDone' | 'locked'>) {
  const b = useMemo(() => build(spec), [spec])
  const inp = useInput()
  const [tip, setTip] = useState('')
  const [tries, setTries] = useState(0)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    inp.setVal('')
    setTip('')
    setTries(0)
    setHelp(false)
    const t = setTimeout(() => inp.ref.current?.focus({ preventScroll: true }), 50)
    return () => clearTimeout(t)
  }, [spec])
  const submit = () => {
    if (locked || !inp.val.trim()) return
    const d = diagnose(inp.val, spec)
    if (d.ok || tries) {
      onDone({ ok: d.ok, answer: b.fr, note: d.accents ? 'Верно, но проверь значки над буквами' : d.ok ? undefined : d.tip })
      speak(b.fr)
    } else {
      setTries(1)
      setTip(d.tip ?? '')
    }
  }
  return (
    <form onSubmit={(ev) => (ev.preventDefault(), submit())}>
      {head}
      <Kit spec={spec} />
      <input ref={inp.ref} className="inp" lang="fr" aria-label="Твой ответ по-французски" value={inp.val} onChange={(ev) => (inp.setVal(ev.target.value), setTip(''))} disabled={locked} autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Пиши по-французски" />
      <AccentBar onPick={inp.insert} />
      {help && !locked && <Formula parts={roleOrder(spec)} />}
      {tip && !locked && <Tip text={tip} />}
      {locked ? (
        <Parse spec={spec} />
      ) : (
        <div className="row gap ex-acts">
          <button type="button" className="btn ghost" onClick={() => setHelp(true)} disabled={help}>
            Показать схему
          </button>
          <button className="btn primary grow">{tries ? 'Проверить еще раз' : 'Проверить'}</button>
        </div>
      )}
    </form>
  )
}

export function SayEx(p: ExProps) {
  const e = p.ex as Extract<Exercise, { type: 'say' }>
  const b = useMemo(() => build(e.spec), [e])
  return (
    <Typed
      spec={e.spec}
      onDone={p.onDone}
      locked={p.locked}
      head={
        <>
          <h3 className="q">Скажи по-французски сама</h3>
          <p className="ask">{b.ru}</p>
          {b.hint && <p className="small muted">{b.hint}</p>}
        </>
      }
    />
  )
}

export function TransformEx(p: ExProps) {
  const e = p.ex as Extract<Exercise, { type: 'transform' }>
  const from = useMemo(() => build(e.from), [e])
  const to = useMemo(() => build(e.spec), [e])
  return (
    <Typed
      spec={e.spec}
      onDone={p.onDone}
      locked={p.locked}
      head={
        <>
          <h3 className="q">{e.task}</h3>
          <div className="from">
            <span className="fr" lang="fr">
              {from.fr}
            </span>
            <SpeakBtn text={from.fr} small />
            <span className="muted small">{from.ru}</span>
          </div>
          <p className="ask">{to.ru}</p>
          {to.hint && <p className="small muted">{to.hint}</p>}
        </>
      }
    />
  )
}

export function SpotEx({ ex, onDone, locked }: ExProps) {
  const e = ex as Extract<Exercise, { type: 'spot' }>
  const b = useMemo(() => build(e.spec), [e])
  const s = useMemo(() => spoil(e.spec), [e])
  const [picked, setPicked] = useState(-1)
  useEffect(() => {
    setPicked(-1)
  }, [e])
  return (
    <div>
      <h3 className="q">Одно слово здесь неправильное. Какое?</h3>
      <p className="ask">{b.ru}</p>
      <div className="built spot" lang="fr">
        {s.tokens.map((t, i) => (
          <button
            key={i}
            type="button"
            className={`tile ${locked && i === s.bad ? 'was' : ''} ${locked && picked === i && i !== s.bad ? 'bad' : ''}`}
            disabled={locked}
            onClick={() => {
              setPicked(i)
              onDone({ ok: i === s.bad, answer: b.fr, note: `Нужно «${s.fix}». ${s.why}` })
              speak(b.fr)
            }}
          >
            {t}
          </button>
        ))}
      </div>
      {locked && <Parse spec={e.spec} start={s.bad} />}
    </div>
  )
}
