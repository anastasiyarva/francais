import { Link } from 'react-router-dom'
import { useStore, dueCards, newLearnedToday, streak } from '../lib/store'
import { units } from '../data/curriculum'
import { phonemes } from '../data/phonetics'
import { readings } from '../data/readings'
import { today } from '../lib/text'
import { Sun, Flower, Gear, Poly, Star, Arch } from '../components/Shapes'
import { SpeakBtn } from '../components/Audio'

const phrases = [
  { fr: 'Petit à petit, l\'oiseau fait son nid.', ru: 'Потихоньку птичка вьет гнездо. (Терпение и труд все перетрут)' },
  { fr: 'Vouloir, c\'est pouvoir.', ru: 'Хотеть значит мочь.' },
  { fr: 'C\'est en forgeant qu\'on devient forgeron.', ru: 'Кузнецом становятся, когда куют. (Навык приходит с практикой)' },
  { fr: 'Qui ne tente rien n\'a rien.', ru: 'Кто не рискует, тот не пьет шампанского.' },
  { fr: 'Après la pluie, le beau temps.', ru: 'После дождя хорошая погода.' },
  { fr: 'Il n\'est jamais trop tard pour apprendre.', ru: 'Учиться никогда не поздно.' },
  { fr: 'Rome ne s\'est pas faite en un jour.', ru: 'Рим строился не за один день.' },
  { fr: 'L\'appétit vient en mangeant.', ru: 'Аппетит приходит во время еды.' },
]

export default function Today() {
  const s = useStore()
  const d = s.days[today()] ?? { xp: 0, minutes: 0, reviews: 0 }
  const goal = s.settings.goalMinutes
  const pct = Math.min(1, d.minutes / goal)
  const st = streak(s.days)
  const nextUnit = units.find((u) => !s.units[u.id]) ?? units[units.length - 1]
  const nextPh = phonemes.find((p) => !s.phonemes[p.id])
  const nextRead = readings.find((r) => !s.readings[r.id]) ?? readings[0]
  const due = dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).length
  const phrase = phrases[new Date().getDate() % phrases.length]
  const hour = new Date().getHours()
  const hello = hour < 5 ? 'Bonne nuit' : hour < 18 ? 'Bonjour' : 'Bonsoir'
  const doneUnits = Object.keys(s.units).filter((k) => s.units[k].score > 0).length

  const plan = [
    nextPh && { to: `/sons/${nextPh.id}`, time: 20, title: 'Фонетика', sub: `${nextPh.title} ${nextPh.ipa}`, Shape: Star, color: 'var(--lilac)' },
    { to: `/lecon/${nextUnit.id}`, time: 45, title: `Урок ${nextUnit.n}`, sub: `${nextUnit.title} · ${nextUnit.titleRu}`, Shape: Sun, color: 'var(--yellow)' },
    { to: '/mots/revision', time: 25, title: 'Повтор слов', sub: due ? `${due} карточек ждут` : 'Все повторено', Shape: Gear, color: 'var(--blue)' },
    { to: `/lecture/${nextRead.id}`, time: 20, title: 'Чтение', sub: nextRead.title, Shape: Flower, color: 'var(--red)' },
    { to: '/pratique', time: 20, title: 'Диктант и речь', sub: 'Слушать, писать, говорить', Shape: Poly, color: 'var(--green)' },
    { to: '/imprimer', time: 10, title: 'Пропись', sub: 'Распечатать и написать от руки', Shape: Arch, color: 'var(--orange)' },
  ].filter(Boolean) as { to: string; time: number; title: string; sub: string; Shape: typeof Sun; color: string }[]

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-text">
          <p className="eyebrow">{new Date().toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <h1>
            {hello}, <em>{s.settings.name}</em> !
          </h1>
          <p className="lead">План на сегодня около {plan.reduce((a, p) => a + p.time, 0)} минут. Иди по порядку: звуки, урок, повтор, чтение, практика.</p>
        </div>
        <div className="hero-art">
          <Sun size={120} spin className="h1s" />
          <Flower size={90} className="h2s" spin />
          <Poly size={70} className="h3s" />
        </div>
      </section>

      <section className="stats">
        <div className="stat ring-stat">
          <svg viewBox="0 0 120 120" className="ring">
            <circle cx="60" cy="60" r="50" className="ring-bg" />
            <circle cx="60" cy="60" r="50" className="ring-fg" style={{ strokeDasharray: `${pct * 314} 314` }} />
          </svg>
          <div>
            <b>{Math.round(d.minutes)}</b>
            <span>/ {goal} мин</span>
          </div>
        </div>
        <div className="stat">
          <b>🔥 {st}</b>
          <span>дней подряд</span>
        </div>
        <div className="stat">
          <b>{d.xp}</b>
          <span>XP сегодня</span>
        </div>
        <div className="stat">
          <b>{Object.keys(s.cards).length}</b>
          <span>слов в колоде</span>
        </div>
        <div className="stat">
          <b>
            {doneUnits}/{units.length}
          </b>
          <span>уроков</span>
        </div>
      </section>

      <section className="plan">
        {plan.map((p, i) => (
          <Link key={p.to + i} to={p.to} className="plan-card" style={{ ['--c' as string]: p.color }}>
            <div className="plan-shape">
              <p.Shape size={54} color={p.color} />
            </div>
            <div className="plan-body">
              <div className="row between">
                <h3>{p.title}</h3>
                <span className="pill">{p.time} мин</span>
              </div>
              <p className="muted">{p.sub}</p>
            </div>
            <span className="plan-n">{String(i + 1).padStart(2, '0')}</span>
          </Link>
        ))}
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
