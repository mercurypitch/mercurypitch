// ============================================================
// Party TV waiting card — songs wait, and none of them can play yet
// ============================================================
//
// The next one is still on its singer's phone, or YouTube plays nothing here.
// The TV then calls up the next singer all the same, and says how far the song
// is, or why it isn't coming. With the join code alone it would look like the
// end.

import type { PublicItem, PublicState } from '../src/protocol'
import type { Trouble } from './song-link'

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
  progress(item: PublicItem): number | null
  trouble(item: PublicItem): Trouble | null
  /** YouTube didn't even load. */
  noYouTube: boolean
}

const OPEN_PAGE = 'Open the party page on it.'
// The last words stay on one line.
const SAME_NETWORK =
  'The song comes over once both are on the same network, without\u00a0a\u00a0VPN.'

/** What is wrong, and what helps. */
function wordsFor(trouble: Trouble, singer: string): [string, string] {
  switch (trouble) {
    case 'quiet':
      return [`${singer}’s phone isn’t answering`, OPEN_PAGE]
    case 'apart':
      return [`${singer}’s phone is on another network`, SAME_NETWORK]
    case 'unreached':
      return [`This TV can’t reach ${singer}’s phone`, SAME_NETWORK]
    case 'fenced':
      return [
        `This TV can’t reach ${singer}’s phone`,
        'This network keeps devices apart, as guest Wi-Fi often does. Try another\u00a0one.',
      ]
    case 'broken':
      return [
        `${singer}’s song broke off`,
        'Keep the party page open on the phone.',
      ]
  }
}

/** Why no video plays, and what does. */
function wordsForVideos(noYouTube: boolean): [string, string] {
  return noYouTube
    ? [
        'YouTube didn’t load',
        'This network may block it. MercuryPitch songs still play.',
      ]
    : [
        'YouTube won’t play here right now',
        'It refused several videos in a row. MercuryPitch songs still play.',
      ]
}

/** The lower, the sooner it can play. */
function rankOf(item: PublicItem, songs: OnTheWay): number {
  // The next try takes the video that YouTube refused least often.
  if (item.arrival === 'refused') return 3 - 1 / (1 + (item.refused ?? 0))
  if ((songs.progress(item) ?? 0) > 0) return 0
  if (item.arrival === 'missing') return 3
  return songs.trouble(item) === null ? 1 : 2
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
  const share = songs.progress(item) ?? 0
  const card = { item, share: null, help: '', isStuck: false }
  if (item.arrival === 'refused') {
    const [line, help] = wordsForVideos(songs.noYouTube)
    return { ...card, line, help, isStuck: true }
  }
  if (share > 0) {
    const percent = Math.round(share * 100)
    return {
      ...card,
      share,
      line: `Coming from ${singer}’s phone, ${percent}%`,
    }
  }
  if (item.arrival === 'missing') {
    const isIn = party.guests.some(
      (guest) => guest.id === item.guestId && guest.online,
    )
    const help = isIn ? `${singer} may have to pick the song again.` : OPEN_PAGE
    return { ...card, line: `Waiting for ${singer}’s phone`, help }
  }
  const trouble = songs.trouble(item)
  if (trouble === null)
    return { ...card, line: `Coming from ${singer}’s phone` }
  const [line, help] = wordsFor(trouble, singer)
  return { ...card, line, help, isStuck: true }
}
