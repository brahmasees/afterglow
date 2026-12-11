import { type Album, searchAlbums } from '../image/search'

export function initSearch(
  form: HTMLFormElement,
  box: HTMLElement,
  onPick: (a: Album) => void,
) {
  const input = form.querySelector('input')!
  const close = () => (box.hidden = true)
  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const q = input.value.trim()
    if (!q) return
    box.hidden = false
    box.textContent = 'searching'
    try {
      const list = await searchAlbums(q)
      box.replaceChildren(
        ...list.map((a) => {
          const b = document.createElement('button')
          b.className = 'item'
          b.title = `${a.artist} - ${a.title}`
          b.innerHTML = '<img alt=""><span></span><span></span>'
          b.querySelector('img')!.src = a.thumb
          const [t, ar] = b.querySelectorAll('span')
          t.textContent = a.title.toLowerCase()
          ar.textContent = a.artist.toLowerCase()
          b.onclick = () => (close(), onPick(a))
          return b
        }),
      )
      if (!list.length) box.textContent = 'nothing found'
    } catch (err) {
      box.textContent = `search failed: ${(err as Error).message}`
    }
  })
  addEventListener('keydown', (e) => e.key === 'Escape' && close())
}
