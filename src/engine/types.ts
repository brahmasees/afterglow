export type SourceImage = {
  cols: number
  rows: number
  hw: number // hi-res width = cols * HI
  hh: number
  grid: Float32Array // cols*rows*3, toned, 0..1
  hi: Float32Array // hw*hh*3, toned, 0..1
  keep: Float32Array // cols*rows, 1 = foreground (background key and cutout)
}

export type FrameBuffer = {
  cols: number
  rows: number
  glyph: Uint16Array // index into the glyph table
  rgb: Uint8ClampedArray // 3 per cell
  level: Float32Array // 0..1, 0 = blank
}

export const makeFrame = (cols: number, rows: number): FrameBuffer => ({
  cols,
  rows,
  glyph: new Uint16Array(cols * rows),
  rgb: new Uint8ClampedArray(cols * rows * 3),
  level: new Float32Array(cols * rows),
})
