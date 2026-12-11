import {
  BufferTarget,
  CanvasSource,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  canEncodeVideo,
} from 'mediabunny'
import { type Ctx, type ExportView, renderLoop } from './frames'
import { download } from './png'

export async function exportMp4(
  c: Ctx,
  o: {
    size: number
    fps: number
    view: ExportView
    onProgress: (f: number) => void
    signal: AbortSignal
  },
) {
  if (
    typeof VideoEncoder === 'undefined' ||
    !(await canEncodeVideo('avc', { width: 640, height: 360 }))
  )
    throw new Error('mp4 needs WebCodecs with H.264. Try Chrome, or export a gif.')
  const output = new Output({ format: new Mp4OutputFormat(), target: new BufferTarget() })
  let src: CanvasSource | null = null
  await renderLoop(c, {
    size: o.size,
    fps: o.fps,
    view: o.view,
    signal: o.signal,
    async onFrame(out, i, n) {
      if (!src) {
        src = new CanvasSource(out, { codec: 'avc', bitrate: QUALITY_HIGH })
        output.addVideoTrack(src, { frameRate: o.fps })
        await output.start()
      }
      await src.add(i / o.fps, 1 / o.fps)
      o.onProgress((i + 1) / n)
    },
  })
  await output.finalize()
  download(new Blob([output.target.buffer!], { type: 'video/mp4' }), `afterglow-${o.size}.mp4`)
}
