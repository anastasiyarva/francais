import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AddBtn, Tr } from '../components/Fr'
import { SpeakBtn } from '../components/Audio'
import { cardId, useStore } from '../lib/store'
import { speak } from '../lib/speech'
import { toast } from '../lib/fx'
import { stripAccents } from '../lib/text'
import { verbPath } from '../lib/conj'
import { PACK, useTop, type Pos, type TopWord } from '../lib/top'
import { FlipDeck, Pairs, plural, type Item } from './Words'

const BATCH = 25
const POS: [Pos | '', string][] = [['', 'Все'], ['v', 'Глаголы'], ['n', 'Существительные'], ['a', 'Прилагательные'], ['o', 'Остальные']]
const nW = (n: number) => plural(n, 'слово', 'слова', 'слов')

const Wait = ({ err }: { err: boolean }) => <p className="muted">{err ? 'Не получилось загрузить слова. Проверь интернет и обнови страницу.' : 'Загружаю слова'}</p>

function Row({ x }: { x: TopWord }) {
  const known = useStore((s) => !!s.known[cardId(x.fr)])
  const mark = useStore((s) => s.markKnown)
  return (
    <li className={`tw ${known ? 'is-known' : ''}`}>
      <span className="tw-n">{x.n}</span>
      <span className="tw-fr">
        <button type="button" className="fr" lang="fr" onClick={() => speak(x.fr)}>
          {x.fr}
        </button>
        <Tr text={x.fr} syll />
        {x.pos === 'v' && !x.fr.startsWith("s'en ") && (
          <Link to={verbPath(x.fr)} className="linkish small">
            Все формы
          </Link>
        )}
        {(x.fem || (x.g && x.fr.startsWith("l'"))) && (
          <span className="tw-g">
            {x.fr.startsWith("l'") && x.g ? (x.g === 'f' ? 'ж. р. ' : 'м. р. ') : ''}
            {x.fem && <>ж. р.: <span lang="fr">{x.fem}</span></>}
          </span>
        )}
      </span>
      <span className="tw-ru">
        {x.ru}
        {x.ex && (
          <span className="tw-ex" title={x.exRu}>
            <span lang="fr">{x.ex}</span> {x.exRu}
          </span>
        )}
      </span>
      <span className="tw-act">
        <SpeakBtn text={x.fr} small />
        <button type="button" className="tw-k" aria-pressed={known} aria-label={`${x.fr}: знаю`} onClick={() => mark(x.fr, !known)}>
          Знаю
        </button>
        <AddBtn word={x.fr} ru={x.ru} ex={x.ex} exRu={x.exRu} source="freq" />
      </span>
    </li>
  )
}

export function TopHome() {
  const { top, err } = useTop()
  const known = useStore((s) => s.known)
  const cards = useStore((s) => s.cards)
  const [q, setQ] = useState('')
  const [pos, setPos] = useState<Pos | ''>('')
  const [max, setMax] = useState(50)
  const packs = useMemo(() => {
    if (!top) return []
    return Array.from({ length: Math.ceil(top.words.length / PACK) }, (_, i) => {
      const w = top.words.slice(i * PACK, (i + 1) * PACK)
      return { i, k: w.filter((x) => known[cardId(x.fr)]).length, c: w.filter((x) => !known[cardId(x.fr)] && cards[cardId(x.fr)]).length }
    })
  }, [top, known, cards])
  const nq = stripAccents(q.trim().toLowerCase())
  const found = useMemo(() => {
    if (!top || (!nq && !pos)) return null
    return top.words.filter((x) => (!pos || x.pos === pos) && (!nq || stripAccents(x.fr.toLowerCase()).includes(nq) || x.ru.toLowerCase().includes(q.trim().toLowerCase())))
  }, [top, nq, pos])
  const k = packs.reduce((a, p) => a + p.k, 0)
  const c = packs.reduce((a, p) => a + p.c, 0)
  const next = packs.find((p) => p.k + p.c < PACK)?.i
  return (
    <div className="page">
      <Link to="/mots" className="back">
        ‹ Карточки
      </Link>
      <header className="page-head">
        <h1>3000 самых частых слов</h1>
        <p className="lead">По порядку: чем меньше номер, тем чаще слово звучит. Начни с «Разобрать»: знакомое смахни вправо, незнакомое влево.</p>
      </header>
      {!top ? (
        <Wait err={err} />
      ) : (
        <>
          <section className="card tp-sum">
            <div className="row between wrap gap">
              <dl className="nums">
                <div>
                  <dt>знаю</dt>
                  <dd>{k}</dd>
                </div>
                <div>
                  <dt>учу</dt>
                  <dd>{c}</dd>
                </div>
              </dl>
              {next !== undefined && (
                <Link className="btn primary big" to={`/mots/top/${next + 1}`} state={{ sort: true }}>
                  Разобрать {BATCH} слов
                </Link>
              )}
            </div>
            <div className="meter" role="img" aria-label={`Знаю ${k} из ${top.words.length}`}>
              <i style={{ width: `${(100 * k) / top.words.length}%` }} />
            </div>
            <p className="muted small">
              Первые 100 слов покрывают {Math.round(top.cov[0])}% речи, 1000 слов {Math.round(top.cov[9])}%, 3000 слов {Math.round(top.cov[29])}%. Подсчет по субтитрам фильмов и книгам, база Lexique 3.83.
            </p>
          </section>

          <div className="tw-find">
            <input className="inp" type="search" placeholder="Найти по-французски или по-русски" aria-label="Найти слово" value={q} onChange={(e) => (setQ(e.target.value), setMax(50))} />
            <div className="pick-o" role="group" aria-label="Часть речи">
              {POS.map(([id, t]) => (
                <button key={id} type="button" className={pos === id ? 'on' : ''} aria-pressed={pos === id} onClick={() => (setPos(id), setMax(50))}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {found ? (
            <>
              <p className="muted small" role="status">
                {found.length ? `Нашлось: ${nW(found.length)}` : 'Такого слова в списке нет. Его можно добавить самой кнопкой + сверху.'}
              </p>
              <ul className="tw-list">
                {found.slice(0, max).map((x) => (
                  <Row key={x.fr} x={x} />
                ))}
              </ul>
              {found.length > max && (
                <button className="btn wide" onClick={() => setMax((m) => m + 100)}>
                  Показать еще
                </button>
              )}
            </>
          ) : (
            <div className="tp-grid">
              {packs.map((p) => (
                <Link key={p.i} to={`/mots/top/${p.i + 1}`} className={`tp ${p.i === next ? 'next' : ''}`}>
                  <i style={{ transform: `scaleY(${(p.k + p.c) / PACK})` }} />
                  <b>
                    {p.i * PACK + 1}-{(p.i + 1) * PACK}
                  </b>
                  <span className="muted small">{p.k + p.c ? `разобрано ${p.k + p.c}` : p.i === next ? 'начни здесь' : 'новые'}</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export function TopPack() {
  const id = Number(useParams().id)
  const nav = useNavigate()
  const { top, err } = useTop()
  const st = useStore()
  const auto = !!(window.history.state?.usr as { sort?: boolean } | null)?.sort
  const [mode, setMode] = useState<'list' | 'sort' | 'flip' | 'pairs'>(auto ? 'sort' : 'list')
  const [round, setRound] = useState(0)
  const words = useMemo(() => top?.words.slice((id - 1) * PACK, id * PACK) ?? [], [top, id])
  const isNew = (x: TopWord) => !st.known[cardId(x.fr)] && !st.cards[cardId(x.fr)]
  const left = words.filter(isNew)
  // порция фиксируется в начале раунда, иначе колода менялась бы на каждом свайпе
  const batch = useMemo<Item[]>(() => left.slice(0, BATCH), [words, round, mode])
  if (top && !words.length)
    return (
      <div className="page">
        <Link to="/mots/top" className="back">‹ 3000 слов</Link>
        <p>Такой сотни нет.</p>
      </div>
    )
  const a = (id - 1) * PACK + 1
  const last = top ? id * PACK >= top.words.length : true
  const sort = (x: Item, knows: boolean) => {
    if (knows) st.markKnown(x.fr, true)
    else st.addWords([x], 'freq')
    st.addXp(1)
    if (x === batch[batch.length - 1]) st.markDone('review')
  }
  const more = left.length ? () => setRound((r) => r + 1) : last ? undefined : () => nav(`/mots/top/${id + 1}`, { state: { sort: true } })
  return (
    <div className="page">
      {mode === 'list' ? (
        <Link to="/mots/top" className="back">
          ‹ 3000 слов
        </Link>
      ) : (
        <button className="back" onClick={() => setMode('list')}>
          ‹ К списку
        </button>
      )}
      <header className="page-head">
        <h1>
          Слова {a}-{a + PACK - 1}
        </h1>
        {top && mode === 'list' && (
          <>
            <p className="lead">{left.length ? `Осталось разобрать: ${nW(left.length)}. Нажми на слово, чтобы услышать.` : 'Вся сотня разобрана.'}</p>
            <div className="row gap wrap">
              {left.length > 0 && (
                <button className="btn primary" onClick={() => setMode('sort')}>
                  Разобрать {Math.min(BATCH, left.length)}
                </button>
              )}
              <button className="btn" onClick={() => setMode('flip')}>
                Листать карточки
              </button>
              <button className="btn" onClick={() => setMode('pairs')}>
                Игра «Пары»
              </button>
              {left.length > 0 && (
                <button
                  className="btn"
                  onClick={() => {
                    const n = st.addWords(left, 'freq')
                    toast(`В карточки добавлено: ${n}`)
                  }}
                >
                  + Все новые в карточки
                </button>
              )}
            </div>
          </>
        )}
      </header>
      {!top && <Wait err={err} />}
      {top && mode === 'sort' && (batch.length ? <FlipDeck key={round} items={batch} onExit={() => setMode('list')} onSort={sort} onMore={more} /> : <p>Здесь все разобрано.</p>)}
      {top && mode === 'flip' && <FlipDeck items={words} onExit={() => setMode('list')} />}
      {top && mode === 'pairs' && <Pairs items={words} onExit={() => setMode('list')} />}
      {top && mode === 'list' && (
        <ul className="tw-list">
          {words.map((x) => (
            <Row key={x.fr} x={x} />
          ))}
        </ul>
      )}
      {top && mode === 'list' && !last && (
        <div className="next-row mt">
          <Link className="btn" to={`/mots/top/${id + 1}`}>
            Следующая сотня
          </Link>
        </div>
      )}
    </div>
  )
}
