// ============================================================
// Own song mark: the time left of a song in work, where its card is not seen
// ============================================================
//
// The song's card goes out of sight when the panel is folded or the page is
// scrolled. What is left of it is a small mark, and both places that draw it
// stand in the page's first paint. So this module holds two signals and nothing
// else: the runtime, which loads behind the page, writes them
// (own-song-clock.ts).

import { createSignal } from 'solid-js'

export interface OwnSongMark {
  /** What the mark shows: the time left, or how far it is. */
  short: string
  /** What it says to a screen reader, with the song's name. */
  label: string
  /** 0 to 100. */
  percent: number
}

/** Null while no song is in work. */
export const [ownSongMark, setOwnSongMark] = createSignal<OwnSongMark | null>(
  null,
)

/** The first song's card, while it stands at the top of the panel. */
export const [firstCard, setFirstCard] = createSignal<HTMLElement | null>(null)

/** Brings the card into sight, and a screen reader to it. */
export function showFirstCard(): void {
  const card = firstCard()
  card?.scrollIntoView({ block: 'center' })
  card?.focus({ preventScroll: true })
}
