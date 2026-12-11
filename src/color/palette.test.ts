import { expect, test } from 'vitest'
import { kmeans, nearest } from './palette'

test('two clean clusters are found', () => {
  const px = new Float32Array([0, 0, 0, 0.1, 0, 0, 1, 1, 1, 0.9, 1, 1])
  const c = kmeans(px, 2)
  const lo = nearest(c, 2, 0, 0, 0)
  const hi = nearest(c, 2, 1, 1, 1)
  expect(lo).not.toBe(hi)
  expect(c[lo * 3]).toBeCloseTo(0.05)
  expect(c[hi * 3]).toBeCloseTo(0.95)
})
test('same input gives the same palette', () => {
  const px = Float32Array.from({ length: 300 }, (_, i) => ((i * 37) % 100) / 100)
  expect(Array.from(kmeans(px, 4))).toEqual(Array.from(kmeans(px, 4)))
})
