// ============================================================
// The sung line's machine: Merc's call, the singer's turn, a score (pure)
// ============================================================
//
//   ready     waiting for the singer: the mic is a tap away, and so are
//             hearing it again and the other tune
//   listen    Merc sings it, the mic shut: as the singer comes to it, and
//             as often as they ask (`listened`: over, back to ready)
//   starting  the singer tapped the mic: it opens inside that tap. Each
//             start is numbered, so the answer to an old one is dropped
//             (room-kit room-mic.ts); a listen is too, for its clock's
//   call      the mic is open and Merc sings it first: for a singer who has
//             not heard it yet, and on Once more. Nothing is scored: a
//             singer who sings along with him is welcome to
//   turn      the singer's: three beats counted in, then the tune, scored
//             by the Karaoke engine (line-score.ts)
//   done      scored: "8 of 10 notes on pitch" and Merc's word on it. The
//             mic is shut; Once more sings it again, Continue goes on
//   missed    no voice at all in the singer's turn: the mic is shut, and a
//             tap tries again
//   blocked   the mic would not open: Merc says why, and the way back;
//             still off after a retry, he says so (`blocks`)
//
// A stop (the mic tapped in the singer's turn, the page or the app going,
// the mic dying) goes back to ready.
//
// WHICH TUNE is part of the state, so it and its score change as one: a
// score of ten notes read as the three's took the whole layer down.

import type { CaptureFailure } from '@/components/room-kit/useExerciseCapture'
import type { LineScore } from './line-score'
import type { TuneId } from './sung-line'

export type LinePhase =
  | 'ready'
  | 'listen'
  | 'starting'
  | 'call'
  | 'turn'
  | 'done'
  | 'missed'
  | 'blocked'

export interface LineState {
  readonly phase: LinePhase
  /** The whole line, or three notes: what is sung, and what was scored. */
  readonly tune: TuneId
  /** The number of the last start or listen; room-mic.ts reads it with the phase. */
  readonly run: number
  /** Merc has sung the singer this tune, or they went ahead without him. */
  readonly heard: boolean
  /** On this start he sings it first, the mic open. */
  readonly first: boolean
  /** Why the mic did not open, in `blocked`. */
  readonly block: CaptureFailure | null
  /** The score, once the singer's turn is over. */
  readonly score: LineScore | null
  /** Opens refused or failed in a row since the mic last opened. */
  readonly blocks: number
}

export type LineEvent =
  /** Merc sings it, the mic shut: this tune, or the other from now on. */
  | { readonly type: 'listen'; readonly tune?: TuneId }
  /** And he has sung it. */
  | { readonly type: 'listened' }
  /** The mic, tapped: `first`, Merc sings it before the singer does. */
  | { readonly type: 'start'; readonly first: boolean }
  /** The mic is open: Merc's call, or the singer's turn at once. */
  | { readonly type: 'mic-ready'; readonly run: number }
  | {
      readonly type: 'mic-failed'
      readonly run: number
      readonly block: CaptureFailure
    }
  /** Merc's call is over: the singer's turn. */
  | { readonly type: 'turn' }
  /** The singer's turn is over, and this is its score. */
  | { readonly type: 'scored'; readonly score: LineScore }
  /** The singer's turn is over, and no voice was heard in it. */
  | { readonly type: 'unheard' }
  | { readonly type: 'stop' }

export const LINE_START: LineState = {
  phase: 'ready',
  tune: 'line',
  run: 0,
  heard: false,
  first: false,
  block: null,
  score: null,
  blocks: 0,
}

/** The mic is open, or opening: a call or a turn is under way. */
export function lineListening(phase: LinePhase): boolean {
  return phase === 'starting' || phase === 'call' || phase === 'turn'
}

/** Merc sings it, or the mic is the singer's: there is something to stop. */
export function lineUnderWay(phase: LinePhase): boolean {
  return phase === 'listen' || lineListening(phase)
}

export function lineReducer(state: LineState, event: LineEvent): LineState {
  switch (event.type) {
    case 'listen': {
      if (lineListening(state.phase)) return state
      const tune = event.tune ?? state.tune
      return {
        phase: 'listen',
        tune,
        run: state.run + 1,
        heard: tune === state.tune && state.heard,
        first: false,
        block: null,
        score: null,
        blocks: state.blocks,
      }
    }
    case 'listened':
      if (state.phase !== 'listen') return state
      return { ...state, phase: 'ready', heard: true }
    case 'start':
      if (lineListening(state.phase)) return state
      return {
        phase: 'starting',
        tune: state.tune,
        run: state.run + 1,
        heard: state.heard,
        first: event.first,
        block: null,
        score: null,
        blocks: state.blocks,
      }
    case 'mic-ready':
      if (state.phase !== 'starting' || event.run !== state.run) return state
      return state.first
        ? { ...state, phase: 'call', blocks: 0 }
        : { ...state, phase: 'turn', heard: true, blocks: 0 }
    case 'mic-failed':
      if (state.phase !== 'starting' || event.run !== state.run) return state
      return {
        ...state,
        phase: 'blocked',
        block: event.block,
        blocks: state.blocks + 1,
      }
    case 'turn':
      if (state.phase !== 'call') return state
      return { ...state, phase: 'turn', heard: true }
    case 'scored':
      if (state.phase !== 'turn') return state
      return { ...state, phase: 'done', score: event.score }
    case 'unheard':
      if (state.phase !== 'turn') return state
      return { ...state, phase: 'missed' }
    case 'stop':
      if (!lineUnderWay(state.phase)) return state
      return { ...state, phase: 'ready' }
  }
}

/** Which of Merc's lines the line shows (onboarding-copy.ts). */
export type LineSays =
  /** He goes first. */
  | 'ask'
  /** He goes first, for a singer who has heard it before. */
  | 'again'
  /** It is the singer's to start, and what a new singer can do first. */
  | 'go'
  | 'turn'
  | 'verdict'
  | 'unheard'
  /** The mic would not open, and still not after a retry. */
  | 'blocked'
  | 'still-blocked'

/** Merc's line for where the line stands; for a mic that would not open, why. */
export function lineSays(state: LineState): LineSays | null {
  switch (state.phase) {
    case 'ready':
      return state.heard ? 'go' : 'ask'
    // What the tap was on: its line stands while the mic opens.
    case 'starting':
      if (!state.heard) return 'ask'
      return state.first ? 'again' : 'go'
    case 'listen':
    case 'call':
      return state.heard ? 'again' : 'ask'
    case 'turn':
      return 'turn'
    case 'done':
      return 'verdict'
    case 'missed':
      return 'unheard'
    case 'blocked':
      return state.blocks > 1 ? 'still-blocked' : 'blocked'
  }
}
