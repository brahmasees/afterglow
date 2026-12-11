import { expect, test } from 'vitest'
import { wipeAt } from './frames'

test('wipe sweeps out and back so the loop closes', () => {
  expect(wipeAt(0, 60)).toBe(0)
  expect(wipeAt(30, 60)).toBeCloseTo(1)
  expect(wipeAt(60, 60)).toBeCloseTo(wipeAt(0, 60))
})
