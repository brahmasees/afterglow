import { type Settings, defaults } from '../settings'

export function saveJson(s: Settings) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }))
  a.download = 'afterglow-settings.json'
  a.click()
  URL.revokeObjectURL(a.href)
}

// copy known keys of the same type from a parsed object; unknown keys are dropped
function merge(dst: Record<string, unknown>, src: Record<string, unknown>) {
  for (const k of Object.keys(dst)) {
    const d = dst[k]
    const v = src?.[k]
    if (d && typeof d === 'object')
      merge(d as Record<string, unknown>, (v ?? {}) as Record<string, unknown>)
    else if (typeof v === typeof d) dst[k] = v
  }
}

export async function loadJson(f: Blob, s: Settings) {
  const j = JSON.parse(await f.text())
  merge(s as unknown as Record<string, unknown>, j)
}

// in place, so the panel bindings stay valid
export const reset = (s: Settings) => merge(s as never, defaults() as never)

export { merge as mergeSettings }
