// ============================================================
// First Light's voiceprint run, in English
// ============================================================
//
// Every screen of voiceprint-run.fixture.tsx, word for word: the counter at
// the top, what each of the four steps asks, the count-in and the take, and
// what stands between them.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './voiceprint-run.fixture'
import { begin, clearAway, SCREENS } from './voiceprint-run.fixture'

beforeEach(begin)
afterEach(clearAway)

const FIRST = 'Step 1 of 4 · about 90 seconds'
const SECOND = 'Step 2 of 4 · Glide down'
const THIRD = 'Step 3 of 4 · Hold'
const FOURTH = 'Step 4 of 4 · Match'
const FOURTH_SKIPPED = 'Step 4 of 4 · Match skipped'

/** A step explained: its heading again names the picture of it. */
const explained = (
  counter: string,
  title: string,
  ...rest: string[]
): string[] => [counter, title, `name: ${title}`, ...rest, "I'm ready"]

/** What a take draws of itself: its seconds, and when one may stop. */
const taking = (seconds: string): string[] => [
  seconds,
  'Recording',
  'Done before the count ends? Just stop singing: what Merc heard still counts.',
]
const countedIn = (seconds: string): string[] => [
  '4',
  'Get ready',
  ...taking(seconds),
]

const HOLD =
  "Pick any note in the middle of your range and hold it on an 'ahh'. This measures control, not volume: quiet and steady beats loud and wobbly."

const SAID: Record<Screen, string[]> = {
  'the microphone wakes': [FIRST, 'Getting ready', 'Waking the microphone…'],
  'the slide up, explained': explained(
    FIRST,
    'Slide from low to high',
    "Listen to the sweep, then do the same on an 'ooo', from as low as you comfortably sing up to as high as you comfortably sing. Never strain: Merc maps your easy range, not your limit.",
  ),
  'the slide up, counted in': [
    FIRST,
    'Glide up',
    'Low to high, one smooth slide.',
    ...countedIn('8'),
  ],
  'the slide up, taken': [
    FIRST,
    'Glide up',
    'Low to high, one smooth slide.',
    ...taking('8'),
  ],
  'after the slide up': [FIRST, 'Got it.', 'Next: the same slide, downwards.'],
  'the slide down, explained': explained(
    SECOND,
    'Now the same, downwards',
    'High to low this time, one smooth slide.',
  ),
  'the slide down, counted in': [
    SECOND,
    'Glide down',
    'High to low, one smooth slide.',
    ...countedIn('8'),
  ],
  'after the slide down': [
    SECOND,
    'Both directions in.',
    'Next: hold one note.',
  ],
  'the held note, explained': explained(
    THIRD,
    'Hold one note steady',
    HOLD,
    'Hear a note (A3)',
  ),
  'the held note, with a note sounding': explained(
    THIRD,
    'Hold one note steady',
    HOLD,
    'Playing…',
  ),
  'the held note, counted in': [
    THIRD,
    'Hold one note',
    'Steady as you can.',
    ...countedIn('6'),
  ],
  'after the held note': [
    THIRD,
    'Nice and steady.',
    'Last one: match five notes.',
  ],
  'the five notes, explained': explained(
    FOURTH,
    'Match five notes',
    'Listen…',
    "You'll hear a note, then match it after the count.",
  ),
  'a note to match, sounding': [FOURTH, 'Listen', 'Note 1 of 5', 'This is F3.'],
  'a note to match, counted in': [
    FOURTH,
    'Match F3',
    'Note 1 of 5',
    'Match the note you just heard.',
    ...countedIn('3'),
  ],
  'nothing heard in the slides': [
    FOURTH_SKIPPED,
    "Merc couldn't hear your slides",
    'The five notes are pitched from your range, so this run skips them.',
  ],
  'the voice, read': [FOURTH, 'Reading your voice…'],
  'the voice, read without the five notes': [
    FOURTH_SKIPPED,
    'Reading your voice…',
  ],
}

describe("First Light's voiceprint run, in English", () => {
  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', async (name) => {
    expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
  })
})
