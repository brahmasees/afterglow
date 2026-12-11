import { type FolderApi, Pane } from 'tweakpane'
import { RAMPS } from '../chars/ramps'
import { GRADIENTS } from '../color/gradient'
import type { Settings } from '../settings'
import { loadJson, reset, saveJson } from './persistence'
import type { ExportState } from '../export/state'
import { PRESETS, applyPreset, randomize } from './presets'

const opts = (a: string[]) => Object.fromEntries(a.map((x) => [x, x]))

// one folder open at a time; onChange fires after any edit
export function createPanel(
  container: HTMLElement,
  s: Settings,
  onChange: () => void,
  stats: { fps: number; cutout: string },
  ex: ExportState,
  on: { export: () => void; cancel: () => void },
) {
  const refreshAll = () => (pane.refresh(), onChange())
  const pane = new Pane({ container })
  const folders: FolderApi[] = []
  const folder = (title: string, open = false) => {
    const f = pane.addFolder({ title, expanded: open })
    f.on('fold', (e) => e.expanded && folders.forEach((o) => o !== f && (o.expanded = false)))
    folders.push(f)
    return f
  }
  const num = <T extends object>(
    f: FolderApi,
    o: T,
    k: keyof T & string,
    min: number,
    max: number,
    step = 0.01,
    label: string = k,
  ) => f.addBinding(o, k, { min, max, step, label })

  const top = { preset: 'underwater' }
  pane
    .addBinding(top, 'preset', { options: opts(Object.keys(PRESETS)) })
    .on('change', (e) => (applyPreset(s, e.value), refreshAll()))
  pane.addButton({ title: 'randomize' }).on('click', () => (randomize(s), refreshAll()))

  const grid = folder('grid', true)
  num(grid, s, 'cols', 60, 300, 1)
  num(grid, s, 'charAspect', 0.4, 0.8)

  const chars = folder('characters')
  chars.addBinding(s.chars, 'mode', { options: opts(['ramp', 'braille', 'shape']) })
  num(chars, s.chars, 'brailleT', 0, 1, 0.01, 'braille threshold')
  chars.addBinding(s.chars, 'ramp', { options: opts(Object.keys(RAMPS)) })
  chars.addBinding(s.chars, 'custom')
  num(chars, s.chars, 'bucket', 1, 5, 1)
  num(chars, s.chars, 'edge', 0, 1)
  num(chars, s.chars, 'edgeThreshold', 0, 1)
  chars.addBinding(s.chars, 'dither', { options: opts(['none', 'fs', 'atkinson']) })
  chars.addBinding(s.chars, 'invert')

  const color = folder('color')
  color.addBinding(s.color, 'mode', {
    options: opts(['sampled', 'palette', 'gradient', 'mono', 'hybrid']),
  })
  num(color, s.color, 'paletteN', 2, 16, 1)
  color.addBinding(s.color, 'gradient', { options: opts(Object.keys(GRADIENTS)) })
  color.addBinding(s.color, 'mono')
  num(color, s.tone, 'brightness', -0.5, 0.5)
  num(color, s.tone, 'contrast', 0.3, 2.5)
  num(color, s.tone, 'gamma', 0.3, 3)
  num(color, s.tone, 'saturation', 0, 2.5)
  num(color, s.tone, 'clahe', 0, 1)

  const bg = folder('background')
  num(bg, s.bg, 'cutoff', 0, 1)
  num(bg, s.bg, 'soft', 0, 0.4)
  bg.addBinding(s.bg, 'key')
  num(bg, s.bg, 'keyTol', 0.02, 0.8)
  bg.addBinding(s.bg, 'cutout', { label: 'cut out subject' })
  bg.addBinding(stats, 'cutout', { readonly: true, label: 'cutout status', interval: 300 })
  bg.addBinding(s.bg, 'color')
  bg.addBinding(s.bg, 'tint')
  bg.addBinding(s.bg, 'light')

  const motion = folder('motion')
  num(motion, s.motion, 'loopSec', 2, 10, 0.5)
  num(motion, s.motion.flow, 'amp', 0, 0.4, 0.01, 'flow amp')
  num(motion, s.motion.flow, 'scale', 0.01, 0.15, 0.005, 'flow scale')
  num(motion, s.motion.flow, 'speed', 0.1, 2, 0.05, 'flow speed')
  num(motion, s.motion.flow, 'octave2', 0, 1, 0.05, 'flow 2nd octave')
  num(motion, s.motion.flow, 'warp', 0, 2, 0.05, 'flow warp')
  num(motion, s.motion.sway, 'amp', 0, 3, 0.05, 'sway amp')
  num(motion, s.motion.sway, 'scale', 0.01, 0.15, 0.005, 'sway scale')
  num(motion, s.motion.sway, 'speed', 0.1, 2, 0.05, 'sway speed')
  motion.addBinding(s.motion.sweep, 'mode', {
    options: opts(['off', 'linear', 'radial']),
    label: 'sweep',
  })
  num(motion, s.motion.sweep, 'amp', 0, 6, 0.1, 'sweep amp')
  num(motion, s.motion.sweep, 'angle', 0, 360, 1, 'sweep angle')
  num(motion, s.motion.sweep, 'freq', 0.02, 0.6, 0.01, 'sweep width')
  num(motion, s.motion.sweep, 'cycles', 1, 4, 1, 'sweep speed')
  num(motion, s.motion, 'shimmer', 0, 1)
  num(motion, s.motion, 'smooth', 0, 0.97)
  num(motion, s.motion, 'hyst', 0, 0.5)
  num(motion, s.motion, 'hue', 0, 40, 1, 'hue drift')
  num(motion, s.motion, 'sparkle', 0, 1)

  const glow = folder('glow')
  num(glow, s.glow, 'radius', 0, 30, 0.5)
  num(glow, s.glow, 'strength', 0, 2)
  num(glow, s.glow, 'threshold', 0, 1)
  num(glow, s.glow, 'pulse', 0, 1)

  const exp = folder('export')
  exp.addBinding(ex, 'format', { options: opts(['png', 'gif', 'mp4']) })
  exp.addBinding(ex, 'size', {
    options: { 360: 360, 540: 540, 720: 720, 1080: 1080, 2048: 2048, 3000: 3000 },
  })
  num(exp, ex, 'fps', 10, 60, 1)
  exp.addBinding(ex, 'view', { options: opts(['current', 'full', 'side', 'wipe sweep']) })
  exp.addButton({ title: 'export' }).on('click', on.export)
  exp.addButton({ title: 'cancel' }).on('click', on.cancel)
  exp.addBinding(ex, 'status', { readonly: true, interval: 200 })

  const file = folder('settings')
  const pick = Object.assign(document.createElement('input'), { type: 'file', accept: '.json' })
  pick.onchange = async () => pick.files?.[0] && (await loadJson(pick.files[0], s), refreshAll())
  file.addButton({ title: 'save json' }).on('click', () => saveJson(s))
  file.addButton({ title: 'load json' }).on('click', () => pick.click())
  file.addButton({ title: 'reset' }).on('click', () => (reset(s), refreshAll()))

  pane.addBinding(stats, 'fps', { readonly: true, view: 'graph', min: 0, max: 90, interval: 250 })

  pane.on('change', onChange)
  return {
    pane,
    open: (title: string) => folders.forEach((f) => (f.expanded = f.title === title)),
    refresh: refreshAll,
  }
}
