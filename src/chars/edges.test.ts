import { expect, test } from 'vitest'
import { edgeDir, sobel } from './edges'

test('vertical step gives a vertical edge', () => {
  const w = 5
  const h = 5
  const l = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 3; x < w; x++) l[y * w + x] = 1
  const m = new Float32Array(w * h)
  const gx = new Float32Array(w * h)
  const gy = new Float32Array(w * h)
  sobel(l, w, h, m, gx, gy)
  const i = 2 * w + 2
  expect(m[i]).toBeGreaterThan(0.9)
  expect(edgeDir(gx[i], gy[i])).toBe(0)
  expect(m[2 * w]).toBe(0)
})
test('direction classes', () => {
  expect(edgeDir(0, 1)).toBe(1)
  expect(edgeDir(1, 1)).toBe(2)
  expect(edgeDir(1, -1)).toBe(3)
})
