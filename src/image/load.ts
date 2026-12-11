export const loadFile = (f: Blob) => createImageBitmap(f)

export async function loadUrl(url: string) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`image ${r.status}`)
  return createImageBitmap(await r.blob())
}
