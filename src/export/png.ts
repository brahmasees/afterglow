import { type Ctx, type ExportView, renderStill } from './frames'

export function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function exportPng(c: Ctx, theta: number, size: number, v: ExportView) {
  const out = renderStill(c, theta, size, v)
  const blob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'))
  if (!blob) throw new Error('png failed')
  download(blob, `afterglow-${size}.png`)
}
