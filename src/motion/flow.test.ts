import { expect, test } from 'vitest'
import { defaults } from '../settings'
import { flowField } from './flow'
import { makeNoise } from './loop'

const p = () => ({ ...defaults().motion.flow, amp: 0.2, warp: 1 })
test('stays within amp and loops', () => {
  const n = makeNoise()
  const a = new Float32Array(40 * 30)
  const b = new Float32Array(40 * 30)
  flowField(a, 40, 30, 0, p(), n)
  flowField(b, 40, 30, 2 * Math.PI, p(), n)
  for (let i = 0; i < a.length; i++) {
    expect(Math.abs(a[i])).toBeLessThanOrEqual(0.2 * 1.2)
    expect(a[i]).toBeCloseTo(b[i], 4)
  }
})
test('neighbor cells change together', () => {
  const a = new Float32Array(40 * 30)
  flowField(a, 40, 30, 1, p(), makeNoise())
  let max = 0
  for (let i = 1; i < a.length; i++) if (i % 40) max = Math.max(max, Math.abs(a[i] - a[i - 1]))
  expect(max).toBeLessThan(0.1)
})
