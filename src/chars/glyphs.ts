import type { Settings } from '../settings'
import { BRAILLE } from './braille'
import { EDGE_CHARS } from './edges'
import { inkCoverage, sortByCoverage } from './coverage'
import { RAMPS } from './ramps'

// The glyph table: frames store indexes into `list`.
// ramp and edge hold indexes into `list` too.
export type Glyphs = { list: string[]; ramp: number[]; edge: number[]; braille: number } // braille: index of U+2801, or -1

export function glyphTable(s: Settings): Glyphs {
  const c = s.chars
  let ramp = [...(c.ramp === 'custom' ? c.custom : RAMPS[c.ramp])].filter((ch) => ch !== ' ')
  if (c.ramp === 'custom')
    ramp = sortByCoverage([...new Set(ramp)], (ch) => inkCoverage(ch, s.font))
  if (c.ramp === 'custom' || RAMPS[c.ramp].startsWith(' ')) ramp.unshift(' ')
  const list = [
    ...new Set([...ramp, ...EDGE_CHARS, ...(c.mode === 'braille' ? [' ', ...BRAILLE] : [])]),
  ]
  return {
    list,
    ramp: ramp.map((ch) => list.indexOf(ch)),
    edge: EDGE_CHARS.map((ch) => list.indexOf(ch)),
    braille: c.mode === 'braille' ? list.indexOf(BRAILLE[0]) : -1,
  }
}
