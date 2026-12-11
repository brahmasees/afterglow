// Sobel gradient on a luminance grid. mag is 0..1, gx and gy are raw.
export function sobel(
  l: Float32Array,
  w: number,
  h: number,
  mag: Float32Array,
  gxo: Float32Array,
  gyo: Float32Array,
) {
  const at = (x: number, y: number) =>
    l[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const gx =
        at(x + 1, y - 1) +
        2 * at(x + 1, y) +
        at(x + 1, y + 1) -
        at(x - 1, y - 1) -
        2 * at(x - 1, y) -
        at(x - 1, y + 1)
      const gy =
        at(x - 1, y + 1) +
        2 * at(x, y + 1) +
        at(x + 1, y + 1) -
        at(x - 1, y - 1) -
        2 * at(x, y - 1) -
        at(x + 1, y - 1)
      const i = y * w + x
      gxo[i] = gx
      gyo[i] = gy
      mag[i] = Math.min(1, Math.hypot(gx, gy) / 4)
    }
}

// the edge runs across the gradient: 0 '|', 1 '-', 2 '/', 3 '\' (y points down)
export function edgeDir(gx: number, gy: number) {
  const a = Math.atan2(Math.abs(gy), Math.abs(gx))
  if (a < Math.PI / 8) return 0
  if (a > (3 * Math.PI) / 8) return 1
  return gx * gy > 0 ? 2 : 3
}

export const EDGE_CHARS = ['|', '-', '/', '\\']
