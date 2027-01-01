// ============================================================
// Merc's words in tests: what each recording says, and stand-ins that keep
// what he was asked to say
// ============================================================

import type { MercTelling } from '@/components/room-kit/merc-speech'
import type { SpokenId } from './merc-spoken'
import type { MercWords } from './merc-words'

/** Each recording, word for word (22 Dec 2026). */
export const RECORDED: Readonly<Record<SpokenId, string>> = {
  hello: "Hi, I'm Merc.",
  ask: 'Sing me one note, any note.',
  missed: "I didn't hear a note. Tap the mic to try again.",
  'slide-down': "Start near your speaking voice. Glide down while it's easy.",
  'slide-up': "Now glide up while it's easy.",
  'slide-up-deep': 'Now glide up, and stop before it turns thin or cracks.',
  unheard: "I couldn't follow that one. Tap the mic and glide on 'ooo'.",
  narrow: 'That stayed close to one note. Tap the mic and glide further.',
  voiceprint: "That's your voiceprint. It changes as you practice.",
  'line-ask': 'Listen first, then sing it back.',
  'line-go': 'New to singing? Hear it a few times, or start with three notes.',
  'three-go': 'Three notes, each a step lower. Hear them as often as you like.',
  'line-unheard': "I couldn't hear that one. Tap the mic and sing it back.",
  'all-ten': 'All ten. Clean.',
  'all-three': 'All three. Clean.',
  'nearly-hair-flat': 'Nearly all. The rest sat a hair flat.',
  'nearly-flat': 'Nearly all. The rest sat flat. Sing them higher.',
  'nearly-hair-sharp': 'Nearly all. The rest sat a hair sharp.',
  'nearly-sharp': 'Nearly all. The rest sat sharp. Sing them lower.',
  'nearly-unsung': 'Nearly all. The rest went by unsung.',
  'nearly-mixed': 'Nearly all. Listen once more for the rest.',
  'start-high-flat': 'Good start. The high notes want a little more lift.',
  'start-flat-little-one':
    'Good start. One note sat flat. Sing it a little higher.',
  'start-flat-little':
    'Good start. Some notes sat flat. Sing them a little higher.',
  'start-flat-one': 'Good start. One note sat flat. Sing it higher.',
  'start-flat': 'Good start. Some notes sat flat. Sing them higher.',
  'start-sharp-little-one':
    'Good start. One note sat sharp. Sing it a little lower.',
  'start-sharp-little':
    'Good start. Some notes sat sharp. Sing them a little lower.',
  'start-sharp-one': 'Good start. One note sat sharp. Sing it lower.',
  'start-sharp': 'Good start. Some notes sat sharp. Sing them lower.',
  'start-unsung-one': 'Good start. One note went by unsung. Sing every one.',
  'start-unsung': 'Good start. Some notes went by unsung. Sing every one.',
  'start-mixed': 'Good start. Listen once more, then match me note for note.',
  'warming-up': 'Your voice is still warming up. Try it once more.',
  'warming-up-line': 'Your voice is still warming up. Try three notes first.',
  next: 'Pitch is one part of singing. Breath, tone, timing and feeling shape how you sound too. Exercises and songs build them all.',
}

/** A stand-in for his words: nothing sounds, and it keeps what it was asked. */
export interface HeardWords {
  readonly words: MercWords
  /** The lines he was asked to say before he shows something, in order. */
  readonly before: SpokenId[]
  /** How long such a line takes him, s: 0, and he says nothing, by default. */
  takes: number
  /** How long from now the speaker is still his, s. */
  speaking: number
  hushed: number
  /** Times he was let finish what he was saying. */
  finished: number
}

export function heardWords(): HeardWords {
  const heard: HeardWords = {
    before: [],
    takes: 0,
    speaking: 0,
    hushed: 0,
    finished: 0,
    words: {
      rest: () => undefined,
      before: (line) => {
        heard.before.push(line)
        return heard.takes
      },
      finish: () => {
        heard.finished += 1
      },
      hush: () => {
        heard.hushed += 1
      },
      clearIn: (gate) => (heard.speaking === 0 ? 0 : heard.speaking + gate),
      load: () => undefined,
      dispose: () => undefined,
    },
  }
  return heard
}

/** A stand-in for the room kit's speech, under his words. */
export interface HeardSpeech {
  readonly speech: MercTelling
  /** Everything he was asked to say, at rest and before he shows something. */
  readonly said: string[]
  readonly prepared: string[]
  /** What he is saying, or null once he is hushed. */
  now: string | null
  /**
   * How long a line takes him, s: 0 by default, as before its recording is
   * in, so nothing waits for him unless a case says so.
   */
  takes: number
  gone: boolean
}

export function heardSpeech(): HeardSpeech {
  const heard: HeardSpeech = {
    said: [],
    prepared: [],
    now: null,
    takes: 0,
    gone: false,
    speech: {
      say: (line) => {
        heard.said.push(line)
        heard.now = line
      },
      sayAhead: (line) => {
        if (heard.takes === 0) return 0
        heard.said.push(line)
        heard.now = line
        return heard.takes
      },
      prepare: (lines) => {
        heard.prepared.push(...lines)
      },
      clearIn: (gate) =>
        heard.now === null || heard.takes === 0 ? 0 : heard.takes + gate,
      hush: () => {
        heard.now = null
      },
      speaking: () => heard.now !== null,
      dispose: () => {
        heard.now = null
        heard.gone = true
      },
    },
  }
  return heard
}
