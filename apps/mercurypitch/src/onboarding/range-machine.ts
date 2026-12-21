// ============================================================
// The range's machine: two slides, then a range or another go (pure)
// ============================================================
//
//   ready     waiting for a tap: the range reached from Keep's "Find your
//             range first", or after a stop. Merc already says the first
//             slide, so the tap starts what he asked for
//   starting  the singer tapped (or Find my range): the mic opens inside
//             that tap. Each start is numbered, so the answer to an old one
//             is dropped (room-kit room-mic.ts)
//   demo      the mic is open and Merc slides one "ooo" down first, on the
//             clock the tap unlocked (merc-demos.ts). Nothing is read: the
//             slide down's window opens once his voice has left the speaker,
//             or once he has stopped for a singer who tapped to go now. With
//             no clock running there is no demo, and the slide down is read
//             at once
//   down      the first slide is read (range-take.ts)
//   demo-up   Merc slides up, likewise
//   up        the second slide, in a window of its own
//   done      the range is measured: the two pins lock. A start from here is
//             the reveal's Find my range again: the slides over from the
//             first, and the old range the layer's to keep until there is a
//             new one
//   missed    no range in the two slides (`unheard`), or one note held
//             (`narrow`): the mic is shut, a tap slides again
//   blocked   the mic would not open: Merc says why, and the way back;
//             still off after a retry, he says so (`blocks`)
//
// A stop (the mic tapped before there is a slide to finish, the page or the
// app going, the mic dying, half a minute of quiet) goes back to ready, and
// the slides start again from the first (REQ-NFL-046).

import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import type { RangeResult } from '@/lib/mirror/metrics'
import type { RangeOutcome, SlideReading } from './range-take'

export type RangePhase =
  | 'ready'
  | 'starting'
  | 'demo'
  | 'down'
  | 'demo-up'
  | 'up'
  | 'done'
  | 'missed'
  | 'blocked'

export type RangeMiss = 'unheard' | 'narrow'

export interface RangeState {
  readonly phase: RangePhase
  /** The number of the last start; room-mic.ts reads it with the phase. */
  readonly run: number
  /** Why the mic did not open, in `blocked`. */
  readonly block: CaptureFailure | null
  /** The first slide went deep (range-take.ts goesDeep). */
  readonly deep: boolean
  /** The range, once measured. */
  readonly range: RangeResult | null
  /** Why the last two slides gave no range, in `missed`. */
  readonly miss: RangeMiss | null
  /** Opens refused or failed in a row since the mic last opened. */
  readonly blocks: number
}

export type RangeEvent =
  | { readonly type: 'start' }
  /** The mic is open; `demo`: Merc slides first. */
  | {
      readonly type: 'mic-ready'
      readonly run: number
      readonly demo?: boolean
    }
  /** Merc's slide is over, and his voice has left the speaker. */
  | { readonly type: 'demo-done' }
  | {
      readonly type: 'mic-failed'
      readonly run: number
      readonly block: CaptureFailure
    }
  /** The first slide is over; `deep`: how low it went; `demo`: Merc's next. */
  | {
      readonly type: 'slid'
      readonly deep?: boolean
      readonly demo?: boolean
    }
  /** The second is over, and this is what the two measured. */
  | { readonly type: 'measured'; readonly outcome: RangeOutcome }
  | { readonly type: 'stop' }

export const RANGE_START: RangeState = {
  phase: 'ready',
  run: 0,
  block: null,
  deep: false,
  range: null,
  miss: null,
  blocks: 0,
}

/** Merc is showing a slide. */
export const showing = (phase: RangePhase): boolean =>
  phase === 'demo' || phase === 'demo-up'

/** The singer's slide is being read. */
export const reading = (phase: RangePhase): boolean =>
  phase === 'down' || phase === 'up'

/** The mic is open, or opening. */
export const listening = (phase: RangePhase): boolean =>
  phase === 'starting' || showing(phase) || reading(phase)

export function rangeReducer(state: RangeState, event: RangeEvent): RangeState {
  switch (event.type) {
    case 'start':
      if (listening(state.phase)) return state
      return {
        phase: 'starting',
        run: state.run + 1,
        block: null,
        deep: false,
        range: null,
        miss: null,
        blocks: state.blocks,
      }
    case 'mic-ready':
      if (state.phase !== 'starting' || event.run !== state.run) return state
      return {
        ...state,
        phase: event.demo === true ? 'demo' : 'down',
        blocks: 0,
      }
    case 'demo-done':
      if (!showing(state.phase)) return state
      return { ...state, phase: state.phase === 'demo' ? 'down' : 'up' }
    case 'mic-failed':
      if (state.phase !== 'starting' || event.run !== state.run) return state
      return {
        ...state,
        phase: 'blocked',
        block: event.block,
        blocks: state.blocks + 1,
      }
    case 'slid':
      if (state.phase !== 'down') return state
      return {
        ...state,
        phase: event.demo === true ? 'demo-up' : 'up',
        deep: event.deep === true,
      }
    case 'measured':
      if (state.phase !== 'up') return state
      return event.outcome.kind === 'range'
        ? { ...state, phase: 'done', range: event.outcome.range }
        : { ...state, phase: 'missed', miss: event.outcome.kind }
    case 'stop':
      if (!listening(state.phase)) return state
      return { ...state, phase: 'ready' }
  }
}

/** Which of Merc's lines the range shows (onboarding-copy.ts). */
export type RangeLine =
  | 'slide-down'
  | 'slide-up'
  /** Up, for a voice that goes deep: stop before it turns thin. */
  | 'slide-up-deep'
  | 'slide-down-nudge'
  | 'slide-up-nudge'
  | 'range'
  | RangeMiss
  /** The mic would not open, and still not after a retry. */
  | 'blocked'
  | 'still-blocked'

/**
 * Merc's line for where the range stands. Blocked: he says why himself,
 * over the mic's notice and its ways back (room-kit MicBlocked).
 */
export function rangeLine(
  state: RangeState,
  slide: SlideReading | null,
): RangeLine | null {
  const nudge = slide?.kind === 'waiting' && slide.nudge
  const up = state.deep ? 'slide-up-deep' : 'slide-up'
  switch (state.phase) {
    case 'ready':
    case 'starting':
    case 'demo':
      return 'slide-down'
    case 'down':
      return nudge ? 'slide-down-nudge' : 'slide-down'
    case 'demo-up':
      return up
    case 'up':
      return nudge ? 'slide-up-nudge' : up
    case 'done':
      return 'range'
    case 'missed':
      return state.miss
    case 'blocked':
      return state.blocks > 1 ? 'still-blocked' : 'blocked'
  }
}
