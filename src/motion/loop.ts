import { createNoise4D } from 'simplex-noise'

export type N4 = (x: number, y: number, z: number, w: number) => number

// tiny seeded random, so the noise is the same on every run
const mulberry32 = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const makeNoise = (seed = 1): N4 => createNoise4D(mulberry32(seed))

// time as an angle on a circle: theta 0 and 2*pi are the same moment
export const thetaOf = (t: number, loopSec: number) => 2 * Math.PI * ((((t / loopSec) % 1) + 1) % 1)

// Noise that loops: the last two inputs walk a circle of radius r as theta goes 0..2*pi.
// A bigger r means faster change over one loop.
export const loopNoise = (n: N4, x: number, y: number, theta: number, r: number) =>
  n(x, y, r * Math.cos(theta), r * Math.sin(theta))

// Fill out (cols*rows) from a function sampled on a coarse lattice and interpolated.
// Motion fields are smooth, so a step of 2 cells loses nothing and costs a quarter.
let scratch = new Float32Array(0) // reused between calls: no allocation per frame
export function field(
  out: Float32Array,
  cols: number,
  rows: number,
  fn: (x: number, y: number) => number,
  step = 2,
) {
  const gw = Math.ceil((cols - 1) / step) + 2
  const gh = Math.ceil((rows - 1) / step) + 2
  if (scratch.length < gw * gh) scratch = new Float32Array(gw * gh)
  const g = scratch
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) g[j * gw + i] = fn(i * step, j * step)
  for (let y = 0; y < rows; y++) {
    const fy = y / step
    const j = Math.floor(fy)
    const wy = fy - j
    for (let x = 0; x < cols; x++) {
      const fx = x / step
      const i = Math.floor(fx)
      const wx = fx - i
      const a = g[j * gw + i] * (1 - wx) + g[j * gw + i + 1] * wx
      const b = g[(j + 1) * gw + i] * (1 - wx) + g[(j + 1) * gw + i + 1] * wx
      out[y * cols + x] = a * (1 - wy) + b * wy
    }
  }
}
