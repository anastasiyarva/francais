import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { readings } from '../data/readings'
import { useStore } from '../lib/store'
import { speak, prefetch } from '../lib/speech'
import { NativeLinks, SpeakBtn } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Flower } from '../components/Shapes'
import { alertToast } from './UnitPage'

export function ReadingList() {
  const done = useStore((s) => s.readings)
  return (
    <div className="page">
      <header className="page-head row between wrap gap">
        <div>
          <p className="eyebrow">Lecture</p>
          <h1>Чтение и аудирование</h1>
          <p className="lead">Адаптированные тексты для взрослых. Нажми на любое слово, чтобы услышать его.</p>
        </div>
        <Flower size={90} spin />
      </header>
      <div className="read-grid">
        {readings.map((r) => (
          <Link key={r.id} to={`/lecture/${r.id}`} className={`read-card ${done[r.id] ? 'done' : ''}`}>
            <span className={`badge lv-${r.level}`}>{r.level}</span>
            <h3 className="fr">{r.title}</h3>
            <p className="muted small">{r.topic}</p>
            <p className="excerpt">{r.paragraphs[0].fr}</p>
            {done[r.id] && <span className="pill good">Прочитано · {Math.round(done[r.id].score * 100)}%</span>}
          </Link>
        ))}
      </div>
    </div>
  )
}

export function ReadingPage() {
  const { id } = useParams()
  const r = readings.find((x) => x.id === id)
  const st = useStore()
  const [mode, setMode] = useState<'read' | 'listen' | 'quiz'>('read')
  const [showRu, setShowRu] = useState<Record<number, boolean>>({})
  const [playing, setPlaying] = useState(-1)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (r) prefetch(r.paragraphs.map((p) => p.fr))
  }, [r])
  if (!r) return <div className="page">Не найдено</div>

  const playAll = async () => {
    for (let i = 0; i < r.paragraphs.length; i++) {
      setPlaying(i)
      await speak(r.paragraphs[i].fr)
      await new Promise((res) => setTimeout(res, 400))
    }
    setPlaying(-1)
  }

  return (
    <div className="page">
      <Link to="/lecture" className="back">
        ‹ Все тексты
      </Link>
      <header className="page-head">
        <p className="eyebrow">
          {r.level} · {r.topic}
        </p>
        <h1 className="fr">{r.title}</h1>
        <div className="steps">
          <button className={`step ${mode === 'listen' ? 'on' : ''}`} onClick={() => setMode('listen')}>
            <span>1</span> Слушать без текста
          </button>
          <button className={`step ${mode === 'read' ? 'on' : ''}`} onClick={() => setMode('read')}>
            <span>2</span> Читать
          </button>
          <button className={`step ${mode === 'quiz' ? 'on' : ''}`} onClick={() => setMode('quiz')}>
            <span>3</span> Вопросы
          </button>
        </div>
      </header>

      {mode === 'listen' && (
        <div className="card center">
          <p className="lead">Сначала послушай текст целиком, не подглядывая. Что ты поняла?</p>
          <div className="row gap center">
            <button className="btn primary big" onClick={playAll}>
              ▶ Слушать
            </button>
            <button className="btn ghost" onClick={() => setMode('read')}>
              Перейти к тексту
            </button>
          </div>
          {playing >= 0 && (
            <p className="muted">
              Абзац {playing + 1} из {r.paragraphs.length}
            </p>
          )}
        </div>
      )}

      {mode === 'read' && (
        <>
          <div className="card reader">
            <div className="row gap">
              <button className="btn primary" onClick={playAll}>
                ▶ Читать вслух
              </button>
            </div>
            {r.paragraphs.map((p, i) => (
              <div key={i} className={`para ${playing === i ? 'playing' : ''}`}>
                <p className="fr text">
                  {p.fr.split(/(\s+)/).map((w, j) =>
                    /\s+/.test(w) ? (
                      w
                    ) : (
                      <span key={j} className="w" onClick={() => speak(w.replace(/[«»,.!?:;]/g, ''), { rate: 0.85 })}>
                        {w}
                      </span>
                    ),
                  )}
                </p>
                <div className="row gap-s">
                  <SpeakBtn text={p.fr} small />
                  <SpeakBtn text={p.fr} small slow />
                  <button className="btn ghost sm" onClick={() => setShowRu((s) => ({ ...s, [i]: !s[i] }))}>
                    {showRu[i] ? 'Скрыть' : 'Перевод'}
                  </button>
                </div>
                {showRu[i] && <p className="ru">{p.ru}</p>}
              </div>
            ))}
          </div>
          <div className="card">
            <div className="row between wrap gap">
              <h2>Словарик</h2>
              <button
                className="btn primary"
                onClick={() => {
                  const n = st.addWords(r.glossary, r.id)
                  alertToast(n ? `Добавлено ${n} слов` : 'Уже в колоде')
                }}
              >
                + В повтор
              </button>
            </div>
            <div className="vocab">
              {r.glossary.map((w) => (
                <div key={w.fr} className="vcard" onClick={() => speak(w.fr)}>
                  <p className="fr">{w.fr}</p>
                  <p className="ipa">{w.ipa}</p>
                  <p className="ru">{w.ru}</p>
                  <NativeLinks word={w.fr} />
                </div>
              ))}
            </div>
          </div>
          <div className="next-row">
            <button className="btn primary big" onClick={() => setMode('quiz')}>
              Проверить понимание
            </button>
          </div>
        </>
      )}

      {mode === 'quiz' && (
        <div className="card">
          <Runner
            items={r.questions.map((q) => ({ type: 'choice', prompt: q.q, audio: q.q, options: q.options, answer: q.answer }))}
            title="Compréhension"
            onFinish={(s) => {
              st.completeReading(r.id, s)
              st.markDone('text')
              setDone(true)
            }}
          />
          {done && (
            <div className="row center gap">
              <Link className="btn primary" to="/lecture">
                Другие тексты
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
