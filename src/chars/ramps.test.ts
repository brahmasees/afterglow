import { expect, test } from 'vitest'
import { rampIndex } from './ramps'

test('maps brightness to ramp ends', () => {
  expect(rampIndex(0, 10)).toBe(0)
  expect(rampIndex(1, 10)).toBe(9)
  expect(rampIndex(0.5, 11)).toBe(5)
  expect(rampIndex(2, 10)).toBe(9)
})
