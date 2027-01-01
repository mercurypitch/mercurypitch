// ============================================================
// Sing It in Time: every line Merc has, over all ten levels, in English
// ============================================================
//
// Merc says a line for each note as its beat comes, one on each tune, and one
// after the run. What he can say is a table: the seven syllables, the places a
// note may have in a bar, the ways it can go wrong. Each is written out here,
// and the tunes of every level are held to it, note by note, so no note of no
// tune has a line that is not in the table.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { describe, expect, it } from 'vitest'
import { coachLine, countLine, doLine, hintLine, noteLine, tuneLine, } from './in-time-words'
import { seeded } from './take-frames.fixture'
import type { NoteVerdict } from './take-judge'
import type { Tune } from './tune-plan'
import { KEYS, levelFor, planRun, planTune, TUNES_PER_RUN } from './tune-plan'
import { tuneWords } from './TuneStaff'

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

/** The tunes of thirty runs at a level, in both clefs and every voice. */
const tunesAt = (level: number): Tune[] =>
  Array.from({ length: 30 }, (_, i) =>
    planRun({
      level,
      clef: i % 2 === 0 ? 'treble' : 'bass',
      voice: (['bass', 'tenor', 'alto', 'soprano'] as const)[i % 4],
      random: seeded(2000 + i * 6007),
    }),
  ).flat()
const EVERY = LEVELS.flatMap(tunesAt)

/** A syllable where a line begins with it, and inside one. */
const NAMES: Readonly<Record<string, string>> = {
  do: 'Do',
  re: 'Re',
  mi: 'Mi',
  fa: 'Fa',
  so: 'So',
  la: 'La',
  ti: 'Ti',
}

/** Where a note can stand in its bar and how long it can be, both in beats:
 *  what Merc counts for it, after its name and alone. */
const PLACES: Readonly<Record<string, readonly [string, string]>> = {
  '0 0.5': ['on 1', 'On 1'],
  '0 1': ['on 1', 'On 1'],
  '0 2': ['on 1, hold 2', 'On 1, hold 2'],
  '0.5 0.5': ['on the and of 1', 'On the and of 1'],
  '1 0.5': ['on 2', 'On 2'],
  '1 1': ['on 2', 'On 2'],
  '1 2': ['on 2, hold 3', 'On 2, hold 3'],
  '1.5 0.5': ['on the and of 2', 'On the and of 2'],
  '2 0.5': ['on 3', 'On 3'],
  '2 1': ['on 3', 'On 3'],
  '2 2': ['on 3, hold 4', 'On 3, hold 4'],
  '2.5 0.5': ['on the and of 3', 'On the and of 3'],
  '3 1': ['on 4', 'On 4'],
}
const placeOf = (note: Tune['notes'][number]): string =>
  `${note.beat % 4} ${note.beats}`

describe('the line for a note, as its beat comes', () => {
  it.each(LEVELS)('is in the table for every note of level %s', (level) => {
    for (const tune of tunesAt(level))
      for (const note of tune.notes) {
        const [after, alone] = PLACES[placeOf(note)] ?? []
        expect(noteLine(note, true)).toBe(`${NAMES[note.syllable]}, ${after}.`)
        expect(noteLine(note, false)).toBe(`${alone}.`)
      }
  })

  it('has every place and every syllable in some tune', () => {
    const notes = EVERY.flatMap((tune) => tune.notes)
    expect([...new Set(notes.map(placeOf))].sort()).toEqual(
      Object.keys(PLACES).sort(),
    )
    expect([...new Set(notes.map((note) => note.syllable))].sort()).toEqual(
      Object.keys(NAMES).sort(),
    )
  })
})

describe('the count-in, and do before it', () => {
  it('counts to four, whatever it is asked', () => {
    expect([-1, 0, 1, 2, 3, 4, 5].map(countLine)).toEqual([
      'One.',
      'One.',
      'One.',
      'One, two.',
      'One, two, ready.',
      'One, two, ready, sing!',
      'One, two, ready, sing!',
    ])
  })

  it('names the key of the tune', () => {
    expect(KEYS.map((key) => doLine({ ...EVERY[0], key }))).toEqual([
      'This is do. The tune is in C major.',
      'This is do. The tune is in G major.',
      'This is do. The tune is in F major.',
      'This is do. The tune is in D major.',
      'This is do. The tune is in B♭ major.',
      'This is do. The tune is in A major.',
      'This is do. The tune is in E♭ major.',
    ])
  })
})

describe('what a level has', () => {
  it('says the tempo, the notes and the moves of each', () => {
    expect(LEVELS.map(hintLine)).toEqual([
      '3 tunes · 50 BPM · quarters, steps',
      '3 tunes · 56 BPM · quarters, steps',
      '3 tunes · 60 BPM · quarters, steps',
      '3 tunes · 60 BPM · quarters and halves, steps',
      '3 tunes · 60 BPM · quarters and halves, steps and thirds',
      '3 tunes · 66 BPM · quarters and halves, steps and thirds',
      '3 tunes · 72 BPM · quarters, halves and eighths, leaps up to a fourth',
      '3 tunes · 80 BPM · quarters, halves and eighths, leaps up to a fifth',
      '3 tunes · 88 BPM · quarters, halves and eighths, leaps up to a sixth',
      '3 tunes · 96 BPM · quarters, halves and eighths, leaps up to an octave',
    ])
  })

  it('counts the tunes of a run, and names the notes and leaps it has', () => {
    for (const level of LEVELS) {
      const said = hintLine(level)
      const { values, leap } = levelFor(level)
      expect(said.startsWith(`${TUNES_PER_RUN} tunes · `)).toBe(true)
      expect(said.includes('halves')).toBe(values.includes('half'))
      expect(said.includes('eighths')).toBe(values.includes('eighths'))
      expect(said.includes('leaps')).toBe(leap > 2)
    }
  })
})

// ── A tune that was sung ──

const IN_TUNE: NoteVerdict = {
  pitch: 'in-tune',
  cents: 0,
  offset: 0,
  timing: 'on-time',
}
const NOT_HEARD: NoteVerdict = {
  pitch: 'not-heard',
  cents: null,
  offset: null,
  timing: null,
}
const off = (cents: number): NoteVerdict => ({
  pitch: 'off',
  cents,
  offset: null,
  timing: null,
})
const near = (
  cents: number,
  timing: NoteVerdict['timing'] = 'on-time',
): NoteVerdict => ({ pitch: 'in-tune', cents, offset: 0, timing })

/** How a note can slip, and what is said of it after its name. */
const SLIPS: readonly (readonly [verdict: NoteVerdict, said: string])[] = [
  [near(0, 'early'), 'came in early'],
  [near(0, 'late'), 'came in late'],
  [near(-36, 'early'), 'came in early and a touch flat'],
  [near(36, 'early'), 'came in early and a touch sharp'],
  [near(-60, 'late'), 'came in late and a touch flat'],
  [near(60, 'late'), 'came in late and a touch sharp'],
  [near(-36), 'sat a touch flat'],
  [near(36), 'sat a touch sharp'],
  [near(-60), 'sat a touch flat'],
  [near(60), 'sat a touch sharp'],
  // Off by a hair more than the band, which rounds to its edge.
  [off(-60), 'sat a touch flat'],
  [off(60), 'sat a touch sharp'],
  [off(-61), 'sat flat'],
  [off(61), 'sat sharp'],
  [off(-600), 'sat flat'],
  [off(600), 'sat sharp'],
]
/** Those a run is worth singing again for: not a note at the band's edge. */
const WORTH_IT = SLIPS.filter(
  ([v]) => v.pitch === 'off' || v.timing !== 'on-time',
)

/** A tune with each syllable in it somewhere, sung well but for one note. */
const but = (tune: Tune, at: number, v: NoteVerdict): NoteVerdict[] =>
  tune.notes.map((_, i) => (i === at ? v : IN_TUNE))
const clean = (tune: Tune): NoteVerdict[] => tune.notes.map(() => IN_TUNE)

/** One tune for each count of notes that a tune can have. */
const LENGTHS = [5, 6, 7, 8, 9, 10]
const ofLength = (count: number): Tune => {
  const tune = EVERY.find((t) => t.notes.length === count)
  if (tune === undefined) throw new Error(`no tune has ${count} notes`)
  return tune
}

/** For each syllable, a tune and the place of a note that has it. */
const WITH: readonly (readonly [string, Tune, number])[] = Object.keys(
  NAMES,
).map((syllable) => {
  const tune = EVERY.find((t) => t.notes.some((n) => n.syllable === syllable))
  if (tune === undefined) throw new Error(`no tune has ${syllable}`)
  return [
    syllable,
    tune,
    tune.notes.findIndex((n) => n.syllable === syllable),
  ] as const
})

describe('the line on a tune just sung', () => {
  it('has tunes of five to ten notes', () => {
    const lengths = new Set(EVERY.map((tune) => tune.notes.length))
    expect([...lengths].sort((a, b) => a - b)).toEqual(LENGTHS)
  })

  it('counts the notes in tune', () => {
    expect(
      LENGTHS.map((n) => tuneLine(ofLength(n), clean(ofLength(n)), true)),
    ).toEqual([
      'All 5 in tune, on the beat.',
      'All 6 in tune, on the beat.',
      'All 7 in tune, on the beat.',
      'All 8 in tune, on the beat.',
      'All 9 in tune, on the beat.',
      'All 10 in tune, on the beat.',
    ])
  })

  it.each(WITH)('says how %s went wrong', (syllable, tune, at) => {
    const n = tune.notes.length
    for (const [verdict, said] of SLIPS) {
      const head =
        verdict.pitch === 'off'
          ? `${n - 1} of ${n} in tune`
          : `All ${n} in tune`
      expect(tuneLine(tune, but(tune, at, verdict), true)).toBe(
        `${head}. ${NAMES[syllable]} ${said}.`,
      )
    }
    expect(tuneLine(tune, but(tune, at, NOT_HEARD), true)).toBe(
      `${n - 1} of ${n} in tune. We didn't hear a steady note on ${syllable}.`,
    )
  })

  it('counts what was in tune when most was not', () => {
    const tune = ofLength(10)
    const firsts = (count: number): NoteVerdict[] =>
      tune.notes.map((_, i) => (i < count ? IN_TUNE : NOT_HEARD))
    expect(
      [0, 1, 9].map((count) => tuneLine(tune, firsts(count), true)),
    ).toEqual(
      [0, 1, 9].map(
        (count) =>
          `${count} of 10 in tune. We didn't hear a steady note on ${tune.notes[count].syllable}.`,
      ),
    )
  })

  it('asks for the voice when there was none', () => {
    const tune = EVERY[0]
    expect(tuneLine(tune, clean(tune), false)).toBe(
      "I didn't hear you that time. Sing out on the next one.",
    )
  })
})

// ── The run ──

describe('the line after a run', () => {
  /** Three tunes, the one at this place with a note that went wrong. */
  const run = (place: number, tune: Tune, at: number, v: NoteVerdict): string =>
    coachLine(
      [tune, tune, tune],
      [0, 1, 2].map((i) => (i === place ? but(tune, at, v) : clean(tune))),
      [0, 0, 0],
      5,
    )
  /** What to count out loud before a note on each beat of the bar. */
  const COUNTS = ['4, 1', '1, 2', '2, 3', '3, 4']

  it.each(WITH)('says what to do about %s', (syllable, tune, at) => {
    const name = NAMES[syllable]
    const counts = COUNTS[Math.floor(tune.notes[at].beat % 4)]
    for (const place of [0, 1, 2]) {
      const where = `in tune ${place + 1}`
      for (const [verdict, said] of WORTH_IT)
        expect(run(place, tune, at, verdict)).toBe(
          verdict.pitch === 'off'
            ? `${name} ${where} ${said}. Hear do in your head, find ${syllable} from it, then sing it again.`
            : `${name} ${where} ${said}. Count ${counts} out loud once, then sing it again.`,
        )
      expect(run(place, tune, at, NOT_HEARD)).toBe(
        `We didn't hear a steady note on ${syllable} ${where}. Keep the beat going, and come in on the next note.`,
      )
    }
  })

  it('counts out loud up to the beat of every note there is', () => {
    const seen = new Set<string>()
    for (const tune of EVERY)
      tune.notes.forEach((note, at) => {
        const counts = COUNTS[Math.floor(note.beat % 4)]
        seen.add(counts)
        expect(run(0, tune, at, near(0, 'late'))).toBe(
          `${NAMES[note.syllable]} in tune 1 came in late. Count ${counts} out loud once, then sing it again.`,
        )
      })
    expect([...seen].sort()).toEqual([...COUNTS].sort())
  })

  it('says when nothing wants singing again', () => {
    const tune = EVERY[0]
    const all = [clean(tune), clean(tune), clean(tune)]
    expect(coachLine([tune, tune, tune], all, [0, 0, 0], 5)).toBe(
      'Every note in tune and on the beat. Ready for the next level.',
    )
    expect(coachLine([tune, tune, tune], all, [0, 0.9, 0], 5)).toBe(
      'Every note in tune. You came in after the beat, so I counted from your first note: try coming in on 1.',
    )
    // A note at the edge of the band is not worth a line of its own.
    expect(run(1, tune, 0, near(50))).toBe(
      'Every note in tune and on the beat. Ready for the next level.',
    )
  })

  it('asks after the microphone when no note was heard', () => {
    const tune = EVERY[0]
    const silence = tune.notes.map(() => NOT_HEARD)
    expect(coachLine([tune], [silence], [null], 5)).toBe(
      "I didn't hear a note. Check the microphone, then sing along on the next run.",
    )
  })
})

// ── The sheet, for a screen reader ──

/** What a key's signature is called inside the sheet's name. */
const SIGNATURES: Readonly<Record<string, string>> = {
  C: 'no key signature',
  G: 'key signature: one sharp, f sharp',
  F: 'key signature: one flat, b flat',
  D: 'key signature: two sharps, f sharp and c sharp',
  'B♭': 'key signature: two flats, b flat and e flat',
  A: 'key signature: three sharps, f sharp, c sharp and g sharp',
  'E♭': 'key signature: three flats, b flat, e flat and a flat',
}
/** The letters of each key, from its do up. */
const LETTERS: Readonly<Record<string, readonly string[]>> = {
  C: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  G: ['G', 'A', 'B', 'C', 'D', 'E', 'F sharp'],
  F: ['F', 'G', 'A', 'B flat', 'C', 'D', 'E'],
  D: ['D', 'E', 'F sharp', 'G', 'A', 'B', 'C sharp'],
  'B♭': ['B flat', 'C', 'D', 'E flat', 'F', 'G', 'A'],
  A: ['A', 'B', 'C sharp', 'D', 'E', 'F sharp', 'G sharp'],
  'E♭': ['E flat', 'F', 'G', 'A flat', 'B flat', 'C', 'D'],
}
const LENGTH_WORDS: Readonly<Record<number, string>> = {
  0.5: ' short',
  1: '',
  2: ' held',
}

describe('what a screen reader hears of the sheet', () => {
  it.each(KEYS.map((key) => [key.name, key] as const))(
    'reads a tune in %s, by its syllables and by its letters',
    (name, key) => {
      const order = Object.keys(NAMES)
      for (const level of LEVELS)
        for (const clef of ['treble', 'bass'] as const)
          for (const seed of [3, 7919, 104_729]) {
            const tune = planTune({
              level,
              clef,
              voice: 'alto',
              random: seeded(seed),
              key,
            })
            const head = `${clef === 'treble' ? 'Treble' : 'Bass'} staff in ${name} major, ${SIGNATURES[name]}, four four time.`
            const bars = (says: (syllable: string) => string): string =>
              [0, 1]
                .map((bar) => {
                  const notes = tune.notes
                    .filter((n) => n.beat >= bar * 4 && n.beat < bar * 4 + 4)
                    .map((n) => `${says(n.syllable)}${LENGTH_WORDS[n.beats]}`)
                  return `Bar ${bar + 1}: ${notes.join(', ')}.`
                })
                .join(' ')
            expect(tuneWords(tune, true)).toBe(`${head} ${bars((s) => s)}`)
            expect(tuneWords(tune, false)).toBe(
              `${head} ${bars((s) => LETTERS[name][order.indexOf(s)])}`,
            )
          }
    },
  )
})
