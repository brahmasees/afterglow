import { expect, test } from 'vitest'
import { bucketOf, makeBuckets } from './buckets'

test('blank stays alone, rest grouped', () => {
  expect(makeBuckets(8, 3)).toEqual([
    [0, 1],
    [1, 4],
    [4, 7],
    [7, 8],
  ])
  expect(Array.from(bucketOf(5, 2))).toEqual([0, 1, 1, 2, 2])
})
test('size 1 gives one bucket per char', () => {
  expect(makeBuckets(3, 1)).toEqual([
    [0, 1],
    [1, 2],
    [2, 3],
  ])
})
