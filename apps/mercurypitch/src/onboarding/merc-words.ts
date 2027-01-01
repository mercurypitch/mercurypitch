// ============================================================
// Merc's words in the first run: when he says a line aloud
// ============================================================
//
// His bubble shows every line; the ones he has a recording of
// (merc-spoken.ts) he says as well, through the room kit's speech
// (merc-speech.ts), which has the rules his premium rooms speak by: only the
// line the bubble shows, only on a clock something else has running, and off
// at once when he is hushed.
//
// TWO TIMES HE TALKS, and never while the singer sings:
//
//   at rest   the mic is shut and nothing else of his sounds (`rest`): his
//             hello and his ask, the card, how the melody went, the last
//             step. A tap on the mic lets him finish, and the turn it asked
//             for comes then
//   before    what he is about to show (`before`): each slide of the range,
//             and the melody's first hearing. He says what to do, then does
//             it, then it is the singer's turn. His ask too, where the mic was
//             tapped over his hello. Only these are always waited for, so
//             they are the short ones
//
// The mic skips nothing of his: "My turn" beside it does (MicFoot.tsx).
//
// ONCE. What he asks and what he explains he says once: "Sing me one note"
// again after every stop, or how to learn the melody after every hearing of
// it, is nagging, and the bubble still shows it. What he answers, he says
// each time: a note he did not hear, a range he could not follow, how the
// singing went.
//
// THE MIC NEVER HEARS HIM AS THE SINGER. The mic is raw, so whatever the
// phone plays reaches it. The takes wait until the speaker has been clear of
// him for the gate, as they wait for what he sings (`clearIn`,
// merc-demos.ts).
//
// The app going hushes him: its clock parks, and a parked clock would say the
// rest of his line on the way back (room-kit app-leave.ts).

import { onAppLeave } from '@/components/room-kit/app-leave'
import type { MercTelling } from '@/components/room-kit/merc-speech'
import { createMercSpeech } from '@/components/room-kit/merc-speech'
import type { SpokenId } from './merc-spoken'
import { ONBOARDING_SPOKEN } from './merc-spoken'

/** The lines waited for, so read and decoded ahead: a late one is not said. */
const TOLD: readonly SpokenId[] = [
  'ask',
  'slide-down',
  'slide-up',
  'slide-up-deep',
  'line-ask',
]

/** What he asks and explains, and so says once. */
const ONCE: ReadonlySet<SpokenId> = new Set<SpokenId>([
  ...TOLD,
  'hello',
  'voiceprint',
  'line-go',
  'three-go',
  'next',
])

/** Between his last word and his first note, s: a breath. */
export const BREATH_SEC = 0.15

export interface MercWords {
  /** The line on screen that is his to say at rest, or null for none. */
  readonly rest: (line: SpokenId | null) => void
  /**
   * Say `line` on `clock` now, ahead of what he sings: how long from now the
   * singing waits, s. 0, and nothing said, for a line he has said already or
   * one whose recording is not in: nothing waits for a file.
   */
  readonly before: (line: SpokenId, clock: AudioContext) => number
  /**
   * The mic was tapped while he says a line at rest: he says it to its end,
   * and what comes next waits for him (`clearIn`). One not on the speaker yet
   * is dropped.
   */
  readonly finish: () => void
  /** Off the speaker, at once: his part passed over, the beat gone. */
  readonly hush: () => void
  /** How long until the speaker has been clear of his words for `gate` s, s. */
  readonly clearIn: (gate: number) => number
  /** Read the lines that are waited for. */
  readonly load: () => void
  readonly dispose: () => void
}

export interface MercWordsDeps {
  /** The room's clock if something has it running, never started here. */
  readonly clock: () => AudioContext | null
  /** Defaults to the room kit's speech with the onboarding's recordings. */
  readonly speech?: MercTelling
}

export function createMercWords(deps: MercWordsDeps): MercWords {
  const speech =
    deps.speech ?? createMercSpeech(ONBOARDING_SPOKEN, { clock: deps.clock })
  const said = new Set<SpokenId>()
  /** What he is saying, if anything, he says at rest. */
  let resting = false

  /** He has said it already, and once is enough. */
  const isOver = (line: SpokenId): boolean => ONCE.has(line) && said.has(line)

  const hush = (): void => {
    resting = false
    speech.hush()
  }
  const unwatch = onAppLeave(hush)

  return {
    rest: (line) => {
      if (line !== null && !isOver(line)) {
        said.add(line)
        resting = true
        speech.say(line)
      } else if (resting) hush()
    },
    before: (line, clock) => {
      hush()
      if (isOver(line)) return 0
      const seconds = speech.sayAhead(line, clock)
      // Not in yet: he may still say it on the next go.
      if (seconds === 0) return 0
      said.add(line)
      return seconds + BREATH_SEC
    },
    finish: () => {
      if (speech.speaking()) resting = false
      else hush()
    },
    hush,
    clearIn: speech.clearIn,
    load: () => speech.prepare(TOLD),
    dispose: () => {
      unwatch()
      speech.dispose()
    },
  }
}
