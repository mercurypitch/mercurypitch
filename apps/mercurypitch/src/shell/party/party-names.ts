// ============================================================
// The party on a TV: names and titles, as this phone shows them
// ============================================================
//
// The server writes three words itself, in English: the name of somebody who
// typed none (workers/party-worker/src/party-core.ts cleanName), the singer of
// a song that has none yet (party-public.ts), and the title of a video it
// couldn't look up (party-room.ts, oembed.ts). The app says them in its own
// language. It can't tell somebody who typed "Guest" from somebody who typed
// nothing, and shows both the same.

import type { PublicItem } from '../../../../../workers/party-worker/src/protocol'
import { displayTitle } from '../../../../../workers/party-worker/src/title-text'
import { PARTY } from './party.messages'

/** A guest's name, or the app's word for no name. */
export function shownName(name: string): string {
  return name === 'Guest' ? PARTY.guest : name
}

/** Who sings it, or that nobody does yet. */
export function shownSinger(
  item: Pick<PublicItem, 'guestName' | 'unassigned'>,
): string {
  return item.unassigned === true ? PARTY.unassigned : shownName(item.guestName)
}

/** A song's title without what only a video site needs in it. */
export function shownTitle(item: Pick<PublicItem, 'media' | 'title'>): string {
  return item.media.kind === 'youtube' && item.title === 'YouTube video'
    ? PARTY.youtubeVideo
    : displayTitle(item.title)
}
