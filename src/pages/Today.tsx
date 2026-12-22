import { Link } from 'react-router-dom'
import { useStore, dueCards, newLearnedToday, streak } from '../lib/store'
import { units } from '../data/curriculum'
import { readRules } from '../data/reading-rules'
import { readings } from '../data/readings'
import { songs } from '../data/songs'
import { today } from '../lib/text'
import { allTenses, tenseNames } from '../lib/conj'
import { phraseSteps } from '../lib/sentences'
import { allSetWords } from '../data/sets'
import { AddBtn, FrText, Tr } from '../components/Fr'
import { SpeakBtn } from '../components/Audio'
import { Mascot } from '../components/Mascot'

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

type PlanItem = { key: string; to: string; time: number; title: string; sub: string; why: string }

export default function Today() {
  const s = useStore()
  const d = s.days[today()] ?? { xp: 0, minutes: 0, reviews: 0, done: [] }
  const doneKeys = d.done ?? []
  const goal = s.settings.goalMinutes
  const pct = Math.min(1, d.minutes / goal)
  const st = streak(s.days)
  const nextUnit = units.find((u) => !(s.units[u.id]?.score > 0)) ?? units[units.length - 1]
  const nextRule = readRules.find((r) => !s.progress[r.id])
  const nextPhrase = phraseSteps.find((x) => !s.progress[x.id]) ?? phraseSteps[8]
  const nextTense = allTenses.find((x) => !s.progress[`temps:${x}`])
  const nextRead = readings.find((r) => !s.readings[r.id]) ?? readings[0]
  const nextSong = songs.find((x) => !s.progress[x.id]) ?? songs[0]
  const due = dueCards(s.cards, s.settings.newCardsPerDay, newLearnedToday(s.cards)).length
  const phrase = phrases[new Date().getDate() % phrases.length]
  const hour = new Date().getHours()
  const dayN = Math.floor(Date.now() / 86400000)
  const word = allSetWords[(dayN * 7) % allSetWords.length]
  const hello = hour < 5 ? 'Bonne nuit' : hour < 18 ? 'Bonjour' : 'Bonsoir'

  // Порядок дня: сначала самое трудное на свежую голову (чтение и урок), потом закрепление и удовольствие
  const plan: PlanItem[] = [
    nextRule && { key: 'read-rule', to: `/lire/${nextRule.id}`, time: 20, title: 'Чтение по буквам', sub: `Правило ${nextRule.n}: ${nextRule.title}`, why: 'Учимся читать любое слово' },
    { key: 'lesson', to: `/lecon/${nextUnit.id}`, time: 40, title: `Урок ${nextUnit.n}`, sub: `${nextUnit.title} · ${nextUnit.titleRu}${s.units[nextUnit.id]?.step ? ` · продолжить: ${['диалог', 'слова', 'грамматика', 'упражнения'][Math.min(3, s.units[nextUnit.id]!.step!)]}` : ''}`, why: 'Урок засчитывается, когда пройдены упражнения' },
    { key: 'phrases', to: `/phrases/${nextPhrase.id}`, time: 15, title: 'Строю предложения', sub: `Правило ${nextPhrase.n}: ${nextPhrase.title}`, why: 'Здесь правила превращаются в твою речь' },
    { key: 'verbs', to: nextTense ? `/temps/${nextTense}` : '/verbes', time: 15, title: 'Глаголы и времена', sub: nextTense ? `${tenseNames[nextTense].fr}: ${tenseNames[nextTense].sense}` : 'Тренажер вперемешку', why: 'Вспоминание, а не перечитывание' },
    { key: 'review', to: due ? '/mots/revision' : '/mots/top', time: 20, title: 'Карточки', sub: due ? `Ждут повторения: ${due}` : 'Разобрать новые из 3000 частых слов', why: 'Слово возвращается, когда ты начинаешь его забывать' },
    { key: 'song', to: `/chansons/${nextSong.id}`, time: 15, title: 'Песня', sub: nextSong.title, why: 'Мелодия держит слова' },
    { key: 'text', to: `/lecture/${nextRead.id}`, time: 15, title: 'Текст', sub: nextRead.title, why: 'Понимание на слух и чтение' },
    { key: 'practice', to: '/pratique', time: 15, title: 'Диктант и речь', sub: 'Слушать, писать, говорить', why: 'Активная речь' },
  ].filter(Boolean) as PlanItem[]

  const isDone = (p: PlanItem) => doneKeys.includes(p.key) || (p.key === 'review' && due === 0 && d.reviews > 0)
  const doneCount = plan.filter(isDone).length
  const current = plan.find((p) => !isDone(p))
  const totalMin = plan.reduce((a, p) => a + p.time, 0)

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>
            {hello}, {s.settings.name} !
            <span>{current ? (doneCount ? `Готово ${doneCount} из ${plan.length}, идем дальше` : 'С чего начнем сегодня') : 'План на сегодня выполнен'}</span>
          </h1>
        </div>
        <dl className="nums">
          <div>
            <dt>минут из {goal}</dt>
            <dd>{Math.round(d.minutes)}</dd>
          </div>
          <div>
            <dt>{st === 1 ? 'день подряд' : 'дней подряд'}</dt>
            <dd>{st}</dd>
          </div>
          <div>
            <dt>очков сегодня</dt>
            <dd>{d.xp}</dd>
          </div>
        </dl>
        <div className="meter" role="img" aria-label={`${Math.round(d.minutes)} минут из ${goal}`}>
          <i style={{ width: `${pct * 100}%` }} />
        </div>
      </section>

      {current ? (
        <Link to={current.to} className="continue g-green">
          <div className="continue-body">
            <p className="small">
              Шаг {plan.indexOf(current) + 1} из {plan.length}, около {current.time} минут
            </p>
            <h2>{current.title}</h2>
            <p className="continue-sub">{current.sub}</p>
            <p className="small">{current.why}</p>
          </div>
          <span className="btn primary big continue-btn">{doneCount ? 'Продолжить' : 'Начать'}</span>
        </Link>
      ) : (
        <div className="continue g-green">
          <Mascot mood="wow" size={92} />
          <div>
            <h2>Magnifique !</h2>
            <p>Можно полистать карточки, спеть песню или просто отдохнуть. Отдых тоже часть запоминания.</p>
          </div>
        </div>
      )}

      <div className="today-grid">
        <section className="day-plan card">
          <div className="row between">
            <h2>План дня</h2>
            <span className="muted small">{totalMin} минут</span>
          </div>
          <ol className="plan-list">
            {plan.map((p, i) => {
              const done = isDone(p)
              return (
                <li key={p.key}>
                  <Link to={p.to} className={`plan-row ${done ? 'done' : ''} ${p === current ? 'current' : ''}`}>
                    <span className="pr-n" aria-label={done ? 'сделано' : undefined}>{done ? '✓' : i + 1}</span>
                    <span className="pr-body">
                      <b>{p.title}</b>
                      <span className="muted small">{done ? 'Сделано сегодня, можно еще раз' : p.sub}</span>
                    </span>
                    <span className="pr-time">{p.time} мин</span>
                  </Link>
                </li>
              )
            })}
          </ol>
        </section>

        <div className="today-side">
          <section className="card g-pink wotd">
            <p className="small">Слово дня</p>
            <span className="fc-em" aria-hidden>{word.emoji}</span>
            <h2 className="fr" lang="fr">{word.fr}</h2>
            <Tr text={word.fr} syll />
            <p>{word.ru}</p>
            <p className="small">
              <FrText text={word.ex} ru={word.exRu} />
            </p>
            <p className="small ru">{word.exRu}</p>
            {word.note && <p className="small">{word.note}</p>}
            <div className="row gap-s wrap">
              <SpeakBtn text={word.fr} small />
              <SpeakBtn text={word.fr} small slow />
              <AddBtn word={word.fr} ru={word.ru} ex={word.ex} exRu={word.exRu} emoji={word.emoji} source="me" label />
            </div>
          </section>
          <section className="card phrase">
            <p className="small muted">Фраза дня</p>
            <p className="big">
              <FrText text={phrase.fr} ru={phrase.ru} />
            </p>
            <p className="muted small">{phrase.ru}</p>
            <SpeakBtn text={phrase.fr} small />
          </section>
        </div>
      </div>
    </div>
  )
}
