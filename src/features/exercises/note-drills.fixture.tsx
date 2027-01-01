// ============================================================
// The drills of notes, scales and chords, screen by screen
// ============================================================
//
// Arpeggio Jumper, Chord Stacker, Interval Trainer, Scale Runner,
// Sight-Singing, Read the Note, Name the Cadence, Call & Response and Mirror
// Melody: the real drills in the real frame, before a run, at each point of
// one and after it. The English pins and the pseudo-language walk read the
// same screens.
//
// A test that uses this mocks Merc's gate, the analytics and the tracker's
// canvas; the base exercise and the note dial, for what
// src/tests/helpers/exercise-run.tsx has in their place; and the filing of a
// result, which would go on after the test.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import type { ExerciseConfig, ExerciseType, } from '@/lib/domain/exercise-contracts'
import { setExerciseLaunchOverride } from '@/lib/domain/exercise-launch'
import { clearActiveWeeklyAttempt, setActiveWeeklyAttempt, } from '@/lib/domain/weekly-attempt-context'
import { setKeyName, setScaleType } from '@/stores/app-store'
import { setVocalRangePreset } from '@/stores/settings-store'
import { notBegun, over, underWay } from '@/tests/helpers/exercise-run'
import { seeded } from '@/tests/helpers/seeded'
import ArpeggioJumperExercise from './arpeggio-jumper/ArpeggioJumperExercise'
import { planCadences } from './cadence/cadence-rounds'
import NameTheCadenceExercise from './cadence/NameTheCadenceExercise'
import { CHORD_MS, GAP_MS } from './cadence/use-cadence-controller'
import CallResponseExercise from './call-response/CallResponseExercise'
import ChordStackerExercise from './chord-stacker/ChordStackerExercise'
import IntervalTrainerExercise from './interval-trainer/IntervalTrainerExercise'
import MirrorMelodyExercise from './mirror-melody/MirrorMelodyExercise'
import { planRounds } from './note-reading/note-reading-rounds'
import NoteReadingExercise from './note-reading/NoteReadingExercise'
import ScaleRunnerExercise from './scale-runner/ScaleRunnerExercise'
import SightSingingExercise from './sight-singing/SightSingingExercise'
import { EXERCISE_ARPEGGIO_JUMPER, EXERCISE_CADENCE, EXERCISE_CALL_RESPONSE, EXERCISE_CHORD_STACKER, EXERCISE_INTERVAL_TRAINER, EXERCISE_MIRROR_MELODY, EXERCISE_NOTE_READING, EXERCISE_SCALE_RUNNER, EXERCISE_SIGHT_SINGING, } from './types'

const nothing = (): void => undefined
const quiet = async (): Promise<void> => await Promise.resolve()

/** What the app hands a drill: an engine that makes no sound. */
const given = {
  audioEngine: {
    playTone: quiet,
    playNote: quiet,
    playChord: quiet,
    stopTone: nothing,
  } as never,
  practiceEngine: {} as never,
  onBack: nothing,
}

const DRILLS = {
  arpeggios: [
    EXERCISE_ARPEGGIO_JUMPER,
    () => <ArpeggioJumperExercise {...given} />,
  ],
  chords: [EXERCISE_CHORD_STACKER, () => <ChordStackerExercise {...given} />],
  intervals: [
    EXERCISE_INTERVAL_TRAINER,
    () => <IntervalTrainerExercise {...given} />,
  ],
  scales: [EXERCISE_SCALE_RUNNER, () => <ScaleRunnerExercise {...given} />],
  sight: [EXERCISE_SIGHT_SINGING, () => <SightSingingExercise {...given} />],
  reading: [EXERCISE_NOTE_READING, () => <NoteReadingExercise {...given} />],
  cadences: [EXERCISE_CADENCE, () => <NameTheCadenceExercise {...given} />],
  phrases: [EXERCISE_CALL_RESPONSE, () => <CallResponseExercise {...given} />],
  mirror: [EXERCISE_MIRROR_MELODY, () => <MirrorMelodyExercise {...given} />],
} satisfies Record<string, [ExerciseType, () => JSX.Element]>

type Drill = keyof typeof DRILLS

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  // jsdom draws no canvas, and says so at length each time it is asked.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
  notBegun()
  clearActiveWeeklyAttempt()
  localStorage.clear()
  setVocalRangePreset('tenor')
  setKeyName('C')
  setScaleType('major')
}

export const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/** What a launch may ask of a drill. */
type Launch = Omit<ExerciseConfig, 'type'>

/** A drill as it opens, from its card or from a launch that asks for more. */
export function open(drill: Drill, launch?: Launch): HTMLElement {
  const [type, draw] = DRILLS[drill]
  if (launch !== undefined) setExerciseLaunchOverride(type, { type, ...launch })
  // The same dice every time, and no readout that a development build adds.
  vi.spyOn(Math, 'random').mockImplementation(seeded(11))
  vi.stubEnv('DEV', false)
  return find(render(draw).container, '.exercise-runner')
}

// ── Before a run ──

const choose = (shell: HTMLElement, list: number, value: string): void => {
  const select = shell.querySelectorAll('select')[list]
  if (select === undefined) throw new Error(`no list ${list}`)
  fireEvent.change(select, { target: { value } })
}

/** Taps a chip of a picker, both counted from 0. */
export const tap = (shell: HTMLElement, picker: number, chip: number): void => {
  const pickers = shell.querySelectorAll('.exercise-idle-setup [role="group"]')
  const found = pickers[picker]?.querySelectorAll('button')[chip]
  if (found === undefined) throw new Error(`no chip ${picker}, ${chip}`)
  fireEvent.click(found)
}

/** The facts of a setup under the brief, and what Merc says of its example. */
export function setupSays(shell: HTMLElement): string[] {
  const facts = find(shell, '.idle-hint').textContent ?? ''
  const example = shell.querySelector('.exercise-demo-btn')
  if (example === null) return [facts]
  fireEvent.click(example)
  return [facts, find(shell, '.exercise-stage-demo-line').textContent ?? '']
}

type Way = 'up' | 'down'

export const arpeggio = (
  chord: 'major' | 'minor' | 'diminished' | 'augmented',
  way: Way,
): HTMLElement => {
  const shell = open('arpeggios')
  choose(shell, 0, chord)
  choose(shell, 1, way)
  return shell
}

export const scale = (name: string, way: Way): HTMLElement => {
  const shell = open('scales', { scale: name })
  choose(shell, 1, way)
  return shell
}

/** Chord Stacker's own sets, by their chips. */
export const chordSet = (set: number, inversions: number): HTMLElement => {
  const shell = open('chords')
  tap(shell, 0, set)
  tap(shell, 1, inversions)
  return shell
}

/** Chord Stacker on the chords a lesson asks for. */
export const chordsAsked = (chords: string[]): HTMLElement =>
  open('chords', { chords })

/** What the card says of a run on these, by their places in the drill's own
 *  table of chords, as its metrics keep them. */
export const chordsSung = (...places: number[]): string => {
  const chordMask = places.reduce((mask, place) => mask | (1 << place), 0)
  const card = after('chords', { ...CHORD_RUN, chordMask, inversions: 0 })
  return card.querySelector('span')?.textContent ?? ''
}

/** Interval Trainer on the intervals a lesson asks for, in semitones. */
export const intervalsAsked = (intervals: number[]): HTMLElement =>
  open('intervals', { intervals })

/** Call & Response at a level. */
export const phrasesAsked = (difficulty: number): HTMLElement =>
  open('phrases', { difficulty })

/** Read the Note at a level, with the clef of that chip. */
export const staffAsked = (clef: number, difficulty: number): HTMLElement => {
  const shell = open('reading', { difficulty })
  tap(shell, 0, clef)
  return shell
}

/** Name the Cadence at a level. */
export const cadencesAsked = (difficulty: number): HTMLElement =>
  open('cadences', { difficulty })

/** The line Sight-Singing opens on, where its notes are not the point. */
const KEY_LINE = ['C4', 'E4', 'G4']

/** Sight-Singing in a key, with its scale as the Singing tab names it. */
export const inKey = (
  key: string,
  scaleName: string,
  targetNotes = KEY_LINE,
): HTMLElement => open('sight', { targetNotes, key, scale: scaleName })

/** A line of these notes in a clef of its own, with no names on them: each
 *  is told by its place. */
export const placesOf = (clef: 0 | 1, targetNotes: string[]): HTMLElement => {
  const shell = open('sight', { targetNotes, key: 'C' })
  tap(shell, 0, clef)
  tap(shell, 1, 2)
  return shell
}

/** What a screen reader is told of Sight-Singing's staff. */
export const staffSays = (shell: HTMLElement): string =>
  find(shell, '[data-testid="sight-staff"]').getAttribute('aria-label') ?? ''

/** What it is told of the one note of Read the Note. */
export const noteSays = (shell: HTMLElement): string =>
  find(shell, '[data-testid="note-staff"]').getAttribute('aria-label') ?? ''

// ── A run ──

/** A drill with a run at the point that `metrics` say. */
const during = (
  drill: Drill,
  metrics: Readonly<Record<string, number>>,
  launch?: Launch,
): HTMLElement => {
  const shell = open(drill, launch)
  underWay(metrics)
  return shell
}

/** Merc's line in it. */
export const lineAt = (...at: Parameters<typeof during>): HTMLElement =>
  find(during(...at), '.exercise-active-phase')

/** What a round of Chord Stacker on D is called: by its chord's place in the
 *  drill's own table, in a position or, at -1, in none. */
export const chordName = (chord: number, position: number): string => {
  const shell = during('chords', {
    phase: 1,
    chordIndex: chord,
    chordPosition: position,
    rootMidi: 50,
  })
  return find(shell, '[data-testid="chord-stacker-chord"]').textContent ?? ''
}

/** What Interval Trainer answers after a miss: a pair up from E3. */
export const missed = (semitones: number): string =>
  lineAt('intervals', { phase: 3, answerLow: 52, answerHigh: 52 + semitones })
    .textContent ?? ''

// ── The two that ask ──

/** The first seed whose run opens as a screen wants it. */
function seedOf(wanted: (random: () => number) => boolean): number {
  for (let seed = 1; seed < 3000; seed++) if (wanted(seeded(seed))) return seed
  throw new Error('no run opens like this')
}

const begin = (shell: HTMLElement, seed: number): void => {
  vi.spyOn(Math, 'random').mockImplementation(seeded(seed))
  fireEvent.click(find(shell, '.exercise-idle-start'))
}

type Clef = 'treble' | 'bass'

/** Read the Note with a note up, at a place counted up from the staff's
 *  bottom line: from two ledger lines below it to two above. */
export function noteUp(clef: Clef, place: number): HTMLElement {
  vi.useFakeTimers()
  const plan = { clef, difficulty: 10 }
  const seed = seedOf(
    (random) => planRounds({ ...plan, random })[0]?.place === place,
  )
  const shell = open('reading', { difficulty: 10 })
  tap(shell, 0, clef === 'treble' ? 0 : 1)
  begin(shell, seed)
  return shell
}

/** What Merc says of an answer to it: the letter, or another one. */
export function noteNamed(clef: Clef, place: number, right: boolean): string {
  const shell = noteUp(clef, place)
  // Its letter is what is left of its name, C to B from middle C up.
  const fromC = place + (clef === 'treble' ? 2 : 4)
  const letter = 'CDEFGAB'[(fromC + 14) % 7] ?? ''
  const given = right ? letter : letter === 'C' ? 'D' : 'C'
  fireEvent.click(find(shell, `[data-letter="${given}"]`))
  return find(shell, '.exercise-active-phase').textContent ?? ''
}

/** Every cadence Name the Cadence plays: its name, and its two chords by
 *  their degrees in the key. */
export const CADENCES = [
  ['perfect', 5, 1],
  ['imperfect', 1, 5],
  ['imperfect', 4, 5],
  ['imperfect', 2, 5],
  ['plagal', 4, 1],
  ['interrupted', 5, 6],
] as const

/** Name the Cadence with this one up, heard to its end or not yet. */
export function cadenceUp(
  [type, first, last]: (typeof CADENCES)[number],
  heard = true,
): HTMLElement {
  vi.useFakeTimers()
  const seed = seedOf((random) => {
    const round = planCadences({ difficulty: 7, random })[0]
    return (
      round?.type === type &&
      round.degrees[0] === first &&
      round.degrees[1] === last
    )
  })
  const shell = open('cadences', { difficulty: 7 })
  begin(shell, seed)
  if (heard) vi.advanceTimersByTime(2 * (CHORD_MS + GAP_MS))
  return shell
}

/** What Merc says of an answer to it: its name, or another one. */
export function cadenceNamed(
  cadence: (typeof CADENCES)[number],
  right: boolean,
): string {
  const shell = cadenceUp(cadence)
  const other = cadence[0] === 'perfect' ? 'plagal' : 'perfect'
  const answer = right ? cadence[0] : other
  fireEvent.click(find(shell, `[data-cadence="${answer}"]`))
  return find(shell, '.exercise-active-phase').textContent ?? ''
}

// ── After a run ──

/** The drill's line on the card a run ends in. */
const after = (
  drill: Drill,
  metrics: Readonly<Record<string, number>>,
): HTMLElement => {
  const shell = open(drill)
  over(DRILLS[drill][0], metrics)
  return find(shell, '.exercise-result-summary')
}

const stopped = (shell: HTMLElement): HTMLElement => {
  fireEvent.click(find(shell, '.exercise-btn-stop'))
  return find(shell, '.exercise-result-summary')
}

/** That line of Read the Note or of Name the Cadence, after one answer that
 *  was wrong. */
export function afterOneMiss(drill: 'reading' | 'cadences'): string {
  const shell =
    drill === 'reading' ? noteUp('treble', 2) : cadenceUp(CADENCES[0])
  const wrong =
    drill === 'reading' ? '[data-letter="C"]' : '[data-cadence="plagal"]'
  fireEvent.click(find(shell, wrong))
  return stopped(shell).textContent ?? ''
}

const ARPEGGIO_RUN = {
  bestNote: 96,
  notesHit: 3,
  notesSung: 4,
  notesTotal: 4,
}

const CHORD_RUN = { avgAccuracy: 81, bestRound: 95, roundsCompleted: 5 }
const ROUNDS_RUN = { avgAccuracy: 74, bestRound: 92, roundsCompleted: 6 }
const NOTES_RUN = { avgAccuracy: 68, bestNote: 91, notesCompleted: 8 }

/** A line of Sight-Singing with its names as letters, syllables or none. */
const named = (chip: number): HTMLElement => {
  const shell = open('sight', { targetNotes: ['A4', 'G#4', 'E5'], key: 'A' })
  tap(shell, 1, chip)
  underWay({ noteIndex: 1 })
  return find(shell, '.exercise-active-content')
}

/** A Legend's line, sung in Sight-Singing: the run is scored as it ends. */
const legend = (): HTMLElement => {
  setActiveWeeklyAttempt({
    challengeId: 'legend',
    title: 'A Legend',
    exercise: EXERCISE_SIGHT_SINGING,
    targetScore: 80,
    ownerId: 'singer',
  })
  return find(
    during('sight', {}, { targetNotes: KEY_LINE }),
    '.exercise-btn-stop',
  )
}

export const SCREENS = {
  // Arpeggio Jumper.
  'arpeggios, before a run': () => open('arpeggios'),
  'arpeggios, before a run from memory': () => {
    const shell = open('arpeggios')
    tap(shell, 0, 1)
    return find(shell, '.exercise-idle-placeholder')
  },
  'arpeggios, a run': () => during('arpeggios', { phase: 1, currentMidi: 52 }),
  'arpeggios, between two notes': () => lineAt('arpeggios', { phase: 0 }),
  'arpeggios, a note to sing': () =>
    lineAt('arpeggios', { phase: 2, currentMidi: 52 }),
  'arpeggios, the whole of one plays': () =>
    lineAt('arpeggios', { phase: 1, echo: 1, currentMidi: 52 }),
  'arpeggios, the whole of one to sing': () =>
    lineAt('arpeggios', { phase: 2, echo: 1, currentMidi: 52 }),
  'arpeggios, a run that is over': () => after('arpeggios', ARPEGGIO_RUN),
  'arpeggios, a run with two notes not sung': () =>
    after('arpeggios', { ...ARPEGGIO_RUN, notesHit: 1, notesSung: 2 }),
  'arpeggios, a run sung an octave up': () =>
    after('arpeggios', { ...ARPEGGIO_RUN, octaveOffset: 1 }),
  'arpeggios, a run sung an octave down': () =>
    after('arpeggios', { ...ARPEGGIO_RUN, octaveOffset: -1 }),
  'arpeggios, a run nobody was heard in': () => {
    const shell = open('arpeggios')
    over(EXERCISE_ARPEGGIO_JUMPER, { notesSung: 0, notesTotal: 4 }, 0)
    return find(shell, '.exercise-idle-placeholder')
  },
  'arpeggios, a run stopped early': () => {
    const shell = open('arpeggios')
    over(EXERCISE_ARPEGGIO_JUMPER, { ...ARPEGGIO_RUN, stoppedEarly: 1 })
    return find(shell, '.exercise-idle-placeholder')
  },

  // Chord Stacker.
  'chords, before a run': () => open('chords'),
  'chords, a run': () =>
    during('chords', {
      phase: 1,
      chordIndex: 5,
      chordPosition: -1,
      rootMidi: 49,
    }),
  'chords, a note to sing': () =>
    lineAt('chords', {
      phase: 2,
      noteIndex: 1,
      chordLength: 4,
      currentMidi: 53,
    }),
  'chords, after the first': () =>
    find(
      during('chords', { phase: 1, roundsCompleted: 1, lastRoundScore: 88 }),
      '.mirror-melody-note-feedback',
    ),
  'chords, a run that is over': () =>
    after('chords', { ...CHORD_RUN, chordMask: 496, inversions: 0 }),
  'chords, a run of triads turned over': () =>
    after('chords', { ...CHORD_RUN, chordMask: 15, inversions: 1 }),
  'chords, a run that says no chords': () => after('chords', CHORD_RUN),

  // Interval Trainer.
  'intervals, before a run': () => open('intervals'),
  'intervals, a run': () =>
    during('intervals', { phase: 1, noteIndex: 0, currentMidi: 52 }),
  'intervals, between two notes': () => lineAt('intervals', { phase: 0 }),
  'intervals, a note to sing': () =>
    lineAt('intervals', { phase: 2, noteIndex: 1, currentMidi: 59 }),
  'intervals, after the first': () =>
    find(
      during('intervals', { phase: 1, roundsCompleted: 1, lastRoundScore: 77 }),
      '.mirror-melody-note-feedback',
    ),
  'intervals, a run that is over': () => after('intervals', ROUNDS_RUN),

  // Scale Runner.
  'scales, before a run': () => open('scales'),
  'scales, a run': () => during('scales', { phase: 1, currentMidi: 52 }),
  'scales, between two notes': () => lineAt('scales', { phase: 0 }),
  'scales, a note to sing': () =>
    lineAt('scales', { phase: 2, currentMidi: 54 }),
  'scales, after the first': () =>
    find(
      during('scales', { phase: 1, notesCompleted: 1, lastNoteScore: 64 }),
      '.mirror-melody-note-feedback',
    ),
  'scales, a run that is over': () => after('scales', NOTES_RUN),

  // Sight-Singing.
  'a line, before a run': () =>
    open('sight', { targetNotes: KEY_LINE, key: 'C' }),
  'a line, before the next run': () => {
    const shell = open('sight')
    over(EXERCISE_SIGHT_SINGING, {})
    return find(shell, '.exercise-idle-setup')
  },
  'a line, a run': () =>
    during('sight', {}, { targetNotes: KEY_LINE, key: 'C' }),
  'a line, a note that is held': () =>
    lineAt(
      'sight',
      { noteIndex: 2, holdPct: 40 },
      { targetNotes: KEY_LINE, key: 'C' },
    ),
  'a line, named by letters': () => named(0),
  'a line, named by syllables': () => named(1),
  'a line, with no names': () => named(2),
  'a line of a Legend': legend,
  'a line, a run that is over': () =>
    after('sight', {
      notesScored: 4,
      notesAttempted: 6,
      avgAccuracy: 70,
      bestNote: 93,
    }),

  // Read the Note.
  'a note to read, before a run': () => open('reading'),
  'a note to read, a run': () => noteUp('treble', 2),
  'a note to read, a run that is over': () => {
    const shell = noteUp('treble', 2)
    vi.advanceTimersByTime(1250)
    fireEvent.click(find(shell, '[data-letter="G"]'))
    return stopped(shell)
  },
  'a note to read, a run with no answer': () => stopped(noteUp('treble', 2)),

  // Name the Cadence.
  'cadences, before a run': () => open('cadences'),
  'cadences, before a run, once the example was heard': () => {
    vi.useFakeTimers()
    const shell = open('cadences')
    fireEvent.click(find(shell, '.exercise-demo-btn'))
    vi.advanceTimersByTime(2 * (CHORD_MS + GAP_MS))
    return find(shell, '.exercise-idle-setup')
  },
  'cadences, a run': () => cadenceUp(CADENCES[0], false),
  'cadences, one that was heard': () => cadenceUp(CADENCES[0]),
  'cadences, a run that is over': () => {
    const shell = cadenceUp(CADENCES[0])
    fireEvent.click(find(shell, '[data-cadence="perfect"]'))
    return stopped(shell)
  },

  // Call & Response.
  'phrases, before a run': () => open('phrases'),
  'phrases, a run': () => during('phrases', { phase: 1, phraseLength: 3 }),
  'phrases, one of four notes': () =>
    lineAt('phrases', { phase: 1, phraseLength: 4 }),
  'phrases, one to sing': () => lineAt('phrases', { phase: 2 }),
  'phrases, after the first': () =>
    find(
      during('phrases', { phase: 1, roundsCompleted: 1, lastRoundScore: 59 }),
      '.mirror-melody-note-feedback',
    ),
  'phrases, a run that is over': () => after('phrases', ROUNDS_RUN),

  // Mirror the Melody.
  'a melody to mirror, before a run': () => open('mirror'),
  'a melody to mirror, a run': () =>
    during('mirror', { phase: 1, currentMidi: 52 }),
  'a melody to mirror, between two notes': () => lineAt('mirror', { phase: 0 }),
  'a melody to mirror, a note to sing': () =>
    lineAt('mirror', { phase: 2, currentMidi: 52 }),
  'a melody to mirror, after the first note': () =>
    find(
      during('mirror', { phase: 1, notesCompleted: 1, lastNoteScore: 83 }),
      '.mirror-melody-note-feedback',
    ),
  'a melody to mirror, a run that is over': () => after('mirror', NOTES_RUN),
} satisfies Record<string, () => HTMLElement>

export type Screen = keyof typeof SCREENS
