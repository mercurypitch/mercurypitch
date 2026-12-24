// ============================================================
// Party TV after a song — its score, and the others' cheers
// ============================================================
//
// A song has a score if the singer's phone listened, and any song may have
// cheers (src/cheers.ts). Either gets its singer a card, before the next one
// is called up. The clapping mostly starts when the singing stops, so cheers
// bring the card up then too, as long as the next song isn't on.

import type { PublicItem, ServerMessage } from '../src/protocol'
import { scoreMs } from './score-show'

/** How long a card for cheers alone stands. */
export const CHEERS_MS = 7000
/** It never goes in the middle of the clapping, */
const CLAP_MS = 2500
/** and doesn't stay for ever either. */
const MOST_MS = 16_000
/** Lights that go up as it comes, and how far apart. */
const VOLLEY = 12
const VOLLEY_MS = 180

export interface AfterCard {
  item: PublicItem
  score: number | null
  cheers: number
}

export interface AfterEvents {
  onChange(): void
  /** The card has gone: the next singer is up. */
  onOver(): void
  /** So many lights of this guest go up. */
  light(guestId: string, n: number): void
}

export interface AfterSong {
  card(): AfterCard | null
  onCheer(cheer: Extract<ServerMessage, { t: 'cheer' }>): void
  /** A song was sung to its end. */
  sung(item: PublicItem, score: number | null): void
  /** The next song plays: from now on cheers are for that. */
  next(): void
  /** Takes the card down before its time. */
  close(): void
}

export function createAfterSong(events: AfterEvents): AfterSong {
  /** Cheers since this page was loaded, by song. */
  const totals: Record<string, number | undefined> = {}
  /** Who cheered last, and for which song. */
  let crowd: { itemId: string; guestId: string }[] = []
  let last: { item: PublicItem; score: number | null } | null = null
  let isUp = false
  let endsAt = 0
  let latest = 0
  let timer = 0

  const cheersFor = (item: PublicItem): number =>
    Math.max(item.cheers ?? 0, totals[item.id] ?? 0)

  function standUntil(at: number): void {
    endsAt = at
    window.clearTimeout(timer)
    timer = window.setTimeout(close, endsAt - Date.now())
  }

  function open(score: number | null): void {
    isUp = true
    const long = score === null ? CHEERS_MS : scoreMs(score)
    latest = Date.now() + Math.max(long, MOST_MS)
    standUntil(Date.now() + long)
  }

  function close(): void {
    window.clearTimeout(timer)
    last = null
    if (!isUp) return
    isUp = false
    events.onOver()
  }

  return {
    card: () =>
      last !== null && isUp ? { ...last, cheers: cheersFor(last.item) } : null,
    onCheer({ itemId, guestId, n, total }) {
      totals[itemId] = total
      events.light(guestId, n)
      for (let tap = 0; tap < n; tap += 1) crowd.push({ itemId, guestId })
      crowd = crowd.slice(-VOLLEY)
      // During a song nothing on the page tells the count.
      if (last?.item.id !== itemId) return
      if (!isUp) open(null)
      const clapping = Math.min(latest, Date.now() + CLAP_MS)
      if (clapping > endsAt) standUntil(clapping)
      events.onChange()
    },
    sung(item, score) {
      last = { item, score }
      if (score === null && cheersFor(item) === 0) return
      open(score)
      // A score has fireworks of its own.
      const theirs = crowd.filter(({ itemId }) => itemId === item.id)
      if (score === null)
        theirs.forEach(({ guestId }, n) => {
          window.setTimeout(() => events.light(guestId, 1), n * VOLLEY_MS)
        })
      events.onChange()
    },
    next() {
      last = null
    },
    close,
  }
}
