import { expect, test } from 'vitest'
import { borderColor, cutoff, keyMask } from './background'

test('hard cut', () => {
  expect(cutoff(0.2, 0.3, 0)).toBe(0)
  expect(cutoff(0.3, 0.3, 0)).toBe(1)
})
test('soft cut is smooth and symmetric', () => {
  expect(cutoff(0.1, 0.3, 0.1)).toBe(0)
  expect(cutoff(0.5, 0.3, 0.1)).toBe(1)
  expect(cutoff(0.3, 0.3, 0.1)).toBeCloseTo(0.5)
})

test('key mask blanks the border color and keeps the rest', () => {
  const g = new Float32Array([
    0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1, 0, 0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
    0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
  ])
  const key = borderColor(g, 3, 3)
  expect(key).toEqual([0.5, 0.5, 0.5])
  const m = keyMask(g, 9, key, 0.2)
  expect(m[0]).toBe(0)
  expect(m[2]).toBe(1)
})
