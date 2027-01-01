// ============================================================
// One song: for whom it comes up by itself
// ============================================================
//
// For somebody new, and for nobody else: an account, a song of one's own or a
// first result in any room says that the person knows the place. First Light
// itself opens for some of them, too: whoever came in through a room's own
// page (Karaoke Night, a lesson) meets the welcome later, on their first visit
// to the app.

import { oldAccountKnown } from '@/db/services/account-known'
import { isExampleSession } from '@/lib/example-session'
import type { FirstValueKind } from '@/lib/first-value'
import { firstValueSeen } from '@/lib/first-value'
import { getAllUvrSessionsReactive, isSessionStoreRead, } from '@/stores/uvr-store'

/** Every room there is a first result in; a new one has to be added. */
const ROOMS: Readonly<Record<FirstValueKind, true>> = {
  sing: true,
  karaoke: true,
  drill: true,
  ear: true,
  guitar: true,
  piano: true,
}

/** An account from before, signed in or not, or a first result somewhere.
 *  Asked as First Light opens: what the visitor does in it does not make them
 *  an old hand. */
export const knowsThePlace = (): boolean =>
  oldAccountKnown() ||
  (Object.keys(ROOMS) as FirstValueKind[]).some((kind) => firstValueSeen(kind))

/** No song of their own on this device. False until the songs are read, and
 *  where they can't be: in doubt, somebody has one. */
export const hasNoSongs = (): boolean =>
  isSessionStoreRead() &&
  !getAllUvrSessionsReactive().some((song) => !isExampleSession(song))
