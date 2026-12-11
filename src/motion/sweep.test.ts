import { expect, test } from 'vitest'
import { defaults } from '../settings'
import { sweepOffset } from './sweep'

const p = (mode: 'off' | 'linear' | 'radial') => ({
  ...defaults().motion.sweep,
  mode,
  amp: 2,
  cycles: 2,
})
test('off gives zero', () => expect(sweepOffset(3, 4, 10, 10, 1, p('off'))).toBe(0))
test('loops with integer cycles', () => {
  for (const m of ['linear', 'radial'] as const)
    expect(sweepOffset(7, 3, 20, 12, 0, p(m))).toBeCloseTo(
      sweepOffset(7, 3, 20, 12, 2 * Math.PI, p(m)),
      9,
    )
})
test('is limited by amp', () => {
  for (let x = 0; x < 30; x++)
    expect(Math.abs(sweepOffset(x, 2, 30, 20, 0.5, p('linear')))).toBeLessThanOrEqual(2)
})
