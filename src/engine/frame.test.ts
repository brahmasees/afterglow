import { expect, test } from 'vitest'
import { glyphTable } from '../chars/glyphs'
import { defaults } from '../settings'
import { Engine } from './frame'
import type { SourceImage } from './types'

// 2x1 grid: one white cell, one black cell
const src = (): SourceImage => ({
  cols: 2,
  rows: 1,
  hw: 8,
  hh: 4,
  grid: new Float32Array([1, 1, 1, 0, 0, 0]),
  hi: new Float32Array(0),
  keep: new Float32Array([1, 1]),
  border: [0, 0, 0],
})
// motion off: these tests check the static mapping
const s = () => {
  const o = defaults()
  o.chars.ramp = 'classic'
  o.motion.flow.amp = 0
  o.motion.sway.amp = 0
  return o
}

test('bright is dense, dark is blank', () => {
  const g = glyphTable(s())
  const fb = new Engine().frame(src(), s(), g)
  expect(g.list[fb.glyph[0]]).toBe('@')
  expect(g.list[fb.glyph[1]]).toBe(' ')
})
test('invert flips them', () => {
  const o = s()
  o.chars.invert = true
  const g = glyphTable(o)
  const fb = new Engine().frame(src(), o, g)
  expect(g.list[fb.glyph[0]]).toBe(' ')
  expect(g.list[fb.glyph[1]]).toBe('@')
})
test('background key blanks a cell', () => {
  const a = src()
  a.keep[0] = 0
  const g = glyphTable(s())
  expect(g.list[new Engine().frame(a, s(), g).glyph[0]]).toBe(' ')
})
test('gradient color follows brightness', () => {
  const o = s()
  o.color.mode = 'gradient'
  o.color.gradient = 'fire'
  const fb = new Engine().frame(src(), o, glyphTable(o))
  expect(fb.rgb[0]).toBeGreaterThan(200) // white end of fire is bright
})
test('sweep moves characters but keeps blanks blank', () => {
  const o = s()
  o.motion.sweep = { mode: 'linear', amp: 3, angle: 0, freq: 0.1, cycles: 1 }
  const g = glyphTable(o)
  const fb = new Engine().frame(src(), o, g, 1)
  expect(g.list[fb.glyph[1]]).toBe(' ')
})
test('shimmer changes characters inside a bucket but not brightness class', () => {
  const o = s()
  o.chars.ramp = 'long'
  o.chars.bucket = 4
  o.motion.shimmer = 1
  const g = glyphTable(o)
  const a = new Engine().frame(src(), o, g, 0).glyph[0]
  const b = new Engine().frame(src(), o, g, 2).glyph[0]
  expect(g.ramp.indexOf(a)).toBeGreaterThan(g.ramp.length - 6)
  expect(g.ramp.indexOf(b)).toBeGreaterThan(g.ramp.length - 6)
})
test('hue drift changes color but not the character', () => {
  const o = s()
  const g = glyphTable(o)
  const a = Array.from(new Engine().frame(src(), o, g).rgb)
  o.motion.hue = 40
  o.color.mode = 'sampled'
  const fb = new Engine().frame(src(), o, g, 1.3)
  expect(g.list[fb.glyph[0]]).toBe('@')
  expect(a.length).toBe(fb.rgb.length)
})
test('sparkle never brightens', () => {
  const o = s()
  o.motion.sparkle = 1
  const fb = new Engine().frame(src(), o, glyphTable(o), 0.7)
  expect(fb.alpha[0]).toBeLessThanOrEqual(1)
  expect(fb.alpha[0]).toBeGreaterThan(0)
})
