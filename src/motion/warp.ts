import { HI } from '../image/sample'
import type { Settings } from '../settings'
import { type N4, field, loopNoise } from './loop'

// Sway offsets in cells (dx, dy) from two noise fields.
export function swayFields(
  dx: Float32Array,
  dy: Float32Array,
  cols: number,
  rows: number,
  theta: number,
  p: Settings['motion']['sway'],
  n: N4,
) {
  field(
    dx,
    cols,
    rows,
    (x, y) => p.amp * loopNoise(n, x * p.scale + 50, y * p.scale, theta, p.speed),
  )
  field(
    dy,
    cols,
    rows,
    (x, y) => p.amp * loopNoise(n, x * p.scale, y * p.scale + 90, theta, p.speed),
  )
}

export const at = (hi: Float32Array, w: number, h: number, x: number, y: number, c: number) => {
  x = x < 0 ? 0 : x > w - 1 ? w - 1 : x
  y = y < 0 ? 0 : y > h - 1 ? h - 1 : y
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(w - 1, x0 + 1)
  const y1 = Math.min(h - 1, y0 + 1)
  const fx = x - x0
  const fy = y - y0
  const a = hi[(y0 * w + x0) * 3 + c] * (1 - fx) + hi[(y0 * w + x1) * 3 + c] * fx
  const b = hi[(y1 * w + x0) * 3 + c] * (1 - fx) + hi[(y1 * w + x1) * 3 + c] * fx
  return a * (1 - fy) + b * fy
}

// Read the hi-res copy at each cell center shifted by (dx, dy) cells.
// Four bilinear taps per cell: with zero shift this is exactly the block average.
export function sampleWarped(
  out: Float32Array,
  hi: Float32Array,
  hw: number,
  hh: number,
  cols: number,
  rows: number,
  dx: Float32Array,
  dy: Float32Array,
) {
  const q = HI / 4
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x
      const cx = (x + 0.5 + dx[i]) * HI - 0.5
      const cy = (y + 0.5 + dy[i]) * HI - 0.5
      for (let c = 0; c < 3; c++)
        out[i * 3 + c] =
          (at(hi, hw, hh, cx - q, cy - q, c) +
            at(hi, hw, hh, cx + q, cy - q, c) +
            at(hi, hw, hh, cx - q, cy + q, c) +
            at(hi, hw, hh, cx + q, cy + q, c)) /
          4
    }
}
