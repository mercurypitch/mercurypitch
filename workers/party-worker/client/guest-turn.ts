// ============================================================
// Party phone turn — how long until this phone's next song
// ============================================================

import type { PublicItem } from '../src/protocol'
import { isMine, isUploader } from './guest-state'

interface MyTurn {
  /** The line at the top of the page, or '' without a song of mine. */
  line: string
  /** My song, when it comes next. */
  next: PublicItem | null
  /** The song of mine the top of the page is about: that one, or the first in
   * the queue while it waits for YouTube. */
  top: PublicItem | null
}

/** The room calls the first song that can play, past the videos that wait for
 * YouTube and the songs on a phone that isn't here. Only whoever sings their
 * own song from that phone keeps its place, and reads there what is missing. */
const inLine = (queue: readonly PublicItem[]): PublicItem[] =>
  queue.filter(
    (item) =>
      item.arrival !== 'refused' &&
      (item.arrival !== 'missing' || (isMine(item) && isUploader(item))),
  )

/** The song that comes after the one on stage, as things are now. */
export const nextUp = (queue: readonly PublicItem[]): PublicItem | null =>
  inLine(queue)[0] ?? null

/** Nobody is before it, not even a phone that is away for a moment. */
export const isFirst = (
  queue: readonly PublicItem[],
  item: PublicItem,
): boolean => queue.find(({ arrival }) => arrival !== 'refused') === item

export function myTurn(
  current: PublicItem | null,
  queue: readonly PublicItem[],
): MyTurn {
  const line = inLine(queue)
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
  return isOnStage ? 'You sing the next one too' : 'You’re next'
}
