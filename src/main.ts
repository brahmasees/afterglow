import './ui/theme.css'
import { type Glyphs, glyphTable } from './chars/glyphs'
import { canvasColor } from './image/background'
import { Engine } from './engine/frame'
import { loadFile, loadUrl } from './image/load'
import { maskForGrid, segmentCover } from './image/segment'
import { type Raw, buildSource, makeRaw } from './image/source'
import { Renderer } from './render/canvas2d'
import { defaults } from './settings'
import { thetaOf } from './motion/loop'
import { type ExportView } from './export/frames'
import { runExport } from './export/run'
import { exportDefaults } from './export/state'
import { loadJson } from './ui/persistence'
import { createPanel } from './ui/panel'
import { initTransport } from './ui/transport'
import { initSearch } from './ui/search'
import type { ViewMode } from './view/compositor'
import { createViewer } from './view/viewer'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const s = defaults()
const engine = new Engine()
const viewer = createViewer($<HTMLCanvasElement>('view'))
const ascii = document.createElement('canvas')
const renderer = new Renderer()
let cover: ImageBitmap | null = null
let raw: Raw | null = null
let subject: HTMLCanvasElement | null = null // subject mask, made on demand
let segBusy = false
let src: ReturnType<typeof buildSource> | null = null
let glyphs: Glyphs = glyphTable(s)
let dirty = true
let t = 0
const stats = { fps: 60, engineMs: 0, drawMs: 0, cutout: 'off' }
let playing = true
let last = performance.now()

function refresh() {
  if (cover && (!raw || raw.cols !== s.cols || raw.rows !== rowsNow()))
    raw = makeRaw(cover, s.cols, s.charAspect)
  if (raw) src = buildSource(raw, s, subject ? maskForGrid(subject, raw.cols, raw.rows) : undefined)
  if (s.bg.cutout) void ensureSubject()
  glyphs = glyphTable(s)
  dirty = true
}
async function ensureSubject() {
  if (!cover || subject || segBusy) return
  const mine = cover
  segBusy = true
  stats.cutout = 'loading model (first run downloads about 45 MB)'
  try {
    const m = await segmentCover(mine)
    if (cover === mine) subject = m
    stats.cutout = 'ready'
  } catch (e) {
    stats.cutout = `failed: ${(e as Error).message}`
    s.bg.cutout = false
  }
  segBusy = false
  panel.refresh()
}
const rowsNow = () =>
  Math.max(1, Math.round(s.cols * (cover!.height / cover!.width) * s.charAspect))

function frame(now: number) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.1, (now - last) / 1000)
  if (dt > 0) stats.fps += (1 / dt - stats.fps) * 0.05
  if (playing) t += dt
  last = now
  if (!src || !cover || (!playing && !dirty)) return
  dirty = false
  const theta = thetaOf(t, s.motion.loopSec)
  const t0 = performance.now()
  const fb = engine.frame(src, s, glyphs, theta, dt || 1 / 60)
  const t1 = performance.now()
  renderer.draw(ascii, fb, glyphs, s, canvasColor(s.bg, src.border), 1200, theta)
  stats.engineMs += (t1 - t0 - stats.engineMs) * 0.1
  stats.drawMs += (performance.now() - t1 - stats.drawMs) * 0.1
  viewer.draw(ascii, cover)
  transport.show(theta / (2 * Math.PI))
}
requestAnimationFrame(frame)

async function show(load: Promise<ImageBitmap>) {
  cover = await load
  raw = null
  subject = null
  $('empty').hidden = true
  $('view').hidden = false
  refresh()
}

const transport = initTransport($<HTMLButtonElement>('play'), $<HTMLInputElement>('scrub'), {
  toggle: (p) => (playing = p),
  seek: (f) => {
    t = f * s.motion.loopSec
    if (src) engine.settle(src, s, glyphs, f * 2 * Math.PI)
    dirty = true
  },
})
const ex = exportDefaults()
let job: AbortController | null = null
const panel = createPanel($('panel'), s, refresh, stats, ex, {
  async export() {
    if (!src || !cover) return void (ex.status = 'load a cover first')
    if (job) return
    job = new AbortController()
    const view: ExportView =
      ex.view === 'wipe sweep'
        ? { mode: 'wipe', wipe: 0, sweep: true }
        : { mode: ex.view === 'current' ? viewer.mode : ex.view, wipe: viewer.wipe, sweep: false }
    await runExport(
      { src, s, glyphs, cover },
      thetaOf(t, s.motion.loopSec),
      ex,
      view,
      (x) => (ex.status = x),
      job.signal,
    )
    job = null
  },
  cancel: () => job?.abort(),
})
$('export').onclick = () => panel.open('export')
initSearch($<HTMLFormElement>('search'), $('results'), (a) => show(loadUrl(a.art)))
$<HTMLInputElement>('file').onchange = (e) => {
  const f = (e.target as HTMLInputElement).files?.[0]
  if (f) show(loadFile(f))
}
addEventListener('dragover', (e) => e.preventDefault())
addEventListener('drop', (e) => {
  e.preventDefault()
  const f = e.dataTransfer?.files[0]
  if (!f) return
  if (f.name.endsWith('.json')) loadJson(f, s).then(panel.refresh)
  else show(loadFile(f))
})

const setMode = (m: ViewMode) => {
  viewer.setMode(m)
  document
    .querySelectorAll<HTMLElement>('.modes button')
    .forEach((b) => b.classList.toggle('on', b.dataset.mode === m))
  dirty = true
}
viewer.onWipe = () => (dirty = true)
document
  .querySelectorAll<HTMLElement>('.modes button')
  .forEach((b) => (b.onclick = () => setMode(b.dataset.mode as ViewMode)))
setMode('full')

addEventListener('keydown', (e) => {
  if ((e.target as HTMLElement).matches('input, textarea')) return
  if (e.key === '1') setMode('full')
  if (e.key === '2') setMode('side')
  if (e.key === '3') setMode('wipe')
  if (e.key === 's') $('panel').classList.toggle('off')
})

// dev only: lets scripts and the console drive settings
if (import.meta.env.DEV)
  Object.assign(window, { __s: s, __refresh: refresh, __panel: panel, __stats: stats, __ex: ex })
