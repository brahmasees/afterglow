import { expect, test } from 'vitest'
import { blockAvg, rowsFor } from './sample'

test('square cover gives a square-looking grid', () => {
  expect(rowsFor(140, 1000, 1000, 0.55)).toBe(77)
})
test('block average', () => {
  const src = new Float32Array([0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0]) // 2x2 px
  const out = blockAvg(src, 2, 2, 2)
  expect(Array.from(out)).toEqual([0.5, 0.5, 0.5])
})
