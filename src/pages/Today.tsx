import { Link } from 'react-router-dom'
import { useStore, dueCards, newLearnedToday, streak } from '../lib/store'
import { units } from '../data/curriculum'
import { readRules } from '../data/reading-rules'
import { readings } from '../data/readings'
import { songs } from '../data/songs'
import { today } from '../lib/text'
import { Sun, Flower, Gear, Poly, Star, Arch } from '../components/Shapes'
import { SpeakBtn } from '../components/Audio'
import { Mascot } from '../components/Mascot'
import { useRef } from 'react'

const phrases = [
  { fr: 'Petit à petit, l\'oiseau fait son nid.', ru: 'Потихоньку птичка вьет гнездо.' },
  { fr: 'Vouloir, c\'est pouvoir.', ru: 'Хотеть значит мочь.' },
  { fr: 'C\'est en forgeant qu\'on devient forgeron.', ru: 'Навык приходит с практикой.' },
  { fr: 'Qui ne tente rien n\'a rien.', ru: 'Кто не рискует, тот не пьет шампанского.' },
  { fr: 'Après la pluie, le beau temps.', ru: 'После дождя хорошая погода.' },
  { fr: 'Il n\'est jamais trop tard pour apprendre.', ru: 'Учиться никогда не поздно.' },
  { fr: 'Rome ne s\'est pas faite en un jour.', ru: 'Рим строился не за один день.' },
  { fr: 'L\'appétit vient en mangeant.', ru: 'Аппетит приходит во время еды.' },
]

type PlanItem = { key: string; to: string; time: number; title: string; sub: string; why: string; Shape: typeof Sun; color: string }

export default function Today() {
  const s = useStore()
  const d = s.days[today()] ?? { xp: 0, minutes: 0, reviews: 0, done: [] }
  const doneKeys = d.done ?? []
  const goal = s.settings.goalMinutes
  const pct = Math.min(1, d.minutes / goal)
  const st = streak(s.days)
  const nextUnit = units.find((u) => !(s.units[u.id]?.score > 0)) ?? units[units.length - 1]
  const nextRule = readRules.find((r) => !s.progress[r.id])
  const nextRead = readings.find((r) => !s.readings[r.id]) ?? readings[0]
  const nextSong = songs.find((x) => !s.progress[x.id]) ?? songs[0]
  const due = dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).length
  const phrase = phrases[new Date().getDate() % phrases.length]
  const hour = new Date().getHours()
  const artRef = useRef<HTMLDivElement>(null)
  const hello = hour < 5 ? 'Bonne nuit' : hour < 18 ? 'Bonjour' : 'Bonsoir'

  // Порядок дня: сначала самое трудное на свежую голову (чтение и урок), потом закрепление и удовольствие
  const plan: PlanItem[] = [
    nextRule && { key: 'read-rule', to: `/lire/${nextRule.id}`, time: 20, title: 'Чтение по буквам', sub: `Шаг ${nextRule.n}: ${nextRule.title}`, why: 'Учимся читать любое слово', Shape: Star, color: 'var(--lilac)' },
    { key: 'lesson', to: `/lecon/${nextUnit.id}`, time: 40, title: `Урок ${nextUnit.n}`, sub: `${nextUnit.title} · ${nextUnit.titleRu}${s.units[nextUnit.id]?.step ? ` · продолжить: ${['диалог', 'слова', 'грамматика', 'упражнения'][Math.min(3, s.units[nextUnit.id]!.step!)]}` : ''}`, why: 'Урок засчитывается, когда пройдены упражнения', Shape: Sun, color: 'var(--yellow)' },
    { key: 'verbs', to: '/verbes', time: 15, title: 'Спряжения', sub: 'Окончания глаголов', why: 'Вспоминание, а не перечитывание', Shape: Poly, color: 'var(--green)' },
    { key: 'review', to: '/mots/revision', time: 20, title: 'Повтор слов', sub: due ? `${due} карточек ждут` : 'Все повторено', why: 'Интервалы FSRS', Shape: Gear, color: 'var(--blue)' },
    { key: 'song', to: `/chansons/${nextSong.id}`, time: 15, title: 'Песня', sub: nextSong.title, why: 'Мелодия держит слова', Shape: Flower, color: 'var(--red)' },
    { key: 'text', to: `/lecture/${nextRead.id}`, time: 15, title: 'Текст', sub: nextRead.title, why: 'Понимание на слух и чтение', Shape: Arch, color: 'var(--orange)' },
    { key: 'practice', to: '/pratique', time: 15, title: 'Диктант и речь', sub: 'Слушать, писать, говорить', why: 'Активная речь', Shape: Poly, color: 'var(--blue)' },
  ].filter(Boolean) as PlanItem[]

  const isDone = (p: PlanItem) => doneKeys.includes(p.key) || (p.key === 'review' && due === 0 && d.reviews > 0)
  const doneCount = plan.filter(isDone).length
  const current = plan.find((p) => !isDone(p))
  const totalMin = plan.reduce((a, p) => a + p.time, 0)

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">{new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>
            {hello}, <em>{s.settings.name}</em> !
          </h1>
          <div className="hero-mascot">
            <Mascot mood={doneCount === plan.length ? 'wow' : doneCount ? 'happy' : 'think'} size={60} />
            <div className="bubble-say">
              {doneCount === 0 ? 'Начнем? Сегодня ' + plan.length + ' шагов, первый самый важный.' : doneCount === plan.length ? 'Tout est fait ! Ты сегодня молодец.' : `Уже ${doneCount} из ${plan.length}. Continue comme ça !`}
            </div>
          </div>
          <div className="day-strip">
            <span>
              🔥 <b>{st}</b> {st === 1 ? 'день' : 'дн.'} подряд
            </span>
            <span>
              <b>{Math.round(d.minutes)}</b> / {goal} мин
            </span>
            <span>
              <b>{d.xp}</b> XP
            </span>
          </div>
        </div>
        <div
          className="hero-art"
          ref={artRef}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const x = (e.clientX - r.left) / r.width - 0.5
            const y = (e.clientY - r.top) / r.height - 0.5
            e.currentTarget.querySelectorAll<SVGElement>('.shape').forEach((el, i) => (el.style.translate = `${x * (14 + i * 10)}px ${y * (14 + i * 10)}px`))
          }}
        >
          <Sun size={120} spin className="h1s" />
          <Flower size={90} className="h2s" spin />
          <Poly size={70} className="h3s" />
        </div>
      </section>

      {current ? (
        <Link to={current.to} className="continue" style={{ ['--c' as string]: current.color }}>
          <div className="continue-shape">
            <current.Shape size={92} color={current.color} spin />
          </div>
          <div className="continue-body">
            <p className="eyebrow">
              Шаг {plan.indexOf(current) + 1} из {plan.length} · {current.time} мин
            </p>
            <h2>{current.title}</h2>
            <p className="continue-sub">{current.sub}</p>
            <p className="small muted">{current.why}</p>
          </div>
          <span className="btn primary big continue-btn">{doneCount ? 'Продолжить' : 'Начать'} ›</span>
        </Link>
      ) : (
        <div className="continue done-all">
          <Sun size={90} spin />
          <div>
            <h2>Magnifique ! План на сегодня выполнен</h2>
            <p className="muted">Можно повторить слова, спеть песню или просто отдохнуть. Отдых тоже часть запоминания.</p>
          </div>
        </div>
      )}

      <section className="day-plan">
        <div className="row between">
          <h3>План дня · {totalMin} мин</h3>
          <span className="muted small">
            {doneCount} из {plan.length}
          </span>
        </div>
        <div className="progress">
          <div style={{ width: `${(doneCount / plan.length) * 100}%` }} />
        </div>
        <ol className="plan-list">
          {plan.map((p, i) => {
            const done = isDone(p)
            return (
              <li key={p.key}>
                <Link to={p.to} className={`plan-row ${done ? 'done' : ''} ${p === current ? 'current' : ''}`}>
                  <span className="pr-n">{done ? '✓' : i + 1}</span>
                  <span className="pr-body">
                    <b>{p.title}</b>
                    <span className="muted small">{done ? 'Сделано сегодня. Можно еще раз' : p.sub}</span>
                  </span>
                  <span className="pr-time">{p.time} мин</span>
                </Link>
              </li>
            )
          })}
        </ol>
        <div className="ring-mini">
          <svg viewBox="0 0 120 120" className="ring">
            <circle cx="60" cy="60" r="50" className="ring-bg" />
            <circle cx="60" cy="60" r="50" className="ring-fg" style={{ strokeDasharray: `${pct * 314} 314` }} />
          </svg>
          <span className="small muted">Время считается само, пока ты занимаешься. Пропись: <Link to="/imprimer">распечатать лист</Link>.</span>
        </div>
      </section>

      <section className="phrase">
        <p className="eyebrow">Фраза дня</p>
        <div className="row gap">
          <p className="fr big">{phrase.fr}</p>
          <SpeakBtn text={phrase.fr} />
        </div>
        <p className="muted">{phrase.ru}</p>
      </section>
    </div>
  )
}
