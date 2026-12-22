import { Link } from 'react-router-dom'
import { levels, units } from '../data/curriculum'
import { useStore } from '../lib/store'
import { ShapeN } from '../components/Shapes'

export default function MapPage() {
  const done = useStore((s) => s.units)
  const current = units.find((u) => !(done[u.id]?.score > 0))?.id
  return (
    <div className="page">
      <header className="page-head">
        <p className="eyebrow">Parcours</p>
        <h1>Карта от A1 до B2</h1>
        <p className="lead">Уровни по шкале CEFR (DELF). Можно идти не по порядку, но лучше не пропускать.</p>
      </header>
      {levels.map((lv) => {
        const us = units.filter((u) => u.level === lv.level)
        const doneN = us.filter((u) => done[u.id]?.score).length
        return (
          <section key={lv.level} className="level">
            <div className="level-head">
              <span className={`badge lv-${lv.level}`}>{lv.level}</span>
              <div>
                <h2>{lv.name}</h2>
                <p className="muted">{lv.desc}</p>
              </div>
              {us.length > 0 && (
                <div className="level-prog">
                  <div className="progress thin">
                    <div style={{ width: `${(doneN / us.length) * 100}%` }} />
                  </div>
                  <span className="small muted">
                    {doneN} / {us.length}
                  </span>
                </div>
              )}
            </div>
            {us.length > 0 ? (
              <div className="path">
                {us.map((u, i) => {
                  const d = done[u.id]
                  const state = d?.score ? 'done' : u.id === current ? 'current' : 'todo'
                  return (
                    <Link key={u.id} to={`/lecon/${u.id}`} className={`node ${state}`} style={{ ['--i' as string]: i }}>
                      <div className="node-shape">
                        <ShapeN n={u.n} size={64} spin={state === 'current'} />
                        <span className="node-n">{u.n}</span>
                      </div>
                      <div>
                        <h3>{u.title}</h3>
                        <p className="muted small">{u.titleRu}</p>
                        {d?.score ? <span className="pill good">{Math.round(d.score * 100)}%</span> : state === 'current' ? <span className="pill">Следующий</span> : null}
                      </div>
                    </Link>
                  )
                })}
              </div>
            ) : (
              <div className="planned">
                <p className="small muted">Темы уровня, которые добавятся после A2:</p>
                <div className="chips">
                  {lv.planned?.map((p) => (
                    <span key={p} className="chip static">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
