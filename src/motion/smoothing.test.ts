import { expect, test } from 'vitest'
import { ease, easeK, hysteresis } from './smoothing'

test('ease moves toward the target', () => {
  expect(ease(0, 1, 0.2)).toBeCloseTo(0.2)
})
test('same speed at any frame rate', () => {
  let a = 0
  for (let i = 0; i < 60; i++) a = ease(a, 1, easeK(0.8, 1 / 60))
  let b = 0
  for (let i = 0; i < 30; i++) b = ease(b, 1, easeK(0.8, 1 / 30))
  expect(a).toBeCloseTo(b, 6)
})
test('smooth 0 jumps straight to the target', () => expect(easeK(0, 1 / 60)).toBe(1))
test('hysteresis stops flipping at a boundary', () => {
  let p = 3
  const seen = new Set<number>()
  for (const v of [3.49, 3.52, 3.48, 3.55, 3.5, 3.46]) seen.add((p = hysteresis(p, v, 0.1)))
  expect(seen.size).toBe(1)
  expect(hysteresis(3, 3.7, 0.1)).toBe(4)
  expect(hysteresis(3, 0.2, 0.1)).toBe(0)
})
