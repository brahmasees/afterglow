// White glyphs in one row of cw*ch slots. Drawn with drawImage instead of fillText per cell.
export type Atlas = { canvas: OffscreenCanvas; key: string }

export function buildAtlas(list: string[], font: string, cw: number, ch: number): Atlas {
  const canvas = new OffscreenCanvas(Math.max(1, list.length * cw), ch)
  const ctx = canvas.getContext('2d')!
  // size the font so one glyph advance fills the cell width
  ctx.font = `100px ${font}`
  const adv = ctx.measureText('M').width / 100
  ctx.font = `${cw / adv}px ${font}`
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  list.forEach((c, i) => ctx.fillText(c, i * cw + cw / 2, ch / 2 + ch * 0.04))
  return { canvas, key: `${list.join('')}|${font}|${cw}|${ch}` }
}

// integer cell size for a target canvas width
export const cellPx = (targetW: number, cols: number, aspect: number) => {
  const cw = Math.max(2, Math.round(targetW / cols))
  return { cw, ch: Math.round(cw / aspect) }
}
