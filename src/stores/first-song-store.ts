// ============================================================
// First song: whether this visitor has a song of their own yet
// ============================================================
//
// Somebody's first song gets a card of its own at the top of the page.
// Whoever has a song keeps the page they know, so a doubt counts as "has one":
// the songs of this device are not read yet, the account's list did not
// answer. The songs that wait for an account are in songs-waiting-store.ts:
// they need its credits, which a page reads over the network.

import { createMemo, createResource } from 'solid-js'
import { accountHeld, currentAccountId } from '@/db/services/auth-service'
import { accountHasSongs } from '@/db/services/song-manifest-service'
import { brokenOffSong, splitIsRunning } from '@/lib/broken-off-song'
import { isExampleSession } from '@/lib/example-session'
import type { UvrSession } from '@/stores/uvr-store'
import { cancelUvrSession, getAllUvrSessionsReactive, isSessionStoreReady, uvrProcessingModeChoice, } from '@/stores/uvr-store'

export interface FirstSong {
  /** False while the songs, here or on the account, are still being read. */
  isSure: () => boolean
  /** True once it is certain that they have no song of their own. */
  isFirst: () => boolean
  /** True when it is not asked where and how to split it: a first song, and
   *  nobody has chosen that before. */
  unasked: () => boolean
  /** A song that a reload broke off, ready to be started again. */
  brokenOff: () => UvrSession | null
  /** Put the broken-off song away, for good. */
  forget: (song: UvrSession) => void
}

export function createFirstSong(): FirstSong {
  const [elsewhere] = createResource(
    // The token names the account, in the app as on the pages of its own.
    () => (accountHeld() ? currentAccountId() : null),
    accountHasSongs,
  )
  const noneHere = createMemo(
    () =>
      isSessionStoreReady() &&
      !getAllUvrSessionsReactive().some(
        (song) => song.status === 'completed' && !isExampleSession(song),
      ),
  )
  const isFirst = createMemo(() => {
    if (!noneHere()) return false
    return !accountHeld() || elsewhere.latest === false
  })

  const found = createMemo(() =>
    isSessionStoreReady() ? brokenOffSong(getAllUvrSessionsReactive()) : null,
  )
  // Another tab may be splitting it: this one cannot tell by the session.
  const [runs] = createResource(
    () => found()?.sessionId ?? null,
    (sessionId: string) => splitIsRunning(sessionId),
  )

  return {
    isSure: () => isSessionStoreReady() && !elsewhere.loading,
    isFirst,
    unasked: () => isFirst() && uvrProcessingModeChoice() === null,
    brokenOff: () => (runs.latest === false ? found() : null),
    forget: (song) => cancelUvrSession(song.sessionId, false),
  }
}
