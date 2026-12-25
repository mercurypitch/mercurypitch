// ============================================================
// Which view a wide screen opens a song in: the lyrics or the mixer
// ============================================================
//
// A phone always gets the zen stage: the lyrics, the melody and a few big
// controls. A computer got the whole mixer, which is a lot to meet on a first
// visit, so an example song opens in zen there too, and the mixer is a button
// away. Whoever goes to the mixer has said which they want: their next example
// opens there, until they press Zen.
//
// On a tablet the same goes for every song, the singer's own too: the mixer is
// a computer's screen, and held in the hands it is the words one looks for. On
// a computer a song of their own opens in the mixer.
//
// Read from localStorage as the page's other choices are (RAIL_KEY in
// KaraokeNightApp): this is on the page's first paint.

import { untrack } from 'solid-js'
import { isCoarsePointer, isPhoneStage, SHORT_LANDSCAPE_MAX_HEIGHT, } from '@/lib/use-viewport'

export type KaraokeView = 'zen' | 'mixer'

const VIEW_KEY = 'pitchperfect_kn_view'

/** Zen until the visitor has chosen the mixer. */
export function chosenView(): KaraokeView {
  try {
    return localStorage.getItem(VIEW_KEY) === 'mixer' ? 'mixer' : 'zen'
  } catch {
    return 'zen'
  }
}

/**
 * A phone, or a computer's window as narrow as one: the lyrics are all its
 * stage has, whatever is chosen. A small tablet held upright is as narrow and
 * has that stage too, until it is turned on its side. Its songs open as on any
 * other tablet, so the lyrics stay through the turn. Told apart by the screen,
 * which is the same when the page has only half of it.
 */
export function onPhone(): boolean {
  if (!untrack(isPhoneStage)) return false
  const { width, height } = window.screen
  return (
    !untrack(isCoarsePointer) ||
    Math.min(width, height) <= SHORT_LANDSCAPE_MAX_HEIGHT
  )
}

export function rememberView(view: KaraokeView): void {
  try {
    localStorage.setItem(VIEW_KEY, view)
  } catch {
    // Storage that will not take it: the next visit opens in zen again.
  }
}
