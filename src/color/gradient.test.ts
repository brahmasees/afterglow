import { expect, test } from 'vitest'
import { GRADIENTS, gradientAt, gradientLut } from './gradient'

test('ends and middle', () => {
  const g = GRADIENTS.neon
  expect(gradientAt(g, 0)).toEqual(g[0])
  expect(gradientAt(g, 1)).toEqual(g[2])
  expect(gradientAt(g, 0.5)).toEqual(g[1])
})
test('lut covers the range', () => {
  const l = gradientLut(GRADIENTS.fire)
  expect(l.length).toBe(768)
  expect(l[765]).toBeGreaterThan(200)
})
