// Braille dot bits: column 0 rows 0..2 are 1,2,4; column 1 rows 0..2 are 8,16,32; row 3 is 64 and 128.
const BIT = [1, 8, 2, 16, 4, 32, 64, 128] // for sub-pixel index r*2+c

// v: 8 values (2 columns x 4 rows, row by row). A dot is set where v > t.
export function brailleMask(v: ArrayLike<number>, t: number) {
  let m = 0
  for (let k = 0; k < 8; k++) if (v[k] > t) m |= BIT[k]
  return m
}

export const BRAILLE = Array.from({ length: 255 }, (_, i) => String.fromCodePoint(0x2801 + i))
