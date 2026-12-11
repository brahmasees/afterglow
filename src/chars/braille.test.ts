import { expect, test } from 'vitest'
import { BRAILLE, brailleMask } from './braille'

test('empty and full', () => {
  expect(brailleMask([0, 0, 0, 0, 0, 0, 0, 0], 0.5)).toBe(0)
  expect(brailleMask([1, 1, 1, 1, 1, 1, 1, 1], 0.5)).toBe(255)
})
test('top-left dot only is U+2801', () => {
  const m = brailleMask([1, 0, 0, 0, 0, 0, 0, 0], 0.5)
  expect(BRAILLE[m - 1]).toBe('⠁')
})
test('bottom row uses dots 7 and 8', () => {
  expect(brailleMask([0, 0, 0, 0, 0, 0, 1, 0], 0.5)).toBe(64)
  expect(brailleMask([0, 0, 0, 0, 0, 0, 0, 1], 0.5)).toBe(128)
})
