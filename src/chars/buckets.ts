// Ranges [start, end) over ramp positions. The blank char keeps its own bucket.
export function makeBuckets(n: number, size: number) {
  const out: [number, number][] = [[0, 1]]
  for (let i = 1; i < n; i += size) out.push([i, Math.min(n, i + size)])
  return out
}

// bucket lookup per ramp position
export function bucketOf(n: number, size: number) {
  const m = new Uint16Array(n)
  makeBuckets(n, size).forEach(([a, b], k) => m.fill(k, a, b))
  return m
}
