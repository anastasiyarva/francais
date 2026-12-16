import { Fragment, type ReactNode } from 'react'

function inline(s: string): ReactNode[] {
  const parts = s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((p, i) => {
    if (p.startsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
    if (p.startsWith('*') && p.length > 2) return <em key={i} className="fr-em">{p.slice(1, -1)}</em>
    return <Fragment key={i}>{p}</Fragment>
  })
}

export function Md({ text }: { text: string }) {
  const blocks = text.split('\n\n')
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n')
        const items = lines.filter((l) => l.startsWith('- '))
        const head = lines.filter((l) => !l.startsWith('- '))
        return (
          <Fragment key={i}>
            {head.length > 0 && <p>{inline(head.join(' '))}</p>}
            {items.length > 0 && (
              <ul>
                {items.map((l, j) => (
                  <li key={j}>{inline(l.slice(2))}</li>
                ))}
              </ul>
            )}
          </Fragment>
        )
      })}
    </>
  )
}
