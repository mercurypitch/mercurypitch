// ============================================================
// Party TV waiting card — the next song is still on its singer's phone
// ============================================================
//
// The stage is free, songs wait, and none of them is here yet. The TV then
// calls up the next singer all the same, and says how far the song is, or why
// it isn't coming. With the join code alone it would look like the end.

import type { PublicItem, PublicState } from '../src/protocol'
import type { Trouble } from './tv-receiver'

export interface WaitingCard {
  item: PublicItem
  /** How much of it is here, 0 to 1; null before the first of it. */
  share: number | null
  /** Where it is, or why it isn't coming. */
  line: string
  /** What helps, or ''. */
  help: string
  /** It won't come the way things are. */
  isStuck: boolean
}

/** What the TV knows of the songs on their way. */
interface OnTheWay {
  progress(itemId: string): number | null
  trouble(itemId: string): Trouble | null
}

const SAME_NETWORK =
  'The song comes over once both are on the same Wi-Fi, without a VPN.'

function troubleLine(trouble: Trouble, singer: string): string {
  if (trouble === 'apart') return `${singer}’s phone is on another network`
  if (trouble === 'silent') return `This TV can’t reach ${singer}’s phone`
  return `${singer}’s song didn’t come through`
}

/** The lower, the sooner it can play. */
function rankOf(item: PublicItem, songs: OnTheWay): number {
  if ((songs.progress(item.id) ?? 0) > 0) return 0
  if (item.arrival === 'missing') return 3
  return songs.trouble(item.id) === null ? 1 : 2
}

/** The song that plays first of those waiting, in the order of the queue. */
function firstToCome(queue: readonly PublicItem[], songs: OnTheWay) {
  let first: PublicItem | null = null
  for (const item of queue)
    if (first === null || rankOf(item, songs) < rankOf(first, songs))
      first = item
  return first
}

export function waitingCard(
  party: PublicState | null,
  songs: OnTheWay,
): WaitingCard | null {
  if (party === null || party.status !== 'open' || party.current !== null)
    return null
  const item = firstToCome(party.queue, songs)
  if (item === null) return null
  const singer = item.guestName
  const share = songs.progress(item.id) ?? 0
  const card = { item, share: null, help: '', isStuck: false }
  if (share > 0) {
    const percent = Math.round(share * 100)
    return { ...card, share, line: `Coming from ${singer}’s phone, ${percent}%` }
  }
  if (item.arrival === 'missing') {
    const isIn = party.guests.some(
      (guest) => guest.id === item.guestId && guest.online,
    )
    const help = isIn ? '' : 'Open the party page on it.'
    return { ...card, line: `Waiting for ${singer}’s phone`, help }
  }
  const trouble = songs.trouble(item.id)
  if (trouble === null)
    return { ...card, line: `Coming from ${singer}’s phone` }
  return {
    ...card,
    line: troubleLine(trouble, singer),
    help: trouble === 'broken' ? '' : SAME_NETWORK,
    isStuck: true,
  }
}
