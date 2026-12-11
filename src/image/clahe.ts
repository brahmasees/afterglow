// Block histogram equalization with clip limit. Returns new luminance 0..1.
// Each pixel blends the lookup tables of its four nearest tiles, so there are no seams.
export function clahe(l: Float32Array, w: number, h: number, tiles = 8, clip = 3) {
  const bins = 64
  const tw = w / tiles
  const th = h / tiles
  const luts = new Float32Array(tiles * tiles * bins)
  for (let ty = 0; ty < tiles; ty++)
    for (let tx = 0; tx < tiles; tx++) {
      const hist = new Float32Array(bins)
      const x0 = Math.floor(tx * tw)
      const x1 = Math.floor((tx + 1) * tw)
      const y0 = Math.floor(ty * th)
      const y1 = Math.floor((ty + 1) * th)
      let n = 0
      for (let y = y0; y < y1; y++)
        for (let x = x0; x < x1; x++) {
          hist[Math.min(bins - 1, Math.floor(l[y * w + x] * bins))]++
          n++
        }
      const lim = Math.max(1, (clip * n) / bins)
      let over = 0
      for (let b = 0; b < bins; b++)
        if (hist[b] > lim) {
          over += hist[b] - lim
          hist[b] = lim
        }
      let acc = 0
      const o = (ty * tiles + tx) * bins
      for (let b = 0; b < bins; b++) {
        acc += hist[b] + over / bins
        luts[o + b] = n ? acc / n : b / (bins - 1)
      }
    }
  const out = new Float32Array(l.length)
  for (let y = 0; y < h; y++) {
    const fy = Math.min(tiles - 1, Math.max(0, (y + 0.5) / th - 0.5))
    const ty0 = Math.floor(fy)
    const ty1 = Math.min(tiles - 1, ty0 + 1)
    const wy = fy - ty0
    for (let x = 0; x < w; x++) {
      const fx = Math.min(tiles - 1, Math.max(0, (x + 0.5) / tw - 0.5))
      const tx0 = Math.floor(fx)
      const tx1 = Math.min(tiles - 1, tx0 + 1)
      const wx = fx - tx0
      const b = Math.min(bins - 1, Math.floor(l[y * w + x] * bins))
      const a =
        luts[(ty0 * tiles + tx0) * bins + b] * (1 - wx) + luts[(ty0 * tiles + tx1) * bins + b] * wx
      const c =
        luts[(ty1 * tiles + tx0) * bins + b] * (1 - wx) + luts[(ty1 * tiles + tx1) * bins + b] * wx
      out[y * w + x] = a * (1 - wy) + c * wy
    }
  }
  return out
}
