// ============================================================
// The website's controls of the microphone and the voice, in English
// ============================================================
//
// Every state of mic-controls.fixture.tsx, line by line. Written on the code
// as it was before its words became messages.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { ControlState } from './mic-controls.fixture'
import { clearAway, CONTROL_STATES, setOut } from './mic-controls.fixture'

const VOICES = [
  'name: Singing voice range',
  'tip: High Female Voice (C4-C6)',
  'Soprano',
  'tip: Mid-High Female Voice (A3-A5)',
  'Mezzo',
  'tip: Low Female Voice (F3-F5)',
  'Alto',
  'tip: High Male Voice (C3-C5)',
  'Tenor',
  'tip: Mid Male Voice (G2-G4)',
  'Baritone',
  'tip: Low Male Voice (E2-E4)',
  'Bass',
]
const DETECT = 'tip: Auto-detect from your singing history'

const STRICTNESS = [
  'Strictness',
  'name: Scoring strictness',
  'Learning',
  'Singer',
  'Professional',
]
/** The slider, standing at this room. */
const room = (name: string): string[] => [
  'Room',
  name,
  'name: Room noise',
  `value: ${name}`,
  'Quiet',
  'Home',
  'Noisy',
]
const gateAt = (gate: string): string =>
  `Further right ignores more of the room, and more of you with it. The gate sits at ${gate} of 10.`
const CALIBRATE = 'tip: Sample the room for ~1s and pick a sensitivity'

const METER = 'name: Microphone input level'
const HEARING = "What we're hearing"
const SING = 'Sing to see how much gets through'

const STEPS = [
  'A browser can report a blocked mic, but it cannot always tell when another app is sharing it and degrading the input.',
  'Close any recording or meeting apps. If another Mercury Pitch tab has the mic, this one offers to move it here.',
  'Turn the mic off and on again so Mercury Pitch opens a fresh input.',
  'Confirm the intended input in browser or system sound settings, then adjust hardware gain if the signal is weak or distorted.',
]

const SAYS: Record<ControlState, string[]> = {
  'the voice types': VOICES,
  'ten notes to go by': [DETECT, 'Auto-Detect (10 notes)', ...VOICES],
  'a voice found in them': [DETECT, 'Auto: soprano (C5–A5)', ...VOICES],
  'notes that say nothing of a voice': [
    DETECT,
    'Not enough data (12 notes)',
    ...VOICES,
  ],
  'the panel, its microphone off': [
    ...STRICTNESS,
    ...room('Quiet'),
    gateAt('1'),
    CALIBRATE,
    'Auto-calibrate',
  ],
  'the panel as it measures the room': [
    ...STRICTNESS,
    ...room('Quiet'),
    gateAt('1'),
    CALIBRATE,
    'Calibrating…',
  ],
  'the panel, its microphone on': [
    ...STRICTNESS,
    ...room('Quiet'),
    METER,
    SING,
    gateAt('1'),
    CALIBRATE,
    'Auto-calibrate',
  ],
  'between two rooms': [...room('Between Home and Noisy'), gateAt('2.2')],
  'most of the singing gets through': [
    ...room('Quiet'),
    HEARING,
    METER,
    '75% of the last 10s cleared the gate',
    gateAt('1'),
  ],
  'six seconds without a sound': [
    ...room('Quiet'),
    HEARING,
    METER,
    "No sound is reaching us. Check that the right input is selected and that it isn't muted at the system level.",
    SING,
    gateAt('1'),
  ],
  'what to try, its microphone off': [
    'Mic not behaving?',
    'Turn the mic on to see what is reaching Mercury Pitch.',
    ...STEPS,
  ],
  'what to try, its microphone on': [
    'Mic not behaving?',
    HEARING,
    METER,
    ...STEPS,
  ],
  'the voice picker': [
    'Which is your voice?',
    'Find my key moves the song into your range. Pick the voice closest to yours, or measure your range with Voice Mirror.',
    'Soprano',
    'C4-C6',
    'Mezzo-soprano',
    'A3-A5',
    'Alto',
    'F3-F5',
    'Tenor',
    'C3-C5',
    'Baritone',
    'G2-G4',
    'Bass',
    'E2-E4',
    'Measure my range',
    'Cancel',
  ],
}

/** What a state says, each paragraph read whole: one of them has its figure
 *  in an element of its own. */
function read(root: HTMLElement): string[] {
  for (const line of root.querySelectorAll('p')) {
    line.replaceChildren(line.textContent)
  }
  return saidIn(root)
}

beforeEach(setOut)
afterEach(clearAway)

describe('the controls of the microphone and the voice', () => {
  it.each(Object.keys(SAYS) as ControlState[])('say this: %s', (state) => {
    expect(read(CONTROL_STATES[state]())).toEqual(SAYS[state])
  })
})
