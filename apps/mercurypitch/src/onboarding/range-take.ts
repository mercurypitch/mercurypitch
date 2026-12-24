// ============================================================
// The range's slides: reading each one from the mic's frames (pure)
// ============================================================
//
// S7b beat 4: the singer slides down as low as feels easy, then up as high
// as feels easy, and the two slides together are the range. Each slide is
// one window of the room kit's capture, read here once a screen frame:
//
//   waiting  no voice yet; `nudge` once HINT_SEC have gone by, or after a
//            slide let go of before it got anywhere
//   sliding  a voice is in (heard-voice.ts: what the screen draws, counts)
//   done     the slide is over: SLIDE_REST_SEC of quiet after at least
//            SLIDE_MIN_SEC of voice (the singer got there and stopped), or
//            SLIDE_MAX_SEC from its start, whichever comes first
//   quiet    QUIET_SEC with no voice: the mic goes back
//
// A breath shorter than SLIDE_REST_SEC is part of the slide, and a voice back
// inside it is waited for: it is not a voice until it has lasted
// VOICE_MIN_SEC (heard-voice.ts), and the quiet ran out meanwhile. A sound let
// go of before SLIDE_MIN_SEC is not a slide: the next voice starts afresh, so
// a cough does not start the clock on a slide that has not begun.
//
// The range itself is the Voice Mirror's (computeRange): every semitone the
// voice dwelt on for 150 ms across both slides, with the octave guard. The
// web's onboarding and the range test read it the same way. A range under
// MIN_RANGE_SEMITONES is a held note, not a slide, and is asked for again.

import { heardFrame, VOICE_GAP_SEC, voiceRuns } from '@/lib/heard-voice'
import type { RangeResult } from '@/lib/mirror/metrics'
import { computeRange } from '@/lib/mirror/metrics'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { HINT_SEC, QUIET_SEC } from './first-note'

/** The longest a slide runs from its start, s (the web's glide is 8). */
export const SLIDE_MAX_SEC = 8
/** Voice a slide needs before quiet can end it, s. */
export const SLIDE_MIN_SEC = 1.5
/** Quiet after the voice that ends a slide, s. Longer than a breath taken mid-slide. */
export const SLIDE_REST_SEC = 0.9
/** The narrowest range that counts as one: a fourth. Under it, a held note. */
export const MIN_RANGE_SEMITONES = 5
/** A voice whose slide down gets to C3 is a deep one, MIDI (goesDeep). */
export const DEEP_MIDI = 48

export type SlideReading =
  | { readonly kind: 'waiting'; readonly nudge: boolean }
  | { readonly kind: 'sliding'; readonly onset: number }
  | {
      readonly kind: 'done'
      /** The slide: its frames from its start to its end. */
      readonly frames: readonly PitchFrame[]
    }
  | { readonly kind: 'quiet' }

/** The last slide in a window, breaths and all: when it started and stopped. */
function lastSlide(
  frames: readonly PitchFrame[],
): { readonly from: number; readonly to: number } | null {
  const runs = voiceRuns(frames)
  const last = runs.at(-1)
  if (last === undefined) return null
  let { from } = last
  for (let i = runs.length - 2; i >= 0; i--) {
    if (from - runs[i].to >= SLIDE_REST_SEC) break
    from = runs[i].from
  }
  return { from, to: last.to }
}

/**
 * A sound that began inside the breath after the slide's last voice (`to`),
 * sounding just now and too new to say what it is: a voice, once it has
 * lasted, or a click. One that began later is not this slide's.
 */
function backInBreath(
  frames: readonly PitchFrame[],
  to: number,
  newest: number,
): boolean {
  let began: number | null = null
  for (let i = frames.length - 1; i >= 0 && frames[i].t > to; i--) {
    if ((began ?? newest) - frames[i].t > VOICE_GAP_SEC) break
    if (heardFrame(frames[i])) began = frames[i].t
  }
  return began !== null && began - to < SLIDE_REST_SEC
}

/** Where a slide stands, from every frame since its window opened (oldest first). */
export function readSlide(frames: readonly PitchFrame[]): SlideReading {
  const newest = frames.length === 0 ? 0 : frames[frames.length - 1].t
  const slide = lastSlide(frames)
  const quiet = newest - (slide?.to ?? 0)
  if (slide !== null) {
    const { from, to } = slide
    const rested = quiet >= SLIDE_REST_SEC && !backInBreath(frames, to, newest)
    const over = rested
      ? to - from >= SLIDE_MIN_SEC
      : newest - from >= SLIDE_MAX_SEC
    if (over) {
      const end = Math.min(newest, from + SLIDE_MAX_SEC)
      return {
        kind: 'done',
        frames: frames.filter((frame) => frame.t >= from && frame.t <= end),
      }
    }
    if (!rested) return { kind: 'sliding', onset: from }
  }
  if (quiet >= QUIET_SEC) return { kind: 'quiet' }
  return { kind: 'waiting', nudge: slide !== null || quiet >= HINT_SEC }
}

/**
 * A slide the singer ends with a tap: its frames, once there is enough of it
 * to read, else null. Somebody who taps as they get there has finished, not
 * given up.
 */
export function slideTaken(
  frames: readonly PitchFrame[],
): readonly PitchFrame[] | null {
  const slide = lastSlide(frames)
  if (slide === null || slide.to - slide.from < SLIDE_MIN_SEC) return null
  return slideSoFar(frames, slide.from)
}

/** The frames a slide in progress has given so far, from its start. */
export function slideSoFar(
  frames: readonly PitchFrame[],
  onset: number,
): PitchFrame[] {
  return frames.filter((frame) => frame.t >= onset)
}

export type RangeOutcome =
  | { readonly kind: 'range'; readonly range: RangeResult }
  | { readonly kind: 'narrow'; readonly range: RangeResult }
  | { readonly kind: 'unheard' }

/** What the two slides measured: a range, a held note, or nothing to read. */
export function readRange(
  slides: readonly (readonly PitchFrame[])[],
): RangeOutcome {
  const range = computeRange(slides.map((slide) => [...slide]))
  if (range === null) return { kind: 'unheard' }
  if (range.semitones < MIN_RANGE_SEMITONES) return { kind: 'narrow', range }
  return { kind: 'range', range }
}

/**
 * Whether the slide down says this is a deep voice, which is told on the way
 * up to stop before it turns thin. Head voice adds an octave to it that none
 * of the deep voice types have (legend-catalog.ts: bass, baritone, tenor),
 * so a slide on through it names a voice the singer does not have. A higher
 * voice is not told: its types reach into head voice, and an alto who
 * stopped where hers begins would be called a tenor.
 */
export function goesDeep(slideDown: readonly PitchFrame[]): boolean {
  const range = computeRange([[...slideDown]])
  return range !== null && range.lowMidi <= DEEP_MIDI
}
