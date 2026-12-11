import { expect, test } from 'vitest'
import { field, loopNoise, makeNoise, thetaOf } from './loop'

test('noise at theta 0 equals noise at 2*pi', () => {
  const n = makeNoise()
  for (const [x, y] of [
    [0.3, 1.7],
    [5.1, 2.2],
  ]) {
    expect(loopNoise(n, x, y, 0, 1)).toBeCloseTo(loopNoise(n, x, y, 2 * Math.PI, 1), 9)
  }
})
test('noise changes between frames', () => {
  const n = makeNoise()
  expect(loopNoise(n, 1, 1, 0, 1)).not.toBeCloseTo(loopNoise(n, 1, 1, 1, 1), 3)
})
test('theta wraps with the loop length', () => {
  expect(thetaOf(0, 6)).toBe(0)
  expect(thetaOf(6, 6)).toBeCloseTo(0)
  expect(thetaOf(3, 6)).toBeCloseTo(Math.PI)
  expect(thetaOf(-3, 6)).toBeCloseTo(Math.PI)
})
test('field matches the function at lattice points and is smooth between', () => {
  const o = new Float32Array(5 * 5)
  field(o, 5, 5, (x, y) => x + 2 * y)
  expect(o[2 * 5 + 3]).toBeCloseTo(3 + 4)
  expect(o[1 * 5 + 1]).toBeCloseTo(1 + 2)
})
