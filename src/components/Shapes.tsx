import { useId, type CSSProperties } from 'react'
// Мягкие формы с градиентом: край растворяется, цвет собирается к центру
type P = { size?: number; color?: string; className?: string; style?: CSSProperties; spin?: boolean }

const petals = (n: number, rx: number, ry: number, cy: number) =>
  Array.from({ length: n }, (_, i) => <ellipse key={i} cx="50" cy={cy} rx={rx} ry={ry} transform={`rotate(${(i * 360) / n} 50 50)`} />)

function Soft({ size = 64, color = 'var(--pink)', className = '', style, spin, children }: P & { children: React.ReactNode }) {
  const id = useId()
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className={`shape ${spin ? 'spin' : ''} ${className}`} style={style} aria-hidden>
      <defs>
        <radialGradient id={id} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="50">
          <stop offset="0" stopColor={color} />
          <stop offset=".55" stopColor={color} stopOpacity=".75" />
          <stop offset="1" stopColor={color} stopOpacity=".12" />
        </radialGradient>
      </defs>
      <g fill={`url(#${id})`}>{children}</g>
    </svg>
  )
}

export const Sun = (p: P) => <Soft color="var(--lime)" {...p}>{petals(8, 13, 26, 28)}</Soft>
export const Flower = (p: P) => <Soft color="var(--pink)" {...p}>{petals(4, 19, 26, 27)}</Soft>
export const Gear = (p: P) => <Soft color="var(--sky)" {...p}>{petals(6, 17, 25, 28)}</Soft>
export const Poly = (p: P) => <Soft color="var(--green)" {...p}><rect x="16" y="16" width="68" height="68" rx="28" transform="rotate(45 50 50)" /></Soft>
export const Star = (p: P) => <Soft color="var(--lilac)" {...p}><path d="M50 2C55 34 66 45 98 50 66 55 55 66 50 98 45 66 34 55 2 50 34 45 45 34 50 2Z" /></Soft>
export const Arch = (p: P) => <Soft color="var(--peach)" {...p}><path d="M14 92V50a36 36 0 0 1 72 0v42a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6Z" /></Soft>
export const Petal = (p: P) => <Soft color="var(--pink)" {...p}>{petals(4, 17, 27, 26)}</Soft>

const list = [Sun, Flower, Gear, Poly, Star, Arch]
const colors = ['var(--lime)', 'var(--pink)', 'var(--sky)', 'var(--green)', 'var(--lilac)', 'var(--peach)']
export function ShapeN({ n, size = 56, spin }: { n: number; size?: number; spin?: boolean }) {
  const C = list[n % list.length]
  return <C size={size} color={colors[(n * 5) % colors.length]} spin={spin} />
}
