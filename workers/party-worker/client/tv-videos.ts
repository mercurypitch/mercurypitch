// ============================================================
// Party TV videos — whether YouTube plays anything here
// ============================================================
//
// YouTube refuses a video now and then, and at times all of them, to a
// connection it doesn't trust for example. Both look the same from here
// (error 150). Skipped one by one, the whole queue would be gone in no time,
// so a few in a row make the others wait until somebody tries again.

/** Errors about one video alone: no such id, or it's private or deleted. */
const ABOUT_ONE = [2, 100]
/** One karaoke video in nine was refused by itself (23 Dec 2026), so two in a
 * row can be chance. */
const IN_A_ROW = 3
/** Not so likely where none has ever played. */
const IN_A_ROW_AT_FIRST = 2

export interface Videos {
  /** They wait, because YouTube refuses them all. */
  areRefused(): boolean
  onPlaying(): void
  /** True when this one makes it all of them. */
  onFailed(code: number): boolean
  /** Somebody wants to know whether they play again. */
  tryAgain(): void
}

export function createVideos(): Videos {
  let inARow = 0
  let hasPlayed = false
  let isRefused = false

  return {
    areRefused: () => isRefused,
    onPlaying() {
      inARow = 0
      hasPlayed = true
    },
    onFailed(code) {
      if (ABOUT_ONE.indexOf(code) !== -1) return false
      inARow += 1
      isRefused = inARow >= (hasPlayed ? IN_A_ROW : IN_A_ROW_AT_FIRST)
      return isRefused
    },
    // One more refusal is enough then.
    tryAgain: () => void (isRefused = false),
  }
}
