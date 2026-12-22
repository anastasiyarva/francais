// Звуки интерфейса (синтез WebAudio, без файлов) и конфетти
let ctx: AudioContext | null = null
let enabled = true
export const setSfx = (on: boolean) => (enabled = on)

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.12) {
  if (!ctx) return
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, ctx.currentTime + start)
  g.gain.setValueAtTime(0, ctx.currentTime + start)
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + start + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur)
  o.connect(g).connect(ctx.destination)
  o.start(ctx.currentTime + start)
  o.stop(ctx.currentTime + start + dur + 0.05)
}

export function sfx(kind: 'good' | 'bad' | 'done' | 'tap' | 'combo') {
  if (!enabled) return
  try {
    ctx ??= new AudioContext()
    if (kind === 'good') {
      tone(660, 0, 0.12, 'triangle')
      tone(990, 0.08, 0.18, 'triangle')
    } else if (kind === 'combo') {
      tone(660, 0, 0.1, 'triangle')
      tone(880, 0.07, 0.1, 'triangle')
      tone(1320, 0.14, 0.22, 'triangle')
    } else if (kind === 'bad') {
      tone(220, 0, 0.18, 'sawtooth', 0.05)
      tone(180, 0.1, 0.25, 'sawtooth', 0.05)
    } else if (kind === 'tap') {
      tone(520, 0, 0.05, 'sine', 0.05)
    } else {
      ;[523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.35, 'triangle', 0.1))
    }
  } catch {
    /* */
  }
}

const COLORS = ['#f58bb0', '#8ccf7e', '#c9f24b', '#ffc9a8', '#a9c8f5', '#cdbcf6']

export function confetti(x = window.innerWidth / 2, y = window.innerHeight / 2, n = 40) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const layer = document.createElement('div')
  layer.className = 'confetti-layer'
  document.body.appendChild(layer)
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i')
    const a = Math.random() * Math.PI * 2
    const v = 120 + Math.random() * 260
    p.style.left = `${x}px`
    p.style.top = `${y}px`
    p.style.background = COLORS[i % COLORS.length]
    p.style.setProperty('--dx', `${Math.cos(a) * v}px`)
    p.style.setProperty('--dy', `${Math.sin(a) * v - 160}px`)
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`)
    p.style.borderRadius = i % 3 === 0 ? '50%' : '2px'
    layer.appendChild(p)
  }
  setTimeout(() => layer.remove(), 1400)
}

export function floatText(text: string, el: Element | null) {
  if (!el) return
  const r = el.getBoundingClientRect()
  const f = document.createElement('div')
  f.className = 'float-xp'
  f.textContent = text
  f.style.left = `${r.left + r.width / 2}px`
  f.style.top = `${r.top}px`
  document.body.appendChild(f)
  setTimeout(() => f.remove(), 1100)
}

export function toast(msg: string) {
  document.querySelectorAll('.toast').forEach((x) => x.remove())
  const el = document.createElement('div')
  el.className = 'toast'
  el.setAttribute('role', 'status')
  el.textContent = msg
  // поверх открытого окна тост виден, только если лежит внутри него или во всплывающем слое
  el.setAttribute('popover', 'manual')
  document.body.appendChild(el)
  el.showPopover?.()
  setTimeout(() => el.classList.add('out'), 1900)
  setTimeout(() => el.remove(), 2400)
}
