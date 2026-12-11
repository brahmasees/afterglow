import { type ViewMode, compose, viewSize } from './compositor'

export function createViewer(view: HTMLCanvasElement) {
  const ctx = view.getContext('2d')!
  const v = { mode: 'full' as ViewMode, wipe: 0.5, onWipe: undefined as (() => void) | undefined }

  // dragging the divider: x is mapped through the object-fit contain rectangle
  const drag = (e: PointerEvent) => {
    if (v.mode !== 'wipe') return
    const r = view.getBoundingClientRect()
    const k = Math.min(r.width / view.width, r.height / view.height)
    const w = view.width * k
    v.wipe = Math.min(1, Math.max(0, (e.clientX - r.left - (r.width - w) / 2) / w))
    v.onWipe?.()
  }
  view.addEventListener('pointerdown', (e) => (view.setPointerCapture(e.pointerId), drag(e)))
  view.addEventListener('pointermove', (e) => view.hasPointerCapture(e.pointerId) && drag(e))

  return Object.assign(v, {
    setMode(m: ViewMode) {
      if (m === v.mode) return
      v.mode = m
      view.classList.add('fade')
      setTimeout(() => view.classList.remove('fade'), 150)
    },
    draw(ascii: HTMLCanvasElement, cover: ImageBitmap) {
      const { w, h } = viewSize(v.mode, ascii.width, ascii.height)
      if (view.width !== w) view.width = w
      if (view.height !== h) view.height = h
      compose(ctx, v.mode, ascii, cover, v.wipe)
    },
  })
}
