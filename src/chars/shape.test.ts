import { expect, test } from 'vitest'
import { matchShapes } from './shape'

// glyph 0 empty, glyph 1 left half filled, glyph 2 full
const bitmaps = new Float32Array(48)
for (let p = 0; p < 16; p++) {
  bitmaps[16 + p] = p % 4 < 2 ? 1 : 0
  bitmaps[32 + p] = 1
}
const hiOf = (f: (x: number) => number) => {
  const hi = new Float32Array(4 * 4 * 3)
  for (let y = 0; y < 4; y++)
    for (let x = 0; x < 4; x++) hi.fill(f(x), (y * 4 + x) * 3, (y * 4 + x) * 3 + 3)
  return hi
}
test('picks empty, half and full by shape', () => {
  expect(
    matchShapes(
      hiOf(() => 0),
      4,
      1,
      1,
      bitmaps,
      3,
      false,
    )[0],
  ).toBe(0)
  expect(
    matchShapes(
      hiOf((x) => (x < 2 ? 1 : 0)),
      4,
      1,
      1,
      bitmaps,
      3,
      false,
    )[0],
  ).toBe(1)
  expect(
    matchShapes(
      hiOf(() => 1),
      4,
      1,
      1,
      bitmaps,
      3,
      false,
    )[0],
  ).toBe(2)
})
test('invert swaps dark and bright', () => {
  expect(
    matchShapes(
      hiOf(() => 1),
      4,
      1,
      1,
      bitmaps,
      3,
      true,
    )[0],
  ).toBe(0)
})
