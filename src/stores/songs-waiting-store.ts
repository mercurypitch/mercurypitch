// ============================================================
// Songs waiting: the free songs of an account that has none of its own yet
// ============================================================
//
// Apart from first-song-store.ts, since loading the account's credits asks the
// server, and only Home's line and Karaoke Night's card have use for them.

import { createMemo, createSignal } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import { getUserId } from '@/db/services/user-service'
import { credits, giftCredits, offer } from '@/lib/standalone-account'
import type { FirstSong } from './first-song-store'

/** Holds the id of whoever said No thanks; kept with the account's settings. */
const DECLINED_KEY = 'pitchperfect_first_song_declined'

const readDeclined = (): string | null => {
  try {
    return localStorage.getItem(DECLINED_KEY)
  } catch {
    return null
  }
}
const [declinedBy, setDeclinedBy] = createSignal(readDeclined())

/** No thanks: the waiting songs are not mentioned to this account again. */
export function declineFirstSong(): void {
  const userId = getUserId()
  setDeclinedBy(userId)
  try {
    localStorage.setItem(DECLINED_KEY, userId)
  } catch {
    // Without storage it holds for this page.
  }
}

/** Whether this account has said No thanks. */
export function firstSongDeclined(): boolean {
  return declinedBy() === getUserId()
}

/** How many free songs wait for them; 0 when there is nothing to say. */
export function createSongsWaiting(first: FirstSong): () => number {
  return createMemo(() => {
    const balance = credits() ?? 0
    if (!first.isFirst() || !accountHeld() || balance < 1) return 0
    // A gift credit that is gone has paid for a song; credits beyond the gift
    // were bought, and are not free.
    if ((offer()?.used ?? 0) > 0 || balance !== giftCredits()) return 0
    return firstSongDeclined() ? 0 : balance
  })
}
