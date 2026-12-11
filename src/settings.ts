export type Settings = {
  cols: number
  charAspect: number // cell width / height
  font: string
  tone: { brightness: number; contrast: number; gamma: number; saturation: number; clahe: number }
  chars: {
    mode: 'ramp' | 'braille' | 'shape'
    ramp: string // key of RAMPS
    custom: string
    sort: boolean // sort ramp by ink coverage
    bucket: number // chars per density bucket, 1 = off
    edge: number // 0 = off
    edgeThreshold: number
    dither: 'none' | 'fs' | 'atkinson'
    invert: boolean
    brailleT: number
  }
  color: {
    mode: 'sampled' | 'palette' | 'gradient' | 'mono' | 'hybrid'
    paletteN: number
    gradient: string // key of GRADIENTS
    mono: string
  }
  bg: {
    cutoff: number
    soft: number
    key: boolean
    keyTol: number
    color: string
    tint: boolean
    light: boolean
    cutout: boolean
  }
  motion: {
    loopSec: number
    flow: { amp: number; scale: number; speed: number; octave2: number; warp: number }
    sway: { amp: number; scale: number; speed: number }
    sweep: { mode: 'off' | 'linear' | 'radial'; amp: number; angle: number; freq: number; cycles: number }
    shimmer: number
    smooth: number // 0 = off
    hyst: number
    hue: number // degrees of drift
    sparkle: number
  }
  glow: { radius: number; strength: number; threshold: number; pulse: number }
}

export const defaults = (): Settings => ({
  cols: 140,
  charAspect: 0.55,
  font: 'ui-monospace, Menlo, Consolas, monospace',
  tone: { brightness: 0, contrast: 1, gamma: 1, saturation: 1.2, clahe: 0 },
  chars: {
    mode: 'ramp',
    ramp: 'reference',
    custom: '',
    sort: false,
    bucket: 1,
    edge: 0,
    edgeThreshold: 0.35,
    dither: 'none',
    invert: false,
    brailleT: 0.5,
  },
  color: { mode: 'sampled', paletteN: 6, gradient: 'neon', mono: '#8dffb0' },
  bg: {
    cutoff: 0.12,
    soft: 0.08,
    key: false,
    keyTol: 0.25,
    color: '#05060a',
    tint: false,
    light: false,
    cutout: false,
  },
  motion: {
    loopSec: 6,
    flow: { amp: 0.12, scale: 0.05, speed: 0.8, octave2: 0.5, warp: 0 },
    sway: { amp: 1, scale: 0.06, speed: 0.6 },
    sweep: { mode: 'off', amp: 2, angle: 30, freq: 0.15, cycles: 1 },
    shimmer: 0,
    smooth: 0.2,
    hyst: 0.1,
    hue: 0,
    sparkle: 0,
  },
  glow: { radius: 8, strength: 0.8, threshold: 0.5, pulse: 0.3 },
})
