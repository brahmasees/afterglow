import type { Settings } from '../settings'
import { RAMPS } from './ramps'

// the glyph table: the frame stores indexes into it
export function glyphTable(c: Settings['chars']): string[] {
  const text = c.ramp === 'custom' ? (c.custom.includes(' ') ? c.custom : ' ' + c.custom) : RAMPS[c.ramp]
  return [...new Set([...text])]
}
