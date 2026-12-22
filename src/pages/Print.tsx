import { useMemo, useState } from 'react'
import { useStore } from '../lib/store'
import { units } from '../data/curriculum'
import type { Word } from '../data/types'
import { Arch } from '../components/Shapes'
import { Tr } from '../components/Fr'

type Src = 'unit' | 'due' | 'all'

export default function Print() {
  const s = useStore()
  const [src, setSrc] = useState<Src>('unit')
  const [unitId, setUnitId] = useState(units.find((u) => !(s.units[u.id]?.score > 0))?.id ?? units[0].id)
  const [reps, setReps] = useState(3)
  const [showRu, setShowRu] = useState(true)
  const [showIpa, setShowIpa] = useState(true)

  const list: Word[] = useMemo(() => {
    if (src === 'unit') return units.find((u) => u.id === unitId)?.vocab ?? []
    const cards = Object.values(s.cards)
    if (src === 'due') return cards.filter((c) => new Date(c.card.due).getTime() <= Date.now() + 86400000).slice(0, 30)
    return cards
  }, [src, unitId, s.cards])

  const unit = units.find((u) => u.id === unitId)

  return (
    <div className="page">
      <header className="page-head row between wrap gap no-print">
        <div>
          <p className="eyebrow">Écriture</p>
          <h1>Пропись</h1>
          <p className="lead">Распечатай лист и пропиши слова от руки. Письмо рукой подключает моторную память.</p>
        </div>
        <Arch size={80} />
      </header>

      <div className="card no-print print-controls">
        <div className="row gap wrap">
          <label>
            Источник
            <select className="inp" value={src} onChange={(e) => setSrc(e.target.value as Src)}>
              <option value="unit">Слова урока</option>
              <option value="due">К повтору сегодня и завтра</option>
              <option value="all">Вся колода</option>
            </select>
          </label>
          {src === 'unit' && (
            <label>
              Урок
              <select className="inp" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.n}. {u.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Повторов
            <select className="inp" value={reps} onChange={(e) => setReps(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label className="cb">
            <input type="checkbox" checked={showRu} onChange={(e) => setShowRu(e.target.checked)} /> Перевод
          </label>
          <label className="cb">
            <input type="checkbox" checked={showIpa} onChange={(e) => setShowIpa(e.target.checked)} /> Транскрипция
          </label>
          <button className="btn primary" onClick={() => window.print()} disabled={!list.length}>
            Печать
          </button>
        </div>
      </div>

      <div className="sheet">
        <div className="sheet-head">
          <div>
            <b>Français</b> · {src === 'unit' && unit ? `Leçon ${unit.n}: ${unit.title}` : src === 'due' ? 'Révision' : 'Mon vocabulaire'}
          </div>
          <div>Date: ____________</div>
        </div>
        {!list.length && <p className="muted">Нет слов для печати.</p>}
        {list.map((w) => (
          <div key={w.fr} className="sheet-row">
            <div className="sheet-word">
              <span className="fr">{w.fr}</span>
              {showIpa && <Tr text={w.fr} syll force />}
              {showRu && <span className="ru">{w.ru}</span>}
            </div>
            <div className="sheet-lines">
              {Array.from({ length: reps }).map((_, i) => (
                <div key={i} className="hand-line">
                  {i === 0 && <span className="trace">{w.fr.split('/')[0].trim()}</span>}
                </div>
              ))}
            </div>
          </div>
        ))}
        {src === 'unit' && unit && (
          <div className="sheet-dialogue">
            <b>Перепиши диалог:</b>
            {unit.dialogue.lines.slice(0, 4).map((l, i) => (
              <div key={i}>
                <p className="fr small">{l.fr}</p>
                <div className="hand-line" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
