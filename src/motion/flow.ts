import type { Settings } from '../settings'
import { type N4, field, loopNoise } from './loop'

// Flowing brightness noise, -amp..amp. Two octaves; warp feeds noise into the noise coordinates.
export function flowField(
  out: Float32Array,
  cols: number,
  rows: number,
  theta: number,
  p: Settings['motion']['flow'],
  n: N4,
) {
  const k = p.amp / (1 + p.octave2)
  field(out, cols, rows, (x, y) => {
    let X = x * p.scale
    let Y = y * p.scale
    if (p.warp > 0) {
      X += p.warp * loopNoise(n, X + 31.4, Y, theta, p.speed)
      Y += p.warp * loopNoise(n, X, Y + 17.9, theta, p.speed)
    }
    const a = loopNoise(n, X, Y, theta, p.speed)
    const b =
      p.octave2 > 0 ? p.octave2 * loopNoise(n, X * 2.3 + 11, Y * 2.3 + 7, theta, p.speed * 1.5) : 0
    return k * (a + b)
  })
}
