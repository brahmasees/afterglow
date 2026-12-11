const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// 1 = keep, 0 = blank. w = 0 gives a hard cut.
export const cutoff = (b: number, t: number, w: number) =>
  w <= 0 ? (b >= t ? 1 : 0) : smoothstep(t - w, t + w, b)

// median color of the border cells: the usual cover background
export function borderColor(
  grid: Float32Array,
  cols: number,
  rows: number,
): [number, number, number] {
  const idx: number[] = []
  for (let x = 0; x < cols; x++) idx.push(x, (rows - 1) * cols + x)
  for (let y = 1; y < rows - 1; y++) idx.push(y * cols, y * cols + cols - 1)
  const med = (c: number) => {
    const v = idx.map((i) => grid[i * 3 + c]).sort((a, b) => a - b)
    return v[v.length >> 1]
  }
  return [med(0), med(1), med(2)]
}

// 1 = foreground. Cells near the key color fade out over tol.
export function keyMask(grid: Float32Array, n: number, key: [number, number, number], tol: number) {
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(grid[i * 3] - key[0], grid[i * 3 + 1] - key[1], grid[i * 3 + 2] - key[2])
    out[i] = smoothstep(tol * 0.5, tol * 1.5, d)
  }
  return out
}

export const LIGHT = '#f3f1ec'

// canvas color: picker value, a dark tint of the border color, or the light canvas for invert
export function canvasColor(
  bg: { color: string; tint: boolean; light: boolean },
  border: [number, number, number],
) {
  if (bg.light)
    return bg.tint ? `rgb(${border.map((c) => Math.round(255 * (0.88 + 0.12 * c))).join()})` : LIGHT
  if (bg.tint) return `rgb(${border.map((c) => Math.round(255 * 0.18 * c) + 4).join()})`
  return bg.color
}
