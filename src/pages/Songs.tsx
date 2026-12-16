import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { modernSongs, songLinks, songs } from '../data/songs'
import { useStore } from '../lib/store'
import { songExercises } from '../lib/gen'
import { speak, prefetch } from '../lib/speech'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Star } from '../components/Shapes'
import { alertToast } from './UnitPage'

export function SongsList() {
  const st = useStore()
  return (
    <div className="page">
      <header className="page-head row between wrap gap">
        <div>
          <p className="eyebrow">Chansons</p>
          <h1>Песни</h1>
          <p className="lead">Песни запоминаются лучше всего: мелодия держит слова и ритм. Слушай построчно, подпевай, заполняй пропуски.</p>
        </div>
        <Star size={90} spin />
      </header>

      <h2>Учить с текстом</h2>
      <p className="muted small">Старинные песни: текст, перевод построчно, упражнения.</p>
      <div className="song-grid">
        {songs.map((s, i) => (
          <Link key={s.id} to={`/chansons/${s.id}`} className={`song-card c${i % 6} ${st.progress[s.id] ? 'done' : ''}`}>
            <span className={`badge lv-${s.level}`}>{s.level}</span>
            <h3 className="fr">{s.title}</h3>
            <p className="small">{s.year}</p>
            <p className="fr-em small first-line">«{s.lines[0].fr}»</p>
            {st.progress[s.id] && <span className="pill good">Выучена</span>}
          </Link>
        ))}
      </div>

      <h2 className="mt">Современные хиты</h2>
      <p className="muted small">Тексты этих песен защищены авторским правом, поэтому здесь ключевые слова и что слушать. Сама песня и текст с переводом по кнопкам.</p>
      <div className="modern-list">
        {modernSongs.map((m) => (
          <div key={m.title} className="modern">
            <div className="modern-head">
              <div>
                <h3 className="fr">{m.title}</h3>
                <p className="muted small">
                  {m.artist} · {m.year} · <span className={`lvl lv-t-${m.level}`}>{m.level}</span>
                </p>
              </div>
              <div className="row gap-s wrap">
                <a className="btn sm primary" href={songLinks.yt(`${m.artist} ${m.title}`)} target="_blank" rel="noreferrer">
                  ▶ Слушать
                </a>
                <a className="btn sm ghost" href={songLinks.lyr(`${m.artist} ${m.title}`)} target="_blank" rel="noreferrer">
                  Текст и перевод
                </a>
              </div>
            </div>
            <p className="small">{m.about}</p>
            <div className="chips">
              {m.words.map((w) => (
                <button key={w.fr} className="chip static" onClick={() => speak(w.fr)}>
                  <b className="fr">{w.fr}</b> {w.ru}
                </button>
              ))}
              <button
                className="chip static add"
                onClick={() => {
                  const n = st.addWords(m.words, `song:${m.title}`)
                  alertToast(n ? `+${n} слов в повтор` : 'Уже в колоде')
                }}
              >
                + в повтор
              </button>
            </div>
            <p className="small muted">Обрати внимание: {m.grammar}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function SongPage() {
  const { id } = useParams()
  const s = songs.find((x) => x.id === id)
  const st = useStore()
  const [mode, setMode] = useState<'listen' | 'learn'>('listen')
  const [cur, setCur] = useState(-1)
  const [showRu, setShowRu] = useState(true)
  const [k, setK] = useState(0)
  const [finished, setFinished] = useState(false)
  const stopRef = useRef(false)
  const ex = useMemo(() => (s ? songExercises(s) : []), [s, k])
  useEffect(() => {
    if (s) prefetch(s.lines.map((l) => l.fr))
  }, [s])
  if (!s) return <div className="page">Не найдено</div>

  const playFrom = async (start: number, rate?: number) => {
    stopRef.current = false
    for (let i = start; i < s.lines.length; i++) {
      if (stopRef.current) break
      setCur(i)
      await speak(s.lines[i].fr, rate ? { rate } : {})
      await new Promise((r) => setTimeout(r, 300))
    }
    setCur(-1)
  }

  return (
    <div className="page">
      <Link to="/chansons" className="back">
        ‹ Все песни
      </Link>
      <header className="page-head">
        <p className="eyebrow">
          {s.level} · {s.year}
        </p>
        <h1 className="fr">{s.title}</h1>
        <p className="lead">{s.about}</p>
        <div className="row gap wrap">
          <a className="btn primary" href={songLinks.yt(`${s.title} chanson`)} target="_blank" rel="noreferrer">
            ▶ Послушать как поют
          </a>
          <div className="steps">
            <button className={`step ${mode === 'listen' ? 'on' : ''}`} onClick={() => setMode('listen')}>
              <span>1</span> Текст
            </button>
            <button className={`step ${mode === 'learn' ? 'on' : ''}`} onClick={() => setMode('learn')}>
              <span>2</span> Упражнения
            </button>
          </div>
        </div>
      </header>

      {mode === 'listen' ? (
        <>
          <div className="card">
            <div className="row between wrap gap">
              <div className="row gap wrap">
                <button className="btn primary" onClick={() => playFrom(0)}>
                  ▶ Прочитать всю
                </button>
                <button className="btn ghost" onClick={() => playFrom(0, 0.6)}>
                  🐢 Медленно
                </button>
                {cur >= 0 && (
                  <button className="btn ghost" onClick={() => (stopRef.current = true)}>
                    ■ Стоп
                  </button>
                )}
              </div>
              <button className="btn ghost sm" onClick={() => setShowRu((x) => !x)}>
                {showRu ? 'Скрыть перевод' : 'Перевод'}
              </button>
            </div>
            <p className="tip">Как учить песню: 1) послушай исполнение 2) пройди текст построчно здесь, повторяя каждую строку 3) спой вместе с записью 4) сделай упражнения. Озвучка здесь читает, а не поет: она нужна для точного произношения.</p>
            <div className="lyrics">
              {s.lines.map((l, i) => (
                <div key={i} className={`lyric ${cur === i ? 'on' : ''}`}>
                  <div className="row gap-s top">
                    <span className="ln">{i + 1}</span>
                    <div className="grow">
                      <p className="fr lyric-fr">
                        {l.fr.split(/(\s+)/).map((w, j) =>
                          /\s+/.test(w) ? (
                            w
                          ) : (
                            <span key={j} className="w" onClick={() => speak(w.replace(/[«»,.!?:;]/g, ''), { rate: 0.85 })}>
                              {w}
                            </span>
                          ),
                        )}
                      </p>
                      {showRu && <p className="ru small">{l.ru}</p>}
                    </div>
                    <SpeakBtn text={l.fr} small />
                    <SpeakBtn text={l.fr} small slow />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="row between wrap gap">
              <h2>Слова песни</h2>
              <button
                className="btn primary sm"
                onClick={() => {
                  const n = st.addWords(s.vocab, s.id)
                  alertToast(n ? `+${n} слов в повтор` : 'Уже в колоде')
                }}
              >
                + В повтор
              </button>
            </div>
            <p className="small muted">Что учим: {s.learn}</p>
            <div className="vocab">
              {s.vocab.map((w) => (
                <div key={w.fr} className="vcard" onClick={() => speak(w.fr)}>
                  <p className="fr">{w.fr}</p>
                  <p className="ipa">{w.ipa}</p>
                  <p className="ru">{w.ru}</p>
                  <NativeLinks word={w.fr} />
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h2>Спой первую строку</h2>
            <p className="fr big">{s.lines[0].fr}</p>
            <SpeechCheck text={s.lines[0].fr} />
          </div>
          <div className="next-row">
            <button className="btn primary big" onClick={() => setMode('learn')}>
              К упражнениям
            </button>
          </div>
        </>
      ) : (
        <div className="card">
          <Runner
            key={k}
            items={ex}
            title={s.title}
            onFinish={(score) => {
              st.completeItem(s.id, score, 40)
              st.addWords(s.vocab, s.id)
              st.markDone('song')
              setFinished(true)
            }}
          />
          {finished && (
            <div className="row gap center wrap">
              <button
                className="btn ghost"
                onClick={() => {
                  setFinished(false)
                  setK((x) => x + 1)
                }}
              >
                Еще раз
              </button>
              <Link className="btn primary" to="/chansons">
                Другие песни
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
