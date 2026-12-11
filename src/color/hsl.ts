// Rotate hue by deg degrees around the gray axis (rgb 0..1, in place on an array at offset o).
export function rotateHue(a: Float32Array | Uint8ClampedArray, o: number, deg: number) {
  const r = (deg * Math.PI) / 180
  const c = Math.cos(r)
  const s = Math.sin(r)
  const R = a[o]
  const G = a[o + 1]
  const B = a[o + 2]
  // rotation matrix about (1,1,1)/sqrt(3)
  const k = (1 - c) / 3
  const q = Math.sqrt(1 / 3) * s
  a[o] = (R * (c + k) + G * (k - q) + B * (k + q))
  a[o + 1] = (R * (k + q) + G * (c + k) + B * (k - q))
  a[o + 2] = (R * (k - q) + G * (k + q) + B * (c + k))
}
