// ============================================================
// The drills that hold, move or catch one note, in the pseudo-language
// ============================================================
//
// Every screen of tone-drills.fixture.tsx, opened in English and turned with
// it up. Each line comes through the language layer: what stays as it was is
// a note's name, and p, mf and f, the signs a score has for how loud to sing.
// Then every message of these drills is asked for by one of their screens, so
// none is left that no screen shows.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/components/NoteDial', async () => ({
  NoteDial: (await import('./tone-run.fixture')).labelAlone,
}))
vi.mock('@/components/PitchOverTimeCanvas', () => ({
  PitchOverTimeCanvas: () => null,
}))
vi.mock('@/lib/analytics', () => ({ trackEvent: () => undefined }))
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))
vi.mock('@/stores/exercise-history-store', async (original) => ({
  ...(await original<object>()),
  recordExerciseResult: () => undefined,
}))
vi.mock('./use-base-exercise', async () => ({
  useBaseExercise: (await import('./tone-run.fixture')).standIn,
}))

const { asked } = vi.hoisted(() => ({
  asked:
    (id: string, name: string) =>
    async (original: () => Promise<Record<string, object>>) =>
      (await import('@/tests/helpers/messages-asked')).noted(
        id,
        name,
        original,
      ),
}))
vi.mock('./tone-words.messages', asked('i18n:tone-words', 'TONE_WORDS'))
vi.mock(
  './long-note/long-note-practice.messages',
  asked('i18n:long-note-practice', 'LONG_NOTE_PRACTICE'),
)
vi.mock(
  './pitch-hold/pitch-hold.messages',
  asked('i18n:pitch-hold', 'PITCH_HOLD'),
)
vi.mock(
  './vibrato/vibrato-practice.messages',
  asked('i18n:vibrato-practice', 'VIBRATO_PRACTICE'),
)
vi.mock(
  './slide/slide-practice.messages',
  asked('i18n:slide-practice', 'SLIDE_PRACTICE'),
)
vi.mock(
  './drone-intonation/drone-intonation.messages',
  asked('i18n:drone-intonation', 'DRONE_INTONATION'),
)
vi.mock('./siren/siren.messages', asked('i18n:siren', 'SIREN'))
vi.mock(
  './dynamic-swell/dynamic-swell.messages',
  asked('i18n:dynamic-swell', 'DYNAMIC_SWELL'),
)
vi.mock(
  './staccato-precision/staccato-precision.messages',
  asked('i18n:staccato-precision', 'STACCATO_PRECISION'),
)
vi.mock(
  './pitch-pursuit/pitch-pursuit.messages',
  asked('i18n:pitch-pursuit', 'PITCH_PURSUIT'),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './tone-drills.fixture'
import { clearAway, droneAsks, droneExample, droneNote, SCREENS, SPANS, } from './tone-drills.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

/** What a page in another language keeps: the signs of a swell, and the word
 *  a list ends with. The device writes that one in the page's language, and
 *  has none for this one. */
const AS_GIVEN = ['p', 'mf', 'f', ' and ']

const TUNINGS = ['piano', 'pure'] as const
const ROUNDS = SPANS.flatMap((span) =>
  TUNINGS.map((tuning) => [span, tuning] as const),
)
/** An example plays what a lesson asked for, which is never the unison. */
const LEAPS = ROUNDS.filter(([span]) => span !== 0)

/** The screens of a module's own drill, by how their names begin. */
const DRILLS: Readonly<Record<string, string>> = {
  'i18n:tone-words': '',
  'i18n:long-note-practice': 'long note',
  'i18n:pitch-hold': 'pitch hold',
  'i18n:vibrato-practice': 'vibrato',
  'i18n:slide-practice': 'slide',
  'i18n:drone-intonation': 'drone',
  'i18n:siren': 'siren',
  'i18n:dynamic-swell': 'swell',
  'i18n:staccato-precision': 'staccato',
  'i18n:pitch-pursuit': 'pursuit',
}

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the drills of one note, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name](), AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(ROUNDS)('turns a round %i semitones over a drone, %s', (...round) => {
    for (const screen of [droneAsks, droneNote]) {
      clearAway()
      setAppLocale('en')
      const [before, after, plain] = turned(screen(...round), AS_GIVEN)
      expect(before).toBeGreaterThan(0)
      expect(after).toBe(before)
      expect(plain).toEqual([])
    }
  })

  it.each(LEAPS)(
    'turns the example %i semitones over a drone, %s',
    (...leap) => {
      const [before, after, plain] = turned(droneExample(...leap), AS_GIVEN)
      expect([before, after]).toEqual([1, 1])
      expect(plain).toEqual([])
    },
  )

  it.each(Object.keys(DRILLS))(
    'has no message in %s that no screen shows',
    (id) => {
      const screens = EVERY.filter((name) => name.startsWith(DRILLS[id])).map(
        (name) => SCREENS[name] as () => unknown,
      )
      const rounds = [
        ...ROUNDS.map((round) => () => droneAsks(...round)),
        ...LEAPS.map((leap) => () => droneExample(...leap)),
      ]
      forgetAsked()
      for (const screen of id === 'i18n:drone-intonation'
        ? [...screens, ...rounds]
        : screens) {
        clearAway()
        screen()
      }
      expect(neverAsked(id)).toEqual([])
    },
    30_000,
  )
})
