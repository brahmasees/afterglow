import { type N4, field, loopNoise } from './loop'

// Smooth -1..1 field that picks the character inside a density bucket.
export const shimmerField = (out: Float32Array, cols: number, rows: number, theta: number, n: N4) =>
  field(out, cols, rows, (x, y) => loopNoise(n, x * 0.12 + 200, y * 0.12, theta, 0.9))

// Move inside the bucket [a, e) around pos. amount 0 keeps pos.
export function pickInBucket(pos: number, a: number, e: number, noise: number, amount: number) {
  const v = pos + Math.round(noise * amount * (e - a - 1))
  return v < a ? a : v > e - 1 ? e - 1 : v
}
