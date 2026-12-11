// Error diffusion to n levels. Returns the quantized 0..1 values.
export function ditherLevels(
  b: Float32Array,
  w: number,
  h: number,
  n: number,
  kind: 'fs' | 'atkinson',
) {
  const v = Float32Array.from(b)
  const out = new Float32Array(b.length)
  const add = (x: number, y: number, e: number) => {
    if (x >= 0 && x < w && y < h) v[y * w + x] += e
  }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const q = Math.min(1, Math.max(0, Math.round(v[i] * (n - 1)) / (n - 1)))
      out[i] = q
      const e = v[i] - q
      if (kind === 'fs') {
        add(x + 1, y, (e * 7) / 16)
        add(x - 1, y + 1, (e * 3) / 16)
        add(x, y + 1, (e * 5) / 16)
        add(x + 1, y + 1, e / 16)
      } else {
        for (const [dx, dy] of [
          [1, 0],
          [2, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
          [0, 2],
        ])
          add(x + dx, y + dy, e / 8)
      }
    }
  return out
}
