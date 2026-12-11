import { cutoff } from '../image/background'
import { lum } from '../image/tone'
import { bucketOf, makeBuckets } from '../chars/buckets'
import { ditherLevels } from '../chars/dither'
import { sobel, edgeDir } from '../chars/edges'
import type { Glyphs } from '../chars/glyphs'
import { rotateHue } from '../color/hsl'
import { GRADIENTS, gradientLut, parseHex } from '../color/gradient'
import { kmeans, nearest } from '../color/palette'
import { flowField } from '../motion/flow'
import { makeNoise } from '../motion/loop'
import { hueField, pickInBucket, shimmerField, sparkleField } from '../motion/shimmer'
import { ease, easeK, hysteresis } from '../motion/smoothing'
import { sweepOffset } from '../motion/sweep'
import { sampleWarped, swayFields } from '../motion/warp'
import type { Settings } from '../settings'
import { type FrameBuffer, type SourceImage, makeFrame } from './types'

export class Engine {
  fb: FrameBuffer = makeFrame(0, 0)
  private L = new Float32Array(0)
  private mag = new Float32Array(0)
  private gx = new Float32Array(0)
  private gy = new Float32Array(0)
  private flow = new Float32Array(0)
  private dx = new Float32Array(0)
  private dy = new Float32Array(0)
  private px = new Float32Array(0)
  private shim = new Float32Array(0)
  private hue = new Float32Array(0)
  private spark = new Float32Array(0)
  private cur = new Float32Array(0) // smoothed brightness, per cell
  private idx = new Int16Array(0) // last ramp position, for hysteresis
  private primed = false
  private n4 = makeNoise()
  private memo = new Map<string, unknown>()
  private memoSrc: SourceImage | null = null

  // values that depend only on the source and a few settings
  private cached<T>(src: SourceImage, key: string, fn: () => T): T {
    if (src !== this.memoSrc) (this.memo.clear(), (this.memoSrc = src))
    if (!this.memo.has(key)) this.memo.set(key, fn())
    return this.memo.get(key) as T
  }

  private resize(n: number, cols: number, rows: number) {
    if (this.L.length === n && this.fb.cols === cols) return
    this.fb = makeFrame(cols, rows)
    this.L = new Float32Array(n)
    this.mag = new Float32Array(n)
    this.gx = new Float32Array(n)
    this.gy = new Float32Array(n)
    this.flow = new Float32Array(n)
    this.dx = new Float32Array(n)
    this.dy = new Float32Array(n)
    this.px = new Float32Array(n * 3)
    this.shim = new Float32Array(n)
    this.hue = new Float32Array(n)
    this.spark = new Float32Array(n)
    this.cur = new Float32Array(n)
    this.idx = new Int16Array(n)
    this.primed = false
  }

  // forget the smoothing state, for example after a jump in time
  reset() {
    this.primed = false
  }

  // run a few frames ending at theta, so the easing is in step after a jump in time
  settle(src: SourceImage, s: Settings, g: Glyphs, theta: number, dt = 1 / 60, steps = 20) {
    this.reset()
    const dth = (2 * Math.PI * dt) / s.motion.loopSec
    for (let j = steps; j > 0; j--) this.frame(src, s, g, theta - j * dth, dt)
  }

  frame(src: SourceImage, s: Settings, g: Glyphs, theta = 0, dt = 1 / 60): FrameBuffer {
    const { cols, rows, keep } = src
    const n = cols * rows
    this.resize(n, cols, rows)
    const { fb, L, mag, gx, gy } = this
    const nr = g.ramp.length
    const c = s.chars
    const m = s.motion
    let grid = src.grid
    if (m.sway.amp > 0) {
      swayFields(this.dx, this.dy, cols, rows, theta, m.sway, this.n4)
      sampleWarped(this.px, src.hi, src.hw, src.hh, cols, rows, this.dx, this.dy)
      grid = this.px
    }
    const shim = c.bucket > 1 && m.shimmer > 0 ? this.shim : null
    if (shim) shimmerField(shim, cols, rows, theta, this.n4)
    const bk = shim ? this.cached(src, `b${nr}${c.bucket}`, () => ({ r: makeBuckets(nr, c.bucket), of: bucketOf(nr, c.bucket) })) : null
    const k = easeK(m.smooth, dt)
    const hue = m.hue > 0 ? this.hue : null
    if (hue) hueField(hue, cols, rows, theta, this.n4, m.hue)
    const spark = m.sparkle > 0 ? this.spark : null
    if (spark) sparkleField(spark, cols, rows, theta, this.n4)
    const flow = m.flow.amp > 0 ? this.flow : null
    if (flow) flowField(flow, cols, rows, theta, m.flow, this.n4)
    const inv = c.invert

    for (let i = 0; i < n; i++) {
      const l = lum(grid[i * 3], grid[i * 3 + 1], grid[i * 3 + 2])
      L[i] = inv ? 1 - l : l
    }
    const useEdge = c.mode === 'ramp' && c.edge > 0
    if (useEdge) sobel(L, cols, rows, mag, gx, gy)

    // dither is a fixed offset from the base image, so it never flickers
    const dither =
      c.dither === 'none'
        ? null
        : this.cached(src, `d${nr}${inv}${s.bg.cutoff}${s.bg.soft}${c.dither}`, () => {
            const base = new Float32Array(n)
            for (let i = 0; i < n; i++) {
              const l = lum(src.grid[i * 3], src.grid[i * 3 + 1], src.grid[i * 3 + 2])
              const v = inv ? 1 - l : l
              base[i] = v * cutoff(v, s.bg.cutoff, s.bg.soft) * keep[i]
            }
            const q = ditherLevels(base, cols, rows, nr, c.dither as 'fs' | 'atkinson')
            return base.map((b, i) => (b > 0 ? q[i] - b : 0))
          })

    const col = s.color
    const pal = col.mode === 'palette' ? this.cached(src, `p${col.paletteN}`, () => kmeans(src.grid, col.paletteN)) : null
    const lut = col.mode === 'gradient' ? this.cached(src, `g${col.gradient}`, () => gradientLut(GRADIENTS[col.gradient])) : null
    const mono = col.mode === 'mono' ? parseHex(col.mono) : null

    for (let i = 0; i < n; i++) {
      const l = flow ? L[i] + flow[i] : L[i]
      let b = l * cutoff(l, s.bg.cutoff, s.bg.soft) * keep[i]
      if (dither) b += dither[i]
      b = b < 0 ? 0 : b > 1 ? 1 : b
      b = this.cur[i] = this.primed ? ease(this.cur[i], b, k) : b
      let v = b * (nr - 1)
      if (m.sweep.mode !== 'off' && v >= 0.5) {
        v += sweepOffset(i % cols, (i / cols) | 0, cols, rows, theta, m.sweep)
        v = v < 1 ? 1 : v > nr - 1 ? nr - 1 : v
      }
      let pos = this.primed ? hysteresis(this.idx[i], v, m.hyst) : Math.round(v)
      pos = pos < 0 ? 0 : pos > nr - 1 ? nr - 1 : pos
      this.idx[i] = pos
      let level = b
      if (shim && bk && pos > 0) {
        const [a, e] = bk.r[bk.of[pos]]
        pos = pickInBucket(pos, a, e, shim[i], m.shimmer)
      }
      let gi = g.ramp[pos]
      if (useEdge && b > 0.02 && mag[i] > c.edgeThreshold) {
        gi = g.edge[edgeDir(gx[i], gy[i])]
        level = Math.max(b, c.edge)
      }
      fb.glyph[i] = gi
      fb.level[i] = level

      let r = grid[i * 3]
      let gr = grid[i * 3 + 1]
      let bl = grid[i * 3 + 2]
      let a = 1
      if (pal) {
        const k = nearest(pal, col.paletteN, r, gr, bl) * 3
        ;[r, gr, bl] = [pal[k], pal[k + 1], pal[k + 2]]
      } else if (lut) {
        const k = Math.round(level * 255) * 3
        ;[r, gr, bl] = [lut[k] / 255, lut[k + 1] / 255, lut[k + 2] / 255]
      } else if (mono) {
        ;[r, gr, bl] = mono
        a = 0.25 + 0.75 * level
      } else if (col.mode === 'hybrid') {
        const m = Math.max(r, gr, bl, 1e-3)
        ;[r, gr, bl] = [r / m, gr / m, bl / m]
        a = 0.3 + 0.7 * level
      }
      fb.rgb[i * 3] = r * 255
      fb.rgb[i * 3 + 1] = gr * 255
      fb.rgb[i * 3 + 2] = bl * 255
      if (hue) rotateHue(fb.rgb, i * 3, hue[i])
      // sparkle only dims, and only bright cells, so the loop stays smooth
      fb.alpha[i] = spark ? a * (1 - m.sparkle * (0.5 - 0.5 * spark[i]) * level) : a
    }
    this.primed = true
    return fb
  }
}
