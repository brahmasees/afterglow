import type { FrameBuffer } from '../engine/types'
import type { Settings } from '../settings'

// Plain fillText: simple but slow. Replaced by the glyph atlas in step 5.
export function draw(c: HTMLCanvasElement, fb: FrameBuffer, glyphs: string[], s: Settings) {
  const ctx = c.getContext('2d')!
  const cw = c.width / fb.cols
  const ch = c.height / fb.rows
  ctx.fillStyle = s.bg.color
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.font = `${ch}px ${s.font}`
  ctx.textBaseline = 'top'
  for (let y = 0; y < fb.rows; y++)
    for (let x = 0; x < fb.cols; x++) {
      const i = y * fb.cols + x
      const g = glyphs[fb.glyph[i]]
      if (g === ' ') continue
      ctx.fillStyle = `rgb(${fb.rgb[i * 3]},${fb.rgb[i * 3 + 1]},${fb.rgb[i * 3 + 2]})`
      ctx.fillText(g, x * cw, y * ch)
    }
}
