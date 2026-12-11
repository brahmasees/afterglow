import type { Settings } from '../settings'

export const lum = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b

// in place on rgb triplets: saturation, then contrast and brightness, then gamma
export function applyTone(buf: Float32Array, t: Settings['tone']) {
  const ig = 1 / t.gamma
  for (let i = 0; i < buf.length; i += 3) {
    const l = lum(buf[i], buf[i + 1], buf[i + 2])
    for (let c = 0; c < 3; c++) {
      let v = l + (buf[i + c] - l) * t.saturation
      v = (v - 0.5) * t.contrast + 0.5 + t.brightness
      v = v < 0 ? 0 : v > 1 ? 1 : v
      buf[i + c] = Math.pow(v, ig)
    }
  }
}
