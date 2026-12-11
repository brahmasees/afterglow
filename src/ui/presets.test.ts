import { expect, test } from 'vitest'
import { RAMPS } from '../chars/ramps'
import { defaults } from '../settings'
import { PRESETS, applyPreset, randomize } from './presets'

// every preset key must exist in the defaults with the same type
function check(p: Record<string, unknown>, d: Record<string, unknown>, path = '') {
  for (const k of Object.keys(p)) {
    expect(k in d, path + k).toBe(true)
    if (typeof p[k] === 'object') check(p[k] as never, d[k] as never, path + k + '.')
    else expect(typeof p[k], path + k).toBe(typeof d[k])
  }
}
test('presets only use real settings', () => {
  for (const p of Object.values(PRESETS)) check(p as never, defaults() as never)
})
test('a preset starts from defaults', () => {
  const s = defaults()
  s.cols = 200
  applyPreset(s, 'static')
  expect(s.cols).toBe(140)
  expect(s.chars.dither).toBe('fs')
})
test('randomize gives valid choices', () => {
  const s = defaults()
  for (const v of [0, 0.5, 0.99]) {
    randomize(s, () => v)
    expect(RAMPS[s.chars.ramp]).toBeDefined()
  }
})
