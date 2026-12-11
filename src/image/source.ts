import type { SourceImage } from '../engine/types'
import type { Settings } from '../settings'
import { borderColor, keyMask } from './background'
import { clahe } from './clahe'
import { HI, blockAvg, rasterize, rowsFor } from './sample'
import { applyTone, lum } from './tone'

// untoned hi-res pixels: rebuilt only when the image or the grid changes
export type Raw = { cols: number; rows: number; hw: number; hh: number; hi: Float32Array }

export function makeRaw(bm: ImageBitmap, cols: number, aspect: number): Raw {
  const rows = rowsFor(cols, bm.width, bm.height, aspect)
  const hw = cols * HI
  const hh = rows * HI
  return { cols, rows, hw, hh, hi: rasterize(bm, hw, hh) }
}

// local contrast: equalize luminance, scale rgb to match, blend by amount
function localContrast(hi: Float32Array, w: number, h: number, amount: number) {
  const l = new Float32Array(w * h)
  for (let i = 0; i < l.length; i++) l[i] = lum(hi[i * 3], hi[i * 3 + 1], hi[i * 3 + 2])
  const e = clahe(l, w, h)
  for (let i = 0; i < l.length; i++) {
    const k = (l[i] + (e[i] - l[i]) * amount) / Math.max(l[i], 0.02)
    for (let c = 0; c < 3; c++) hi[i * 3 + c] = Math.min(1, hi[i * 3 + c] * k)
  }
}

export function buildSource(raw: Raw, s: Settings, cutout?: Float32Array): SourceImage {
  const { cols, rows, hw, hh } = raw
  const hi = raw.hi.slice()
  applyTone(hi, s.tone)
  if (s.tone.clahe > 0) localContrast(hi, hw, hh, s.tone.clahe)
  const grid = blockAvg(hi, hw, hh, HI)
  const border = borderColor(grid, cols, rows)
  const keep = s.bg.key
    ? keyMask(grid, cols * rows, border, s.bg.keyTol)
    : new Float32Array(cols * rows).fill(1)
  if (s.bg.cutout && cutout && cutout.length === keep.length)
    for (let i = 0; i < keep.length; i++) keep[i] *= cutout[i]
  return { cols, rows, hw, hh, grid, hi, keep, border }
}
