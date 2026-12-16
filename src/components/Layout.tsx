import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useStore, streak } from '../lib/store'
import { setSpeechSettings } from '../lib/speech'
import { today } from '../lib/text'

const nav = [
  { to: '/', label: 'Сегодня', icon: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9Z' },
  { to: '/carte', label: 'Карта', icon: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14' },
  { to: '/sons', label: 'Звуки', icon: 'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2' },
  { to: '/mots', label: 'Слова', icon: 'M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3V5Zm0 12a3 3 0 0 1 3-3h11' },
  { to: '/lecture', label: 'Чтение', icon: 'M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1V5Zm10 1v14' },
  { to: '/pratique', label: 'Практика', icon: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3ZM5 11a7 7 0 0 0 14 0M12 18v3' },
  { to: '/imprimer', label: 'Пропись', icon: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7v-7Z' },
  { to: '/methode', label: 'Метод', icon: 'M12 3l9 5-9 5-9-5 9-5Zm-6 7.5V16c3 3 9 3 12 0v-5.5' },
]

function Icon({ d }: { d: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

// Учет времени занятий: считаем активные минуты (вкладка видна и было действие за последние 2 минуты)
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

  useEffect(() => { setSpeechSettings({ voiceURI: settings.voiceURI, rate: settings.rate }) }, [settings.voiceURI, settings.rate])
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
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to === '/'} className="nav-item">
              <Icon d={n.icon} />
              <span>{n.label}</span>
            </NavLink>
          ))}
        </nav>
        <ThemeToggle />
        <div className="side-stats">
          <div>
            <span className="flame">🔥</span> <b>{st}</b> дн.
          </div>
          <div>
            <b>{xp}</b> XP <span className="muted">(+{todayXp})</span>
          </div>
        </div>
      </aside>
      <div className="theme-fab">
        <ThemeToggle compact />
      </div>
      <main className="main">
        <Outlet />
      </main>
      <nav className="tabbar">
        {nav.slice(0, 6).map((n) => (
          <NavLink key={n.to} to={n.to} end={n.to === '/'} className="tab">
            <Icon d={n.icon} />
            <span>{n.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

function ThemeToggle({ compact }: { compact?: boolean }) {
  const theme = useStore((s) => s.settings.theme)
  const setSettings = useStore((s) => s.setSettings)
  const sysDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  const isDark = theme === 'dark' || (theme === 'auto' && sysDark)
  return (
    <button className={`theme-toggle ${compact ? 'compact' : ''}`} onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })} aria-label={isDark ? 'Светлая тема' : 'Темная тема'} title={isDark ? 'Светлая тема' : 'Темная тема'}>
      <span className={`tt-track ${isDark ? 'dark' : ''}`}>
        <span className="tt-knob">{isDark ? '🌙' : '☀️'}</span>
      </span>
      {!compact && <span>{isDark ? 'Темная тема' : 'Светлая тема'}</span>}
    </button>
  )
}
