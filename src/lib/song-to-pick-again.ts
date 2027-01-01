// ============================================================
// A picked song that signing in with Google lost
// ============================================================
//
// Google's sign-in leaves the page, and a picked file can't come along. So the
// tab remembers that there was one, nothing about it, and the page somebody
// comes back to can say that it has to be picked again.

import { createSignal } from 'solid-js'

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

/** True on the page after the one where a song was picked and "Sign in" was
 *  pressed, until a song is picked. */
export { pickSongAgain }

/** Somebody leaves to sign in while a song of theirs is picked. */
export function markPickedSong(): void {
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    // No storage for this tab: the next page just doesn't mention it.
  }
}

/** A song is picked: there is nothing to pick again. */
export function songIsPicked(): void {
  takeMark()
  setPickSongAgain(false)
}
