// ============================================================
// The drills of notes, scales and chords, in English
// ============================================================
//
// Every screen of note-drills.fixture.tsx, word for word: what it shows and
// what it says to a screen reader. What each drill says of itself in every
// setup it has is in note-drills-setups.test.tsx.
//
// Written before the English moved into messages, and left as it was by the
// move.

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

import { saidIn } from '@/tests/helpers/said-in'
import type { Screen } from './note-drills.fixture'
import { clearAway, SCREENS } from './note-drills.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** The head of the frame: the drill's name, its level and the score. */
const head = (title: string, score: string): string[] => [
  '← Back',
  'name: What is this exercise?',
  `tip: ${title}`,
  title,
  'tip: Adaptive difficulty level (1-10). It adjusts to your recent scores.',
  'Lv 5',
  score,
  'picture: ',
]
const waiting = (title: string): string[] => head(title, '\u2014')
const running = (title: string): string[] => head(title, '0%')

/** The frame's own buttons over the tracker and at the foot of a run. */
const TRACKER = ['name: Hide pitch tracker', 'tip: Hide pitch tracker']
const STOP = ['name: Stop', 'tip: Stop']

const SAID: Record<Screen, string[]> = {
  // Arpeggio Jumper.
  'arpeggios, before a run': [
    ...waiting('Arpeggio Jumper'),
    'Sing chord tones one at a time. Master the leaps between root, third, fifth, and octave.',
    '4 notes · major · up · note by note',
    'Root Note',
    'Chord',
    'Major',
    'Minor',
    'Diminished',
    'Augmented',
    'Direction',
    'Ascending',
    'Descending',
    'name: Interaction mode',
    'tip: One note plays, you sing it back, then the next',
    'Note by note',
    'tip: The whole arpeggio plays first, then you repeat it from memory',
    'Echo the phrase',
    'Start',
    'Hear it first',
  ],
  'arpeggios, before a run from memory': [
    'Hear the whole arpeggio, then sing it back from memory. It trains your inner ear, not just your pitch.',
    '4 notes · major · up · echo the phrase',
  ],
  'arpeggios, a run': [
    ...running('Arpeggio Jumper'),
    ' Listen to the note...',
    ...TRACKER,
    ...STOP,
  ],
  'arpeggios, between two notes': ['...'],
  'arpeggios, a note to sing': [' Sing it back!', 'E3'],
  'arpeggios, the whole of one plays': [' Listen to the whole arpeggio...'],
  'arpeggios, the whole of one to sing': [' Now sing it all back!', 'E3'],
  'arpeggios, a run that is over': ['Best note: 96% · Landed: 3 of 4'],
  'arpeggios, a run with two notes not sung': [
    'Best note: 96% · Landed: 1 of 4 · Not sung: 2',
  ],
  'arpeggios, a run sung an octave up': [
    'Best note: 96% · Landed: 3 of 4Scored an octave above the guide tone.',
  ],
  'arpeggios, a run sung an octave down': [
    'Best note: 96% · Landed: 3 of 4Scored an octave below the guide tone.',
  ],
  'arpeggios, a run nobody was heard in': [
    "We didn't hear any singing, so this run was not scored. Check the microphone, then try again.",
    'Sing chord tones one at a time. Master the leaps between root, third, fifth, and octave.',
    '4 notes · major · up · note by note',
  ],
  'arpeggios, a run stopped early': [
    'You stopped before the end, so this run was not scored.',
    'Sing chord tones one at a time. Master the leaps between root, third, fifth, and octave.',
    '4 notes · major · up · note by note',
  ],

  // Chord Stacker.
  'chords, before a run': [
    ...waiting('Chord Stacker'),
    'Hear a chord one note at a time, from the bottom note up, then sing each note back on its own.',
    '5 chords · Seventh chords · Root position',
    'Root Note',
    'name: Chords',
    'Chords',
    'Triads',
    'Sevenths',
    'Both',
    'name: Inversions',
    'Inversions',
    'Off',
    'On',
    'Start',
    'Hear it first',
  ],
  'chords, a run': [
    ...running('Chord Stacker'),
    ' Listen: C# minor seventh',
    ...TRACKER,
    'C# minor seventh',
    ...STOP,
  ],
  'chords, a note to sing': [' Sing note 2 of 4: F3'],
  'chords, after the first': ['Last chord: 88%'],
  'chords, a run that is over': [
    'Seventh chords · Root positionAvg Accuracy: 81% · Best Chord: 95% · Rounds: 5',
  ],
  'chords, a run of triads turned over': [
    'Triads · With inversionsAvg Accuracy: 81% · Best Chord: 95% · Rounds: 5',
  ],
  'chords, a run that says no chords': [
    'Avg Accuracy: 81% · Best Chord: 95% · Rounds: 5',
  ],

  // Interval Trainer.
  'intervals, before a run': [
    ...waiting('Interval Trainer'),
    'Hear two notes, then sing them back. Train your ear to recognize intervals.',
    '6 rounds · Major 2nd through Octave',
    'Starting Note',
    'Start',
    'Hear it first',
  ],
  'intervals, a run': [
    ...running('Interval Trainer'),
    ' Listen: note 1 of 2...',
    'E3',
    ...TRACKER,
    ...STOP,
  ],
  'intervals, between two notes': ['...'],
  'intervals, a note to sing': [' Sing note 2 of 2', 'B3'],
  'intervals, after the first': ['Last round: 77%'],
  'intervals, a run that is over': [
    'Avg Accuracy: 74% · Best Round: 92% · Rounds: 6',
  ],

  // Scale Runner.
  'scales, before a run': [
    ...waiting('Scale Runner'),
    'Sing each note of the scale in tune. Build your scale fluency note by note.',
    '8 notes · Major · up',
    'Starting Note',
    'Scale',
    'Major',
    'Minor',
    'Harmonic Minor',
    'Melodic Minor',
    'Pentatonic',
    'Minor Pentatonic',
    'Chromatic',
    'Direction',
    'Ascending',
    'Descending',
    'Start',
    'Hear it first',
  ],
  'scales, a run': [
    ...running('Scale Runner'),
    ' Listen to the note...',
    ...TRACKER,
    ...STOP,
  ],
  'scales, between two notes': ['...'],
  'scales, a note to sing': [' Sing it back!', 'F#3'],
  'scales, after the first': ['Last note: 64%'],
  'scales, a run that is over': [
    'Avg Accuracy: 68% · Best Note: 91% · Notes: 8',
  ],

  // Sight-Singing.
  'a line, before a run': [
    ...waiting('Sight-Singing'),
    'Read the line, then sing it note by note: hold each note to light the next. Any octave counts.',
    '3 notes · C major',
    'The line · in C major',
    '3 notes',
    'name: Treble staff in C major, no key signature. 3 notes: C, E, G.',
    'C',
    'E',
    'G',
    'name: Clef',
    'Clef',
    'Treble',
    'Bass',
    'name: Names',
    'Names',
    'Letters',
    'Do re mi',
    'Off',
    'Start',
    'Hear it first',
  ],
  'a line, before the next run': [
    'Next line · in C major',
    '6 notes',
    'name: Treble staff in C major, no key signature. 6 notes: B, F, B, G, E, F.',
    'B',
    'F',
    'B',
    'G',
    'E',
    'F',
    'name: Clef',
    'Clef',
    'Treble',
    'Bass',
    'name: Names',
    'Names',
    'Letters',
    'Do re mi',
    'Off',
  ],
  'a line, a run': [
    ...running('Sight-Singing'),
    'Note 1 of 3: read it, then sing.',
    ...TRACKER,
    'in C major',
    'Any octave',
    'name: Treble staff in C major, no key signature. 3 notes: C, E, G.',
    'C',
    'E',
    'G',
    'Hold C to continue',
    ...STOP,
  ],
  'a line, a note that is held': ['Note 3 of 3: hold it.'],
  'a line, named by letters': [
    'in A major',
    'Any octave',
    'name: Treble staff in A major, key signature: three sharps, F sharp, C sharp and G sharp. 3 notes: A, G sharp, E.',
    'A',
    'G♯',
    'E',
    'Hold G♯ to continue',
  ],
  'a line, named by syllables': [
    'in A major',
    'Any octave',
    'name: Treble staff in A major, key signature: three sharps, F sharp, C sharp and G sharp. 3 notes: do, ti, so.',
    'do',
    'ti',
    'so',
    'Hold ti to continue',
  ],
  'a line, with no names': [
    'in A major',
    'Any octave',
    'name: Treble staff in A major, key signature: three sharps, F sharp, C sharp and G sharp. 3 notes: the second space, the second line, the top space.',
    'Hold the lit note to continue',
  ],
  'a line of a Legend': ['name: Stop & Score', 'tip: Stop & Score'],
  'a line, a run that is over': [
    '4 of 6 notes sung · 70% on those · Best: 93%',
  ],

  // Read the Note.
  'a note to read, before a run': [
    ...waiting('Read the Note'),
    'A note appears on the staff. Name it by its letter. Nothing listens here: you read, and tap.',
    '10 notes · Treble staff · lines and spaces',
    'name: Clef',
    'Clef',
    'Treble',
    'Bass',
    'Both',
    'name: Answer with',
    'Answer with',
    'Letters',
    'Piano keys',
    'Start',
  ],
  'a note to read, a run': [
    ...running('Read the Note'),
    'Which note is this?',
    'name: Treble staff. A note: the second line.',
    'name: Name the note',
    'name: C',
    'C',
    'name: D',
    'D',
    'name: E',
    'E',
    'name: F',
    'F',
    'name: G',
    'G',
    'name: A',
    'A',
    'name: B',
    'B',
    ...STOP,
  ],
  'a note to read, a run that is over': ['Read right: 1 of 1 · 1.3 s a note'],
  'a note to read, a run with no answer': ['Read right: 0 of 0'],

  // Name the Cadence.
  'cadences, before a run': [
    ...waiting('Name the Cadence'),
    "A phrase ends on two chords: its cadence. Hear the key's own chord, then the ending, and name it. Nothing listens here.",
    '8 cadences · Perfect, Imperfect and Plagal',
    'I',
    'home',
    '?',
    'the ending',
    '→',
    '?',
    'the ending',
    "A round is three chords: the key's own, then the two of an ending.",
    'Start',
    'Hear it first',
  ],
  'cadences, before a run, once the example was heard': [
    'I',
    'home',
    'V',
    'the ending',
    '→',
    'I',
    'the ending',
    'V to I: a perfect cadence.',
  ],
  'cadences, a run': [
    ...running('Name the Cadence'),
    'Listen.',
    'I',
    'home',
    '?',
    'the ending',
    '→',
    '?',
    'the ending',
    'name: Name the cadence',
    'Perfect',
    'Imperfect',
    'Plagal',
    'Interrupted',
    'Hear it again',
    ...STOP,
  ],
  'cadences, one that was heard': [
    ...running('Name the Cadence'),
    'How does it end?',
    'I',
    'home',
    '?',
    'the ending',
    '→',
    '?',
    'the ending',
    'name: Name the cadence',
    'Perfect',
    'Imperfect',
    'Plagal',
    'Interrupted',
    'Hear it again',
    ...STOP,
  ],
  'cadences, a run that is over': ['Named right: 1 of 1'],

  // Call & Response.
  'phrases, before a run': [
    ...waiting('Call & Response'),
    'Listen to a short melodic phrase, then sing it back exactly. Train your ear and memory together.',
    '5 rounds · 3-4 note phrases · Key: E3',
    'Key',
    'Start',
    'Hear it first',
  ],
  'phrases, a run': [
    ...running('Call & Response'),
    ' Listen to the phrase... (3 notes)',
    ...TRACKER,
    ...STOP,
  ],
  'phrases, one of four notes': [' Listen to the phrase... (4 notes)'],
  'phrases, one to sing': [' Sing it back!'],
  'phrases, after the first': ['Last phrase: 59%'],
  'phrases, a run that is over': [
    'Avg Accuracy: 74% · Best Round: 92% · Rounds: 6',
  ],

  // Mirror the Melody.
  'a melody to mirror, before a run': [
    ...waiting('Mirror the Melody'),
    'Listen to each note played, then sing it back. Match pitch and timing.',
    'Root Note',
    'Start',
  ],
  'a melody to mirror, a run': [
    ...running('Mirror the Melody'),
    ' Listen...',
    ...TRACKER,
    ...STOP,
  ],
  'a melody to mirror, between two notes': ['...'],
  'a melody to mirror, a note to sing': [' Your turn!', 'E3'],
  'a melody to mirror, after the first note': ['Last note: 83%'],
  'a melody to mirror, a run that is over': [
    'Avg Accuracy: 68% · Best: 91% · Notes: 8',
  ],
}

describe('a drill of notes, scales or chords, in English', () => {
  it.each(Object.entries(SAID) as [Screen, string[]][])(
    'shows %s as it was written',
    (name, said) => {
      expect(saidIn(SCREENS[name]())).toEqual(said)
    },
  )
})
