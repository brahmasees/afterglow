export type ViewMode = 'full' | 'side' | 'wipe'

// output size for a mode, given the ascii canvas size
export const viewSize = (mode: ViewMode, w: number, h: number) => ({
  w: mode === 'side' ? w * 2 : w,
  h,
})

// wipe: 0 = all ascii, 1 = all cover (cover on the left). Export reuses this function.
export function compose(
  ctx: CanvasRenderingContext2D,
  mode: ViewMode,
  ascii: HTMLCanvasElement,
  cover: ImageBitmap,
  wipe: number,
) {
  const { width: w, height: h } = ascii
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height)
  if (mode === 'full') ctx.drawImage(ascii, 0, 0)
  else if (mode === 'side') {
    ctx.drawImage(cover, 0, 0, w, h)
    ctx.drawImage(ascii, w, 0)
  } else {
    const x = Math.round(w * wipe)
    ctx.drawImage(ascii, 0, 0)
    if (x > 0) ctx.drawImage(cover, 0, 0, cover.width * wipe, cover.height, 0, 0, x, h)
    ctx.fillStyle = '#fff'
    ctx.fillRect(x - 1, 0, 2, h)
  }
}
