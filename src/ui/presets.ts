import { RAMPS } from '../chars/ramps'
import { GRADIENTS } from '../color/gradient'
import type { Settings } from '../settings'
import { mergeSettings, reset } from './persistence'

type Deep<T> = { [K in keyof T]?: Deep<T[K]> }

export const PRESETS: Record<string, Deep<Settings>> = {
  underwater: {
    motion: { flow: { amp: 0.14, warp: 0.6 }, sway: { amp: 1.2 } },
    glow: { strength: 0.9 },
  },
  pulse: {
    motion: {
      flow: { amp: 0.05 },
      sway: { amp: 0 },
      sweep: { mode: 'radial', amp: 3, freq: 0.25 },
    },
    glow: { pulse: 0.6 },
  },
  scanline: {
    chars: { ramp: 'classic' },
    color: { mode: 'mono', mono: '#39ff6a' },
    motion: {
      flow: { amp: 0.04 },
      sway: { amp: 0 },
      sweep: { mode: 'linear', amp: 3, angle: 45, freq: 0.2 },
    },
  },
  smoke: {
    color: { mode: 'gradient', gradient: 'fire' },
    motion: { flow: { amp: 0.22, scale: 0.03, warp: 1.4 }, sway: { amp: 2 } },
  },
  static: {
    chars: { dither: 'fs' },
    motion: { flow: { amp: 0 }, sway: { amp: 0 }, smooth: 0 },
    glow: { pulse: 0 },
  },
}

export function applyPreset(s: Settings, name: string) {
  reset(s)
  mergeSettings(s as never, PRESETS[name] as never)
}

// a random preset with a random look on top; rnd is injectable for tests
export function randomize(s: Settings, rnd: () => number = Math.random) {
  const pick = <T>(a: T[]) => a[Math.floor(rnd() * a.length)]
  applyPreset(s, pick(Object.keys(PRESETS)))
  s.chars.ramp = pick(Object.keys(RAMPS).filter((k) => k !== 'custom'))
  s.color.mode = pick(['sampled', 'gradient', 'hybrid'] as const)
  s.color.gradient = pick(Object.keys(GRADIENTS))
  if (s.motion.flow.amp > 0) s.motion.flow.amp *= 0.6 + rnd() * 0.9
  if (s.motion.sway.amp > 0) s.motion.sway.amp *= 0.6 + rnd() * 0.9
}
