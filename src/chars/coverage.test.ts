import { expect, test } from 'vitest'
import { sortByCoverage } from './coverage'

test('sorts from empty to dense', () => {
  const cov = (c: string) => ({ ' ': 0, '.': 1, '@': 9 })[c]!
  expect(sortByCoverage(['@', ' ', '.'], cov)).toEqual([' ', '.', '@'])
})
