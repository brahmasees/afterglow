const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// 1 = keep, 0 = blank. w = 0 gives a hard cut.
export const cutoff = (b: number, t: number, w: number) =>
  w <= 0 ? (b >= t ? 1 : 0) : smoothstep(t - w, t + w, b)
