// ============================================================
// Sing It in Time, in English
// ============================================================
//
// Every screen of sing-in-time.fixture.tsx, word for word: what it shows and
// what it says to a screen reader. What Merc says of every note, every slip
// and every tune is in in-time-lines.test.ts.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/features/practice-intelligence/difficulty-store',
  async (original) => ({
    ...(await original<object>()),
    updateDifficultyFromEma: () => levelAfter(),
  }),
)
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<object>()),
  recordExerciseResult: () => undefined,
}))
vi.mock('../use-base-exercise', async () => ({
  useBaseExercise: (await import('./in-time-singer.fixture')).standIn,
}))

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './sing-in-time.fixture'
import { clearAway, levelAfter, SCREENS } from './sing-in-time.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** The head of the frame: the drill's name, its level and the score. */
const head = (score: string): string[] => [
  '← Back',
  'name: What is this exercise?',
  'tip: Sing It in Time',
  'Sing It in Time',
  'tip: Adaptive difficulty level (1-10). It adjusts to your recent scores.',
  'Lv 5',
  score,
]
const waiting = head('\u2014')
const running = head('0%')
const MERC = 'picture: '
const STOP = ['name: Stop', 'tip: Stop']

const BRIEF =
  "I give you do, then the click counts one bar. Keep reading: the beat won't wait."
const FACTS = '3 tunes · 60 BPM · quarters and halves, steps and thirds'

/** The figures of a sheet: its eight beats, a note held into the last, and
 *  the four over four. */
const FIGURES = ['1', '2', '3', '4', '1', '2', '3', '(4)', '4', '4']

/** The first tune's sheet, with its names and without. */
const SHEET = [
  'name: Treble staff in C major, no key signature, four four time. Bar 1: mi, so, mi, do. Bar 2: re, ti, do held.',
  ...FIGURES,
  ...['mi', 'so', 'mi', 'do', 're', 'ti', 'do'],
]
const LETTERS = [
  'name: Treble staff in C major, no key signature, four four time. Bar 1: E, G, E, C. Bar 2: D, B, C held.',
  ...FIGURES,
]

/** The setup after a run: the next one's first tune. */
const NEXT = [
  'Next tune · in G',
  '60 BPM',
  'name: Treble staff in G major, key signature: one sharp, f sharp, four four time. Bar 1: mi, fa, re, ti. Bar 2: do, ti, do held.',
  ...FIGURES,
  ...['mi', 'fa', 're', 'ti', 'do', 'ti', 'do'],
  'Hear do',
  'Names on',
  'Click while I sing',
  'Off: the click counts you in, then the beat is shown.',
  'Try Again',
  'Hear it first',
]

/** The notes of a run, each tune with the button that plays it again. */
const BY_NOTE = [
  'Note by note',
  'Early · late',
  'name: Hear tune 1 as it goes',
  ...['mi', 'so', 'mi', 'do', 're', 'ti', 'do'],
  'name: Hear tune 2 as it goes',
  ...['so', 'fa', 'so', 'la', 'fa', 're', 'do'],
  'name: Hear tune 3 as it goes',
  ...['do', 'mi', 're', 'do', 'ti', 'do'],
  "Counted from your first note, so a late start isn't a wrong note.",
]

const SAID: Record<Screen, string[]> = {
  'before a run': [
    ...waiting,
    MERC,
    BRIEF,
    FACTS,
    'Tune 1 of 3 · in C',
    '60 BPM',
    ...SHEET,
    'Hear do',
    'Names on',
    'Click while I sing',
    'Off: the click counts you in, then the beat is shown.',
    'Start',
    'Hear it first',
  ],
  'before a run, with the names off and the click on': [
    'Tune 1 of 3 · in C',
    '60 BPM',
    ...LETTERS,
    'Hear do',
    'Names off',
    'Click while I sing',
    'The click goes on under your singing.',
  ],
  'do, before a run': [MERC, 'This is do. The tune is in C major.', FACTS],
  'the example': [
    MERC,
    BRIEF,
    FACTS,
    'Listen: do, the count-in, then the tune on the beat, in C major.',
  ],
  'a run, as do sounds': [
    ...running,
    MERC,
    'This is do. The tune is in C major.',
    'Tune 1 of 3 · in C',
    '60 BPM',
    ...SHEET,
    'COUNT',
    ...STOP,
  ],
  'a run, in the count-in': [
    'Tune 1 of 3 · in C',
    'Count-in',
    ...SHEET,
    'COUNT',
    ...STOP,
  ],
  'a run, at the last count': [MERC, 'One, two, ready, sing!'],
  'a run, on its first note': [
    'Tune 1 of 3 · in C',
    'Bar 1 · beat 1',
    ...SHEET,
    'BEAT',
    ...STOP,
  ],
  'a run, on a note, named': [MERC, 'Mi, on 3.'],
  'a run, on a note, with the names off and the click on': [
    ...running,
    MERC,
    'On 3.',
    'Tune 1 of 3 · in C',
    'Bar 1 · beat 3',
    ...LETTERS,
    'CLICK',
    ...STOP,
  ],
  'a tune nobody sang': [
    MERC,
    "I didn't hear you that time. Sing out on the next one.",
  ],
  'a tune sung in tune': [
    'Tune 1 of 3 · in C',
    'Tune 1 heard',
    ...SHEET,
    'BEAT',
    ...STOP,
  ],
  'what Merc says of it': [MERC, 'All 7 in tune, on the beat.'],
  'a tune with a note sung flat': [MERC, '6 of 7 in tune. Mi sat flat.'],
  'a tune with a note not sung': [
    MERC,
    "6 of 7 in tune. We didn't hear a steady note on mi.",
  ],
  'a run sung in tune': [
    ...waiting,
    MERC,
    'Every note in tune and on the beat. Ready for the next level.',
    FACTS,
    'S',
    '100%',
    '20 of 20 notes in tune · 20 on the beat',
    'Level 6 is open: 66 BPM',
    ...BY_NOTE,
    ...NEXT,
  ],
  'a run with a note sung sharp': [
    MERC,
    'La in tune 2 sat sharp. Hear do in your head, find la from it, then sing it again.',
    FACTS,
  ],
  'a run nobody sang in': [
    MERC,
    "I didn't hear a note. Check the microphone, then sing along on the next run.",
    FACTS,
  ],
  'a run that was stopped': [
    ...waiting,
    MERC,
    'Stopped before the end, so that one was practice. The notes you sang are below.',
    FACTS,
    'You stopped before the end, so this run was not scored.',
    '2 of 20 notes in tune · 2 on the beat',
    ...BY_NOTE,
    ...NEXT,
  ],
  'a tune of a run, again': [
    MERC,
    'Listen: tune 1 on the beat, as it goes.',
    FACTS,
  ],
}

describe('Sing It in Time, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])(
    'says what %s says',
    async (name) => {
      expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
    },
  )
})
