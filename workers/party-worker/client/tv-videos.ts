// ============================================================
// Party TV videos — whether YouTube plays anything here
// ============================================================
//
// YouTube refuses a video now and then, and at times all of them, to a
// connection it doesn't trust for example. Both look the same from here
// (error 150). Skipped one by one, the whole queue would be gone in no time,
// so a few in a row make the others wait until somebody tries again.
//
// The room calls up no video while they wait, so it and this page have to
// agree. Their words may cross on the way: what counts is what the room says
// in its states, not what this page sent last.

import type { ClientMessage, PublicState } from '../src/protocol'

/** Errors about one video alone: no such id, or it's private or deleted. */
const ABOUT_ONE = [2, 100]
/** One karaoke video in nine was refused by itself (23 Dec 2026), so two in a
 * row can be chance. */
const IN_A_ROW = 3
/** Not so likely where none has ever played. */
const IN_A_ROW_AT_FIRST = 2

interface VideosEvents {
  send(message: ClientMessage): void
  /** YouTube's script didn't load. */
  isMissing(): boolean
  /** It did, and its player takes orders. */
  isHere(): boolean
  /** Fetches it once more. */
  fetch(): void
}

export interface Videos {
  /** Whether they do, as far as this page knows. */
  play(): boolean
  /** Tells the room, unless it knows. */
  tell(): void
  onPlaying(): void
  /** True when this one makes it all of them. The room then has them wait. */
  onFailed(code: number, itemId: string): boolean
  /** They were refused here before this page was opened. */
  wereRefused(): void
  /** They may play by now. */
  reset(): void
  /** Somebody at the TV wants to know whether they do. */
  tryAgain(): void
  /** With every state of the room. */
  follow(party: PublicState): void
}

export function createVideos(events: VideosEvents): Videos {
  let inARow = 0
  let hasPlayed = false
  let isRefused = false
  /** What the room takes them for, as far as this page knows. */
  let told = true
  /** They waited in the room's last state. */
  let waited = false

  const play = (): boolean => !events.isMissing() && !isRefused

  function tell(): void {
    if (play() === told) return
    told = !told
    events.send({ t: 'videos', play: told })
  }

  function reset(): void {
    // One more refusal is enough then.
    isRefused = false
    if (events.isMissing()) events.fetch()
  }

  return {
    play,
    tell,
    onPlaying() {
      inARow = 0
      hasPlayed = true
      isRefused = false
    },
    onFailed(code, itemId) {
      if (ABOUT_ONE.indexOf(code) !== -1) return false
      inARow += 1
      isRefused = inARow >= (hasPlayed ? IN_A_ROW : IN_A_ROW_AT_FIRST)
      if (!isRefused) return false
      told = false
      events.send({ t: 'videos', play: false, itemId })
      return true
    },
    // A page that was loaded anew takes no other song for that.
    wereRefused() {
      inARow = Math.max(inARow, IN_A_ROW_AT_FIRST - 1)
    },
    reset,
    tryAgain() {
      reset()
      tell()
    },
    follow(party) {
      const waits = party.queue.some((item) => item.arrival === 'refused')
      if (waits) {
        told = false
        // While its script is on the way, that may fail again.
        if (events.isHere()) tell()
      } else if (waited) {
        // Somebody tapped "Try again" on a phone, or none is left.
        told = true
        reset()
      }
      waited = waits
    },
  }
}
