import type { CSSProperties } from 'react'

type P = { size?: number; color?: string; className?: string; style?: CSSProperties; spin?: boolean }

const cls = (spin?: boolean, c?: string) => ['shape', spin ? 'spin' : '', c ?? ''].join(' ')

export function Sun({ size = 64, color = 'var(--yellow)', className, style, spin }: P) {
  const rays = Array.from({ length: 12 })
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(spin, className)} style={style} aria-hidden>
      {rays.map((_, i) => (
        <rect key={i} x="46" y="2" width="8" height="22" rx="4" fill={color} transform={`rotate(${i * 30} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="24" fill={color} />
    </svg>
  )
}

export function Flower({ size = 64, color = 'var(--red)', className, style, spin }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(spin, className)} style={style} aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse key={i} cx="50" cy="26" rx="16" ry="24" fill={color} transform={`rotate(${i * 60} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="13" fill="var(--yellow)" />
    </svg>
  )
}

export function Gear({ size = 64, color = 'var(--blue)', className, style, spin }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(spin, className)} style={style} aria-hidden>
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x="41" y="4" width="18" height="20" rx="4" fill={color} transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="32" fill={color} />
      <circle cx="50" cy="50" r="12" fill="var(--bg)" />
    </svg>
  )
}

export function Poly({ size = 64, color = 'var(--green)', className, style, spin }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(spin, className)} style={style} aria-hidden>
      <polygon points="50,4 93,28 93,72 50,96 7,72 7,28" fill={color} />
    </svg>
  )
}

export function Star({ size = 64, color = 'var(--lilac)', className, style, spin }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(spin, className)} style={style} aria-hidden>
      <path d="M50 0 C56 34 66 44 100 50 C66 56 56 66 50 100 C44 66 34 56 0 50 C34 44 44 34 50 0Z" fill={color} />
    </svg>
  )
}

export function Arch({ size = 64, color = 'var(--orange)', className, style }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={cls(false, className)} style={style} aria-hidden>
      <path d="M8 100 V50 A42 42 0 0 1 92 50 V100 Z" fill={color} />
    </svg>
  )
}

const list = [Sun, Flower, Gear, Poly, Star, Arch]
const colors = ['var(--yellow)', 'var(--red)', 'var(--blue)', 'var(--green)', 'var(--lilac)', 'var(--orange)']

export function ShapeN({ n, size = 56, spin }: { n: number; size?: number; spin?: boolean }) {
  const C = list[n % list.length]
  return <C size={size} color={colors[(n * 5) % colors.length]} spin={spin} />
}
