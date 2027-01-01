// ============================================================
// First Light's beats around the voiceprint, in English
// ============================================================
//
// Every state of voiceprint-beats.fixture.tsx, word for word: the Fork, the
// takes of a singer who is back, the twin with its numbers, and the ask to
// keep the voiceprint.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { saidIn } from '@/tests/helpers/said-in'
import type { State } from './voiceprint-beats.fixture'
import { begin, clearAway, STATES } from './voiceprint-beats.fixture'

beforeEach(begin)
afterEach(clearAway)

/** The Fork of a singer who has voiceprints: what is on file, and the two
 *  buttons, for one of them or for more. */
const back = (onFile: string, see: string): string[] => [
  'Welcome back',
  "You've already mapped your voice",
  onFile,
  see,
  'Make another voiceprint',
]
const ONE = 'See my voiceprint'
const MORE = 'See my voiceprints'

const ROWS = ['Every weekly Check-up, kept', 'Your progress on every device']
const KEEP_LINE =
  'It lives in this browser for now. A free account keeps it on every device.'
const ACCOUNT = 'Create my free account'
const ARRIVES = 'Your gift arrives when your email is confirmed.'
const SING = 'Sing your favorite songs at Karaoke Night and see how you score.'
/** The ask with no gift: a row in its place, and a plain fact. */
const NO_GIFT = [
  'Keep it',
  'Keep your voiceprint',
  KEEP_LINE,
  ...ROWS,
  'Your place on the leaderboard',
  'Without an account, it stays in this browser only.',
  ACCOUNT,
]

const twinIs = (name: string): string[] => [
  `name: Constellation portrait of ${name}`,
  'Your twin',
  `Your range overlaps ${name}`,
  "A playful overlap, not a verdict: it's about where your voice sits, not how it sounds.",
]

const SAID: Record<State, string[]> = {
  'the fork, on a first run': [
    'Your first note',
    'Which legend has a range like yours?',
    'About 90 seconds: glide up, glide down, hold a note, then match five. You get your voiceprint and your legend twin.',
    'Find my twin',
  ],
  'the fork, with one voiceprint': back(
    'You sang an A3. Your voiceprint from Oct 10, 2026 is on file. Open it to see your twin and range again.',
    ONE,
  ),
  'the fork, with one voiceprint and no day': back(
    'You sang a G3. Your voiceprint is on file. Open it to see your twin and range again.',
    ONE,
  ),
  'the fork, with three, and no note heard': back(
    'You have 3 voiceprints on file, the newest from Oct 10, 2026. Open them to see your twin and range again.',
    MORE,
  ),
  'the fork, with three and no day': back(
    'You have 3 voiceprints on file. Open them to see your twin and range again.',
    MORE,
  ),

  'one take, before the plan': [
    'One voiceprint',
    'Your voice, so far',
    'This is your only take so far. With a second one beside it, you can watch your voice change.',
    'Voiceprint',
    'Oct 10, 2026',
    'Make my plan',
    'Make another voiceprint',
    'Explore your voice constellation',
  ],
  'three takes, drawn': [
    '3 voiceprints',
    'Your voice, so far',
    'Newest first, then every take before it. Watching them change is the point of keeping more than one.',
    'picture: Voiceprint from Oct 10, 2026',
    'David Bowie',
    'Oct 10, 2026',
    'E2 to G4',
    'Earlier takes',
    'picture: Voiceprint from Aug 2, 2026',
    'David Bowie',
    'Aug 2, 2026',
    'E2 to G4',
    'picture: Voiceprint from Sep 1, 2026',
    'Sep 1, 2026',
    'See my map',
    'Make another voiceprint',
    'Explore your voice constellation',
  ],

  'the twin, before the plan': [
    ...twinIs('David Bowie'),
    'name: Your voiceprint',
    'G4',
    'E2',
    '27',
    'semitones',
    ', from E2 to G4',
    '82',
    'steadiness',
    '74',
    'pitch accuracy',
    'Next, your plan: four taps, then where to start.',
    'Share now',
    'Continue',
  ],
  'the twin, after the plan': [
    ...twinIs('David Bowie'),
    'name: Your voiceprint',
    'G4',
    'E2',
    '27',
    'semitones',
    ', from E2 to G4',
    'Next, the Map: a room picked for your voice.',
    'Continue',
  ],
  'the twin, before One song': [
    ...twinIs('David Bowie'),
    'name: Your voiceprint',
    'G4',
    'E2',
    '27',
    'semitones',
    ', from E2 to G4',
    'Next, one song: sing it, play it, take it apart.',
    'Continue',
  ],
  'one take, before One song': [
    'One voiceprint',
    'Your voice, so far',
    'This is your only take so far. With a second one beside it, you can watch your voice change.',
    'Voiceprint',
    'Oct 10, 2026',
    'Play one song',
    'Make another voiceprint',
    'Explore your voice constellation',
  ],
  'no twin, and nothing measured': [
    'Your voiceprint',
    "Here's what Merc heard",
    "Merc couldn't get a clean read on your range this time, so there's no twin to show yet. The Map still works, and you can retake this whenever you like.",
    'Next, your plan: four taps, then where to start.',
    'Continue',
  ],
  'a range of one semitone': [
    ...twinIs('Frank Sinatra'),
    'name: Your voiceprint',
    'F2',
    'E2',
    '1',
    'semitone',
    ', from E2 to F2',
    '82',
    'steadiness',
    'Next, the Map: a room picked for your voice.',
    'Continue',
  ],

  'to keep: a twin, with the gift until a day': [
    'name: Constellation portrait of David Bowie',
    'Keep it',
    'David Bowie is your twin',
    KEEP_LINE,
    ...ROWS,
    'Launch gift',
    'Up to 5 free song separations',
    SING,
    'With a free account, until 1 January.',
    'Until 1 January',
    'Use all 5 by 14 January and your next credit pack comes with 10 extra credits.',
    ACCOUNT,
    ARRIVES,
  ],
  'to keep: a twin, with a gift of one song and no last day': [
    'name: Constellation portrait of David Bowie',
    'Keep it',
    'David Bowie is your twin',
    KEEP_LINE,
    ...ROWS,
    'Launch gift',
    '1 free song separation',
    SING,
    'With a free account.',
    ACCOUNT,
    ARRIVES,
  ],
  'to keep: a range with no twin, and no gift': [
    'Baritone',
    'E2 to G4',
    ...NO_GIFT,
  ],
  'to keep: nothing but the voiceprint': NO_GIFT,
}

describe("First Light's beats around the voiceprint, in English", () => {
  it.each(Object.keys(STATES) as State[])('say it in %s', async (name) => {
    expect(saidIn(await STATES[name]())).toEqual(SAID[name])
  })
})
