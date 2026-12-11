// play/pause button, scrub bar and the space key
export function initTransport(
  play: HTMLButtonElement,
  scrub: HTMLInputElement,
  on: { toggle: (playing: boolean) => void; seek: (frac: number) => void },
) {
  let playing = true
  const set = (p: boolean) => {
    playing = p
    play.textContent = p ? 'pause' : 'play'
    on.toggle(p)
  }
  play.onclick = () => set(!playing)
  scrub.oninput = () => on.seek(+scrub.value)
  addEventListener('keydown', (e) => {
    if (e.key !== ' ' || (e.target as HTMLElement).matches('input, textarea, button')) return
    e.preventDefault()
    set(!playing)
  })
  return {
    show: (frac: number) => document.activeElement !== scrub && (scrub.value = String(frac)),
  }
}
