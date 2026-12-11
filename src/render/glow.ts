import type { FrameBuffer } from '../engine/types'
import type { Settings } from '../settings'

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// One blur of one half-size layer that holds only the bright cells; added with 'lighter'.
// No per-glyph shadowBlur, which would be far too slow.
export class Glow {
  private small = document.createElement('canvas')
  private colors = document.createElement('canvas')
  private img: ImageData | null = null

  // mask: white glyphs, before they are colored. Adds the bloom to o.
  apply(
    o: CanvasRenderingContext2D,
    mask: HTMLCanvasElement,
    fb: FrameBuffer,
    p: Settings['glow'],
    strength: number,
  ) {
    const W = mask.width
    const H = mask.height
    const sw = this.small
    sw.width = W >> 1
    sw.height = H >> 1
    const c = this.colors
    c.width = fb.cols
    c.height = fb.rows
    const cc = c.getContext('2d')!
    if (this.img?.width !== fb.cols || this.img.height !== fb.rows)
      this.img = cc.createImageData(fb.cols, fb.rows)
    const img = this.img
    for (let i = 0; i < fb.cols * fb.rows; i++) {
      img.data[i * 4] = fb.rgb[i * 3]
      img.data[i * 4 + 1] = fb.rgb[i * 3 + 1]
      img.data[i * 4 + 2] = fb.rgb[i * 3 + 2]
      img.data[i * 4 + 3] =
        255 * fb.alpha[i] * smooth(p.threshold - 0.15, p.threshold + 0.15, fb.level[i])
    }
    cc.putImageData(img, 0, 0)
    const s = sw.getContext('2d')!
    s.globalCompositeOperation = 'source-over'
    s.clearRect(0, 0, sw.width, sw.height)
    s.drawImage(mask, 0, 0, sw.width, sw.height)
    s.globalCompositeOperation = 'source-in'
    s.imageSmoothingEnabled = false
    s.drawImage(c, 0, 0, sw.width, sw.height)

    o.save()
    o.filter = `blur(${(p.radius * W) / 1200}px)`
    o.globalCompositeOperation = 'lighter'
    o.globalAlpha = Math.min(1, strength)
    o.drawImage(sw, 0, 0, W, H)
    o.restore()
  }
}

// Breathing: one full cycle per loop, so the loop stays seamless.
export const glowStrength = (p: Settings['glow'], theta: number) =>
  Math.max(0, p.strength * (1 + p.pulse * Math.sin(theta)))
