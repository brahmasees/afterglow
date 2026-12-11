import type { Glyphs } from '../chars/glyphs'
import type { FrameBuffer } from '../engine/types'
import type { Settings } from '../settings'
import { type Atlas, buildAtlas, cellPx } from './atlas'
import { Glow, glowStrength } from './glow'

// Draw order: white glyph mask, then colors blended into it with source-in.
export class Renderer {
  private atlas: Atlas | null = null
  private mask = document.createElement('canvas')
  private colors = document.createElement('canvas') // one pixel per cell
  private glow = new Glow()
  private img: ImageData | null = null

  draw(out: HTMLCanvasElement, fb: FrameBuffer, g: Glyphs, s: Settings, bg: string, targetW: number, theta = 0) {
    const { cw, ch } = cellPx(targetW, fb.cols, s.charAspect)
    const W = fb.cols * cw
    const H = fb.rows * ch
    if (out.width !== W || out.height !== H) (out.width = W), (out.height = H)
    for (const c of [this.mask]) if (c.width !== W || c.height !== H) (c.width = W), (c.height = H)
    this.colors.width = fb.cols
    this.colors.height = fb.rows

    const key = `${g.list.join('')}|${s.font}|${cw}|${ch}`
    if (this.atlas?.key !== key) this.atlas = buildAtlas(g.list, s.font, cw, ch)

    const m = this.mask.getContext('2d')!
    m.globalCompositeOperation = 'source-over'
    m.clearRect(0, 0, W, H)
    const blank = g.list.indexOf(' ')
    for (let y = 0; y < fb.rows; y++)
      for (let x = 0; x < fb.cols; x++) {
        const gi = fb.glyph[y * fb.cols + x]
        if (gi !== blank) m.drawImage(this.atlas.canvas, gi * cw, 0, cw, ch, x * cw, y * ch, cw, ch)
      }

    const cc = this.colors.getContext('2d')!
    if (this.img?.width !== fb.cols || this.img.height !== fb.rows) this.img = cc.createImageData(fb.cols, fb.rows)
    const img = this.img
    for (let i = 0; i < fb.cols * fb.rows; i++) {
      img.data[i * 4] = fb.rgb[i * 3]
      img.data[i * 4 + 1] = fb.rgb[i * 3 + 1]
      img.data[i * 4 + 2] = fb.rgb[i * 3 + 2]
      img.data[i * 4 + 3] = fb.alpha[i] * 255
    }
    cc.putImageData(img, 0, 0)

    const o = out.getContext('2d')!
    o.fillStyle = bg
    o.fillRect(0, 0, W, H)
    const gs = glowStrength(s.glow, theta)
    if (!s.bg.light && gs > 0) this.glow.apply(o, this.mask, fb, s.glow, gs)
    m.globalCompositeOperation = 'source-in'
    m.imageSmoothingEnabled = false
    m.drawImage(this.colors, 0, 0, W, H)
    o.drawImage(this.mask, 0, 0)
  }
}
