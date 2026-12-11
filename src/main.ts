import { Engine } from './engine/frame'
import { RAMPS } from './chars/ramps'
import { defaults } from './settings'
import { loadFile } from './image/load'
import { buildSource, makeRaw } from './image/source'
import { draw } from './render/canvas2d'

const s = defaults()
const canvas = document.createElement('canvas')
canvas.width = canvas.height = 1000
document.body.append(canvas)
const engine = new Engine()

async function show(f: Blob) {
  const bm = await loadFile(f)
  const src = buildSource(makeRaw(bm, s.cols, s.charAspect), s)
  const glyphs = [...RAMPS[s.chars.ramp]]
  draw(canvas, engine.frame(src, s, glyphs), glyphs, s)
}

addEventListener('dragover', (e) => e.preventDefault())
addEventListener('drop', (e) => {
  e.preventDefault()
  const f = e.dataTransfer?.files[0]
  if (f) show(f)
})
