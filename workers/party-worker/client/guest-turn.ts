// ============================================================
// Party phone turn — how long until this phone's next song
// ============================================================

import type { PublicItem } from '../src/protocol'
import { isMine } from './guest-state'

interface MyTurn {
  /** The line at the top of the page, or '' without a song of mine. */
  line: string
  /** My song, when it comes next. */
  next: PublicItem | null
  /** The song of mine the top of the page is about: that one, or the first in
   * the queue while it waits for YouTube. */
  top: PublicItem | null
}

/** Songs that can play go past the videos that wait for YouTube. */
export function myTurn(
  current: PublicItem | null,
  queue: readonly PublicItem[],
): MyTurn {
  const line = queue.filter((item) => item.arrival !== 'refused')
  const place = line.findIndex(isMine)
  const next = place === 0 ? (line[0] ?? null) : null
  const first = queue[0]
  return {
    line: words(place, current !== null && isMine(current)),
    next,
    top: next ?? (first !== undefined && isMine(first) ? first : null),
  }
}

function words(place: number, isOnStage: boolean): string {
  if (place === -1) return ''
  if (place > 0) {
    const others = place === 1 ? 'One song' : `${place} songs`
    return `${others} before ${isOnStage ? 'your next one' : 'yours'}`
  }
  return isOnStage ? 'Your next song comes right after this one' : 'You’re next'
}
