// Маскот Coco: геометрическое солнышко в стиле приложения, меняет выражение
export type Mood = 'happy' | 'sad' | 'think' | 'wow'

export function Mascot({ mood = 'happy', size = 64 }: { mood?: Mood; size?: number }) {
  const rays = Array.from({ length: 10 })
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`mascot m-${mood}`} aria-hidden>
      <g className="m-rays">
        {rays.map((_, i) => (
          <rect key={i} x="46" y="0" width="8" height="18" rx="4" fill="var(--orange)" transform={`rotate(${i * 36} 50 50)`} />
        ))}
      </g>
      <circle cx="50" cy="50" r="31" fill="var(--yellow)" stroke="#161616" strokeWidth="3" />
      {mood === 'sad' ? (
        <>
          <path d="M37 46 q4 -4 8 0" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M55 46 q4 -4 8 0" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M40 65 q10 -8 20 0" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
        </>
      ) : mood === 'think' ? (
        <>
          <circle cx="41" cy="46" r="3.5" fill="#161616" />
          <circle cx="59" cy="46" r="3.5" fill="#161616" />
          <path d="M42 63 h16" stroke="#161616" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : mood === 'wow' ? (
        <>
          <path d="M36 46 l5 -4 l5 4" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M54 46 l5 -4 l5 4" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="50" cy="62" rx="7" ry="8" fill="#161616" />
          <circle cx="32" cy="56" r="4" fill="var(--red)" opacity=".5" />
          <circle cx="68" cy="56" r="4" fill="var(--red)" opacity=".5" />
        </>
      ) : (
        <>
          <circle cx="41" cy="46" r="3.5" fill="#161616" />
          <circle cx="59" cy="46" r="3.5" fill="#161616" />
          <path d="M39 58 q11 11 22 0" stroke="#161616" strokeWidth="3" fill="none" strokeLinecap="round" />
          <circle cx="32" cy="55" r="4" fill="var(--red)" opacity=".45" />
          <circle cx="68" cy="55" r="4" fill="var(--red)" opacity=".45" />
        </>
      )}
    </svg>
  )
}
