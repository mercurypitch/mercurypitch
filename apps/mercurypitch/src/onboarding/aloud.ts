// ============================================================
// Which line Merc says aloud at rest, from where the first run stands (pure)
// ============================================================
//
// One place for it: the layer reads it off its beats on every change
// (NativeOnboarding.tsx) and hands the answer to his words (merc-words.ts).
// An id means the line is on screen and he is at rest: the mic is shut and he
// sings nothing. Everything else is null, and null hushes him, so a tap that
// opens the mic has him quiet before it is open, whichever tap it was.
//
// What he says before he shows something (the slides, the melody's first
// hearing) is not here: it is said by whoever starts the showing, which waits
// for it (useRange.ts, useLine.ts).

import type { NoteLine, NotePhase } from './first-note-machine'
import type { LineSays } from './line-machine'
import type { LineFacts } from './line-score'
import type { SpokenId } from './merc-spoken'
import type { Verdict } from './onboarding-copy'
import { verdictOf } from './onboarding-copy'
import type { OnboardingBeat } from './onboarding-words'
import type { RangeLine } from './range-machine'
import type { TuneId } from './sung-line'

/** Where the layer stands, as far as his voice goes. */
export interface AloudOn {
  readonly beat: OnboardingBeat
  /**
   * Something is over the beat, or it is on its way out: the question on the
   * way out, the way out's asks, or the layer going.
   */
  readonly covered: boolean
  /**
   * The range was skipped, and stays so. Until the melody he has a word on
   * that instead, which goes on at once and is not his to say.
   */
  readonly skipped: boolean
  readonly note: { readonly phase: NotePhase; readonly line: NoteLine | null }
  readonly rangeLine: RangeLine | null
  readonly melody: {
    readonly says: LineSays | null
    /** Merc has sung this tune, and nothing is under way. */
    readonly ready: boolean
    readonly tune: TuneId
    /** What was made of the last turn, once it is scored. */
    readonly facts: LineFacts | null
  }
}

/** A tune of another length than the two there are has no take of its own. */
function allOf(total: number): SpokenId | null {
  if (total === 10) return 'all-ten'
  return total === 3 ? 'all-three' : null
}

/** The take of what he says of the singing. */
export function spokenVerdict(verdict: Verdict): SpokenId | null {
  switch (verdict.line) {
    case 'all-clean':
      return allOf(verdict.total)
    // Said of one note missed, or of some.
    case 'start-flat-little':
    case 'start-flat':
    case 'start-sharp-little':
    case 'start-sharp':
    case 'start-unsung':
      return verdict.missed === 1 ? `${verdict.line}-one` : verdict.line
    default:
      return verdict.line
  }
}

/** The melody's line that is his to say. */
function aloudOnLine({ says, ready, tune, facts }: AloudOn['melody']) {
  switch (says) {
    case 'go':
      if (!ready) return null
      return tune === 'three' ? 'three-go' : 'line-go'
    case 'unheard':
      return 'line-unheard'
    case 'verdict':
      return facts === null ? null : spokenVerdict(verdictOf(facts, tune))
    default:
      return null
  }
}

/** The line he says aloud now, or null: he keeps quiet. */
export function aloud(on: AloudOn): SpokenId | null {
  if (on.covered) return null
  switch (on.beat) {
    case 'line':
      return aloudOnLine(on.melody)
    case 'next':
      return 'next'
    // The sheet over the layer says it all.
    case 'keep':
    case 'offer':
      return null
    default:
      break
  }
  if (on.skipped) return null
  switch (on.beat) {
    case 'range':
      // Said with the mic shut, once the two slides came to nothing.
      return on.rangeLine === 'unheard' || on.rangeLine === 'narrow'
        ? on.rangeLine
        : null
    case 'reveal':
      return 'voiceprint'
    default:
      // The mic is shut on these two alone.
      if (on.note.phase === 'missed') return 'missed'
      if (on.note.phase !== 'hello') return null
      return on.note.line === 'hello' ? 'hello' : 'ask'
  }
}
