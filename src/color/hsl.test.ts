import { expect, test } from 'vitest'
import { rotateHue } from './hsl'

test('120 degrees moves red to green', () => {
  const a = new Float32Array([1, 0, 0])
  rotateHue(a, 0, 120)
  expect(a[0]).toBeCloseTo(0)
  expect(a[1]).toBeCloseTo(1)
  expect(a[2]).toBeCloseTo(0)
})
test('gray is unchanged', () => {
  const a = new Float32Array([0.4, 0.4, 0.4])
  rotateHue(a, 0, 77)
  expect(a[0]).toBeCloseTo(0.4)
})
