export type Album = { id: number; title: string; artist: string; thumb: string; art: string }

// iTunes serves any size by changing the NNNxNNNbb part of the artwork URL
export const artworkUrl = (url: string, size: number) =>
  url.replace(/\d+x\d+bb/, `${size}x${size}bb`)

export async function searchAlbums(q: string, f: typeof fetch = fetch): Promise<Album[]> {
  const r = await f(
    `https://itunes.apple.com/search?entity=album&limit=12&term=${encodeURIComponent(q)}`,
  )
  if (!r.ok) throw new Error(`search ${r.status}`)
  const j = (await r.json()) as { results: Record<string, string | number>[] }
  return j.results.map((a) => ({
    id: a.collectionId as number,
    title: a.collectionName as string,
    artist: a.artistName as string,
    thumb: a.artworkUrl100 as string,
    art: artworkUrl(a.artworkUrl100 as string, 1400),
  }))
}
