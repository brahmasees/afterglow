import { expect, test } from 'vitest'
import { defaults } from '../settings'
import { glowStrength } from './glow'

test('pulse breathes and loops', () => {
  const g = { ...defaults().glow, strength: 1, pulse: 0.5 }
  expect(glowStrength(g, Math.PI / 2)).toBeCloseTo(1.5)
  expect(glowStrength(g, 0)).toBeCloseTo(glowStrength(g, 2 * Math.PI), 9)
  expect(glowStrength({ ...g, pulse: 3 }, (3 * Math.PI) / 2)).toBe(0)
})
