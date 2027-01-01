// ============================================================
// A picked song that signing in with Google lost
// ============================================================
//
// Google's sign-in leaves the page, and a picked file can't come along. So the
// tab remembers that there was one, nothing about it, and the page somebody
// comes back to can say that it has to be picked again. Signing in with an
// e-mail address stays on the page and keeps the song: by the time that page
// is left, somebody is signed in, and nothing is remembered.

import { createSignal } from 'solid-js'
import { hasUpgradedAccount } from '@/db/services/auth-service'

const KEY = 'pitchperfect_song-picked'

/** Reads the mark an earlier page left in this tab, and takes it away. */
function takeMark(): boolean {
  try {
    const left = sessionStorage.getItem(KEY) === '1'
    sessionStorage.removeItem(KEY)
    return left
  } catch {
    return false
  }
}

const [pickSongAgain, setPickSongAgain] = createSignal(takeMark())

/** True on the page after the one that was left to sign in with a song picked,
 *  until a song is picked. */
export { pickSongAgain }

function leaving(): void {
  // A browser without an account can hold a token of its own all the same.
  if (hasUpgradedAccount()) return
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    // No storage for this tab: the next page just doesn't mention it.
  }
}

/** "Sign in" was pressed while a song is picked. */
export function signInWithPickedSong(): void {
  window.addEventListener('pagehide', leaving)
  // The Back button can bring this very page again, its song still picked.
  window.addEventListener('pageshow', takeMark)
}

/** A song is picked, or the picked one put away: nothing to pick again. */
export function nothingToPickAgain(): void {
  window.removeEventListener('pagehide', leaving)
  window.removeEventListener('pageshow', takeMark)
  takeMark()
  setPickSongAgain(false)
}
