import { Tr } from '../components/Fr'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { phonemeGroups, phonemes } from '../data/phonetics'
import { useStore } from '../lib/store'
import { phonemeExercises } from '../lib/gen'
import { speak } from '../lib/speech'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { Runner } from '../components/Exercises'
import { Md } from '../components/Md'
import { ShapeN } from '../components/Shapes'

export function SoundsList() {
  const done = useStore((s) => s.phonemes)
  const groups = Object.keys(phonemeGroups) as (keyof typeof phonemeGroups)[]
  const n = Object.keys(done).length
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Phonétique</p>
        <h1>Звуки французского</h1>
        <p className="lead">
          Сначала уши и рот, потом слова: так учат в Fluent Forever и Phonétique progressive. Пройдено {n} из {phonemes.length}.
        </p>
      </header>
      {groups.map((g) => (
        <section key={g} className="sound-group">
          <h2>{phonemeGroups[g]}</h2>
          <div className="sound-grid">
            {phonemes
              .filter((p) => p.group === g)
              .map((p) => (
                <Link key={p.id} to={`/sons/${p.id}`} className={`sound ${done[p.id] ? 'done' : ''}`}>
                  <span className="sound-ipa">{p.ipa}</span>
                  <span className="sound-title">{p.title}</span>
                  <span className="sound-sp muted small">{p.spellings.slice(0, 3).join(' · ')}</span>
                  {done[p.id] && <span className="check">✓</span>}
                </Link>
              ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function SoundPage() {
  const { id } = useParams()
  const p = phonemes.find((x) => x.id === id)
  const st = useStore()
  const [drill, setDrill] = useState(false)
  const [k, setK] = useState(0)
  const ex = useMemo(() => (p ? phonemeExercises(p) : []), [p, k])
  if (!p) return <div className="page">Не найдено</div>
  const idx = phonemes.indexOf(p)
  const next = phonemes[idx + 1]

  return (
    <div className="page">
      <Link to="/sons" className="back">
        ‹ Все звуки
      </Link>
      <header className="sound-head">
        <div className="sound-hero">
          <ShapeN n={idx + 2} size={130} spin />
          <span>{p.ipa}</span>
        </div>
        <div>
          <p className="eyebrow">{phonemeGroups[p.group]}</p>
          <h1>{p.title}</h1>
          <div className="chips">
            {p.spellings.map((s) => (
              <span key={s} className="chip static">
                {s}
              </span>
            ))}
          </div>
        </div>
      </header>

      {!drill ? (
        <>
          <div className="card">
            <h2>Как произносить</h2>
            <Md text={p.how} />
            <div className="tip">
              <Md text={p.ruHint} />
            </div>
          </div>

          <div className="card">
            <h2>Слова</h2>
            <div className="vocab">
              {p.words.map((w) => (
                <div key={w.fr} className="vcard" onClick={() => speak(w.fr)}>
                  <div className="row between top">
                    <div>
                      <p className="fr">{w.fr}</p>
                      <Tr text={w.fr} syll />
                      <p className="ipa">{w.ipa}</p>
                    </div>
                    <SpeakBtn text={w.fr} small />
                  </div>
                  <p className="ru">{w.ru}</p>
                  <NativeLinks word={w.fr} />
                </div>
              ))}
            </div>
          </div>

          {p.pairs && (
            <div className="card">
              <h2>Минимальные пары</h2>
              <p className="muted">Слова, которые отличаются одним звуком. Послушай разницу.</p>
              <div className="pairs">
                {p.pairs.map((pr) => (
                  <div key={pr.a + pr.b} className="pair">
                    <button className="opt" onClick={() => speak(pr.a)}>
                      <span className="fr">{pr.a}</span> <span className="ipa">{pr.ipaA}</span>
                    </button>
                    <span className="muted">vs</span>
                    <button className="opt" onClick={() => speak(pr.b)}>
                      <span className="fr">{pr.b}</span> <span className="ipa">{pr.ipaB}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {p.sentence && (
            <div className="card">
              <h2>Фраза на этот звук</h2>
              <div className="row gap">
                <p className="fr big">{p.sentence.fr}</p>
                <SpeakBtn text={p.sentence.fr} />
                <SpeakBtn text={p.sentence.fr} slow />
              </div>
              <p><Tr text={p.sentence.fr} /></p>
              <p className="muted">{p.sentence.ru}</p>
              <SpeechCheck text={p.sentence.fr} />
            </div>
          )}

          <div className="next-row">
            <button className="btn primary big" onClick={() => setDrill(true)}>
              Тренировка звука
            </button>
          </div>
        </>
      ) : (
        <div className="card">
          <Runner
            key={k}
            items={ex}
            title={p.title}
            onFinish={(s) => {
              st.completePhoneme(p.id, s)
            }}
          />
          <div className="row gap center wrap">
            <button className="btn ghost" onClick={() => setK((x) => x + 1)}>
              Еще раз
            </button>
            <button className="btn ghost" onClick={() => setDrill(false)}>
              К теории
            </button>
            {next && (
              <Link className="btn primary" to={`/sons/${next.id}`} onClick={() => setDrill(false)}>
                Следующий звук: {next.title}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
