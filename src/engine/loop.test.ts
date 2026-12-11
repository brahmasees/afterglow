import { expect, test } from 'vitest'
import { glyphTable } from '../chars/glyphs'
import { HI, blockAvg } from '../image/sample'
import { defaults } from '../settings'
import { Engine } from './frame'
import type { SourceImage } from './types'

const cols = 24
const rows = 14
const hw = cols * HI
const hh = rows * HI
const hi = Float32Array.from(
  { length: hw * hh * 3 },
  (_, i) => 0.5 + 0.5 * Math.sin(i * 0.013) * Math.cos(i * 0.0007),
)
const src: SourceImage = {
  cols,
  rows,
  hw,
  hh,
  hi,
  grid: blockAvg(hi, hw, hh, HI),
  keep: new Float32Array(cols * rows).fill(1),
  border: [0, 0, 0],
}

test('the same frame comes back one loop later', () => {
  const s = defaults()
  s.motion.sweep.mode = 'radial'
  s.motion.hue = 20
  s.motion.sparkle = 0.5
  s.chars.bucket = 3
  s.motion.shimmer = 1
  const g = glyphTable(s)
  const e = new Engine()
  const n = 60
  const dt = s.motion.loopSec / n
  // one loop = n frames at theta 0..(n-1)/n; returns the frame at theta 0
  const run = () => {
    let first!: { glyph: Uint16Array; rgb: Uint8ClampedArray }
    for (let f = 0; f < n; f++) {
      const fb = e.frame(src, s, g, (2 * Math.PI * f) / n, dt)
      if (f === 0) first = { glyph: fb.glyph.slice(), rgb: fb.rgb.slice() }
    }
    return first
  }
  run() // warm-up loops let the easing settle
  run()
  const first = run()
  const last = run()
  let same = 0
  for (let i = 0; i < first.glyph.length; i++) if (first.glyph[i] === last.glyph[i]) same++
  expect(same / first.glyph.length).toBeGreaterThan(0.97)
  for (let i = 0; i < first.rgb.length; i++)
    expect(Math.abs(first.rgb[i] - last.rgb[i])).toBeLessThan(2)
})
