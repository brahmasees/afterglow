import type { Settings } from '../settings'
import { EDGE_CHARS } from './edges'
import { inkCoverage, sortByCoverage } from './coverage'
import { RAMPS } from './ramps'

// The glyph table: frames store indexes into `list`.
// ramp and edge hold indexes into `list` too.
export type Glyphs = { list: string[]; ramp: number[]; edge: number[] }

export function glyphTable(s: Settings): Glyphs {
  const c = s.chars
  let ramp = [...(c.ramp === 'custom' ? c.custom : RAMPS[c.ramp])].filter((ch) => ch !== ' ')
  if (c.ramp === 'custom') ramp = sortByCoverage([...new Set(ramp)], (ch) => inkCoverage(ch, s.font))
  if (c.ramp === 'custom' || RAMPS[c.ramp].startsWith(' ')) ramp.unshift(' ')
  const list = [...new Set([...ramp, ...EDGE_CHARS])]
  return { list, ramp: ramp.map((ch) => list.indexOf(ch)), edge: EDGE_CHARS.map((ch) => list.indexOf(ch)) }
}
