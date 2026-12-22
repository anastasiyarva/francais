import { useEffect, useMemo, useRef, useState } from 'react'
import type { Exercise } from '../data/types'
import { check, fillText, normalize, shuffle, stripAccents, wordDiff, type Verdict } from '../lib/text'
import { speak, prefetch } from '../lib/speech'
import { SpeakBtn, SpeechCheck } from './Audio'
import { useStore } from '../lib/store'
import { Mascot } from './Mascot'
import { Tr } from './Fr'
import { BuildEx, SayEx, SpotEx, TransformEx } from './Sentence'
import { confetti, floatText, sfx } from '../lib/fx'

type Res = { ok: boolean; note?: string; answer?: string }
export type ExProps = Props
type Props = { ex: Exercise; onDone: (r: Res) => void; locked: boolean }

const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'œ', 'ë']

export function AccentBar({ onPick }: { onPick: (c: string) => void }) {
  return (
    <div className="accents">
      {ACCENTS.map((c) => (
        <button key={c} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(c)}>
          {c}
        </button>
      ))}
    </div>
  )
}

export function useInput() {
  const ref = useRef<HTMLInputElement>(null)
  const [val, setVal] = useState('')
  const insert = (c: string) => {
    const el = ref.current
    if (!el) return setVal((v) => v + c)
    const s = el.selectionStart ?? val.length
    const e = el.selectionEnd ?? val.length
    const nv = val.slice(0, s) + c + val.slice(e)
    setVal(nv)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + c.length, s + c.length)
    })
  }
  return { ref, val, setVal, insert }
}

const verdictRes = (v: Verdict, answer: string): Res =>
  v === 'exact' ? { ok: true } : v === 'accents' ? { ok: true, note: `Почти! Проверь акценты: ${answer}` } : { ok: false, answer }

function Options({ options, answer, locked, onPick, picked }: { options: string[]; answer: string; locked: boolean; onPick: (o: string) => void; picked: string }) {
  return (
    <div className="options">
      {options.map((o, i) => (
        <button
          key={o}
          className={`opt ${locked && o === answer ? 'right' : ''} ${locked && picked === o && o !== answer ? 'wrong' : ''}`}
          disabled={locked}
          onClick={() => onPick(o)}
        >
          <kbd>{i + 1}</kbd> {o}
        </button>
      ))}
    </div>
  )
}

function ChoiceEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'choice' | 'listen' }>
  const [picked, setPicked] = useState('')
  const isListen = e.type === 'listen'
  useEffect(() => {
    setPicked('')
    if (isListen) speak(e.audio)
    else if (e.audio) speak(e.audio)
  }, [e])
  useKeys((k) => {
    const n = Number(k)
    if (!locked && n >= 1 && n <= e.options.length) pick(e.options[n - 1])
  })
  const pick = (o: string) => {
    setPicked(o)
    onDone({ ok: o === e.answer, answer: e.answer, note: e.explain })
  }
  return (
    <div>
      {isListen ? (
        <>
          <h3 className="q">Что ты слышишь?</h3>
          <div className="row gap center big-audio">
            <SpeakBtn text={e.audio} />
            <SpeakBtn text={e.audio} slow />
          </div>
        </>
      ) : (
        <h3 className="q">
          {e.prompt} {e.audio && <SpeakBtn text={e.audio} small />}
        </h3>
      )}
      <Options options={e.options} answer={e.answer} locked={locked} picked={picked} onPick={pick} />
      {locked && isListen && (
        <p className="reveal">
          <span className="fr">{e.audio}</span> <Tr text={e.audio} syll />
        </p>
      )}
    </div>
  )
}

function FillEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'fill' }>
  const ans = Array.isArray(e.answer) ? e.answer[0] : e.answer
  const inp = useInput()
  const [picked, setPicked] = useState('')
  const [a, b] = e.sentence.split('___')
  const opts = useMemo(() => (e.options ? shuffle(e.options) : null), [e])
  useEffect(() => {
    inp.setVal('')
    setPicked('')
    if (!opts) setTimeout(() => inp.ref.current?.focus(), 50)
  }, [e])
  useKeys((k) => {
    const n = Number(k)
    if (opts && !locked && n >= 1 && n <= opts.length) pick(opts[n - 1])
  })
  const full = (w: string) => fillText(e.sentence, w)
  const pick = (o: string) => {
    setPicked(o)
    const ok = o === ans
    onDone({ ok, answer: full(ans), note: e.explain })
    speak(full(ans))
  }
  const submit = () => {
    if (locked || !inp.val.trim()) return
    const r = verdictRes(check(inp.val, e.answer), ans)
    onDone({ ...r, answer: full(ans), note: r.note ?? e.explain })
    speak(full(ans))
  }
  return (
    <div>
      <h3 className="q">Вставь пропущенное</h3>
      {e.ru && <p className="muted">{e.ru}</p>}
      <p className="fr sentence">
        {a}
        <span className={`blank ${locked ? 'filled' : ''}`}>{locked ? ans : picked || inp.val || '    '}</span>
        {b}
      </p>
      {opts ? (
        <Options options={opts} answer={ans} locked={locked} picked={picked} onPick={pick} />
      ) : (
        <form onSubmit={(ev) => (ev.preventDefault(), submit())}>
          <input ref={inp.ref} className="inp" value={inp.val} onChange={(ev) => inp.setVal(ev.target.value)} disabled={locked} autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Впиши слово" />
          <AccentBar onPick={inp.insert} />
          {!locked && <button className="btn primary wide">Проверить</button>}
        </form>
      )}
    </div>
  )
}

function TypeEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'type' }>
  const ans = Array.isArray(e.answer) ? e.answer[0] : e.answer
  const inp = useInput()
  useEffect(() => {
    inp.setVal('')
    setTimeout(() => inp.ref.current?.focus(), 50)
  }, [e])
  const submit = () => {
    if (locked || !inp.val.trim()) return
    const r = verdictRes(check(inp.val, e.answer), ans)
    onDone({ ...r, answer: ans, note: r.note ?? e.explain })
    speak(ans)
  }
  return (
    <form onSubmit={(ev) => (ev.preventDefault(), submit())}>
      <h3 className="q">{e.prompt}</h3>
      {e.hint && <p className="muted">Подсказка: {e.hint}</p>}
      <input ref={inp.ref} className="inp" value={inp.val} onChange={(ev) => inp.setVal(ev.target.value)} disabled={locked} autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Пиши по-французски" />
      <AccentBar onPick={inp.insert} />
      {!locked && <button className="btn primary wide">Проверить</button>}
    </form>
  )
}

function tokenize(s: string) {
  return s
    .replace(/[?!.,;:«»]/g, '')
    .split(/\s+/)
    .filter(Boolean)
}

function OrderEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'order' }>
  const tokens = useMemo(() => {
    const t = tokenize(e.answer).map((w, i) => ({ w, i }))
    let s = shuffle(t)
    if (t.length > 1) while (s.map((x) => x.i).join() === t.map((x) => x.i).join()) s = shuffle(t)
    return s
  }, [e])
  const [built, setBuilt] = useState<number[]>([])
  useEffect(() => {
    setBuilt([])
  }, [e])
  const submit = () => {
    const said = built.map((i) => tokens.find((t) => t.i === i)!.w).join(' ')
    const ok = normalize(said) === normalize(e.answer)
    onDone({ ok, answer: e.answer })
    speak(e.answer)
  }
  return (
    <div>
      <h3 className="q">Собери фразу</h3>
      <p className="muted">{e.prompt}</p>
      <div className="built">
        {built.map((i) => {
          const t = tokens.find((x) => x.i === i)!
          return (
            <button key={i} className="chip on" disabled={locked} onClick={() => setBuilt((b) => b.filter((x) => x !== i))}>
              {t.w}
            </button>
          )
        })}
        {!built.length && <span className="muted small">Нажимай на слова по порядку</span>}
      </div>
      <div className="bank">
        {tokens.map((t) => (
          <button
            key={t.i}
            className={`chip ${built.includes(t.i) ? 'used' : ''}`}
            disabled={locked || built.includes(t.i)}
            onClick={() => {
              setBuilt((b) => [...b, t.i])
              speak(t.w, { rate: 1 })
            }}
          >
            {t.w}
          </button>
        ))}
      </div>
      {!locked && (
        <button className="btn primary wide" disabled={built.length !== tokens.length} onClick={submit}>
          Проверить
        </button>
      )}
    </div>
  )
}

function DictationEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'dictation' }>
  const inp = useInput()
  const [diff, setDiff] = useState<ReturnType<typeof wordDiff> | null>(null)
  const [showRu, setShowRu] = useState(false)
  const [tries, setTries] = useState(0)
  const [hint, setHint] = useState(false)
  const target = useMemo(() => e.audio.replace(/[«»]/g, '').trim(), [e])
  const nWords = target.split(/\s+/).length
  useEffect(() => {
    inp.setVal('')
    setDiff(null)
    setShowRu(false)
    setTries(0)
    setHint(false)
    speak(e.audio)
    setTimeout(() => inp.ref.current?.focus(), 50)
  }, [e])
  const submit = () => {
    if (locked || !inp.val.trim()) return
    const d = wordDiff(target, inp.val)
    setDiff(d)
    const exact = normalize(inp.val) === normalize(target)
    const noAcc = stripAccents(normalize(inp.val)) === stripAccents(normalize(target))
    const ok = exact || noAcc
    if (ok) return onDone({ ok: true, answer: target, note: exact ? undefined : 'Верно, но проверь акценты' })
    if (tries === 0) {
      // Первая ошибка не засчитывается: показываем, где ошибка, и даем исправить
      setTries(1)
      speak(e.audio)
      return
    }
    onDone({ ok: d.score >= 0.85, answer: target, note: d.score >= 0.85 ? 'Почти идеально, сравни с ответом' : undefined })
  }
  return (
    <form onSubmit={(ev) => (ev.preventDefault(), submit())}>
      <h3 className="q">Диктант: запиши, что слышишь</h3>
      <div className="row gap center big-audio">
        <SpeakBtn text={e.audio} />
        <SpeakBtn text={e.audio} slow />
      </div>
      <div className="row gap-s center wrap dict-tools">
        <span className="pill">{nWords === 1 ? '1 слово' : `${nWords} ${nWords < 5 ? 'слова' : 'слов'}`}</span>
        {e.ru && (
          <button type="button" className="btn ghost sm" onClick={() => setShowRu((x) => !x)}>
            {showRu ? e.ru : 'Перевод'}
          </button>
        )}
        <button type="button" className="btn ghost sm" onClick={() => setHint(true)} disabled={hint}>
          Подсказка
        </button>
      </div>
      {hint && (
        <p className="fr hint-line">
          {target.split(/\s+/).map((w, i) => (
            <span key={i}>
              {w[0]}
              {w.slice(1).replace(/[^\s'’,.!?;:-]/g, '·')}{' '}
            </span>
          ))}
        </p>
      )}
      <textarea ref={inp.ref as never} className="inp area" value={inp.val} onChange={(ev) => inp.setVal(ev.target.value)} disabled={locked} autoCapitalize="off" autoCorrect="off" spellCheck={false} rows={2} placeholder="Пиши здесь, слушать можно сколько угодно" onKeyDown={(ev) => ev.key === 'Enter' && !ev.shiftKey && (ev.preventDefault(), submit())} />
      <AccentBar onPick={inp.insert} />
      {diff && tries === 1 && !locked && (
        <div className="retry-box">
          <p className="small">
            <b>Почти!</b> Зеленое написано верно, красное надо исправить. Послушай еще раз и поправь:
          </p>
          <p className="fr-line">
            {diff.tokens.map((t, i) => (
              <span key={i} className={t.ok ? 'ok' : 'miss'}>
                {t.ok ? t.w : '_'.repeat(Math.max(2, t.w.length))}{' '}
              </span>
            ))}
          </p>
        </div>
      )}
      {diff && locked && (
        <p className="fr-line">
          {diff.tokens.map((t, i) => (
            <span key={i} className={t.ok ? 'ok' : 'miss'}>
              {t.w}{' '}
            </span>
          ))}
        </p>
      )}
      {!locked && <button className="btn primary wide">{tries ? 'Проверить еще раз' : 'Проверить'}</button>}
    </form>
  )
}

function SoundPickEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'soundpick' }>
  const [picked, setPicked] = useState('')
  useEffect(() => setPicked(''), [e])
  useKeys((k) => {
    const n = Number(k)
    if (!locked && n >= 1 && n <= e.options.length) pick(e.options[n - 1])
  })
  const pick = (o: string) => {
    setPicked(o)
    onDone({ ok: o === e.answer, answer: `${e.word}: ${e.answer}` })
    speak(e.word)
  }
  return (
    <div>
      <h3 className="q">Как читается выделенное?</h3>
      <p className="fr readword">
        <Highlight word={e.word} pattern={e.pattern} />
      </p>
      {locked && e.ru && <p className="muted center">{e.ru}</p>}
      <Options options={e.options} answer={e.answer} locked={locked} picked={picked} onPick={pick} />
    </div>
  )
}

function SpeakEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'speak' }>
  const [best, setBest] = useState(0)
  const [shown, setShown] = useState(!e.hide)
  const [heard, setHeard] = useState(!e.readFirst)
  useEffect(() => {
    setBest(0)
    setShown(!e.hide)
    setHeard(!e.readFirst)
    if (!e.hide && !e.readFirst) speak(e.text)
  }, [e])
  const reveal = () => {
    setShown(true)
    speak(e.text)
  }
  return (
    <div>
      <h3 className="q">{e.hide ? 'Вспомни и скажи вслух' : e.readFirst ? 'Прочитай вслух сама' : 'Послушай и повтори вслух'}</h3>
      {e.readFirst && !heard && <p className="small muted">Сначала прочитай по правилам, потом нажми «Сказать» или открой правильное звучание.</p>}
      <div className="say-card">
        {e.hide && e.ru && <p className="big">{e.ru}</p>}
        {shown ? <p className="fr sentence">{e.text}</p> : <p className="fr sentence muted">? ? ?</p>}
        {shown && heard && <p><Tr text={e.text} syll /></p>}
        {!e.hide && e.ru && <p className="muted">{e.ru}</p>}
        <div className="row gap">
          {shown && !heard ? (
            <button type="button" className="btn ghost sm" onClick={() => (setHeard(true), speak(e.text))}>
              Послушать, как правильно
            </button>
          ) : shown ? (
            <>
              <SpeakBtn text={e.text} />
              <SpeakBtn text={e.text} slow />
            </>
          ) : (
            <button className="btn ghost sm" onClick={reveal}>
              Показать ответ
            </button>
          )}
        </div>
      </div>
      <SpeechCheck
        key={e.text}
        text={e.text}
        onResult={(r) => {
          setBest((b) => Math.max(b, r.score))
          if (!shown) reveal()
          if (!heard) {
            setHeard(true)
            setTimeout(() => speak(e.text), 400)
          }
        }}
      />
      {!locked && (
        <div className="row gap wrap">
          <button className="btn primary" disabled={best === 0 && !shown} onClick={() => onDone({ ok: best >= 0.7 || best === 0, note: best ? `Точность ${Math.round(best * 100)}%` : 'Самопроверка' })}>
            Дальше
          </button>
          {!shown && (
            <button className="btn ghost" onClick={reveal}>
              Не помню
            </button>
          )}
          {shown && best === 0 && (
            <button className="btn ghost" onClick={() => onDone({ ok: true, note: 'Самопроверка' })}>
              Сказала, дальше
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function MatchEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'match' }>
  const left = useMemo(() => shuffle(e.pairs.map((p) => p[0])), [e])
  const right = useMemo(() => shuffle(e.pairs.map((p) => p[1])), [e])
  const [sel, setSel] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState<string | null>(null)
  const [errors, setErrors] = useState(0)
  useEffect(() => {
    setDone([])
    setSel(null)
    setErrors(0)
  }, [e])
  const pickRight = (r: string) => {
    if (!sel) return
    const pair = e.pairs.find((p) => p[0] === sel)!
    if (pair[1] === r) {
      const nd = [...done, sel]
      setDone(nd)
      setSel(null)
      if (nd.length === e.pairs.length) onDone({ ok: errors < 2, note: errors ? `Ошибок: ${errors}` : undefined })
    } else {
      setBad(r)
      setErrors((x) => x + 1)
      setTimeout(() => setBad(null), 500)
    }
  }
  return (
    <div>
      <h3 className="q">Найди пары</h3>
      <div className="match">
        <div className="col">
          {left.map((l) => (
            <button
              key={l}
              className={`opt fr ${sel === l ? 'sel' : ''} ${done.includes(l) ? 'right' : ''}`}
              disabled={locked || done.includes(l)}
              onClick={() => {
                setSel(l)
                speak(l, { rate: 1 })
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="col">
          {right.map((r) => {
            const used = e.pairs.some((p) => p[1] === r && done.includes(p[0]))
            return (
              <button key={r} className={`opt ${used ? 'right' : ''} ${bad === r ? 'wrong shake' : ''}`} disabled={locked || used} onClick={() => pickRight(r)}>
                {r}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function MinimalEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'minimal' }>
  const target = useMemo(() => Math.floor(Math.random() * 2), [e])
  const [picked, setPicked] = useState(-1)
  useEffect(() => {
    setPicked(-1)
    speak(e.pair[target])
  }, [e, target])
  return (
    <div>
      <h3 className="q">Какое слово прозвучало?</h3>
      <div className="row gap center big-audio">
        <SpeakBtn text={e.pair[target]} />
        <SpeakBtn text={e.pair[target]} slow />
      </div>
      <div className="options two">
        {e.pair.map((w, i) => (
          <button
            key={w + i}
            className={`opt big ${locked && i === target ? 'right' : ''} ${locked && picked === i && i !== target ? 'wrong' : ''}`}
            disabled={locked}
            onClick={() => {
              setPicked(i)
              onDone({ ok: i === target, answer: `${e.pair[target]} ${e.ipa[target]}` })
            }}
          >
            <span className="fr">{w}</span>
            <span className="ipa">{e.ipa[i]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function useKeys(fn: (k: string) => void) {
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    const h = (ev: KeyboardEvent) => {
      const t = ev.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      ref.current(ev.key)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
}

function ReadPickEx({ ex, onDone, locked }: Props) {
  const e = ex as Extract<Exercise, { type: 'readpick' }>
  const [picked, setPicked] = useState(-1)
  const [heard, setHeard] = useState<number[]>([])
  const answer = e.options.indexOf(e.word)
  useEffect(() => {
    setPicked(-1)
    setHeard([])
  }, [e])
  const labels = ['A', 'B', 'C', 'D']
  return (
    <div>
      <h3 className="q">Как это читается? Послушай варианты</h3>
      <p className="fr readword">{e.pattern ? <Highlight word={e.word} pattern={e.pattern} /> : e.word}</p>
      {e.ru && locked && <p className="muted center">{e.ru}</p>}
      <div className="options three">
        {e.options.map((o, i) => (
          <div key={o + i} className={`audio-opt ${locked && i === answer ? 'right' : ''} ${locked && picked === i && i !== answer ? 'wrong' : ''}`}>
            <button
              className="speak"
              onClick={() => {
                speak(o)
                setHeard((h) => (h.includes(i) ? h : [...h, i]))
              }}
            >
              <span>{labels[i]}</span>
            </button>
            <button
              className="btn sm"
              disabled={locked || !heard.includes(i)}
              onClick={() => {
                setPicked(i)
                onDone({ ok: i === answer, answer: e.word })
              }}
            >
              Это оно
            </button>
            {locked && <span className="fr small">{o}</span>}
          </div>
        ))}
      </div>
      {!locked && <p className="muted small center">Сначала послушай варианты, потом выбери</p>}
    </div>
  )
}

export function Highlight({ word, pattern }: { word: string; pattern: string }) {
  let re: RegExp
  try {
    re = new RegExp(`(${pattern})`, 'gi')
  } catch {
    return <>{word}</>
  }
  const parts = word.split(re).filter((p) => p !== '' && p !== undefined)
  return (
    <>
      {parts.map((p, i) => {
        re.lastIndex = 0
        const isHit = new RegExp(`^(${pattern})$`, 'i').test(p)
        return isHit ? (
          <mark key={i} className="hl">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        )
      })}
    </>
  )
}

const map = { build: BuildEx, say: SayEx, transform: TransformEx, spot: SpotEx, soundpick: SoundPickEx, readpick: ReadPickEx, choice: ChoiceEx, listen: ChoiceEx, fill: FillEx, type: TypeEx, order: OrderEx, dictation: DictationEx, speak: SpeakEx, match: MatchEx, minimal: MinimalEx }

const praise = ['Très bien !', 'Parfait !', 'Bravo !', 'Excellent !', 'Super !', 'Génial !', 'Exactement !']
const comfort = ['Pas grave !', 'Presque !', 'On continue !', 'Courage !']

// Раннер: ошибки возвращаются в конец очереди один раз (как в Duolingo)
export function Runner({ items, onFinish, title }: { items: Exercise[]; onFinish: (score: number) => void; title?: string }) {
  const [queue, setQueue] = useState(items)
  const [idx, setIdx] = useState(0)
  const [res, setRes] = useState<Res | null>(null)
  const [firstTry, setFirstTry] = useState<boolean[]>([])
  const [retried, setRetried] = useState<Set<number>>(new Set())
  const [finished, setFinished] = useState(false)
  const [combo, setCombo] = useState(0)
  const [best, setBest] = useState(0)
  const [xpRun, setXpRun] = useState(0)
  const addXp = useStore((s) => s.addXp)
  const total = items.length
  const ex = queue[idx]
  const nextRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (res) nextRef.current?.focus()
  }, [res])

  // Готовим озвучку заранее: текущее и следующие 3 упражнения
  useEffect(() => {
    const texts: (string | undefined)[] = []
    for (const e of queue.slice(idx, idx + 4)) {
      if (e.type === 'listen') texts.push(e.audio, ...e.options)
      else if (e.type === 'choice') texts.push(e.audio)
      else if (e.type === 'dictation') texts.push(e.audio)
      else if (e.type === 'speak') texts.push(e.text)
      else if (e.type === 'order') texts.push(e.answer)
      else if (e.type === 'readpick') texts.push(...e.options)
      else if (e.type === 'soundpick') texts.push(e.word)
      else if (e.type === 'minimal') texts.push(...e.pair)
      else if (e.type === 'match') texts.push(...e.pairs.map((p) => p[0]))
      else if (e.type === 'type') texts.push(Array.isArray(e.answer) ? e.answer[0] : e.answer)
    }
    prefetch(texts)
  }, [idx, queue])

  const done = (r: Res) => {
    setRes(r)
    if (idx < total) setFirstTry((f) => [...f, r.ok])
    if (r.ok) {
      const c = combo + 1
      setCombo(c)
      setBest((b) => Math.max(b, c))
      const gain = (idx < total ? 10 : 5) + (c >= 3 ? 5 : 0)
      addXp(gain)
      setXpRun((x) => x + gain)
      sfx(c >= 3 && c % 3 === 0 ? 'combo' : 'good')
      floatText(`+${gain} XP`, cardRef.current)
      if (c >= 3 && c % 3 === 0) {
        const r2 = cardRef.current?.getBoundingClientRect()
        if (r2) confetti(r2.left + r2.width / 2, r2.top + 60, 26)
      }
    } else {
      setCombo(0)
      sfx('bad')
      cardRef.current?.classList.remove('shake')
      void cardRef.current?.offsetWidth
      cardRef.current?.classList.add('shake')
    }
    if (!r.ok && !retried.has(idx) && ex.type !== 'speak') {
      setQueue((q) => [...q, ex])
      setRetried((s) => new Set(s).add(queue.length))
    }
  }
  const next = () => {
    setRes(null)
    if (idx + 1 >= queue.length) {
      setFinished(true)
      sfx('done')
      setTimeout(() => confetti(window.innerWidth / 2, window.innerHeight / 3, 90), 100)
      const score = firstTry.filter(Boolean).length / total
      onFinish(score)
    } else setIdx((i) => i + 1)
  }

  if (finished) {
    const score = Math.round((firstTry.filter(Boolean).length / total) * 100)
    return (
      <div className="finish">
        <div className="finish-mascot">
          <Mascot mood={score >= 70 ? 'wow' : 'happy'} size={130} />
        </div>
        <h2>{score >= 90 ? 'Magnifique !' : score >= 70 ? 'Très bien !' : 'Bon travail !'}</h2>
        <div className="finish-stats">
          <div>
            <b>{score}%</b>
            <span>с первой попытки</span>
          </div>
          <div>
            <b>+{xpRun}</b>
            <span>XP</span>
          </div>
          <div>
            <b>{best}🔥</b>
            <span>лучшая серия</span>
          </div>
        </div>
      </div>
    )
  }

  const Comp = map[ex.type]
  const pct = (Math.min(idx + (res ? 1 : 0), total) / total) * 100
  return (
    <div className="runner">
      <div className="runner-top">
        <div className="progress glow">
          <div style={{ width: `${pct}%` }} />
        </div>
        <span className={`combo ${combo >= 2 ? 'on' : ''}`} key={combo}>
          {combo >= 2 ? `${combo}🔥` : ''}
        </span>
      </div>
      <div className="row between muted small">
        <span>{title}</span>
        <span>{idx >= total ? 'Работа над ошибками' : `${idx + 1} / ${total}`}</span>
      </div>
      <div className="ex-card" key={idx} ref={cardRef}>
        <Comp ex={ex} onDone={done} locked={!!res} />
      </div>
      {res && (
        <div className={`feedback ${res.ok ? 'good' : 'bad'}`}>
          <Mascot mood={res.ok ? (combo >= 3 ? 'wow' : 'happy') : 'sad'} size={54} />
          <div className="fb-text">
            <strong>{res.ok ? (combo >= 3 ? `${combo} подряд ! Incroyable !` : praise[idx % praise.length]) : comfort[idx % comfort.length]}</strong>
            {!res.ok && res.answer && (
              <p>
                Правильно: <span className="fr">{res.answer}</span> {/[a-z]/i.test(res.answer) && !/[а-я]/i.test(res.answer) && <Tr text={res.answer} />}
              </p>
            )}
            {res.note && <p className="small">{res.note}</p>}
          </div>
          <button ref={nextRef} className="btn dark" onClick={next}>
            Дальше <kbd>Enter</kbd>
          </button>
        </div>
      )}
    </div>
  )
}
