import { lum } from '../image/tone'

export const TILE = 4 // 4x4 pixels, the size of one cell in the hi-res copy

// Best glyph per cell: smallest squared error between the cell's 4x4 tile and each glyph bitmap.
// bitmaps: count * 16 coverage values 0..1. Returns an index 0..count-1 per cell.
export function matchShapes(
  hi: Float32Array,
  hw: number,
  cols: number,
  rows: number,
  bitmaps: Float32Array,
  count: number,
  invert: boolean,
) {
  const out = new Uint16Array(cols * rows)
  const tile = new Float32Array(TILE * TILE)
  for (let cy = 0; cy < rows; cy++)
    for (let cx = 0; cx < cols; cx++) {
      for (let j = 0; j < TILE; j++)
        for (let i = 0; i < TILE; i++) {
          const k = ((cy * TILE + j) * hw + cx * TILE + i) * 3
          const l = lum(hi[k], hi[k + 1], hi[k + 2])
          tile[j * TILE + i] = invert ? 1 - l : l
        }
      let best = 0
      let bd = Infinity
      for (let g = 0; g < count; g++) {
        let d = 0
        for (let p = 0; p < 16; p++) d += (tile[p] - bitmaps[g * 16 + p]) ** 2
        if (d < bd) {
          bd = d
          best = g
        }
      }
      out[cy * cols + cx] = best
    }
  return out
}

// Coverage of each glyph on a 4x4 grid. Browser only. Scaled so the densest glyph averages 1.
export function glyphBitmaps(chars: string[], font: string, aspect: number) {
  const cw = 16
  const ch = Math.round(cw / aspect)
  const c = new OffscreenCanvas(cw, ch)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.font = `100px ${font}`
  const adv = ctx.measureText('M').width / 100
  const out = new Float32Array(chars.length * 16)
  let maxMean = 1e-6
  chars.forEach((chr, g) => {
    ctx.clearRect(0, 0, cw, ch)
    ctx.font = `${cw / adv}px ${font}`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff'
    ctx.fillText(chr, cw / 2, ch / 2 + ch * 0.04)
    const d = ctx.getImageData(0, 0, cw, ch).data
    for (let j = 0; j < TILE; j++)
      for (let i = 0; i < TILE; i++) {
        let sum = 0
        let n = 0
        for (let y = Math.floor((j * ch) / TILE); y < Math.floor(((j + 1) * ch) / TILE); y++)
          for (let x = (i * cw) / TILE; x < ((i + 1) * cw) / TILE; x++, n++)
            sum += d[(y * cw + x) * 4 + 3] / 255
        out[g * 16 + j * TILE + i] = sum / n
      }
    let mean = 0
    for (let p = 0; p < 16; p++) mean += out[g * 16 + p] / 16
    maxMean = Math.max(maxMean, mean)
  })
  for (let p = 0; p < out.length; p++) out[p] = Math.min(1, out[p] / maxMean)
  return out
}
