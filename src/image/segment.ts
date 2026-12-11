let worker: Worker | null = null

// Subject mask 0..1 at the cover's own size, as a canvas. Resample it for any grid with maskForGrid.
export async function segmentCover(cover: ImageBitmap): Promise<HTMLCanvasElement> {
  worker ??= new Worker(new URL('./segment.worker.ts', import.meta.url), { type: 'module' })
  const c = new OffscreenCanvas(cover.width, cover.height)
  c.getContext('2d')!.drawImage(cover, 0, 0)
  const blob = await c.convertToBlob({ type: 'image/png' })
  const w = worker
  const r = await new Promise<{ w: number; h: number; alpha: Uint8Array; error?: string }>(
    (res, rej) => {
      w.onmessage = (e) => (e.data.error ? rej(new Error(e.data.error)) : res(e.data))
      w.onerror = (e) => rej(new Error(e.message))
      w.postMessage(blob)
    },
  )
  const out = document.createElement('canvas')
  out.width = r.w
  out.height = r.h
  const img = new ImageData(r.w, r.h)
  for (let i = 0; i < r.alpha.length; i++)
    img.data.set([r.alpha[i], r.alpha[i], r.alpha[i], 255], i * 4)
  out.getContext('2d')!.putImageData(img, 0, 0)
  return out
}

// Area-resampled mask values, 1 = subject
export function maskForGrid(mask: HTMLCanvasElement, cols: number, rows: number) {
  const c = new OffscreenCanvas(cols, rows)
  const ctx = c.getContext('2d', { willReadFrequently: true })!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(mask, 0, 0, cols, rows)
  const d = ctx.getImageData(0, 0, cols, rows).data
  return Float32Array.from({ length: cols * rows }, (_, i) => d[i * 4] / 255)
}
