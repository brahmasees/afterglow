import { expect, test } from 'vitest'
import { applyTone } from './tone'

const t = { brightness: 0, contrast: 1, gamma: 1, saturation: 1, clahe: 0 }
test('neutral tone changes nothing', () => {
  const b = new Float32Array([0.2, 0.5, 0.9])
  applyTone(b, t)
  expect(b[0]).toBeCloseTo(0.2)
  expect(b[2]).toBeCloseTo(0.9)
})
test('zero saturation gives gray', () => {
  const b = new Float32Array([1, 0, 0])
  applyTone(b, { ...t, saturation: 0 })
  expect(b[0]).toBeCloseTo(b[1])
  expect(b[1]).toBeCloseTo(b[2])
})
test('brightness clamps', () => {
  const b = new Float32Array([0.9, 0.9, 0.9])
  applyTone(b, { ...t, brightness: 0.5 })
  expect(b[0]).toBe(1)
})
