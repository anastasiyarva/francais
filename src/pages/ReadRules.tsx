import { AddBtn, Tr } from '../components/Fr'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readRules } from '../data/reading-rules'
import { useStore } from '../lib/store'
import { readRuleExercises } from '../lib/gen'
import { speak, prefetch } from '../lib/speech'
import { sfx } from '../lib/fx'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { Highlight, Runner } from '../components/Exercises'
import { Md } from '../components/Md'
import { ShapeN } from '../components/Shapes'

export function ReadRulesList() {
  const progress = useStore((s) => s.progress)
  const next = readRules.find((r) => !progress[r.id])
  const doneN = readRules.filter((r) => progress[r.id]).length
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Lire · с нуля</p>
        <h1>Чтение по буквам</h1>
        <p className="lead">20 коротких шагов: какое буквосочетание как звучит. После курса ты сможешь прочитать вслух любое французское слово.</p>
        <div className="level-prog wide">
          <div className="progress">
            <div style={{ width: `${(doneN / readRules.length) * 100}%` }} />
          </div>
          <span className="small muted">
            Пройдено {doneN} из {readRules.length}
          </span>
        </div>
        {next && (
          <Link to={`/lire/${next.id}`} className="btn primary big">
            {doneN ? 'Продолжить' : 'Начать'}: {next.title}
          </Link>
        )}
      </header>
      <div className="rr-grid">
        {readRules.map((r) => {
          const d = progress[r.id]
          return (
            <Link key={r.id} to={`/lire/${r.id}`} className={`rr-card ${d ? 'done' : ''} ${next?.id === r.id ? 'current' : ''}`}>
              <span className="rr-n">{r.n}</span>
              <div>
                <h3>{r.title}</h3>
                <p className="ipa">{r.sound}</p>
                <p className="fr small muted">
                  {r.words.slice(0, 3).map((w, i) => (
                    <span key={i}>
                      <Highlight word={w[0]} pattern={r.pattern} />
                      {i < 2 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              </div>
              {d && <span className="check-badge">✓</span>}
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function ReadRulePage() {
  const { id } = useParams()
  const r = readRules.find((x) => x.id === id)
  const st = useStore()
  const [mode, setMode] = useState<'learn' | 'drill'>('learn')
  const [k, setK] = useState(0)
  const [done, setDone] = useState(false)
  const ex = useMemo(() => (r ? readRuleExercises(r) : []), [r, k])
  useEffect(() => {
    if (r) prefetch([...r.words.map((w) => w[0]), ...(r.traps ?? []).map((t) => t[0]), r.read.fr])
  }, [r])
  if (!r) return <div className="page">Не найдено</div>
  const next = readRules[readRules.indexOf(r) + 1]

  return (
    <div className="page">
      <Link to="/lire" className="back">
        ‹ Все шаги
      </Link>
      <header className="sound-head">
        <div className="sound-hero">
          <ShapeN n={r.n + 1} size={120} spin />
          <span>{r.sound}</span>
        </div>
        <div>
          <p className="eyebrow">Шаг {r.n} из {readRules.length}</p>
          <h1>{r.title}</h1>
          <div className="steps">
            <button className={`step ${mode === 'learn' ? 'on' : ''}`} onClick={() => setMode('learn')}>
              <span>1</span> Правило
            </button>
            <button className={`step ${mode === 'drill' ? 'on' : ''}`} onClick={() => setMode('drill')}>
              <span>2</span> Тренировка
            </button>
          </div>
        </div>
      </header>

      {mode === 'learn' ? (
        <>
          <div className="card rule-card">
            <Md text={r.rule} />
            <div className="tip">
              <Md text={r.hint} />
            </div>
          </div>

          <div className="card">
            <div className="row between wrap gap">
              <h2>Прочитай сама, потом проверь</h2>
              <button className="btn ghost sm" onClick={() => st.addWords(r.words.map(([fr, ru]) => ({ fr, ru })), r.id)}>
                + Слова в повтор
              </button>
            </div>
            <p className="muted small">Метод «сначала попробуй»: прочитай слово вслух, потом нажми, чтобы услышать правильно. Своя попытка запоминается лучше, чем готовый ответ.</p>
            <div className="read-words">
              {r.words.map(([fr, ru]) => (
                <WordTile key={fr} fr={fr} ru={ru} pattern={r.pattern} />
              ))}
            </div>
          </div>

          {r.traps && (
            <div className="card trap">
              <h2>Ловушки</h2>
              <div className="read-words">
                {r.traps.map(([fr, ru, why]) => (
                  <WordTile key={fr} fr={fr} ru={ru} note={why} pattern={r.pattern} />
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h2>Фраза для чтения</h2>
            <p className="fr readline">
              <Highlight word={r.read.fr} pattern={r.pattern} />
            </p>
            <div className="row gap">
              <SpeakBtn text={r.read.fr} />
              <SpeakBtn text={r.read.fr} slow />
            </div>
            <p><Tr text={r.read.fr} syll /></p>
            <p className="muted">{r.read.ru}</p>
            <SpeechCheck text={r.read.fr} />
          </div>

          <div className="next-row">
            <button className="btn primary big" onClick={() => setMode('drill')}>
              Тренировка
            </button>
          </div>
        </>
      ) : (
        <div className="card">
          <Runner
            key={k}
            items={ex}
            title={r.title}
            onFinish={(s) => {
              st.completeItem(r.id, s, 40)
              st.markDone('read-rule')
              setDone(true)
            }}
          />
          {done && (
            <div className="row gap center wrap">
              <button
                className="btn ghost"
                onClick={() => {
                  setDone(false)
                  setK((x) => x + 1)
                }}
              >
                Еще раз
              </button>
              {next ? (
                <Link className="btn primary" to={`/lire/${next.id}`}>
                  Следующий шаг: {next.title}
                </Link>
              ) : (
                <Link className="btn primary" to="/">
                  На главную
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function WordTile({ fr, ru, pattern, note }: { fr: string; ru: string; pattern: string; note?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`word-tile ${open ? 'open' : ''}`}>
      <button type="button" className="wt-hit" onClick={() => (sfx('tap'), setOpen(true), speak(fr))}>
        <span className="fr wt-word" lang="fr">
          <Highlight word={fr} pattern={pattern} />
        </span>
        {open ? (
          <>
            <Tr text={fr} syll force />
            <span className="wt-ru">{ru}</span>
            {note && <span className="wt-note">{note}</span>}
          </>
        ) : (
          <span className="wt-check">Проверить</span>
        )}
      </button>
      {open && (
        <div className="wt-foot">
          <SpeakBtn text={fr} small />
          <SpeakBtn text={fr} small slow />
          <AddBtn word={fr} ru={ru} source="reading" />
          <NativeLinks word={fr} />
        </div>
      )}
    </div>
  )
}
