// ============================================================
// The count-in: four beats, seen and heard, before the singer's line
// ============================================================
//
// The singer's turn opened with two silent seconds and a cursor running in,
// and nobody knew when to come in (the owner's walk, December 2026). Now it
// is counted on the same four-beat, one-second rule as the website
// (@/lib/count-in): four, three, two, one over the lane, a soft tone on
// each.
//
// THE COUNT GIVES THE NOTE. Each tone is the note the tune starts on, as the
// glide rooms count in on the root and the lessons on do: the time and the
// pitch in one. They are put down on the audio clock all at once, so a busy
// page cannot bend them, and the last is over well before the first note is
// due: the mic is raw, and hears whatever the phone plays.
//
// Pure but for the tones, which are the room kit's (room-tones.ts).

import type { RoomTones } from '@/components/room-kit/room-tones'
import { CALL_LEAD_SECONDS } from '@/features/echo/echo-controller-contract'
import { COUNT_IN_BEAT_SEC, COUNT_IN_BEATS, COUNT_IN_SEC as SHARED_COUNT_IN_SEC, countInBeatAt, } from '@/lib/count-in'
import { LINE_BEAT_SEC } from './sung-line'

/** The beats counted in before the singer's line (shared with the web). */
export const COUNT_BEATS = COUNT_IN_BEATS
/** The count-in: that many beats, s. */
export const COUNT_IN_SEC =
  LINE_BEAT_SEC === COUNT_IN_BEAT_SEC
    ? SHARED_COUNT_IN_SEC
    : COUNT_BEATS * LINE_BEAT_SEC
/** The first count sounds this far ahead of now on the audio clock, s. */
export const COUNT_LEAD_SEC = CALL_LEAD_SECONDS
/** Each count's tone, s: gone well before the next, or the line. */
export const COUNT_TONE_SEC = 0.35

/** Where the line is: whose pass, and how far, s from its first note. */
export interface LineCursor {
  readonly pass: 'call' | 'turn'
  readonly at: number
}

/** The count-in's beat now, four to one, or null outside it. */
export function countNow(cursor: LineCursor | null): number | null {
  if (cursor === null || cursor.pass !== 'turn') return null
  return countInBeatAt(cursor.at, COUNT_BEATS, LINE_BEAT_SEC)
}

/** The count's tones on `midi`, put down on `clock` from COUNT_LEAD_SEC on. */
export function soundCount(
  tones: Pick<RoomTones, 'play'>,
  clock: AudioContext,
  midi: number,
): void {
  const first = clock.currentTime + COUNT_LEAD_SEC
  for (let beat = 0; beat < COUNT_BEATS; beat++) {
    tones.play(clock, midi, COUNT_TONE_SEC, first + beat * LINE_BEAT_SEC)
  }
}
