import type { SourceImage } from '../engine/types'
import type { Settings } from '../settings'
import { HI, blockAvg, rasterize, rowsFor } from './sample'
import { applyTone } from './tone'

// untoned hi-res pixels: rebuilt only when the image or the grid changes
export type Raw = { cols: number; rows: number; hw: number; hh: number; hi: Float32Array }

export function makeRaw(bm: ImageBitmap, cols: number, aspect: number): Raw {
  const rows = rowsFor(cols, bm.width, bm.height, aspect)
  const hw = cols * HI
  const hh = rows * HI
  return { cols, rows, hw, hh, hi: rasterize(bm, hw, hh) }
}

export function buildSource(raw: Raw, s: Settings): SourceImage {
  const hi = raw.hi.slice()
  applyTone(hi, s.tone)
  const grid = blockAvg(hi, raw.hw, raw.hh, HI)
  const keep = new Float32Array(raw.cols * raw.rows).fill(1)
  return { cols: raw.cols, rows: raw.rows, hw: raw.hw, hh: raw.hh, grid, hi, keep }
}
