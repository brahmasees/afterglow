import { expect, test } from 'vitest'
import { pickInBucket } from './shimmer'

test('stays inside the bucket', () => {
  for (const n of [-1, -0.3, 0.6, 1]) {
    const v = pickInBucket(5, 4, 7, n, 1)
    expect(v).toBeGreaterThanOrEqual(4)
    expect(v).toBeLessThanOrEqual(6)
  }
})
test('no amount keeps the position', () => expect(pickInBucket(5, 4, 7, 1, 0)).toBe(5))
test('noise moves the pick', () => {
  expect(pickInBucket(5, 4, 7, 1, 1)).toBe(6)
  expect(pickInBucket(5, 4, 7, -1, 1)).toBe(4)
})
