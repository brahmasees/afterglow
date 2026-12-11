export type RGB = [number, number, number]

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB

export const GRADIENTS: Record<string, RGB[]> = {
  neon: ['#1a0638', '#7b2ff7', '#00e5ff'].map(hex),
  fire: ['#2a0000', '#e01b00', '#ff9a00', '#fff3a0'].map(hex),
  ice: ['#03142b', '#2f7fd0', '#a8e4ff', '#ffffff'].map(hex),
  terminal: ['#012a06', '#00c43a', '#b6ffc8'].map(hex),
}

export function gradientAt(stops: RGB[], t: number): RGB {
  const p = Math.min(1, Math.max(0, t)) * (stops.length - 1)
  const i = Math.min(stops.length - 2, Math.floor(p))
  const f = p - i
  const a = stops[i]
  const b = stops[i + 1]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

// 256-entry table, 0..255 per channel, for fast lookup in the frame loop
export function gradientLut(stops: RGB[]) {
  const lut = new Uint8ClampedArray(256 * 3)
  for (let i = 0; i < 256; i++)
    lut.set(
      gradientAt(stops, i / 255).map((c) => c * 255),
      i * 3,
    )
  return lut
}

export const parseHex = hex
