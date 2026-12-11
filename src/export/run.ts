import { type Ctx, type ExportView } from './frames'
import { exportGif } from './gif'
import { exportMp4 } from './mp4'
import { exportPng } from './png'

export type ExportOpts = { format: 'png' | 'gif' | 'mp4'; size: number; fps: number }

// status gets short text for the panel
export async function runExport(
  c: Ctx,
  theta: number,
  o: ExportOpts,
  view: ExportView,
  status: (t: string) => void,
  signal: AbortSignal,
) {
  try {
    status('working')
    const p = {
      size: o.size,
      fps: o.fps,
      view,
      signal,
      onProgress: (f: number) => status(`${Math.round(f * 100)}%`),
    }
    if (o.format === 'png') await exportPng(c, theta, o.size, view)
    else if (o.format === 'gif') await exportGif(c, p)
    else await exportMp4(c, p)
    status('done')
  } catch (e) {
    status((e as Error).name === 'AbortError' ? 'cancelled' : (e as Error).message)
  }
}
