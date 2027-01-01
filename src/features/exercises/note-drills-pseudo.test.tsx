// ============================================================
// The drills of notes, scales and chords, in the pseudo-language
// ============================================================
//
// Every screen of note-drills.fixture.tsx, opened in English and turned with
// it up, and beside them what a drill says once its example plays or an
// answer is given. Each line comes through the language layer: what stays as
// it was is a note's letter, a syllable, a chord's numeral and the name the
// singer gave a scale. Then every message of these drills is asked for by one
// of their screens, so none is left that no screen shows.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/components/NoteDial', async () => ({
  NoteDial: (await import('@/tests/helpers/exercise-run')).labelAlone,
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
  useBaseExercise: (await import('@/tests/helpers/exercise-run')).standIn,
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
vi.mock('./drill-words.messages', asked('i18n:drill-words', 'DRILL_WORDS'))
vi.mock(
  './arpeggio-jumper/arpeggio-jumper.messages',
  asked('i18n:arpeggio-jumper', 'ARPEGGIO_JUMPER'),
)
vi.mock(
  './chord-stacker/chord-stacker.messages',
  asked('i18n:chord-stacker', 'CHORD_STACKER'),
)
vi.mock(
  './interval-trainer/interval-trainer.messages',
  asked('i18n:interval-trainer', 'INTERVAL_TRAINER'),
)
vi.mock(
  './scale-runner/scale-runner.messages',
  asked('i18n:scale-runner', 'SCALE_RUNNER'),
)
vi.mock(
  './call-response/call-response.messages',
  asked('i18n:call-response', 'CALL_RESPONSE'),
)
vi.mock(
  './mirror-melody/mirror-melody.messages',
  asked('i18n:mirror-melody', 'MIRROR_MELODY'),
)
vi.mock(
  './cadence/name-the-cadence.messages',
  asked('i18n:name-the-cadence', 'NAME_THE_CADENCE'),
)
vi.mock(
  './note-reading/note-reading.messages',
  asked('i18n:note-reading', 'NOTE_READING'),
)
vi.mock(
  './note-reading/staff-words.messages',
  asked('i18n:staff-words', 'STAFF_WORDS'),
)
vi.mock(
  './sight-singing/sight-singing.messages',
  asked('i18n:sight-singing', 'SIGHT_SINGING'),
)

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { forgetAsked, neverAsked } from '@/tests/helpers/messages-asked'
import type { Screen } from './note-drills.fixture'
import { arpeggio, cadenceNamed, CADENCES, cadencesAsked, cadenceUp, chordName, chordsAsked, chordSet, clearAway, inKey, intervalsAsked, missed, noteNamed, noteUp, open, placesOf, scale, SCREENS, setupSays, staffAsked, } from './note-drills.fixture'

const EVERY = Object.keys(SCREENS) as Screen[]

/** What a page in another language keeps: the syllables, the numerals of the
 *  cadences' chords, and the name the singer gave a scale. The last is the
 *  word a list ends with, which the device writes in the page's language: it
 *  has none for this one. */
const AS_GIVEN = [
  ...'do re mi fa so la ti Do me se'.split(' '),
  ...'vi ii IV V I'.split(' '),
  'Bebop',
  ' and ',
]

const beginsWith = (drill: string): Screen[] =>
  EVERY.filter((name) => name.startsWith(drill))

/** Opens each of these on a page of its own. */
const openEach = (...screens: (() => unknown)[]): void => {
  for (const screen of screens) {
    clearAway()
    screen()
  }
}

const example = (shell: HTMLElement): HTMLElement => {
  setupSays(shell)
  return shell
}
const answered = (shell: HTMLElement, button: string): HTMLElement => {
  shell.querySelector<HTMLElement>(button)?.click()
  return shell
}

/** What the screens leave out: a drill as its example plays, in a setup of
 *  its own, and what it says of an answer. */
const SAID: Record<string, () => HTMLElement> = {
  'an arpeggio down': () => example(arpeggio('augmented', 'down')),
  'a scale down': () => example(scale('pentatonic-minor', 'down')),
  'chords turned over': () => example(chordSet(2, 1)),
  'a few chords': () => example(chordsAsked(['major', 'maj7', 'dom7'])),
  'a few triads': () => example(chordsAsked(['minor', 'augmented'])),
  'the intervals of every run': () => example(open('intervals')),
  'two intervals': () => example(intervalsAsked([5, 7])),
  'a phrase': () => example(open('phrases')),
  'a line in a key of its own': () =>
    example(inKey('G', 'custom:Bebop:C,D,E,F,G,A,Bb,B')),
  'a line in a scale with no name': () => example(inKey('G', 'custom::C,D,E')),
  'the key and its flats': () => example(inKey('Eb', 'harmonic-minor')),
  'a staff past its lines': () => staffAsked(2, 8),
  'a cadence at each level': () => example(cadencesAsked(10)),
  'a note read right': () => answered(noteUp('bass', -3), '[data-letter="D"]'),
  'a note read wrong': () => answered(noteUp('bass', -3), '[data-letter="E"]'),
  'a cadence named right': () =>
    answered(cadenceUp(CADENCES[4]), '[data-cadence="plagal"]'),
  'a cadence named wrong': () =>
    answered(cadenceUp(CADENCES[5]), '[data-cadence="perfect"]'),
}

const WAYS = ['up', 'down'] as const
/** A line from eight ledger lines under the treble staff to eight over it. */
const FAR = [2, 3, 4, 5, 6, 7].flatMap((octave) =>
  'CDEFGAB'.split('').map((letter) => `${letter}${octave}`),
)

/** Every choice that has words of its own, by the module they are in. */
const CHOICES: Record<string, () => void> = {
  'i18n:drill-words': () =>
    openEach(
      ...['arpeggios', 'scales', 'intervals'].flatMap((drill) =>
        beginsWith(drill).map((name) => SCREENS[name]),
      ),
      () => arpeggio('major', 'down'),
    ),
  'i18n:arpeggio-jumper': () =>
    openEach(
      ...beginsWith('arpeggios').map((name) => SCREENS[name]),
      ...(['major', 'minor', 'diminished', 'augmented'] as const).flatMap(
        (chord) => WAYS.map((way) => () => setupSays(arpeggio(chord, way))),
      ),
    ),
  'i18n:chord-stacker': () => {
    const nine =
      'major minor diminished augmented maj7 min7 dom7 dim7 maj6'.split(' ')
    openEach(
      ...beginsWith('chords').map((name) => SCREENS[name]),
      ...[0, 1, 2].map((set) => () => chordSet(set, 1)),
      // Each alone begins the list, and each after the major follows it.
      ...nine.flatMap((chord) => [
        () => setupSays(chordsAsked([chord])),
        () => chordsAsked(['major', chord, 'min7']),
        () => chordsAsked(['major', chord]),
      ]),
      () => chordsAsked(['major', 'minor', 'min7', 'dom7']),
      ...nine.map((_, i) => () => chordName(i, i % 4)),
    )
  },
  'i18n:interval-trainer': () =>
    openEach(
      ...beginsWith('intervals').map((name) => SCREENS[name]),
      ...Array.from({ length: 13 }, (_, span) => () => missed(span)),
      () => setupSays(open('intervals')),
    ),
  'i18n:scale-runner': () =>
    openEach(
      ...beginsWith('scales').map((name) => SCREENS[name]),
      ...'major minor harmonic-minor melodic-minor pentatonic pentatonic-minor chromatic'
        .split(' ')
        .flatMap((name) =>
          WAYS.map((way) => () => setupSays(scale(name, way))),
        ),
    ),
  'i18n:call-response': () =>
    openEach(
      ...beginsWith('phrases').map((name) => SCREENS[name]),
      SAID['a phrase'],
    ),
  'i18n:mirror-melody': () =>
    openEach(...beginsWith('a melody').map((name) => SCREENS[name])),
  'i18n:name-the-cadence': () =>
    openEach(
      ...beginsWith('cadences').map((name) => SCREENS[name]),
      SAID['a cadence at each level'],
      ...CADENCES.flatMap((cadence) =>
        [true, false].map((right) => () => cadenceNamed(cadence, right)),
      ),
    ),
  'i18n:note-reading': () =>
    openEach(
      ...beginsWith('a note to read').map((name) => SCREENS[name]),
      ...[5, 6, 8].map((level, clef) => () => staffAsked(clef, level)),
      ...[true, false].map((right) => () => noteNamed('treble', 2, right)),
    ),
  'i18n:staff-words': () =>
    openEach(
      SCREENS['a note to read, before a run'],
      () => noteUp('treble', 2),
      () => noteUp('bass', 2),
      () => placesOf(0, FAR),
      ...'C# F# B E A D G C F Bb Eb Ab Db Gb Cb'
        .split(' ')
        .map((key) => () => inKey(key, 'major')),
      () => inKey('G#', 'harmonic-minor', ['A4', 'G4', 'F#4']),
      () => inKey('Ab', 'phrygian', ['A4', 'D4', 'Bb4']),
    ),
  'i18n:sight-singing': () =>
    openEach(
      ...beginsWith('a line').map((name) => SCREENS[name]),
      () => placesOf(1, ['C3', 'E3']),
      ...'major minor harmonic-minor melodic-minor pentatonic pentatonic-minor blues chromatic dorian phrygian lydian mixolydian locrian custom:Bebop:C,D custom::C,D'
        .split(' ')
        .map((name) => () => setupSays(inKey('G', name))),
    ),
}

beforeEach(() => {
  clearAway()
  setAppLocale('en')
})
afterEach(clearAway)

describe('the drills of notes, scales and chords, in the pseudo-language', () => {
  it.each(EVERY)('turns %s', (name) => {
    const [before, after, plain] = turned(SCREENS[name](), AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(Object.keys(SAID))('turns %s', (name) => {
    const [before, after, plain] = turned(SAID[name](), AS_GIVEN)
    expect(before).toBeGreaterThan(0)
    expect(after).toBe(before)
    expect(plain).toEqual([])
  })

  it.each(Object.keys(CHOICES))(
    'has no message in %s that no screen shows',
    (id) => {
      forgetAsked()
      CHOICES[id]()
      expect(neverAsked(id)).toEqual([])
    },
    30_000,
  )
})
