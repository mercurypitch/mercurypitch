// ============================================================
// The films of /karaoke-on-tv
// ============================================================
//
// Each film lies over a picture of one of its moments, so the page is whole
// without this script, and with a film the browser can't play. A film is
// fetched and plays only while it is on screen. One button stops them all, and
// for somebody who switches motion off they stand still until it is pressed.

const PLAY = 'Play the films'
const PAUSE = 'Pause the films'

/** How much of a film has to be on screen before it plays. */
const SEEN = 0.35

/**
 * Puts the whole film into the page's memory. Safari plays a film only where it
 * can ask for a part of it, and our server always answers with all of it. Only
 * for a browser that refused the address: a TV with Chrome 112 was seen to
 * refuse a sound from memory.
 */
async function fetchFilm(film: HTMLVideoElement): Promise<void> {
  const answer = await fetch(film.src)
  if (!answer.ok) throw new Error(`No film: ${answer.status}`)
  film.src = URL.createObjectURL(await answer.blob())
}

export function playFilms(page: Document): void {
  const films = [...page.querySelectorAll<HTMLVideoElement>('.film video')]
  const button = page.querySelector<HTMLButtonElement>('.films')
  if (films.length === 0 || button === null) return

  const onScreen = new Set<HTMLVideoElement>()
  const inMemory = new Set<HTMLVideoElement>()
  let plays = !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Whatever goes wrong in these two, the picture under the film stays.

  const show = async (film: HTMLVideoElement): Promise<void> => {
    const refusal = await film.play().then(
      () => '',
      (error: Error) => error.name,
    )
    if (refusal === 'NotAllowedError' && films.every((each) => each.paused)) {
      // A phone that saves power waits for a press, so the button offers one.
      plays = false
      update()
    }
    if (refusal === 'NotSupportedError') await showFromMemory(film)
  }

  const showFromMemory = async (film: HTMLVideoElement): Promise<void> => {
    if (inMemory.has(film)) return
    inMemory.add(film)
    try {
      await fetchFilm(film)
    } catch {
      // No connection: the next look tries again.
      inMemory.delete(film)
      return
    }
    if (plays && onScreen.has(film)) await show(film)
  }

  const update = (): void => {
    for (const film of films) {
      if (plays && onScreen.has(film)) {
        void show(film)
      } else {
        film.pause()
      }
    }
    button.classList.toggle('films--stopped', !plays)
    button.setAttribute('aria-label', plays ? PAUSE : PLAY)
  }

  for (const film of films) {
    film.addEventListener('timeupdate', () => {
      if (film.currentTime > 0) film.classList.add('is-playing')
    })
    film.addEventListener('error', () => {
      film.classList.remove('is-playing')
      void showFromMemory(film)
    })
  }

  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const film = target as HTMLVideoElement
        if (isIntersecting) onScreen.add(film)
        else onScreen.delete(film)
      }
      update()
    },
    { threshold: SEEN },
  )
  for (const film of films) watch.observe(film)

  button.addEventListener('click', () => {
    plays = !plays
    update()
  })
  button.hidden = false
  update()
}
