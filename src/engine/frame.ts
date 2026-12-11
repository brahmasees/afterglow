import { cutoff } from '../image/background'
import { lum } from '../image/tone'
import { rampIndex } from '../chars/ramps'
import type { Settings } from '../settings'
import { type FrameBuffer, type SourceImage, makeFrame } from './types'

export class Engine {
  fb: FrameBuffer = makeFrame(0, 0)

  // glyphs: the glyph table. Index into it is what the frame stores.
  frame(src: SourceImage, s: Settings, glyphs: string[]): FrameBuffer {
    const { cols, rows, grid, keep } = src
    if (this.fb.cols !== cols || this.fb.rows !== rows) this.fb = makeFrame(cols, rows)
    const fb = this.fb
    const n = glyphs.length
    for (let i = 0; i < cols * rows; i++) {
      const r = grid[i * 3]
      const g = grid[i * 3 + 1]
      const b = grid[i * 3 + 2]
      let l = lum(r, g, b)
      if (s.chars.invert) l = 1 - l
      l *= cutoff(l, s.bg.cutoff, s.bg.soft) * keep[i]
      fb.glyph[i] = rampIndex(l, n)
      fb.level[i] = l
      fb.rgb[i * 3] = r * 255
      fb.rgb[i * 3 + 1] = g * 255
      fb.rgb[i * 3 + 2] = b * 255
    }
    return fb
  }
}
