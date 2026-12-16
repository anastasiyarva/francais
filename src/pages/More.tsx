import { Link } from 'react-router-dom'
import { navGroups } from '../components/Layout'
import { SpeedSwitch, ThemeToggle } from '../components/Layout'

export default function More() {
  return (
    <div className="page">
      <header className="page-head">
        <h1>Все разделы</h1>
      </header>
      {navGroups.map((g) => (
        <section key={g.title} className="more-group">
          <p className="eyebrow">{g.title}</p>
          <div className="more-list">
            {g.items.map((n) => (
              <Link key={n.to} to={n.to} className="more-item">
                <b>{n.label}</b>
                <span className="muted small">{n.sub}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <section className="more-group">
        <p className="eyebrow">Настройки</p>
        <div className="card row between wrap gap">
          <ThemeToggle />
          <SpeedSwitch />
        </div>
      </section>
    </div>
  )
}
