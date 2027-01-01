// ============================================================
// Sing It in Time, in the pseudo-language
// ============================================================
//
// Every screen of sing-in-time.fixture.tsx, opened in English and turned with
// it up, and the lines of a run with the page turned before they are said.
// Each comes through the language layer: what stays as it was is a syllable,
// a key and a note's letter. Then every message of the drill is asked for, by
// a screen or by a line of a run at one of its ten levels.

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
vi.mock('./sing-in-time.messages', async (original) =>
  (await import('@/tests/helpers/messages-asked')).noted(
    'i18n:sing-in-time',
    'SING_IN_TIME',
    original,
  ),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import { coachLine, countLine, doLine, hintLine, noteLine, tuneLine, } from './in-time-words'
import type { Screen } from './sing-in-time.fixture'
import { clearAway, levelAfter, SCREENS } from './sing-in-time.fixture'
import { seeded } from './take-frames.fixture'
import type { NoteVerdict } from './take-judge'
import type { Tune } from './tune-plan'
import { KEYS, planTune } from './tune-plan'
import { tuneWords } from './TuneStaff'

const EVERY = Object.keys(SCREENS) as Screen[]

/** What a page in another language keeps: the syllables, and S, the best
 *  grade a run can have. */
const AS_GIVEN = ['do', 're', 'mi', 'fa', 'so', 'la', 'ti', 'S']

// ── What Merc and the sheet say, over all levels and keys ──

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const TUNES: readonly Tune[] = LEVELS.flatMap((level) =>
  KEYS.map((key, i) =>
    planTune({
      level,
      clef: i % 2 === 0 ? 'treble' : 'bass',
      voice: 'tenor',
      random: seeded(level * 97 + i),
      key,
    }),
  ),
)

const verdict = (
  pitch: NoteVerdict['pitch'],
  cents: number | null,
  timing: NoteVerdict['timing'],
): NoteVerdict => ({ pitch, cents, offset: null, timing })
const FINE = verdict('in-tune', 0, 'on-time')
/** Each way a note can go wrong that has words of its own. */
const SLIPS = [
  ...(['early', 'late'] as const).flatMap((timing) =>
    [0, -50, 50].map((cents) => verdict('in-tune', cents, timing)),
  ),
  ...[-60, 60, -90, 90].map((cents) => verdict('off', cents, null)),
  verdict('not-heard', null, null),
]

/** The lines on a tune whose second note went so. */
const onTune = (tune: Tune, slip: NoteVerdict, voice = true): string[] => {
  const marks = tune.notes.map((_, i) => (i === 1 ? slip : FINE))
  return [tuneLine(tune, marks, voice), coachLine([tune], [marks], [0], 5)]
}

const LINES: Readonly<Record<string, () => string[]>> = {
  'what each level has': () => LEVELS.map(hintLine),
  'do and the count': () => [
    ...TUNES.map(doLine),
    ...[1, 2, 3, 4].map(countLine),
  ],
  'each note': () =>
    TUNES.flatMap((tune) =>
      tune.notes.flatMap((note) => [
        noteLine(note, true),
        noteLine(note, false),
      ]),
    ),
  'each slip': () => SLIPS.flatMap((slip) => onTune(TUNES[30], slip)),
  'a tune with nothing wrong, and one with no voice': () => [
    ...onTune(TUNES[0], FINE),
    ...onTune(TUNES[0], FINE, false),
    ...onTune(TUNES[0], verdict('in-tune', -50, 'on-time')),
    tuneLine(TUNES[0], [FINE, null], true),
    coachLine([TUNES[0]], [TUNES[0].notes.map(() => FINE)], [2], 5),
    coachLine([TUNES[0]], [[null]], [null], 5),
    coachLine([TUNES[0]], [TUNES[0].notes.map(() => FINE)], [0], 10),
  ],
  'each sheet': () =>
    TUNES.flatMap((tune) => [tuneWords(tune, true), tuneWords(tune, false)]),
}

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('Sing It in Time, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', async (name) => {
    const [before, after, plain] = turned(await SCREENS[name](), AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(Object.keys(LINES))('says %s in the language of the page', (what) => {
    setAppLocale('en-XA')
    const said = LINES[what]()
    expect(said.length).toBeGreaterThan(0)
    expect(said.filter((line) => holdsPlain(line, AS_GIVEN))).toEqual([])
  })

  it('has no message that the drill never says', async () => {
    forgetAsked()
    for (const name of EVERY) {
      clearAway()
      await SCREENS[name]()
    }
    for (const lines of Object.values(LINES)) lines()
    expect(neverAsked('i18n:sing-in-time')).toEqual([])
  }, 30_000)
})
