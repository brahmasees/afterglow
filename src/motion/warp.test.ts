import { expect, test } from 'vitest'
import { HI, blockAvg } from '../image/sample'
import { sampleWarped, swayFields } from './warp'
import { makeNoise } from './loop'
import { defaults } from '../settings'

const cols = 6
const rows = 4
const hw = cols * HI
const hh = rows * HI
const hi = Float32Array.from({ length: hw * hh * 3 }, (_, i) => ((i * 7919) % 255) / 255)

test('zero shift equals the block average', () => {
  const out = new Float32Array(cols * rows * 3)
  const z = new Float32Array(cols * rows)
  sampleWarped(out, hi, hw, hh, cols, rows, z, z)
  const ref = blockAvg(hi, hw, hh, HI)
  for (let i = 5; i < out.length - 5; i++) expect(out[i]).toBeCloseTo(ref[i], 5)
})
test('sway stays within amp and loops', () => {
  const p = { ...defaults().motion.sway, amp: 2 }
  const a = new Float32Array(cols * rows)
  const b = new Float32Array(cols * rows)
  const y = new Float32Array(cols * rows)
  swayFields(a, y, cols, rows, 0, p, makeNoise())
  swayFields(b, y, cols, rows, 2 * Math.PI, p, makeNoise())
  for (let i = 0; i < a.length; i++) {
    expect(Math.abs(a[i])).toBeLessThanOrEqual(2)
    expect(a[i]).toBeCloseTo(b[i], 4)
  }
})
