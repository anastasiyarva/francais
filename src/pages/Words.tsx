import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore, deckOf, dueCards, newLearnedToday, previewIntervals, Rating, State, type StoredCard } from '../lib/store'
import { speak, prefetch } from '../lib/speech'
import { confetti, sfx, toast } from '../lib/fx'
import { useUI } from '../lib/ui'
import { AddBtn, FrText, Tr } from '../components/Fr'
import { NativeLinks, SpeakBtn, SpeechCheck } from '../components/Audio'
import { AccentBar, useInput } from '../components/Exercises'
import { check, head, sample, shuffle } from '../lib/text'
import { setGroups, wordSets } from '../data/sets'
import type { Grade } from 'ts-fsrs'

export const plural = (n: number, one: string, few: string, many: string) => {
  const r = new Intl.PluralRules('ru').select(n)
  return `${n} ${r === 'one' ? one : r === 'few' ? few : many}`
}
const nCards = (n: number) => plural(n, 'карточка', 'карточки', 'карточек')
const STATE = ['новая', 'учу', 'знаю', 'забыла']

function useDecks() {
  const cards = useStore((s) => s.cards)
  const own = useStore((s) => s.decks)
  return useMemo(() => {
    const by = new Map<string, StoredCard[]>()
    for (const c of Object.values(cards)) {
      const d = deckOf(c)
      by.set(d, [...(by.get(d) ?? []), c])
    }
    const list: { id: string; name: string; tone: string; cards: StoredCard[] }[] = [{ id: 'me', name: 'Мои слова', tone: 'pink', cards: by.get('me') ?? [] }]
    for (const [id, d] of Object.entries(own)) list.push({ id, name: d.name, tone: d.tone, cards: by.get(id) ?? [] })
    if (by.get('lessons')) list.push({ id: 'lessons', name: 'Из уроков, текстов и песен', tone: 'green', cards: by.get('lessons')! })
    if (by.get('freq')) list.push({ id: 'freq', name: 'Из 3000 частых', tone: 'sky', cards: by.get('freq')! })
    for (const s of wordSets) if (by.get(s.id)) list.push({ id: s.id, name: s.title, tone: s.tone, cards: by.get(s.id)! })
    return list
  }, [cards, own])
}

export function WordsHome() {
  const s = useStore()
  const show = useUI((u) => u.show)
  const decks = useDecks()
  const all = Object.values(s.cards)
  const due = dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).length
  const known = all.filter((c) => c.card.state === State.Review).length
  const [name, setName] = useState<string | null>(null)
  return (
    <div className="page">
      <header className="page-head">
        <h1>Карточки</h1>
        <p className="lead">Нажми на любое французское слово в приложении, и его можно добавить сюда. Карточка сама вернется, когда ты начнешь ее забывать.</p>
      </header>

      <div className="tiles2">
        <Link to="/mots/revision" className={`tile-big g-green ${due ? '' : 'off'}`}>
          <span className="tb-num">{due}</span>
          <span className="tb-lab">{due ? 'пора повторить' : 'все повторено'}</span>
          <span className="btn primary">{due ? 'Повторить' : 'Посмотреть'}</span>
        </Link>
        <button type="button" className="tile-big g-pink" onClick={() => show()}>
          <span className="tb-num">+</span>
          <span className="tb-lab">Своя карточка: слово, перевод, картинка, ассоциация</span>
          <span className="btn primary">Добавить слово</span>
        </button>
      </div>
      <Link to="/mots/top" className="continue g-sky top-link">
        <div className="continue-body">
          <h2>3000 самых частых слов</h2>
          <p>Первые сто слов это больше половины всего, что говорят в фильмах и пишут в книгах. Идешь по сотням, знакомые отмечаешь, новые забираешь в карточки.</p>
        </div>
        <span className="btn primary big">Открыть</span>
      </Link>
      {all.length > 0 && (
        <p className="muted small">
          Всего {nCards(all.length)}, в долгой памяти {known}.
        </p>
      )}

      <div className="row between wrap gap mt">
        <h2>Мои колоды</h2>
        {name === null ? (
          <button type="button" className="btn ghost sm" onClick={() => setName('')}>
            + Новая колода
          </button>
        ) : (
          <form
            className="row gap-s"
            onSubmit={(e) => {
              e.preventDefault()
              if (name.trim()) s.addDeck(name)
              setName(null)
            }}
          >
            <input className="inp" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Название колоды" aria-label="Название колоды" />
            <button className="btn primary sm" disabled={!name.trim()}>
              Создать
            </button>
          </form>
        )}
      </div>
      <div className="fold-grid">
        {decks.map((d) => (
          <Link key={d.id} to={`/mots/${encodeURIComponent(d.id)}`} className={`folder f-${d.tone}`}>
            <span className="folder-tab">{nCards(d.cards.length)}</span>
            <h3>{d.name}</h3>
            <div className="mini-stack" lang="fr">
              {d.cards.slice(-3).map((c) => (
                <span key={c.id}>
                  {c.emoji} {head(c.fr)}
                </span>
              ))}
              {!d.cards.length && <span className="muted" lang="ru">Пока пусто</span>}
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt">Слова по темам</h2>
      <p className="muted small">Открой набор и забери себе все, что нравится. У каждого слова есть пример и история.</p>
      {setGroups.map((g) => (
        <section key={g.title} className="set-group">
          <h3>{g.title}</h3>
          <div className="set-grid">
            {g.sets.map((x) => {
              const have = x.words.filter((w) => s.cards[w.fr.toLowerCase()]).length
              return (
                <Link key={x.id} to={`/mots/${encodeURIComponent(x.id)}`} className={`set g-${x.tone}`}>
                  <span className="set-em" aria-hidden>
                    {x.words.slice(0, 3).map((w) => w.emoji).join(' ')}
                  </span>
                  <h4>{x.title}</h4>
                  <p>{x.sub}</p>
                  <span className="set-n">{have ? `${have} из ${x.words.length} у тебя` : plural(x.words.length, 'слово', 'слова', 'слов')}</span>
                </Link>
              )
            })}
          </div>
        </section>
      ))}
    </div>
  )
}

export type Item = { fr: string; ru: string; emoji?: string; ex?: string; exRu?: string; note?: string; card?: StoredCard }

export function DeckPage() {
  const id = decodeURIComponent(useParams().id ?? '')
  const s = useStore()
  const show = useUI((u) => u.show)
  const nav = useNavigate()
  const decks = useDecks()
  const set = wordSets.find((x) => x.id === id)
  const deck = decks.find((d) => d.id === id)
  const [mode, setMode] = useState<'list' | 'flip' | 'pairs'>('list')
  const [q, setQ] = useState('')
  const items: Item[] = useMemo(
    () => (set ? set.words.map((w) => ({ ...w, card: s.cards[w.fr.toLowerCase()] })) : (deck?.cards ?? []).map((c) => ({ fr: c.fr, ru: c.ru, emoji: c.emoji, ex: c.ex, exRu: c.exRu, note: c.note, card: c }))),
    [set, deck, s.cards],
  )
  const title = set?.title ?? deck?.name
  if (!title)
    return (
      <div className="page">
        <Link to="/mots" className="back">‹ Карточки</Link>
        <p>Такой колоды нет.</p>
      </div>
    )
  const missing = set ? set.words.filter((w) => !s.cards[w.fr.toLowerCase()]) : []
  const nq = q.trim().toLowerCase()
  const list = nq ? items.filter((x) => x.fr.toLowerCase().includes(nq) || x.ru.toLowerCase().includes(nq)) : items

  return (
    <div className="page">
      {mode === 'list' ? (
        <Link to="/mots" className="back">
          ‹ Карточки
        </Link>
      ) : (
        <button className="back" onClick={() => setMode('list')}>
          ‹ {title}
        </button>
      )}
      <header className="page-head">
        <h1>{title}</h1>
        {set && <p className="lead">{set.sub}</p>}
        {mode === 'list' && (
          <div className="row gap wrap">
            <button className="btn primary" disabled={!items.length} onClick={() => setMode('flip')}>
              Листать карточки
            </button>
            <button className="btn ghost" disabled={items.length < 4} title={items.length < 4 ? 'Нужно хотя бы 4 слова' : undefined} onClick={() => setMode('pairs')}>
              Игра «Пары»
            </button>
            {missing.length > 0 && (
              <button
                className="btn ghost"
                onClick={() => {
                  const n = s.addWords(missing, set!.id)
                  toast(`Добавлено: ${nCards(n)}`)
                }}
              >
                + Забрать все в карточки
              </button>
            )}
            {!set && (
              <button className="btn ghost" onClick={() => show({ deck: id.startsWith('deck:') ? id : undefined })}>
                + Слово
              </button>
            )}
          </div>
        )}
      </header>

      {mode === 'flip' && <FlipDeck items={items} onExit={() => setMode('list')} />}
      {mode === 'pairs' && <Pairs items={items} onExit={() => setMode('list')} />}
      {mode === 'list' && (
        <>
          {items.length > 12 && <input className="inp search" type="search" placeholder="Найти слово" aria-label="Найти слово" value={q} onChange={(e) => setQ(e.target.value)} />}
          {!items.length && (
            <div className="card center empty">
              <p>Здесь появятся слова, которые ты добавишь сама.</p>
              <button className="btn primary" onClick={() => show({ deck: id.startsWith('deck:') ? id : undefined })}>
                Добавить первое
              </button>
            </div>
          )}
          <div className="wcards">
            {list.map((x) => (
              <article key={x.fr} className="wcard">
                <div className="wc-top">
                  <span className="wc-em" aria-hidden>
                    {x.emoji ?? head(x.fr).replace(/^(?:le|la|les|l'|un|une)\s*/i, '').charAt(0).toUpperCase()}
                  </span>
                  <span className="row gap-s">
                    <SpeakBtn text={x.fr} small />
                    <SpeakBtn text={x.fr} small slow />
                    {set && <AddBtn word={x.fr} ru={x.ru} ex={x.ex} exRu={x.exRu} emoji={x.emoji} source={set.id} />}
                  </span>
                </div>
                <h3 className="fr" lang="fr">
                  {x.fr}
                </h3>
                <Tr text={x.fr} syll />
                <p className="wc-ru">{x.ru}</p>
                {x.note && <p className="wc-note">{x.note}</p>}
                {x.ex && (
                  <p className="wc-ex">
                    <FrText text={x.ex} ru={x.exRu} />
                    <span className="muted small">{x.exRu}</span>
                  </p>
                )}
                <div className="wc-foot">
                  <NativeLinks word={x.fr} />
                  {x.card && !set && (
                    <span className="row gap-s">
                      <span className={`state st-${x.card.card.state}`}>{STATE[x.card.card.state]}</span>
                      <button className="linkish small" onClick={() => show({ word: x.fr, ru: x.ru })}>
                        Изменить
                      </button>
                      <button
                        className="linkish small"
                        onClick={() => {
                          s.removeCard(x.card!.id)
                          toast('Карточка удалена')
                        }}
                      >
                        Удалить
                      </button>
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
          {nq && !list.length && <p className="muted">По запросу «{q}» ничего нет.</p>}
          {id.startsWith('deck:') && (
            <p className="mt">
              <button
                className="linkish small"
                onClick={() => {
                  s.removeDeck(id)
                  toast('Колода удалена, слова остались в «Мои слова»')
                  nav('/mots')
                }}
              >
                Удалить колоду, слова оставить
              </button>
            </p>
          )}
        </>
      )}
    </div>
  )
}

/** Стопка карточек: нажми, чтобы перевернуть, смахни вправо «знаю», влево «еще раз» */
export function FlipDeck({ items, onExit, onSort, onMore }: { items: Item[]; onExit: () => void; onSort?: (x: Item, knows: boolean) => void; onMore?: () => void }) {
  const [queue, setQueue] = useState(() => (onSort ? items : shuffle(items)))
  const [flip, setFlip] = useState(false)
  const [back, setBack] = useState(false) // сначала русский
  const [known, setKnown] = useState(0)
  const [out, setOut] = useState<'' | 'l' | 'r'>('')
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; dx: number } | null>(null)
  const x = queue[0]
  const total = items.length

  useEffect(() => {
    prefetch(queue.slice(0, 3).map((i) => i.fr))
    if (x && !back) speak(x.fr)
  }, [x])

  const go = (ok: boolean) => {
    if (out || !x) return
    setOut(ok ? 'r' : 'l')
    sfx(ok ? 'good' : 'tap')
    onSort?.(x, ok)
    // ждем, пока карточка улетит: длительность совпадает с CSS
    setTimeout(() => {
      setOut('')
      setFlip(false)
      if (ref.current) ref.current.style.translate = ''
      if (ok) setKnown((n) => n + 1)
      setQueue((q) => (ok || onSort ? q.slice(1) : [...q.slice(1, 4), q[0], ...q.slice(4)]))
    }, 220)
  }
  const turn = () => {
    setFlip((f) => !f)
    if (!flip && back && x) speak(x.fr)
  }

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA|BUTTON|SELECT|A/.test((e.target as HTMLElement).tagName)) return
      if (e.key === ' ') (e.preventDefault(), turn())
      if (e.key === 'ArrowRight') go(true)
      if (e.key === 'ArrowLeft') go(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  useEffect(() => {
    if (!x) confetti()
  }, [!x])

  if (!x && onSort)
    return (
      <div className="card center">
        <h2>Разобрано</h2>
        <p>
          Знаешь {known} из {total}. {total - known > 0 ? `Новых в карточках: ${total - known}, они сами придут на повторение.` : 'Все слова знакомы!'}
        </p>
        <div className="row gap center wrap">
          <button className="btn ghost" onClick={onExit}>
            К списку
          </button>
          {onMore && (
            <button className="btn primary" onClick={onMore}>
              Следующие
            </button>
          )}
        </div>
      </div>
    )
  if (!x)
    return (
      <div className="card center">
        <h2>Колода пройдена</h2>
        <p className="muted">{plural(total, 'слово', 'слова', 'слов')} за один раз. Настоящая проверка будет в «Повторить».</p>
        <div className="row gap center wrap">
          <button className="btn ghost" onClick={() => (setQueue(shuffle(items)), setKnown(0))}>
            Еще раз
          </button>
          <button className="btn primary" onClick={onExit}>
            К списку
          </button>
        </div>
      </div>
    )

  const front = (
    <>
      {x.emoji && <span className="fc-em">{x.emoji}</span>}
      <p className="fr huge" lang="fr">{x.fr}</p>
      <Tr text={x.fr} syll />
    </>
  )
  const ru = (
    <>
      {x.emoji && <span className="fc-em">{x.emoji}</span>}
      <p className="huge">{x.ru}</p>
      {x.note && <p className="muted">{x.note}</p>}
      {x.ex && !back && (
        <p>
          <span className="fr" lang="fr">{x.ex}</span>
          <br />
          <span className="muted small">{x.exRu}</span>
        </p>
      )}
    </>
  )
  return (
    <div className="fc">
      <div className="row between">
        <span className="muted small">
          {onSort ? `Осталось ${queue.length} из ${total}` : `Знаю ${known} из ${total}`}
        </span>
        <button className="linkish small" onClick={() => (setBack((b) => !b), setFlip(false))}>
          Сначала {back ? 'французский' : 'русский'}
        </button>
      </div>
      <div className="fc-stage">
        {queue[2] && <div className="fc-ghost g2" />}
        {queue[1] && <div className="fc-ghost g1" />}
        <div
          ref={ref}
          className={`fc-card ${flip ? 'flip' : ''} ${out ? `out-${out}` : ''}`}
          role="button"
          tabIndex={0}
          aria-label="Карточка, нажми, чтобы перевернуть"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') (e.preventDefault(), e.stopPropagation(), turn())
            if (e.key === 'ArrowRight') (e.stopPropagation(), go(true))
            if (e.key === 'ArrowLeft') (e.stopPropagation(), go(false))
          }}
          onPointerDown={(e) => {
            drag.current = { x: e.clientX, dx: 0 }
            e.currentTarget.setPointerCapture(e.pointerId)
            e.currentTarget.dataset.drag = ''
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            drag.current.dx = e.clientX - drag.current.x
            e.currentTarget.style.translate = `${drag.current.dx}px 0`
          }}
          onPointerUp={(e) => {
            const dx = drag.current?.dx ?? 0
            drag.current = null
            delete e.currentTarget.dataset.drag
            if (Math.abs(dx) > 90) go(dx > 0)
            else {
              e.currentTarget.style.translate = ''
              if (Math.abs(dx) < 6) turn()
            }
          }}
          onPointerCancel={(e) => {
            drag.current = null
            delete e.currentTarget.dataset.drag
            e.currentTarget.style.translate = ''
          }}
        >
          <div className="fc-face" aria-hidden={flip}>{back ? ru : front}</div>
          <div className="fc-face fc-back" aria-hidden={!flip}>{back ? front : ru}</div>
        </div>
      </div>
      <div className="row gap center fc-ctl">
        <button className="btn ghost big" onClick={() => go(false)}>
          {onSort ? 'Не знаю' : 'Еще раз'}
        </button>
        <SpeakBtn text={x.fr} />
        <SpeakBtn text={x.fr} slow />
        <button className="btn primary big" onClick={() => go(true)}>
          Знаю
        </button>
      </div>
      <p className="muted small center">{onSort ? 'Вправо, если знаешь. Влево, если нет: слово уйдет в карточки.' : 'Смахни карточку вправо или влево.'} На клавиатуре: стрелки и пробел.</p>
      <SpeechCheck key={x.fr} text={head(x.fr)} compact />
    </div>
  )
}

/** Пары на время: слышишь слово при нажатии, ищешь перевод */
export function Pairs({ items, onExit }: { items: Item[]; onExit: () => void }) {
  const [round, setRound] = useState(0)
  const pick = useMemo(() => sample(items, Math.min(6, items.length)), [round])
  const left = useMemo(() => shuffle(pick), [pick])
  const right = useMemo(() => shuffle(pick), [pick])
  const [sel, setSel] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [bad, setBad] = useState('')
  const [miss, setMiss] = useState(0)
  const [sec, setSec] = useState(0)
  const addXp = useStore((s) => s.addXp)
  const win = done.length === pick.length
  useEffect(() => {
    setDone([])
    setSel(null)
    setMiss(0)
    setSec(0)
  }, [round])
  useEffect(() => {
    if (win) return
    const t = setInterval(() => setSec((x) => x + 1), 1000)
    return () => clearInterval(t)
  }, [win, round])
  const match = (x: Item) => {
    if (!sel) return
    if (sel === x.fr) {
      const d = [...done, x.fr]
      setDone(d)
      setSel(null)
      sfx('good')
      if (d.length === pick.length) {
        confetti()
        addXp(15)
      }
    } else {
      setBad(x.fr)
      setMiss((m) => m + 1)
      sfx('bad')
      setTimeout(() => setBad(''), 450)
    }
  }
  return (
    <div className="card">
      <div className="row between">
        <span className="muted" role="timer">{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span>
        <span className="muted small">{miss ? `Промахов: ${miss}` : 'Нажми слово, потом перевод'}</span>
      </div>
      <div className="match">
        <div className="col">
          {left.map((x) => (
            <button key={x.fr} lang="fr" className={`opt ${sel === x.fr ? 'sel' : ''} ${done.includes(x.fr) ? 'right' : ''}`} disabled={done.includes(x.fr)} onClick={() => (setSel(x.fr), speak(x.fr))}>
              <span>
                {head(x.fr)}
                <Tr text={head(x.fr)} />
              </span>
            </button>
          ))}
        </div>
        <div className="col">
          {right.map((x) => (
            <button key={x.fr} className={`opt ${done.includes(x.fr) ? 'right' : ''} ${bad === x.fr ? 'wrong shake' : ''}`} disabled={done.includes(x.fr)} onClick={() => match(x)}>
              {x.ru}
            </button>
          ))}
        </div>
      </div>
      {win && (
        <div className="row gap center wrap mt">
          <button className="btn ghost" onClick={onExit}>
            К списку
          </button>
          <button className="btn primary" onClick={() => setRound((r) => r + 1)}>
            Другие слова
          </button>
        </div>
      )}
    </div>
  )
}

type Mode = 'recall' | 'listen' | 'produce'

export function Review() {
  const s = useStore()
  const initial = useMemo(() => dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).map((c) => c.id), [])
  const [queue, setQueue] = useState<string[]>(initial)
  const [flip, setFlip] = useState(false)
  const [verdict, setVerdict] = useState('')
  const [count, setCount] = useState(0)
  const inp = useInput()
  const id = queue[0]
  const c: StoredCard | undefined = id ? s.cards[id] : undefined
  // Чередуем направления: узнать, услышать, вспомнить самой
  const mode: Mode = useMemo(() => (!c || c.card.state === State.New ? 'recall' : (['recall', 'listen', 'produce'] as Mode[])[(c.card.reps + count) % 3]), [id, count])

  useEffect(() => {
    setFlip(false)
    setVerdict('')
    inp.setVal('')
    prefetch(queue.slice(0, 3).map((x) => s.cards[x]?.fr))
    if (c && mode === 'listen') speak(c.fr)
  }, [id, count])
  useEffect(() => {
    if (!c && count > 0) {
      s.markDone('review')
      confetti()
    }
  }, [!c])

  const reveal = () => {
    setFlip(true)
    if (c && mode !== 'listen') speak(c.fr)
  }
  const grade = (g: Grade) => {
    if (!c) return
    sfx(g === Rating.Again ? 'tap' : 'good')
    s.review(c.id, g)
    setCount((n) => n + 1)
    setQueue((q) => (g === Rating.Again ? [...q.slice(1, 4), q[0], ...q.slice(4)] : q.slice(1)))
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) return
      if (e.key === ' ' && !flip) (e.preventDefault(), reveal())
      else if (flip && ['1', '2', '3', '4'].includes(e.key)) grade(Number(e.key) as Grade)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!c)
    return (
      <div className="page center-page">
        <h1>{count ? 'На сейчас все' : 'Повторять пока нечего'}</h1>
        <p className="lead">{count ? `Повторено: ${nCards(count)}. Остальные вернутся в свой день.` : 'Добавь слова из урока или из интересных наборов, и они появятся здесь.'}</p>
        <div className="row gap center wrap">
          <Link to="/mots" className="btn ghost">
            К карточкам
          </Link>
          <Link to="/" className="btn primary">
            На главную
          </Link>
        </div>
      </div>
    )

  const iv = previewIntervals(c.card)
  return (
    <div className="page review">
      <div className="row between">
        <Link to="/mots" className="back">
          ‹ Карточки
        </Link>
        <span className="muted small">Осталось {queue.length}</span>
      </div>
      <div className={`flash ${flip ? 'flipped' : ''}`} key={id + count}>
        <span className="mode">{mode === 'recall' ? 'Что это значит?' : mode === 'listen' ? 'Что ты слышишь?' : 'Как это по-французски?'}</span>
        {c.emoji && (flip || mode === 'produce') && <span className="fc-em">{c.emoji}</span>}
        {(flip || mode === 'recall') && (
          <>
            <p className="fr huge" lang="fr">{c.fr}</p>
            <Tr text={c.fr} syll />
          </>
        )}
        {mode === 'listen' && !flip && (
          <div className="row gap center big-audio">
            <SpeakBtn text={c.fr} />
            <SpeakBtn text={c.fr} slow />
          </div>
        )}
        {mode === 'produce' && !flip && (
          <>
            <p className="huge">{c.ru}</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (inp.val.trim()) {
                  const v = check(inp.val, [c.fr, head(c.fr), head(c.fr).replace(/^(?:le|la|les|un|une)\s+|^l'/i, '')])
                  setVerdict(v === 'exact' ? 'Верно' : v === 'accents' ? 'Верно, проверь значки над буквами' : `Ты написала: ${inp.val}`)
                }
                reveal()
              }}
            >
              <input ref={inp.ref} className="inp" lang="fr" aria-label="Ответ" value={inp.val} onChange={(e) => inp.setVal(e.target.value)} placeholder="Напиши или скажи вслух" autoCapitalize="off" autoCorrect="off" spellCheck={false} />
              <AccentBar onPick={inp.insert} />
            </form>
          </>
        )}
        {flip && (
          <div className="answer">
            <p className="big">{c.ru}</p>
            {verdict && <p className="pill">{verdict}</p>}
            {c.note && <p className="wc-note">{c.note}</p>}
            {c.ex && (
              <p>
                <FrText text={c.ex} ru={c.exRu} /> <span className="muted small">{c.exRu}</span>
              </p>
            )}
            <div className="row gap-s center">
              <SpeakBtn text={c.fr} small />
              <SpeakBtn text={c.fr} small slow />
              <NativeLinks word={c.fr} />
            </div>
            <SpeechCheck text={head(c.fr)} compact />
          </div>
        )}
      </div>
      {!flip ? (
        <button className="btn primary big wide" onClick={reveal}>
          Показать ответ <kbd>пробел</kbd>
        </button>
      ) : (
        <div className="grades" role="group" aria-label="Насколько легко вспомнила">
          {(
            [
              [Rating.Again, 'again', 'Не вспомнила'],
              [Rating.Hard, 'hard', 'С трудом'],
              [Rating.Good, 'good', 'Вспомнила'],
              [Rating.Easy, 'easy', 'Сразу'],
            ] as const
          ).map(([r, k, t]) => (
            <button key={k} className={`g ${k}`} onClick={() => grade(r)}>
              {t}
              <small>через {iv[r]}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
