import { expect, test } from 'vitest'
import { ditherLevels } from './dither'

const mean = (a: Float32Array) => a.reduce((s, x) => s + x, 0) / a.length
test('floyd-steinberg keeps the mean brightness', () => {
  const b = new Float32Array(2500).fill(0.3)
  expect(mean(ditherLevels(b, 50, 50, 2, 'fs'))).toBeCloseTo(0.3, 1)
})
test('output only uses ramp levels', () => {
  const b = Float32Array.from({ length: 100 }, (_, i) => i / 100)
  const o = ditherLevels(b, 10, 10, 4, 'atkinson')
  for (const x of o) expect([0, 1 / 3, 2 / 3, 1].some((l) => Math.abs(l - x) < 1e-6)).toBe(true)
})
