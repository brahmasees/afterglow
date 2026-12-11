import { expect, test } from 'vitest'
import { clahe } from './clahe'

test('stretches a low contrast image and stays in range', () => {
  const w = 32
  const h = 32
  const l = Float32Array.from({ length: w * h }, (_, i) => 0.4 + 0.1 * ((i % w) / w))
  const o = clahe(l, w, h, 2)
  const range = (a: Float32Array) => Math.max(...a) - Math.min(...a)
  expect(range(o)).toBeGreaterThan(range(l) * 2)
  expect(Math.min(...o)).toBeGreaterThanOrEqual(0)
  expect(Math.max(...o)).toBeLessThanOrEqual(1.0001)
})
