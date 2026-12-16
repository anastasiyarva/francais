import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore, streak } from '../lib/store'
import { useEffect as useEff2, useState } from 'react'
import { setSpeechSettings, SPEEDS, type Speed, neural, onNeural } from '../lib/speech'
import { today } from '../lib/text'
import { setSfx } from '../lib/fx'

const I = {
  home: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  abc: 'M4 18 8 6l4 12M5.5 14h5M14 6h4a2.5 2.5 0 0 1 0 5h-4V6Zm0 5h4.5a2.5 2.5 0 0 1 0 5H14v-5',
  verb: 'M4 6h16M4 12h10M4 18h6M17 14l3 3-3 3',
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
      { to: '/verbes', label: 'Спряжения', sub: 'Тренажер окончаний глаголов', icon: I.verb },
      { to: '/sons', label: 'Звуки', sub: 'Фонетика, минимальные пары', icon: I.sound },
    ],
  },
  {
    title: 'Практика',
    items: [
      { to: '/mots', label: 'Слова', sub: 'Интервальное повторение', icon: I.cards },
      { to: '/chansons', label: 'Песни', sub: 'Слушать, читать, петь', icon: I.song },
      { to: '/lecture', label: 'Тексты', sub: 'Чтение и аудирование', icon: I.book },
      { to: '/pratique', label: 'Диктант и речь', sub: 'Писать на слух и говорить', icon: I.mic },
      { to: '/imprimer', label: 'Пропись', sub: 'Распечатать для письма', icon: I.print },
    ],
  },
  { title: 'Еще', items: [{ to: '/methode', label: 'Метод и настройки', sub: 'Голос, цель, прогресс', icon: I.cap }] },
]

const tabs = [
  { to: '/', label: 'Сегодня', icon: I.home },
  { to: '/carte', label: 'Уроки', icon: I.map },
  { to: '/lire', label: 'Буквы', icon: I.abc },
  { to: '/chansons', label: 'Песни', icon: I.song },
  { to: '/mots', label: 'Слова', icon: I.cards },
  { to: '/plus', label: 'Еще', icon: I.more },
]

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  )
}

function useStudyTimer() {
  const addMinutes = useStore((s) => s.addMinutes)
  const last = useRef(Date.now())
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

  return (
    <div className="app">
      <aside className="side">
        <NavLink to="/" className="logo">
          <span className="logo-mark">
            <span>F</span>
          </span>
          <span>
            <b>Français</b>
            <small>pour Nastia</small>
          </span>
        </NavLink>
        <nav>
          <NavLink to="/" end className="nav-item">
            <Icon d={I.home} />
            <span>Сегодня</span>
          </NavLink>
          {navGroups.map((g) => (
            <div key={g.title} className="nav-group">
              <p className="nav-title">{g.title}</p>
              {g.items.map((n) => (
                <NavLink key={n.to} to={n.to} className="nav-item">
                  <Icon d={n.icon} />
                  <span>{n.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          <SpeedSwitch />
          <div className="row between">
            <ThemeToggle />
            <button className="sfx-btn" title="Звуки ответов" onClick={() => useStore.getState().setSettings({ sfx: settings.sfx === false })}>
              {settings.sfx === false ? '🔕' : '🔔'}
            </button>
          </div>
          <div className="side-stats">
            <span>
              🔥 <b>{st}</b> дн.
            </span>
            <span>
              <b>{xp}</b> XP <span className="muted">+{todayXp}</span>
            </span>
          </div>
        </div>
      </aside>
      <div className="topbar">
        <NavLink to="/" className="logo sm">
          <span className="logo-mark">
            <span>F</span>
          </span>
          <b>Français</b>
        </NavLink>
        <div className="row gap-s">
          <SpeedSwitch compact />
          <ThemeToggle compact />
        </div>
      </div>
      <main className="main">
        <Outlet />
      </main>
      <nav className="tabbar">
        {tabs.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="tab">
            <Icon d={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

export function ThemeToggle({ compact }: { compact?: boolean }) {
  const theme = useStore((s) => s.settings.theme)
  const setSettings = useStore((s) => s.setSettings)
  const sysDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'auto' && sysDark)
  return (
    <button className={`theme-toggle ${compact ? 'compact' : ''}`} onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })} aria-label={isDark ? 'Включить светлую тему' : 'Включить темную тему'} title={isDark ? 'Светлая тема' : 'Темная тема'}>
      <span className={`tt-track ${isDark ? 'dark' : ''}`}>
        <span className="tt-knob">{isDark ? '🌙' : '☀️'}</span>
      </span>
      {!compact && <span>{isDark ? 'Темная тема' : 'Светлая тема'}</span>}
    </button>
  )
}

const speedLabels: Record<Speed, string> = { slow: '🐢', normal: '1×', fast: '🐇' }
const speedTitles: Record<Speed, string> = { slow: 'Медленно', normal: 'Обычно', fast: 'Быстро' }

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
          <button key={k} className={cur === k ? 'on' : ''} title={speedTitles[k]} onClick={() => setSettings({ rate: SPEEDS[k] })}>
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
  useEff2(() => onNeural(() => force((x) => x + 1)), [])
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
