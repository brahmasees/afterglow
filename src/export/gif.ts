import { GIFEncoder, applyPalette, quantize } from 'gifenc'
import { type Ctx, type ExportView, renderLoop } from './frames'
import { download } from './png'

export async function exportGif(
  c: Ctx,
  o: {
    size: number
    fps: number
    view: ExportView
    onProgress: (f: number) => void
    signal: AbortSignal
  },
) {
  const gif = GIFEncoder()
  const delay = Math.round(1000 / o.fps)
  await renderLoop(c, {
    size: o.size,
    fps: o.fps,
    view: o.view,
    signal: o.signal,
    onFrame(out, i, n) {
      const { data } = out.getContext('2d')!.getImageData(0, 0, out.width, out.height)
      // shortcut: one palette per frame, so dark covers may shift color slightly; upgrade to a shared palette if it shows
      const palette = quantize(data, 256)
      gif.writeFrame(applyPalette(data, palette), out.width, out.height, { palette, delay })
      o.onProgress((i + 1) / n)
    },
  })
  gif.finish()
  download(new Blob([gif.bytes() as BlobPart], { type: 'image/gif' }), `afterglow-${o.size}.gif`)
}
