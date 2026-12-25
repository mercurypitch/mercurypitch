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

export function rememberView(view: KaraokeView): void {
  try {
    localStorage.setItem(VIEW_KEY, view)
  } catch {
    // Storage that will not take it: the next visit opens in zen again.
  }
}
