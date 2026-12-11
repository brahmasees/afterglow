export const HI = 4

// rows keep the image proportions: cells are taller than wide
export const rowsFor = (cols: number, w: number, h: number, aspect: number) =>
  Math.max(1, Math.round(cols * (h / w) * aspect))

// area average by an integer factor
export function blockAvg(src: Float32Array, w: number, h: number, f: number) {
  const dw = w / f
  const dh = h / f
  const out = new Float32Array(dw * dh * 3)
  const inv = 1 / (f * f)
  for (let y = 0; y < dh; y++)
    for (let x = 0; x < dw; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let j = 0; j < f; j++)
        for (let i = 0; i < f; i++) {
          const k = ((y * f + j) * w + x * f + i) * 3
          r += src[k]
          g += src[k + 1]
          b += src[k + 2]
        }
      const o = (y * dw + x) * 3
      out[o] = r * inv
      out[o + 1] = g * inv
      out[o + 2] = b * inv
    }
  return out
}

// draw the bitmap at w*h and read it as 0..1 floats (transparent pixels become black)
export function rasterize(bm: ImageBitmap, w: number, h: number) {
  const c = new OffscreenCanvas(w, h)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, w, h)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bm, 0, 0, w, h)
  const d = ctx.getImageData(0, 0, w, h).data
  const out = new Float32Array(w * h * 3)
  for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
    out[j] = d[i] / 255
    out[j + 1] = d[i + 1] / 255
    out[j + 2] = d[i + 2] / 255
  }
  return out
}
