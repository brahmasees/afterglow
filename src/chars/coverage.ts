const cache = new Map<string, number>()

// ink coverage of one glyph: filled pixel share on a small canvas
export function inkCoverage(ch: string, font: string) {
  const key = font + ch
  let v = cache.get(key)
  if (v === undefined) {
    const c = new OffscreenCanvas(24, 24)
    const ctx = c.getContext('2d', { willReadFrequently: true })!
    ctx.font = `20px ${font}`
    ctx.textBaseline = 'top'
    ctx.fillStyle = '#fff'
    ctx.fillText(ch, 2, 0)
    const d = ctx.getImageData(0, 0, 24, 24).data
    v = 0
    for (let i = 3; i < d.length; i += 4) v += d[i] / 255
    cache.set(key, v)
  }
  return v
}

export const sortByCoverage = (chars: string[], cov: (c: string) => number) =>
  [...chars].sort((a, b) => cov(a) - cov(b))
