// ============================================================
// The drills of notes, scales and chords, in every setup, in English
// ============================================================
//
// What a drill says of itself changes with what is picked, or with what a
// lesson asks it for: the facts under its brief, Merc's line for the example,
// a chord's or an interval's name, the key, the place of a note. Each is here
// for every setup there is, word for word.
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

import { plannedRounds } from './call-response/use-call-response-controller'
import { afterOneMiss, arpeggio, cadenceNamed, CADENCES, cadencesAsked, chordName, chordsAsked, chordSet, chordsSung, clearAway, inKey, intervalsAsked, missed, noteNamed, noteSays, noteUp, phrasesAsked, placesOf, scale, setupSays, staffAsked, staffSays, } from './note-drills.fixture'

beforeEach(clearAway)
afterEach(clearAway)

/** What each of these says, one after another, each on a page of its own. */
const each = <T,>(all: readonly T[], says: (one: T) => string): string[] =>
  all.map((one) => {
    clearAway()
    return says(one)
  })

describe('Arpeggio Jumper, in every setup', () => {
  it.each([
    ['major', 'Major'],
    ['minor', 'Minor'],
    ['diminished', 'Diminished'],
    ['augmented', 'Augmented'],
  ] as const)('says what it asks for: %s', (chord, name) => {
    expect(setupSays(arpeggio(chord, 'up'))).toEqual([
      `4 notes · ${chord} · up · note by note`,
      `Listen: the ${name} arpeggio, up from E3.`,
    ])
    clearAway()
    expect(setupSays(arpeggio(chord, 'down'))).toEqual([
      `4 notes · ${chord} · down · note by note`,
      `Listen: the ${name} arpeggio, down to E3.`,
    ])
  })
})

describe('Scale Runner, in every setup', () => {
  it.each([
    ['major', 'Major', 8],
    ['minor', 'Minor', 8],
    ['harmonic-minor', 'Harmonic Minor', 8],
    ['melodic-minor', 'Melodic Minor', 8],
    ['pentatonic', 'Pentatonic', 6],
    ['pentatonic-minor', 'Minor Pentatonic', 6],
    ['chromatic', 'Chromatic', 13],
  ] as const)('says what it asks for: %s', (id, name, notes) => {
    expect(setupSays(scale(id, 'up'))).toEqual([
      `${notes} notes · ${name} · up`,
      `Listen: the ${name} scale, up from E3.`,
    ])
    clearAway()
    expect(setupSays(scale(id, 'down'))).toEqual([
      `${notes} notes · ${name} · down`,
      `Listen: the ${name} scale, down to E3.`,
    ])
  })
})

describe('Chord Stacker, in every setup', () => {
  it('says which set a run deals from, turned over or not', () => {
    const facts = [0, 1, 2].flatMap((set) =>
      each([0, 1], (turned) => setupSays(chordSet(set, turned))[0] ?? ''),
    )
    expect(facts).toEqual([
      '5 chords · Triads · Root position',
      '5 chords · Triads · With inversions',
      '5 chords · Seventh chords · Root position',
      '5 chords · Seventh chords · With inversions',
      '5 chords · Triads and seventh chords · Root position',
      '5 chords · Triads and seventh chords · With inversions',
    ])
  })

  it.each([
    ['major', 'Major triads', 'a major'],
    ['minor', 'Minor triads', 'a minor'],
    ['diminished', 'Diminished triads', 'a diminished'],
    ['augmented', 'Augmented triads', 'an augmented'],
    ['maj7', 'Major seventh', 'a major seventh'],
    ['min7', 'Minor seventh', 'a minor seventh'],
    ['dom7', 'Dominant seventh', 'a dominant seventh'],
    ['dim7', 'Diminished seventh', 'a diminished seventh'],
    ['maj6', 'Major sixth', 'a major sixth'],
  ])('says what a lesson asks for: %s', (chord, words, one) => {
    expect(setupSays(chordsAsked([chord]))).toEqual([
      `5 chords · ${words} · Root position`,
      `Listen: ${one} chord, up from E3.`,
    ])
  })

  it.each([
    [['minor', 'major'], 'Major and minor triads'],
    [
      ['minor', 'diminished', 'augmented'],
      'Minor, diminished and augmented triads',
    ],
    [['major', 'dom7'], 'Major and dominant seventh'],
    [['major', 'maj7', 'dom7'], 'Major, major seventh and dominant seventh'],
    [['dim7', 'maj6'], 'Diminished seventh and major sixth'],
  ])('says what a lesson asks for: %s', (chords, words) => {
    expect(setupSays(chordsAsked(chords))[0]).toBe(
      `5 chords · ${words} · Root position`,
    )
  })

  it('says on the card which chords a run was on', () => {
    const runs = [[0], [3], [0, 1], [1, 2, 3], [0, 1, 2, 3], [4, 6], [0, 8]]
    expect(each(runs, (chords) => chordsSung(...chords))).toEqual([
      'Major triads · Root position',
      'Augmented triads · Root position',
      'Major and minor triads · Root position',
      'Minor, diminished and augmented triads · Root position',
      'Triads · Root position',
      'Major seventh and dominant seventh · Root position',
      'Major and major sixth · Root position',
    ])
  })

  it.each([
    [0, 'major', 3],
    [1, 'minor', 3],
    [2, 'diminished', 3],
    [3, 'augmented', 3],
    [4, 'major seventh', 4],
    [5, 'minor seventh', 4],
    [6, 'dominant seventh', 4],
    [7, 'diminished seventh', 4],
    [8, 'major sixth', 4],
  ])('names a round on chord %i: %s', (chord, quality, notes) => {
    const positions = [
      'root position',
      'first inversion',
      'second inversion',
      'third inversion',
    ].slice(0, notes)
    expect(chordName(chord, -1)).toBe(`D ${quality}`)
    expect(
      each([...positions.keys()], (position) => chordName(chord, position)),
    ).toEqual(positions.map((position) => `D ${quality}, ${position}`))
  })
})

describe('Interval Trainer, in every setup', () => {
  it.each([
    [1, 'a Minor 2nd', 'F3'],
    [2, 'a Major 2nd', 'F#3'],
    [3, 'a Minor 3rd', 'G3'],
    [4, 'a Major 3rd', 'G#3'],
    [5, 'a Perfect 4th', 'A3'],
    [6, 'a Tritone', 'A#3'],
    [7, 'a Perfect 5th', 'B3'],
    [8, 'a Minor 6th', 'C4'],
    [9, 'a Major 6th', 'C#4'],
    [10, 'a Minor 7th', 'D4'],
    [11, 'a Major 7th', 'D#4'],
    [12, 'an Octave', 'E4'],
  ])('names %i semitones up: %s', (semitones, one, top) => {
    expect(setupSays(intervalsAsked([semitones]))).toEqual([
      `6 rounds · ${one.replace(/^an? /u, '')}`,
      `Listen: E3, then ${top}. That is ${one}.`,
    ])
    clearAway()
    expect(missed(semitones)).toBe(` That was ${top}, ${one} above E3. Listen.`)
  })

  it('names the same note twice', () => {
    expect(missed(0)).toBe(' That was E3, a Unison above E3. Listen.')
  })

  it.each([
    [[7, 5], 'Perfect 4th and Perfect 5th'],
    [[12, 5, 7], 'Perfect 4th, Perfect 5th and Octave'],
    [[4, 3, 12, 7], 'Minor 3rd through Octave'],
    [[3, 4, 7, 5, 12], 'Minor 3rd through Octave'],
  ])('says what a lesson asks for: %s', (intervals, words) => {
    expect(setupSays(intervalsAsked(intervals))[0]).toBe(`6 rounds · ${words}`)
  })
})

describe('Call & Response, at every level', () => {
  it('promises the rounds that a run of that level has', () => {
    const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    expect(
      each(levels, (level) => setupSays(phrasesAsked(level))[0] ?? ''),
    ).toEqual(
      levels.map(
        (level) =>
          `${plannedRounds(level)} rounds · 3-4 note phrases · Key: E3`,
      ),
    )
    expect(levels.map(plannedRounds)).toEqual([3, 4, 4, 5, 5, 5, 6, 6, 7, 7])
  })
})

describe('Sight-Singing, in every key', () => {
  it.each([
    ['major', 'major', 'mi, so, mi'],
    ['minor', 'minor', 'me, so, me'],
    ['natural-minor', 'minor', 'me, so, me'],
    ['harmonic-minor', 'harmonic minor', 'me, so, me'],
    ['melodic-minor', 'melodic minor', 'me, so, me'],
    ['pentatonic', 'major pentatonic', 'mi, so, mi'],
    ['pentatonic-major', 'major pentatonic', 'mi, so, mi'],
    ['pentatonic-minor', 'minor pentatonic', 'me, so, me'],
    ['blues', 'blues', 'me, so, me'],
    ['chromatic', 'chromatic', 'mi, so, mi'],
    ['dorian', 'dorian', 'me, so, me'],
    ['phrygian', 'phrygian', 'me, so, me'],
    ['lydian', 'lydian', 'mi, so, mi'],
    ['mixolydian', 'mixolydian', 'mi, so, mi'],
    ['locrian', 'locrian', 'me, se, me'],
    ['custom:Bebop:C,D,E,F,G,A,Bb,B', 'Bebop', 'mi, so, mi'],
    ['custom::C,D,E', 'own scale', 'mi, so, mi'],
    ['a scale nobody has', 'major', 'mi, so, mi'],
  ])('names the key of %s', (id, words, triad) => {
    const shell = inKey('G', id)
    expect(shell.textContent).toContain(`The line · in G ${words}`)
    expect(staffSays(shell)).toContain(`Treble staff in G ${words}, `)
    expect(setupSays(shell)).toEqual([
      `3 notes · G ${words}`,
      `Listen: do, then do, ${triad}, do, in G ${words}.`,
    ])
  })

  it.each([
    [
      'Cb',
      'C♭ major, key signature: seven flats, B flat, E flat, A flat, D flat, G flat, C flat and F flat',
    ],
    [
      'Gb',
      'G♭ major, key signature: six flats, B flat, E flat, A flat, D flat, G flat and C flat',
    ],
    [
      'Db',
      'D♭ major, key signature: five flats, B flat, E flat, A flat, D flat and G flat',
    ],
    [
      'Ab',
      'A♭ major, key signature: four flats, B flat, E flat, A flat and D flat',
    ],
    ['Eb', 'E♭ major, key signature: three flats, B flat, E flat and A flat'],
    ['Bb', 'B♭ major, key signature: two flats, B flat and E flat'],
    ['F', 'F major, key signature: one flat, B flat'],
    ['C', 'C major, no key signature'],
    ['G', 'G major, key signature: one sharp, F sharp'],
    ['D', 'D major, key signature: two sharps, F sharp and C sharp'],
    ['A', 'A major, key signature: three sharps, F sharp, C sharp and G sharp'],
    [
      'E',
      'E major, key signature: four sharps, F sharp, C sharp, G sharp and D sharp',
    ],
    [
      'B',
      'B major, key signature: five sharps, F sharp, C sharp, G sharp, D sharp and A sharp',
    ],
    [
      'F#',
      'F♯ major, key signature: six sharps, F sharp, C sharp, G sharp, D sharp, A sharp and E sharp',
    ],
    [
      'C#',
      'C♯ major, key signature: seven sharps, F sharp, C sharp, G sharp, D sharp, A sharp, E sharp and B sharp',
    ],
  ])('reads out the signature of %s', (key, words) => {
    expect(staffSays(inKey(key, 'major'))).toContain(
      `Treble staff in ${words}. 3 notes: `,
    )
  })

  it.each([
    ['A', 'harmonic-minor', ['A4', 'G#4', 'E4'], 'A, G sharp, E'],
    ['G#', 'harmonic-minor', ['A4', 'G4', 'F#4'], 'A, F double sharp, F sharp'],
    ['Ab', 'phrygian', ['A4', 'D4', 'Bb4'], 'B double flat, D, B flat'],
  ])('reads out the signs of the notes: %s %s', (key, id, notes, words) => {
    expect(staffSays(inKey(key, id, notes))).toContain(`. 3 notes: ${words}.`)
  })

  it('reads out where each note is, with the names off', () => {
    expect(staffSays(placesOf(0, ['C4', 'E4', 'G5']))).toBe(
      'Treble staff in C major, no key signature. 3 notes: one ledger line below, the bottom line, just above the top line.',
    )
    clearAway()
    expect(staffSays(placesOf(1, ['C4', 'E4', 'G4']))).toBe(
      'Bass staff in C major, no key signature. 3 notes: the second space, the third space, the top space.',
    )
  })

  it('counts the lines of a note far past the staff', () => {
    const far = 'C2 D2 E2 F2 G2 A2 B2 C6 D6 E6 F6 G6 A6'.split(' ')
    expect(staffSays(placesOf(0, far)).split('13 notes: ')[1]).toBe(
      '8 ledger lines below, below 7 ledger lines, 7 ledger lines below, below six ledger lines, six ledger lines below, below five ledger lines, five ledger lines below, two ledger lines above, above two ledger lines, three ledger lines above, above three ledger lines, four ledger lines above, above four ledger lines.',
    )
  })
})

describe('Read the Note, in every setup', () => {
  it('says which staff it asks from, and how far past it', () => {
    const facts = [5, 6, 8].flatMap((level) =>
      each([0, 1, 2], (clef) => setupSays(staffAsked(clef, level))[0] ?? ''),
    )
    expect(facts).toEqual([
      '10 notes · Treble staff · lines and spaces',
      '10 notes · Bass staff · lines and spaces',
      '10 notes · Treble and bass staves · lines and spaces',
      '10 notes · Treble staff · up to one ledger line',
      '10 notes · Bass staff · up to one ledger line',
      '10 notes · Treble and bass staves · up to one ledger line',
      '10 notes · Treble staff · up to two ledger lines',
      '10 notes · Bass staff · up to two ledger lines',
      '10 notes · Treble and bass staves · up to two ledger lines',
    ])
  })

  it.each([
    [-4, 'two ledger lines below', 'A', 'C'],
    [-3, 'below one ledger line', 'B', 'D'],
    [-2, 'one ledger line below', 'C', 'E'],
    [-1, 'just below the bottom line', 'D', 'F'],
    [0, 'the bottom line', 'E', 'G'],
    [1, 'the bottom space', 'F', 'A'],
    [2, 'the second line', 'G', 'B'],
    [3, 'the second space', 'A', 'C'],
    [4, 'the middle line', 'B', 'D'],
    [5, 'the third space', 'C', 'E'],
    [6, 'the fourth line', 'D', 'F'],
    [7, 'the top space', 'E', 'G'],
    [8, 'the top line', 'F', 'A'],
    [9, 'just above the top line', 'G', 'B'],
    [10, 'one ledger line above', 'A', 'C'],
    [11, 'above one ledger line', 'B', 'D'],
    [12, 'two ledger lines above', 'C', 'E'],
  ])('says where a note at %i is: %s', (place, words, treble, bass) => {
    expect(noteSays(noteUp('treble', place))).toBe(
      `Treble staff. A note: ${words}.`,
    )
    clearAway()
    expect(noteNamed('treble', place, true)).toBe(`Yes, ${treble}.`)
    clearAway()
    expect(noteNamed('treble', place, false)).toBe(
      `That is ${treble}: ${words}.`,
    )
    clearAway()
    expect(noteSays(noteUp('bass', place))).toBe(
      `Bass staff. A note: ${words}.`,
    )
    clearAway()
    expect(noteNamed('bass', place, true)).toBe(`Yes, ${bass}.`)
    clearAway()
    expect(noteNamed('bass', place, false)).toBe(`That is ${bass}: ${words}.`)
  })

  it('counts a miss among the answers', () => {
    expect(afterOneMiss('reading')).toBe('Read right: 0 of 1')
  })
})

describe('Name the Cadence, in every setup', () => {
  it('says which endings a level asks for', () => {
    expect(
      each([1, 5, 7], (level) => setupSays(cadencesAsked(level)).join(' | ')),
    ).toEqual([
      '8 cadences · Perfect and Imperfect | Listen: home, then V to I. A perfect cadence: it comes home.',
      '8 cadences · Perfect, Imperfect and Plagal | Listen: home, then V to I. A perfect cadence: it comes home.',
      '8 cadences · Perfect, Imperfect, Plagal and Interrupted | Listen: home, then V to I. A perfect cadence: it comes home.',
    ])
  })

  it('says what each ending was, and what it does', () => {
    expect(each(CADENCES, (cadence) => cadenceNamed(cadence, true))).toEqual([
      'Yes, perfect: V to I, it comes home.',
      'Yes, imperfect: I to V, it stops there, and waits.',
      'Yes, imperfect: IV to V, it stops there, and waits.',
      'Yes, imperfect: ii to V, it stops there, and waits.',
      'Yes, plagal: IV to I, home by the softer road.',
      'Yes, interrupted: V to vi, where I was due.',
    ])
    expect(each(CADENCES, (cadence) => cadenceNamed(cadence, false))).toEqual([
      'That was perfect: V to I, it comes home.',
      'That was imperfect: I to V, it stops there, and waits.',
      'That was imperfect: IV to V, it stops there, and waits.',
      'That was imperfect: ii to V, it stops there, and waits.',
      'That was plagal: IV to I, home by the softer road.',
      'That was interrupted: V to vi, where I was due.',
    ])
  })

  it('counts a miss among the answers', () => {
    expect(afterOneMiss('cadences')).toBe('Named right: 0 of 1')
  })
})
