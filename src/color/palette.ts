// k-means on rgb triplets (0..1). Start: farthest-point picks, so the result is deterministic.
export function kmeans(px: Float32Array, k: number, iters = 12) {
  const n = px.length / 3
  const c = new Float32Array(k * 3)
  c.set(px.subarray(0, 3))
  const d = new Float32Array(n).fill(Infinity)
  for (let j = 1; j < k; j++) {
    let far = 0
    for (let i = 0; i < n; i++) {
      d[i] = Math.min(d[i], dist(px, i * 3, c, (j - 1) * 3))
      if (d[i] > d[far]) far = i
    }
    c.set(px.subarray(far * 3, far * 3 + 3), j * 3)
  }
  const sum = new Float32Array(k * 3)
  const cnt = new Uint32Array(k)
  for (let it = 0; it < iters; it++) {
    sum.fill(0)
    cnt.fill(0)
    for (let i = 0; i < n; i++) {
      const j = nearest(c, k, px[i * 3], px[i * 3 + 1], px[i * 3 + 2])
      sum[j * 3] += px[i * 3]
      sum[j * 3 + 1] += px[i * 3 + 1]
      sum[j * 3 + 2] += px[i * 3 + 2]
      cnt[j]++
    }
    for (let j = 0; j < k; j++)
      if (cnt[j]) for (let q = 0; q < 3; q++) c[j * 3 + q] = sum[j * 3 + q] / cnt[j]
  }
  return c
}

const dist = (a: Float32Array, i: number, b: Float32Array, j: number) =>
  (a[i] - b[j]) ** 2 + (a[i + 1] - b[j + 1]) ** 2 + (a[i + 2] - b[j + 2]) ** 2

export function nearest(c: Float32Array, k: number, r: number, g: number, b: number) {
  let best = 0
  let bd = Infinity
  for (let j = 0; j < k; j++) {
    const d = (r - c[j * 3]) ** 2 + (g - c[j * 3 + 1]) ** 2 + (b - c[j * 3 + 2]) ** 2
    if (d < bd) {
      bd = d
      best = j
    }
  }
  return best
}
