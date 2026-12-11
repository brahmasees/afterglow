import type { Glyphs } from '../chars/glyphs'
import { Engine } from '../engine/frame'
import type { SourceImage } from '../engine/types'
import { canvasColor } from '../image/background'
import { Renderer } from '../render/canvas2d'
import type { Settings } from '../settings'
import { type ViewMode, compose, viewSize } from '../view/compositor'

export type Ctx = { src: SourceImage; s: Settings; glyphs: Glyphs; cover: ImageBitmap }
// sweep: the wipe divider travels over the loop (0 to 1 and back)
export type ExportView = { mode: ViewMode; wipe: number; sweep: boolean }

const even = (n: number) => n + (n % 2)

// Draws one frame state into a fresh output canvas. Sizes are even, which H.264 needs.
function makeOut(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = even(w)
  c.height = even(h)
  return c
}

export const wipeAt = (i: number, n: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n)

// One still at theta. The engine is warmed up so the easing matches playback.
export function renderStill(c: Ctx, theta: number, size: number, v: ExportView, dt = 1 / 60) {
  const e = new Engine()
  e.settle(c.src, c.s, c.glyphs, theta, dt)
  const fb = e.frame(c.src, c.s, c.glyphs, theta, dt)
  const ascii = document.createElement('canvas')
  new Renderer().draw(ascii, fb, c.glyphs, c.s, canvasColor(c.s.bg, c.src.border), size, theta)
  const { w, h } = viewSize(v.mode, ascii.width, ascii.height)
  const out = makeOut(w, h)
  compose(out.getContext('2d')!, v.mode, ascii, c.cover, v.wipe)
  return out
}

// Deterministic loop: warm-up first, so frame n would equal frame 0 again.
export async function renderLoop(
  c: Ctx,
  o: {
    size: number
    fps: number
    view: ExportView
    onFrame: (out: HTMLCanvasElement, i: number, n: number) => Promise<void> | void
    signal?: AbortSignal
  },
) {
  const n = Math.max(2, Math.round(c.s.motion.loopSec * o.fps))
  const dt = 1 / o.fps
  const e = new Engine()
  const th = (i: number) => (2 * Math.PI * i) / n
  for (let k = 0; k < 2 * n; k++) e.frame(c.src, c.s, c.glyphs, th(k % n), dt)
  const r = new Renderer()
  const ascii = document.createElement('canvas')
  const bg = canvasColor(c.s.bg, c.src.border)
  let out: HTMLCanvasElement | null = null
  for (let i = 0; i < n; i++) {
    if (o.signal?.aborted) throw new DOMException('cancelled', 'AbortError')
    r.draw(ascii, e.frame(c.src, c.s, c.glyphs, th(i), dt), c.glyphs, c.s, bg, o.size, th(i))
    const { w, h } = viewSize(o.view.mode, ascii.width, ascii.height)
    out ??= makeOut(w, h)
    compose(
      out.getContext('2d')!,
      o.view.mode,
      ascii,
      c.cover,
      o.view.sweep ? wipeAt(i, n) : o.view.wipe,
    )
    await o.onFrame(out, i, n)
    if (i % 4 === 3) await new Promise((r) => setTimeout(r)) // let the page show progress
  }
}
