import type { Settings } from '../settings'

// Offset in ramp steps for a band that travels over the image.
// cycles is an integer so the band is back where it started at the end of the loop.
export function sweepOffset(
  x: number,
  y: number,
  cols: number,
  rows: number,
  theta: number,
  p: Settings['motion']['sweep'],
) {
  if (p.mode === 'off') return 0
  let d: number
  if (p.mode === 'linear') {
    const a = (p.angle * Math.PI) / 180
    d = x * Math.cos(a) + y * Math.sin(a) * (cols / rows) * 0.55
  } else d = Math.hypot(x - cols / 2, (y - rows / 2) * (cols / rows) * 0.55)
  return p.amp * Math.sin(d * p.freq - p.cycles * theta)
}
