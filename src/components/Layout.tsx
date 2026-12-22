import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useUI } from '../lib/ui'
import { WordDialog } from './WordDialog'
import { loadTop } from '../lib/top'
import { Petal } from './Shapes'
import { useStore, streak } from '../lib/store'
import { setSpeechSettings, SPEEDS, type Speed, neural, onNeural } from '../lib/speech'
import { today } from '../lib/text'
import { setSfx } from '../lib/fx'

const I = {
  home: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  abc: 'M4 18 8 6l4 12M5.5 14h5M14 6h4a2.5 2.5 0 0 1 0 5h-4V6Zm0 5h4.5a2.5 2.5 0 0 1 0 5H14v-5',
  verb: 'M4 6h16M4 12h10M4 18h6M17 14l3 3-3 3',
  brick: 'M4 5h7v5H4zM14 5h6v5h-6zM4 14h5v5H4zM12 14h8v5h-8z',
  plus: 'M12 5v14M5 12h14',
  sound: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2',
  cards: 'M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3V5Zm0 12a3 3 0 0 1 3-3h11',
  song: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Zm11-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z',
  book: 'M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1V5Zm10 1v14',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3',
  print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7v-7Z',
  cap: 'M12 3l9 5-9 5-9-5 9-5Zm-6 7.5V16c3 3 9 3 12 0v-5.5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
}

export const navGroups = [
  {
    title: 'Учиться',
    items: [
      { to: '/carte', label: 'Уроки', sub: 'Диалоги, грамматика, упражнения', icon: I.map },
      { to: '/lire', label: 'Чтение по буквам', sub: 'Как читаются буквосочетания', icon: I.abc },
      { to: '/phrases', label: 'Строю предложения', sub: 'Правила, конструктор, свои фразы', icon: I.brick },
      { to: '/verbes', label: 'Глаголы и времена', sub: 'Все формы, грамматика времен, тренажер', icon: I.verb },
      { to: '/sons', label: 'Звуки', sub: 'Фонетика, похожие слова на слух', icon: I.sound },
    ],
  },
  {
    title: 'Практика',
    items: [
      { to: '/mots', label: 'Карточки', sub: 'Свои слова, колоды, интересные наборы', icon: I.cards },
      { to: '/chansons', label: 'Песни', sub: 'Слушать, читать, петь', icon: I.song },
      { to: '/lecture', label: 'Тексты', sub: 'Чтение и аудирование', icon: I.book },
      { to: '/pratique', label: 'Диктант и речь', sub: 'Писать на слух и говорить', icon: I.mic },
      { to: '/imprimer', label: 'Пропись', sub: 'Распечатать для письма', icon: I.print },
    ],
  },
  { title: 'Настройки', items: [{ to: '/methode', label: 'Метод и настройки', sub: 'Голос, цель, прогресс', icon: I.cap }] },
]

type Tab = { to: string; label: string; icon: string; also?: string[]; desk?: boolean }
const tabs: Tab[] = [
  { to: '/', label: 'Сегодня', icon: I.home },
  { to: '/carte', label: 'Уроки', icon: I.map, also: ['/lecon'] },
  { to: '/lire', label: 'Чтение', icon: I.abc, desk: true },
  { to: '/phrases', label: 'Фразы', icon: I.brick },
  { to: '/verbes', label: 'Глаголы', icon: I.verb, also: ['/temps'] },
  { to: '/mots', label: 'Карточки', icon: I.cards },
  { to: '/chansons', label: 'Песни', icon: I.song, desk: true },
  { to: '/plus', label: 'Еще', icon: I.more, also: ['/sons', '/lecture', '/pratique', '/imprimer', '/methode'] },
]
const isOn = (t: Tab, path: string) => (t.to === '/' ? path === '/' : [t.to, ...(t.also ?? [])].some((x) => path === x || path.startsWith(`${x}/`)))

function Icon({ d }: { d: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

function useStudyTimer() {
  const addMinutes = useStore((s) => s.addMinutes)
  const last = useRef(Date.now())
  // словарь 3000 слов подгружаем, когда страница уже показана
  useEffect(() => {
    const t = setTimeout(() => loadTop().catch(() => {}), 1200)
    return () => clearTimeout(t)
  }, [])
  useEffect(() => {
    const act = () => (last.current = Date.now())
    const evs = ['pointerdown', 'keydown', 'scroll', 'touchstart']
    evs.forEach((e) => window.addEventListener(e, act, { passive: true }))
    const t = setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - last.current < 120000) addMinutes(0.5)
    }, 30000)
    return () => {
      clearInterval(t)
      evs.forEach((e) => window.removeEventListener(e, act))
    }
  }, [addMinutes])
}

export function Layout() {
  useStudyTimer()
  const loc = useLocation()
  const setSettings = useStore((s) => s.setSettings)
  const settings = useStore((s) => s.settings)
  const days = useStore((s) => s.days)
  const xp = useStore((s) => s.xp)
  const st = streak(days)
  const todayXp = days[today()]?.xp ?? 0

  useEffect(() => {
    setSpeechSettings({ voiceURI: settings.voiceURI, rate: settings.rate, gender: settings.gender ?? 'male', engine: settings.engine ?? 'system', googleKey: settings.googleKey, googleVoice: settings.googleVoice, studioVoice: settings.studioVoice })
  }, [settings.voiceURI, settings.rate, settings.gender, settings.engine, settings.googleKey, settings.googleVoice, settings.studioVoice])
  useEffect(() => {
    setSfx(settings.sfx !== false)
  }, [settings.sfx])
  useEffect(() => {
    if (settings.theme === 'auto') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', settings.theme)
  }, [settings.theme])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])

  const showWord = useUI((u) => u.show)
  return (
    <div className="app">
      <a className="skip" href="#main" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        К содержанию
      </a>
      <header className="bar">
        <Link to="/" className="round logo" aria-label="Français, на главную">
          <Petal size={26} />
        </Link>
        <nav className="pills" aria-label="Разделы">
          {tabs.map((t) => (
            <Link key={t.to} to={t.to} className={`${isOn(t, loc.pathname) ? 'on' : ''} ${t.desk ? 'desk' : ''}`} aria-current={isOn(t, loc.pathname) ? 'page' : undefined}>
              <Icon d={t.icon} />
              <span>{t.label}</span>
            </Link>
          ))}
        </nav>
        <div className="bar-r">
          <span className="streak" title={`Очков всего: ${xp}, сегодня: ${todayXp}`}>
            <b>{st}</b> {st % 10 === 1 && st % 100 !== 11 ? 'день' : st % 10 > 1 && st % 10 < 5 && (st % 100 < 12 || st % 100 > 14) ? 'дня' : 'дней'} подряд
          </span>
          <button type="button" className="round accent" aria-label="Добавить слово в карточки" title="Добавить слово в карточки" onClick={() => showWord()}>
            <Icon d={I.plus} />
          </button>
          <button type="button" className="round" popoverTarget="sound-pop" aria-label="Звук, транскрипция и тема" title="Звук, транскрипция и тема">
            <Icon d={I.sound} />
          </button>
        </div>
      </header>
      <div id="sound-pop" popover="auto" className="pop">
        <SpeedSwitch />
        <button type="button" role="switch" aria-checked={settings.showTr !== false} className="switch" onClick={() => setSettings({ showTr: settings.showTr === false })}>
          <span>Русская транскрипция</span>
          <i />
        </button>
        <button type="button" role="switch" aria-checked={settings.sfx !== false} className="switch" onClick={() => setSettings({ sfx: settings.sfx === false })}>
          <span>Звуки ответов</span>
          <i />
        </button>
        <ThemeToggle />
        <Link to="/methode" className="linkish small" onClick={() => document.getElementById('sound-pop')?.hidePopover()}>
          Сравнить голоса и другие настройки
        </Link>
      </div>
      <main className="main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <WordDialog />
    </div>
  )
}

export function ThemeToggle() {
  const theme = useStore((s) => s.settings.theme)
  const setSettings = useStore((s) => s.setSettings)
  const sysDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'auto' && sysDark)
  return (
    <button type="button" role="switch" aria-checked={isDark} className="switch" onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })}>
      <span>Темная тема</span>
      <i />
    </button>
  )
}

const speedLabels: Record<Speed, string> = { slow: 'Медленно', normal: 'Обычно', fast: 'Быстро' }

export function SpeedSwitch({ compact }: { compact?: boolean }) {
  const rate = useStore((s) => s.settings.rate)
  const gender = useStore((s) => s.settings.gender ?? 'male')
  const setSettings = useStore((s) => s.setSettings)
  const cur = (Object.keys(SPEEDS) as Speed[]).reduce((a, b) => (Math.abs(SPEEDS[b] - rate) < Math.abs(SPEEDS[a] - rate) ? b : a))
  return (
    <div className={`speed ${compact ? 'compact' : ''}`}>
      {!compact && <span className="small muted">Озвучка</span>}
      <div className="seg" role="group" aria-label="Скорость озвучки">
        {(Object.keys(SPEEDS) as Speed[]).map((k) => (
          <button key={k} className={cur === k ? 'on' : ''} onClick={() => setSettings({ rate: SPEEDS[k] })}>
            {speedLabels[k]}
          </button>
        ))}
      </div>
      {!compact && <VoiceStatus />}
      {!compact && (
        <div className="seg" role="group" aria-label="Голос">
          <button className={gender === 'male' ? 'on' : ''} onClick={() => setSettings({ gender: 'male', voiceURI: '', googleVoice: '' })} title="Мужской голос">
            Мужской
          </button>
          <button className={gender === 'female' ? 'on' : ''} onClick={() => setSettings({ gender: 'female', voiceURI: '', googleVoice: '' })} title="Женский голос">
            Женский
          </button>
        </div>
      )}
    </div>
  )
}

export function useNeural() {
  const [, force] = useState(0)
  useEffect(() => onNeural(() => force((x) => x + 1)), [])
  return neural
}

export function VoiceStatus() {
  const n = useNeural()
  const engine = useStore((s) => s.settings.engine ?? 'system')
  const setSettings = useStore((s) => s.setSettings)
  const hasKey = !!useStore((s) => s.settings.googleKey)
  return (
    <div className="voice-status">
      <div className="seg" role="group" aria-label="Движок озвучки">
        <button className={engine === 'system' ? 'on' : ''} onClick={() => setSettings({ engine: 'system' })} title="Голос браузера">
          Системный
        </button>
        <button className={engine === 'studio' ? 'on' : ''} onClick={() => setSettings({ engine: 'studio' })} title="Голоса Microsoft Henri / Denise, записанные заранее">
          Студия
        </button>
        {hasKey && (
          <button className={engine === 'google' ? 'on' : ''} onClick={() => setSettings({ engine: 'google' })} title="Google Chirp 3 HD, голос уровня диктора">
            ★ HD
          </button>
        )}
      </div>
      {engine === 'neural' && n.status === 'downloading' && (
        <div className="vs-dl">
          <div className="progress thin">
            <div style={{ width: `${Math.round(n.progress * 100)}%` }} />
          </div>
          <span className="small muted">Загружаю голос {Math.round(n.progress * 100)}%</span>
        </div>
      )}
      {engine === 'neural' && n.status === 'error' && <span className="small err">Не удалось загрузить ИИ-голос, говорит системный</span>}
    </div>
  )
}
