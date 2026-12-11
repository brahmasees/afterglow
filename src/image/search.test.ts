import { expect, test } from 'vitest'
import { artworkUrl, searchAlbums } from './search'

test('upscales artwork url', () => {
  expect(artworkUrl('https://x/y/100x100bb.jpg', 1400)).toBe('https://x/y/1400x1400bb.jpg')
})
test('maps results and encodes the query', async () => {
  let url = ''
  const f = (async (u: string) => {
    url = u
    return {
      ok: true,
      json: async () => ({
        results: [
          {
            collectionId: 1,
            collectionName: 'A',
            artistName: 'B',
            artworkUrl100: 'h/100x100bb.jpg',
          },
        ],
      }),
    }
  }) as unknown as typeof fetch
  const r = await searchAlbums('a b', f)
  expect(url).toContain('term=a%20b')
  expect(r[0]).toMatchObject({ title: 'A', artist: 'B', art: 'h/1400x1400bb.jpg' })
})
test('throws on http error', async () => {
  const f = (async () => ({ ok: false, status: 500 })) as unknown as typeof fetch
  await expect(searchAlbums('x', f)).rejects.toThrow('search 500')
})
