import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, dueCards, newLearnedToday, previewIntervals, Rating, State, type StoredCard } from '../lib/store'
import { speak } from '../lib/speech'
import { sfx } from '../lib/fx'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { AccentBar } from '../components/Exercises'
import { check } from '../lib/text'
import { Gear } from '../components/Shapes'
import { units } from '../data/curriculum'
import type { Grade } from 'ts-fsrs'

export function WordsHome() {
  const s = useStore()
  const all = Object.values(s.cards)
  const due = dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards))
  const [q, setQ] = useState('')
  const [fr, setFr] = useState('')
  const [ru, setRu] = useState('')
  const filtered = all.filter((c) => !q || c.fr.toLowerCase().includes(q.toLowerCase()) || c.ru.toLowerCase().includes(q.toLowerCase()))
  const counts = {
    new: all.filter((c) => c.card.state === State.New).length,
    learning: all.filter((c) => c.card.state === State.Learning || c.card.state === State.Relearning).length,
    review: all.filter((c) => c.card.state === State.Review).length,
  }
  const srcName = (src: string) => units.find((u) => u.id === src)?.title ?? (src === 'me' ? 'Мои' : src)

  return (
    <div className="page">
      <header className="page-head row between wrap gap">
        <div>
          <p className="eyebrow">Vocabulaire · FSRS</p>
          <h1>Слова</h1>
          <p className="lead">Интервальное повторение по алгоритму FSRS: карточка вернется, когда ты начнешь ее забывать.</p>
        </div>
        <Gear size={90} spin />
      </header>

      <div className="stats">
        <div className="stat">
          <b>{due.length}</b>
          <span>к повтору сейчас</span>
        </div>
        <div className="stat">
          <b>{counts.new}</b>
          <span>новых</span>
        </div>
        <div className="stat">
          <b>{counts.learning}</b>
          <span>изучаются</span>
        </div>
        <div className="stat">
          <b>{counts.review}</b>
          <span>в долгой памяти</span>
        </div>
      </div>

      <div className="row gap wrap">
        <Link to="/mots/revision" className={`btn primary big ${due.length ? '' : 'disabled'}`}>
          Начать повтор ({due.length})
        </Link>
      </div>

      <div className="card">
        <h2>Добавить свое слово</h2>
        <p className="muted small">Fluent Forever: слова из твоей жизни запоминаются лучше. Например, из книги, которую читаешь.</p>
        <form
          className="add-form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!fr.trim() || !ru.trim()) return
            s.addWords([{ fr: fr.trim(), ru: ru.trim() }], 'me')
            setFr('')
            setRu('')
          }}
        >
          <input className="inp" placeholder="по-французски" value={fr} onChange={(e) => setFr(e.target.value)} />
          <input className="inp" placeholder="перевод" value={ru} onChange={(e) => setRu(e.target.value)} />
          <button className="btn primary">Добавить</button>
        </form>
        <AccentBar onPick={(c) => setFr((v) => v + c)} />
      </div>

      <div className="card">
        <div className="row between wrap gap">
          <h2>Колода ({all.length})</h2>
          <input className="inp search" placeholder="Поиск" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {!all.length && <p className="muted">Пока пусто. Слова добавляются автоматически, когда проходишь уроки.</p>}
        <div className="word-list">
          {filtered.map((c) => (
            <div key={c.id} className="word-row">
              <SpeakBtn text={c.fr} small />
              <span className="fr">{c.fr}</span>
              <span className="ipa">{c.ipa}</span>
              <span className="ru">{c.ru} <NativeLinks word={c.fr} /></span>
              <span className="muted small">{srcName(c.source)}</span>
              <span className={`state st-${c.card.state}`}>{['новое', 'учу', 'знаю', 'повтор'][c.card.state]}</span>
              <span className="muted small">{c.card.state === State.New ? '' : new Date(c.card.due).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}</span>
              <button className="x" title="Удалить" onClick={() => s.removeCard(c.id)}>
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type Mode = 'recall' | 'listen' | 'produce'

export function Review() {
  const s = useStore()
  const initial = useMemo(() => dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).map((c) => c.id), [])
  const [queue, setQueue] = useState<string[]>(initial)
  const [flip, setFlip] = useState(false)
  const [typed, setTyped] = useState('')
  const [verdict, setVerdict] = useState<string | null>(null)
  const [count, setCount] = useState(0)
  const id = queue[0]
  const c: StoredCard | undefined = id ? s.cards[id] : undefined
  // Чередуем направления: узнавание, на слух, воспроизведение (активное вспоминание)
  const mode: Mode = useMemo(() => (!c ? 'recall' : c.card.state === State.New ? 'recall' : (['recall', 'listen', 'produce'] as Mode[])[(c.card.reps + count) % 3]), [id])

  useEffect(() => {
    setFlip(false)
    setTyped('')
    setVerdict(null)
    if (c && mode === 'listen') speak(c.fr)
  }, [id])

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      if (e.key === ' ' && !flip) {
        e.preventDefault()
        reveal()
      } else if (flip && ['1', '2', '3', '4'].includes(e.key)) grade(Number(e.key) as Grade)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  useEffect(() => {
    if (!c && count > 0) s.markDone('review')
  }, [c, count])

  if (!c)
    return (
      <div className="page center-page">
        <Gear size={120} spin />
        <h1>Готово на сейчас!</h1>
        <p className="lead">Повторено карточек: {count}. Следующие вернутся по расписанию FSRS.</p>
        <div className="row gap center">
          <Link to="/" className="btn primary">
            На главную
          </Link>
          <Link to="/carte" className="btn ghost">
            К урокам
          </Link>
        </div>
      </div>
    )

  const reveal = () => {
    setFlip(true)
    if (mode !== 'listen') speak(c.fr)
  }
  const grade = (g: Grade) => {
    sfx(g === Rating.Again ? 'bad' : 'good')
    s.review(c.id, g)
    setCount((n) => n + 1)
    setQueue((q) => {
      const rest = q.slice(1)
      return g === Rating.Again ? [...rest.slice(0, 3), c.id, ...rest.slice(3)] : rest
    })
  }
  const iv = previewIntervals(c.card)

  return (
    <div className="page review">
      <div className="row between">
        <Link to="/mots" className="back">
          ‹ Слова
        </Link>
        <span className="muted">Осталось: {queue.length}</span>
      </div>
      <div className={`flash ${flip ? 'flipped' : ''}`}>
        <span className="mode">{mode === 'recall' ? 'Вспомни перевод' : mode === 'listen' ? 'Что это за слово?' : 'Как сказать по-французски?'}</span>
        {mode === 'recall' && (
          <>
            <p className="fr huge">{c.fr}</p>
            {c.ipa && <p className="ipa">{c.ipa}</p>}
          </>
        )}
        {mode === 'listen' && (
          <div className="row gap center">
            <SpeakBtn text={c.fr} />
            <SpeakBtn text={c.fr} slow />
          </div>
        )}
        {mode === 'produce' && (
          <>
            <p className="huge">{c.ru}</p>
            {!flip && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const v = check(typed, c.fr.split('/')[0])
                  setVerdict(v === 'exact' ? 'Верно!' : v === 'accents' ? 'Верно, но проверь акценты' : 'Не совсем')
                  reveal()
                }}
              >
                <input className="inp" autoFocus value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Напиши или скажи вслух, затем открой" autoCapitalize="off" spellCheck={false} />
                <AccentBar onPick={(ch) => setTyped((t) => t + ch)} />
              </form>
            )}
          </>
        )}
        {flip && (
          <div className="answer">
            {mode !== 'recall' && <p className="fr huge">{c.fr}</p>}
            {mode !== 'recall' && c.ipa && <p className="ipa">{c.ipa}</p>}
            {mode !== 'produce' && <p className="big">{c.ru}</p>}
            {verdict && <p className="pill">{verdict}</p>}
            {c.ex && (
              <p>
                <span className="fr-em">{c.ex}</span> <span className="muted">{c.exRu}</span>
              </p>
            )}
            <div className="row gap center">
              <SpeakBtn text={c.fr} small />
              <NativeLinks word={c.fr} />
            </div>
            <SpeechCheck text={c.fr} compact />
          </div>
        )}
      </div>
      {!flip ? (
        <button className="btn primary big wide" onClick={reveal}>
          Показать ответ <kbd>пробел</kbd>
        </button>
      ) : (
        <div className="grades">
          <button className="g again" onClick={() => grade(Rating.Again)}>
            Снова<small>{iv[Rating.Again]}</small>
          </button>
          <button className="g hard" onClick={() => grade(Rating.Hard)}>
            Трудно<small>{iv[Rating.Hard]}</small>
          </button>
          <button className="g good" onClick={() => grade(Rating.Good)}>
            Хорошо<small>{iv[Rating.Good]}</small>
          </button>
          <button className="g easy" onClick={() => grade(Rating.Easy)}>
            Легко<small>{iv[Rating.Easy]}</small>
          </button>
        </div>
      )}
    </div>
  )
}
