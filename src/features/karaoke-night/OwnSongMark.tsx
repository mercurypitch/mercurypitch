// ============================================================
// Own song mark: the time left, drawn where the song's card is out of sight
// ============================================================
//
// In the page's first paint, so it knows nothing of the song: own-song-mark.ts
// says what stands here. A ring fills with the work, the time stands beside it.

import type { JSX } from 'solid-js'
import { createEffect, createSignal, onCleanup, Show } from 'solid-js'
import { firstCard, ownSongMark, showFirstCard } from './own-song-mark'

const RADIUS = 7
const ROUND = 2 * Math.PI * RADIUS

/** The ring and the time; on a button that leads to the card. */
export function OwnSongTime(): JSX.Element {
  return (
    <Show when={ownSongMark()}>
      {(mark) => (
        <span class="kn-mark-time">
          <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
            <circle class="kn-mark-track" cx="9" cy="9" r={RADIUS} />
            <circle
              class="kn-mark-done"
              cx="9"
              cy="9"
              r={RADIUS}
              stroke-dasharray={`${(ROUND * mark().percent) / 100} ${ROUND}`}
            />
          </svg>
          <span>{mark().short}</span>
        </span>
      )}
    </Show>
  )
}

/** Over the page, while the card is there but scrolled out of sight. */
export function OwnSongFloat(): JSX.Element {
  const [away, setAway] = createSignal(false)
  createEffect(() => {
    const card = firstCard()
    setAway(false)
    if (card === null || typeof IntersectionObserver === 'undefined') return
    const watcher = new IntersectionObserver((entries) => {
      const last = entries.at(-1)
      if (last !== undefined) setAway(!last.isIntersecting)
    })
    watcher.observe(card)
    onCleanup(() => watcher.disconnect())
  })

  return (
    <Show when={away() && ownSongMark() !== null}>
      <button
        type="button"
        class="kn-mark-float"
        aria-label={ownSongMark()?.label}
        onClick={showFirstCard}
      >
        <OwnSongTime />
      </button>
    </Show>
  )
}
