import { expect, test } from 'vitest'
import { cutoff } from './background'

test('hard cut', () => {
  expect(cutoff(0.2, 0.3, 0)).toBe(0)
  expect(cutoff(0.3, 0.3, 0)).toBe(1)
})
test('soft cut is smooth and symmetric', () => {
  expect(cutoff(0.1, 0.3, 0.1)).toBe(0)
  expect(cutoff(0.5, 0.3, 0.1)).toBe(1)
  expect(cutoff(0.3, 0.3, 0.1)).toBeCloseTo(0.5)
})
