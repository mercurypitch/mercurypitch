// ============================================================
// Party TV after a song — its score, and the others' cheers
// ============================================================
//
// A song has a score if the singer's phone listened, and any song may have
// cheers (src/cheers.ts). Either gets its singer a card, before the next one
// is called up. The clapping mostly starts when the singing stops, so cheers
// bring the card up then too, as long as the next song isn't on.

import type { Cheers, PublicItem, ServerMessage } from '../src/protocol'
import { cheersOf, sharesOf } from '../src/set-list'
import { scoreMs } from './score-show'

/** How long a card for cheers alone stands. */
export const CHEERS_MS = 7000
/** It never goes in the middle of the clapping, */
const CLAP_MS = 2500
/** and doesn't stay for ever either. */
const MOST_MS = 16_000
/** Lights that go up as it comes, and how far apart. */
const VOLLEY = 8
const VOLLEY_MS = 360

/** Why an unscored end card opens when the singer was heard: the original
 * singer was on, or too few notes were counted. */
export type AfterVoice = 'original' | 'few'

export interface AfterCard {
  item: PublicItem
  score: number | null
  voice?: AfterVoice
  cheers: Cheers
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
  sung(item: PublicItem, score: number | null, voice?: AfterVoice): void
  /** The next song plays: from now on cheers are for that. */
  next(): void
  /** Takes the card down before its time. */
  close(): void
}

export function createAfterSong(events: AfterEvents): AfterSong {
  /** Cheers since this page was loaded, by song and guest. */
  const heard: Record<string, Record<string, number> | undefined> = {}
  let last: {
    item: PublicItem
    score: number | null
    voice?: AfterVoice
  } | null = null
  let isUp = false
  let endsAt = 0
  let latest = 0
  let timer = 0

  /** The room tells everybody's a little later than each of them. */
  function cheersFor(item: PublicItem): Cheers {
    const all: Record<string, number> = { ...item.cheers }
    const here = heard[item.id] ?? {}
    for (const guestId of Object.keys(here))
      all[guestId] = Math.max(all[guestId] ?? 0, here[guestId])
    return all
  }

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
      heard[itemId] = { ...heard[itemId], [guestId]: total }
      events.light(guestId, n)
      // During a song nothing on the page tells the count.
      if (last?.item.id !== itemId) return
      if (!isUp) open(null)
      const clapping = Math.min(latest, Date.now() + CLAP_MS)
      if (clapping > endsAt) standUntil(clapping)
      events.onChange()
    },
    sung(item, score, voice) {
      last = voice === undefined ? { item, score } : { item, score, voice }
      const cheers = cheersFor(item)
      const hasOrb = score !== null || voice !== undefined
      if (!hasOrb && cheersOf({ cheers }) === 0) return
      open(score)
      // A score or voice card has fireworks of its own.
      if (!hasOrb) {
        const fans = Object.keys(cheers)
          .map((guestId) => ({ guestId, count: cheers[guestId] }))
          .sort((one, other) => other.count - one.count)
        sharesOf(fans, VOLLEY).forEach((guestId, n) => {
          window.setTimeout(() => events.light(guestId, 1), n * VOLLEY_MS)
        })
      }
      events.onChange()
    },
    next() {
      last = null
    },
    close,
  }
}
