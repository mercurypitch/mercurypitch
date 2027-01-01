// ============================================================
// What the sheet after a yes from the store says of the songs
// ============================================================
//
// The one paragraph of "You're subscribed" (CloudOffer.tsx): the songs are
// here, or on their way, or late; or the month has none left, and when more
// come.

import type { Accessor } from 'solid-js'
import { createEffect } from 'solid-js'
import { accountHeld } from '@/db/services/auth-service'
import { deviceNoun } from '@/lib/device-noun'
import { CLOUD_OFFER } from './cloud-offer.cloud.messages'
import { karaokeSongs, noSongsLeftLine, songsOnTheWay } from './karaoke-songs'
import { askPlanDate, planDate } from './plan-runs-out'

/** What the subscribed sheet says of the songs: here, or coming. */
function songsArrival(): string {
  const songs = karaokeSongs()
  // Restored with the month's songs used, or moved here from an account,
  // which keeps them.
  if (songs.subscribed && songs.left === 0) {
    return `${CLOUD_OFFER.noneLeft} ${noSongsLeftLine(songs, planDate())}`
  }
  if (songs.subscribed) return CLOUD_OFFER.songsHere(songs.perPeriod)
  return songsOnTheWay() ? CLOUD_OFFER.songsComing : CLOUD_OFFER.songsLate
}

/** The same, and the account that keeps them, where there is none. */
export function doneLine(): string {
  return accountHeld()
    ? songsArrival()
    : `${songsArrival()} ${CLOUD_OFFER.keepWithAccount(deviceNoun())}`
}

/** None left, with the sheet `up`: whether more come on the day is the
 *  store's to say. */
export function createPlanDateAsk(up: Accessor<boolean>): void {
  createEffect(() => {
    const songs = karaokeSongs()
    if (up() && songs.subscribed && songs.left === 0) void askPlanDate()
  })
}
