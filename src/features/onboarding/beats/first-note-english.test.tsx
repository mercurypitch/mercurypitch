// ============================================================
// First Light's first note, in English
// ============================================================
//
// Every state of first-note.fixture.tsx, word for word: the ask for the
// microphone, the wait and the take, the note named back, the screens of a
// microphone that did not come, and the panel with the inputs and the fixes.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { BeatState, PanelState } from './first-note.fixture'
import { BEAT_STATES, begin, clearAway, PANEL_STATES, } from './first-note.fixture'

beforeEach(begin)
afterEach(clearAway)

const BY_ITSELF =
  'Any note at all, held for a few seconds. Recording starts by itself the moment Merc hears you.'
const WANDERED =
  "Almost. That one wandered. Take a breath and hold a single 'ahh'."

/** The wait for a voice: what it asks, and the meter under it. */
const wait = (line: string, meter?: string): string[] => [
  'Your turn',
  "Sing ahh whenever you're ready",
  line,
  'name: Microphone level',
  ...(meter === undefined ? [] : [meter]),
]

/** The two chips of the panel, closed. */
const chips = (name: string): string[] => [
  `Microphone in use: ${name}`,
  'Mic not behaving?',
]
const CHIPS = chips('Built-in Microphone')

/** The screen of a microphone that did not come, with why. */
const refused = (why: string): string[] => [
  'No microphone',
  "Merc can't hear you yet",
  why,
  'Mic not behaving?',
  'Try again',
  'Continue without the mic',
]

/** The note, named back. */
const heard = (note: string, held: string): string[] => [
  'Merc heard you',
  note,
  held,
  "Your note lit the first star. Now let's find the rest of your range.",
  'Keep going',
]

const SAID: Record<BeatState, string[]> = {
  'the ask, with the microphone allowed': [
    'One note',
    'Merc is all ears',
    'Your microphone is already allowed. Hold any note for a few seconds. Merc listens, and the sound stays on this device.',
    'Start listening',
  ],
  'the ask, before the browser asks': [
    'One note',
    'Merc is all ears',
    'Hold any note for a few seconds. When your browser asks for the microphone, choose Allow. Merc listens, and the sound stays on this device.',
    'Allow microphone',
  ],
  'blocked for this site': refused(
    'Your browser is blocking the microphone for this site. Allow it in the site settings (the padlock or sliders next to the address), then try again.',
  ),
  'the microphone opens': [
    'Waking the microphone',
    'One moment',
    'Your browser will ask for permission. Choose Allow.',
  ],
  'the wait': [
    ...wait(BY_ITSELF, 'Microphone is on and listening'),
    ...CHIPS,
    'Start the take now',
  ],
  'the wait, with no inputs listed': [
    ...wait(BY_ITSELF, 'Microphone is on and listening'),
    'Mic not behaving?',
    'Start the take now',
  ],
  'the wait, a voice in it': [
    ...wait(BY_ITSELF, 'Merc can hear you'),
    ...CHIPS,
    'Start the take now',
  ],
  'nothing heard for nine seconds': [
    ...wait(
      "Still nothing. If you're singing, the browser is probably listening to a different microphone.",
    ),
    ...CHIPS,
    'Built-in Microphone',
    'Listening',
    'System default',
    'Built-in',
    'Scarlett 4i4 USB',
    'USB',
    'Use this',
    'Start the take now',
    'Continue without the mic',
  ],
  'the take': ['Recording', 'Hold it: 4s', 'name: Microphone level'],
  'a take that wandered': [
    ...wait(BY_ITSELF, 'Merc can hear you'),
    WANDERED,
    ...CHIPS,
    'Start the take now',
  ],
  'two takes that wandered': [
    ...wait(
      'Any note at all, held for a few seconds. Take a breath, then press start and sing.',
      'Merc can hear you',
    ),
    WANDERED,
    ...CHIPS,
    'Start the take',
  ],
  'an A heard': heard("That's an A3", '220.0 Hz · held for 3.6s'),
  'a G heard': heard("That's a G3", '196.0 Hz · held for 3.6s'),
  'an input with no signal': [
    'No signal',
    "Merc can't hear you yet",
    "That input is sending nothing, not even room noise. It's likely muted at the system level, or your browser is listening to a different microphone.",
    ...CHIPS,
    'Built-in Microphone',
    'No signal',
    'System default',
    'Built-in',
    'Scarlett 4i4 USB',
    'USB',
    'Use this',
    'Try again',
    'Continue without the mic',
  ],
  'an input picked that would not open': [
    'No microphone',
    "Merc can't hear you yet",
    "That input would not open. Pick another, or check that it's connected.",
    ...chips('Your microphone'),
    'Built-in Microphone',
    'System default',
    'Built-in',
    'Use this',
    'Scarlett 4i4 USB',
    'USB',
    'Use this',
    'Try again',
    'Continue without the mic',
  ],
  'the microphone refused': refused(
    'Microphone access was denied. Allow microphone access in your browser to continue.',
  ),
  'the microphone busy': refused(
    'The microphone is in use by another app or browser tab.',
  ),
  'no microphone at all': refused('No microphone was found.'),
}

const FIXES = [
  "Check it isn't muted: a switch on the mic or headset, your system's sound settings, or the gain on an audio interface.",
  'Close anything that may be holding the microphone: meeting, recording or streaming apps, and any other MercuryPitch tab.',
  "Your browser can't see other apps, so it can't say when one of them has the microphone.",
]
const ONLY_ONE = 'This is the only microphone your browser can see.'

const SAID_BY_THE_PANEL: Record<PanelState, string[]> = {
  'closed, the input named': CHIPS,
  'closed, the input not named': chips('Your microphone'),
  'one input': [
    ...CHIPS,
    'Built-in Microphone',
    'Listening',
    'Built-in',
    ONLY_ONE,
  ],
  'several, one of them opening': [
    ...CHIPS,
    'Built-in Microphone',
    'Listening',
    'System default',
    'Built-in',
    'Scarlett 4i4 USB',
    'USB',
    'Opening…',
    'Microphone 3',
    'Use this',
  ],
  'one picked that sent no sound': [
    ...CHIPS,
    'Built-in Microphone',
    'Listening',
    'Built-in',
    'No sound came from this one, not even room noise. Try another.',
    'Scarlett 4i4 USB',
    'USB',
    'Use this',
  ],
  'earbuds, at call quality': [
    ...chips('AirPods Pro'),
    'AirPods Pro',
    'Listening',
    'Bluetooth',
    'Bluetooth headsets drop into a low-quality call mode while their microphone is open, which makes pitch noisier. A wired or built-in mic hears more.',
    'The browser is processing this input (noise suppression), which smooths a voice for calls and blurs its pitch.',
    'This input runs at call quality. A Bluetooth headset does that while its microphone is open.',
    ONLY_ONE,
  ],
  'the fixes': [
    ...CHIPS,
    "Tap the microphone's name above to switch to the one you're singing into.",
    ...FIXES,
  ],
  'the fixes, with no inputs listed': ['Mic not behaving?', ...FIXES],
}

describe("First Light's first note, in English", () => {
  it.each(Object.keys(BEAT_STATES) as BeatState[])(
    'says it in %s',
    async (name) => {
      expect(saidIn(await BEAT_STATES[name]())).toEqual(SAID[name])
    },
  )

  it.each(Object.keys(PANEL_STATES) as PanelState[])(
    "says it in the microphone's panel: %s",
    (name) => {
      expect(saidIn(PANEL_STATES[name]())).toEqual(SAID_BY_THE_PANEL[name])
    },
  )
})
