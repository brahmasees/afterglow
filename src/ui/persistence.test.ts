import { expect, test } from 'vitest'
import { defaults } from '../settings'
import { mergeSettings } from './persistence'

test('merge keeps known keys with the right type and drops the rest', () => {
  const s = defaults()
  mergeSettings(
    s as never,
    { cols: 200, tone: { gamma: 2, bogus: 1 }, glow: { radius: 'x' }, nope: 1 } as never,
  )
  expect(s.cols).toBe(200)
  expect(s.tone.gamma).toBe(2)
  expect(s.glow.radius).toBe(defaults().glow.radius)
  expect('nope' in s).toBe(false)
})
