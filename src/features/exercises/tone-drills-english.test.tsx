// ============================================================
// The drills that hold, move or catch one note, in English
// ============================================================
//
// Every screen of tone-drills.fixture.tsx, word for word: what it shows and
// what it says to a screen reader. Then what Drone Intonation says for each
// of its intervals in both tunings, and what it and Pitch Pursuit ask for at
// each level.
//
// Written before the English moved into messages, and left as it was by the
// move.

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

import { setExerciseLaunchOverride } from '@/lib/domain/exercise-launch'
import { saidIn } from '@/tests/helpers/said-in'
import { useDynamicSwellController } from './dynamic-swell/use-dynamic-swell-controller'
import { useSirenController } from './siren/use-siren-controller'
import { useStaccatoPrecisionController } from './staccato-precision/use-staccato-precision-controller'
import type { Drill, Screen } from './tone-drills.fixture'
import { clearAway, droneAsks, droneExample, droneFacts, droneNote, open, pursuitFacts, SCREENS, SPANS, } from './tone-drills.fixture'
import { standIn } from './tone-run.fixture'
import type { ExerciseType } from './types'
import { EXERCISE_DYNAMIC_SWELL, EXERCISE_SIREN, EXERCISE_STACCATO, } from './types'
import type { BaseExerciseController } from './use-base-exercise'

beforeEach(clearAway)
afterEach(clearAway)

/** The head of the frame: the drill's name, its level and the score. */
const head = (title: string, level: string, score?: string): string[] => [
  '← Back',
  'name: What is this exercise?',
  `tip: ${title}`,
  title,
  'tip: Adaptive difficulty level (1-10). It adjusts to your recent scores.',
  level,
  ...(score === undefined ? [] : [score]),
]
const MERC = 'picture: '
const waiting = (title: string): string[] => [
  ...head(title, 'Lv 5', '\u2014'),
  MERC,
]
const running = (title: string): string[] => [
  ...head(title, 'Lv 5', '0%'),
  MERC,
]

/** The frame's own buttons: the length of a timed run, the tracker over a
 *  run, and its end. */
const TIMER = [
  'name: Auto-score timer',
  'tip: No timer. You press Stop.',
  'Manual',
  '5s',
  '10s',
  '15s',
  '30s',
  'tip: Pick any length between the presets',
  'Custom',
]
const TRACKER = ['name: Hide pitch tracker', 'tip: Hide pitch tracker']
const STOP = ['name: Stop', 'tip: Stop']

/** A drill of rounds, on the card a run ends in. */
const ROUNDS = 'Avg Accuracy: 74% · Best Round: 92% · Rounds: 6'
const NO_ROUND = 'Avg Accuracy: 0% · Best Round: 0% · Rounds: 0'

const LONG_NOTE = [
  'Hold a steady pitch. The longer and steadier, the better.',
  'Target: E3',
]
const PITCH_HOLD =
  'Keep your pitch locked inside the target zone as it shrinks over time.'
const VIBRATO =
  'Sustain E3 and let it gently pulse above and below. Follow the wave to find the swing.'
const STYLES = [
  'Target',
  'Style',
  'name: Vibrato style',
  'Slow & Wide',
  'Natural',
  'Fine & Fast',
]
const WAVE = 'Show the wave to follow'
const TUNINGS = ['Drone Note', 'name: Tuning', 'Tuning', 'Piano', 'Pure']
const PURSUIT = [
  'Notes fall from above.',
  'Sing the matching pitch before they reach the target line.',
  '12 notes · Hit within ±50 cents',
]
const COMBO =
  'tip: Combo: notes hit in a row. A miss resets it to 0; your longest streak adds a bonus to the final score.'
const YOUR_NOTE = "tip: The note you're singing right now"

const SAID: Record<Screen, string[]> = {
  'long note, before a run': [
    ...waiting('Long Note'),
    ...LONG_NOTE,
    'Target',
    ...TIMER,
    'Start',
    'Hear it first',
  ],
  'long note, the example': ['Listen: E3. Hold it as steady as that.'],
  'long note, a run with nothing measured': [
    ...running('Long Note'),
    ...LONG_NOTE,
    ...TRACKER,
    'Target: E3',
    '0.0s',
    'Stability',
    '\u2014',
    'Steady Zone',
    '\u2014',
    '10s',
    ...STOP,
  ],
  'long note, a run': ['Target: E3', '3.4s'],
  'long note, its readouts': ['Stability', '7¢', 'Steady Zone', '84%'],
  'long note, a run that is over': ['Duration: 9.8s · Stability: 12¢'],
  'long note, a run nobody sang in': ['Duration: 10.016s · Stability: 0¢'],

  'pitch hold, before a run': [
    ...waiting('Pitch Hold'),
    PITCH_HOLD,
    'Target',
    ...TIMER,
    'Start',
    'Hear it first',
  ],
  'pitch hold, the example': ['Listen: E3. That is the note to stay on.'],
  'pitch hold, a guided dose': [
    ...head('Pitch Hold', 'Guided'),
    'name: Guided practice dose',
    'Focus practice',
    '0 of 3 holds complete',
    '1 set · 3 holds · 5s each',
    'Stop immediately if anything feels uncomfortable.',
    MERC,
    'Meet A4 gently, then keep it centered for each short hold.',
    'Begin first hold',
    'Hear it first',
  ],
  'pitch hold, a guided hold': [
    ...TRACKER,
    'A4',
    'Zone: ±35¢',
    '1.2s',
    'A4',
    'In Zone',
    '91%',
    'Zone Size',
    '±35¢',
    '5s',
    'name: Stop now',
    'tip: Stop now',
  ],
  'pitch hold, the microphone is not open yet': [
    'Before the hold',
    'Preparing microphone',
    'The count begins when your microphone is ready.',
  ],
  'pitch hold, three to go': [
    'Before the hold',
    '3',
    'Take a slow breath',
    'Recording starts after the count.',
  ],
  'pitch hold, two to go': [
    'Before the hold',
    '2',
    'Find E3',
    'Recording starts after the count.',
  ],
  'pitch hold, one to go': [
    'Before the hold',
    '1',
    'Ready to hold',
    'Recording starts after the count.',
  ],
  'pitch hold, a run with nothing measured': [
    ...running('Pitch Hold'),
    PITCH_HOLD,
    ...TRACKER,
    'E3',
    'Zone: ±50¢',
    '0.0s',
    'E3',
    'In Zone',
    '\u2014',
    'Zone Size',
    '±50¢',
    '10s',
    ...STOP,
  ],
  'pitch hold, a run': ['E3', 'Zone: ±38¢', '6.2s', 'E3'],
  'pitch hold, its readouts': ['In Zone', '72%', 'Zone Size', '±38¢'],
  'pitch hold, a run that is over': ['In Zone: 64% · Survived: 8.2s'],

  'vibrato, before a run': [
    ...waiting('Vibrato'),
    VIBRATO,
    ...STYLES,
    'Quick, subtle shimmer: the polished sound.',
    WAVE,
    ...TIMER,
    'Start',
  ],
  'vibrato, slow and wide': [
    ...STYLES,
    'Deliberate, wide swing. Learn the motion first.',
    WAVE,
  ],
  'vibrato, natural': [...STYLES, 'A balanced, singable vibrato.', WAVE],
  'vibrato, fine and fast': [
    ...STYLES,
    'Quick, subtle shimmer: the polished sound.',
    WAVE,
  ],
  'vibrato, a run with no voice': [
    ...running('Vibrato'),
    VIBRATO,
    ...TRACKER,
    '...',
    'Rate',
    '\u2014',
    'Depth',
    '\u2014',
    'Style',
    '\u2014',
    '10s',
    ...STOP,
  ],
  'vibrato, a note': ['E3'],
  'vibrato, a slow one was heard': [
    'Rate',
    '5.5 Hz',
    'Depth',
    '43¢',
    'Style',
    'Slow & Wide',
  ],
  'vibrato, a natural one was heard': [
    'Rate',
    '5.5 Hz',
    'Depth',
    '43¢',
    'Style',
    'Natural',
  ],
  'vibrato, a fast one was heard': [
    'Rate',
    '5.5 Hz',
    'Depth',
    '43¢',
    'Style',
    'Fast & Narrow',
  ],
  'vibrato, a wide one was heard': [
    'Rate',
    '5.5 Hz',
    'Depth',
    '43¢',
    'Style',
    'Wide',
  ],
  'vibrato, a run that is over': ['Rate: 5.5 Hz · Depth: 43¢'],
  'vibrato, a run with none in it': ['Rate: 0 Hz · Depth: 0¢'],

  'slide, before a run': [
    ...waiting('Slide In/Out'),
    'Slide cleanly from one note to another. No scooping, no overshoot.',
    'From',
    'To',
    'Start',
    'Hear it first',
  ],
  'slide, the example': [
    'Listen: E3, then G3. You slide from one to the other.',
  ],
  'slide, a run with no voice': [
    ...running('Slide In/Out'),
    'E3',
    '→',
    'G3',
    ...TRACKER,
    'E3',
    'G3',
    'Smoothness',
    '\u2014',
    'Accuracy',
    '\u2014',
    'Time',
    '\u2014',
    'Rating',
    '\u2014',
    'name: Stop & Score',
    'tip: Stop & Score',
  ],
  'slide, a run': ['E3', 'G3', 'F#3'],
  'slide, its readouts': [
    'Smoothness',
    '66%',
    'Accuracy',
    '81%',
    'Time',
    '350ms',
    'Rating',
    '\u2014',
  ],
  'slide, a run that is over': ['Smoothness: 71% · Accuracy: 88%'],

  'drone, before a run': [
    ...waiting('Drone Intonation'),
    'Sing intervals against a sustained drone. Each target is an equal-tempered note, in the same tuning as the rest of the app.',
    '6 rounds · Piano tuning · Drone: E3',
    ...TUNINGS,
    'Start',
    'Hear it first',
  ],
  'drone, before a run in pure tuning': [
    ...waiting('Drone Intonation'),
    "Sing intervals against a sustained drone. Each target is the pure interval over the drone, not the piano's note.",
    '6 rounds · Pure tuning · Drone: E3',
    ...TUNINGS,
    'Start',
    'Hear it first',
  ],
  'drone, before a run on two intervals': [
    '6 rounds · Minor 3rd and Major 3rd · Piano tuning · Drone: E3',
  ],
  'drone, before a run on three, pure': [
    '6 rounds · Perfect 4th, Perfect 5th and Octave · Pure tuning · Drone: E3',
  ],
  'drone, a run': [
    ...running('Drone Intonation'),
    ' Sing a Major 3rd above E3',
    ...TRACKER,
    'G#3',
    ...STOP,
  ],
  'drone, a pure third': ['G#314 cents low'],
  'drone, a pure fifth': ['B32 cents high'],
  'drone, after the first': ['Last round: 77%'],
  'drone, a run that is over': [`Piano tuning${ROUNDS}`],
  'drone, a pure run that is over': [`Pure tuning${ROUNDS}`],
  'drone, a run stopped in its first round': [`Piano tuning${NO_ROUND}`],

  'siren, before a run': [
    ...waiting('Siren'),
    'Hear two notes, then glide your voice smoothly between them. Develop vocal flexibility and range control.',
    '6 rounds · Ascending and descending sirens',
    'Center Note',
    'Start',
    'Hear it first',
  ],
  'siren, the example': [
    'Listen: C#3, then G#3. Your voice glides between them.',
  ],
  'siren, a run': [
    ...running('Siren'),
    ' Listen: D3 → A3',
    ...TRACKER,
    ...STOP,
  ],
  'siren, a breath before it': [' Breathe. Start on D3 in 2'],
  'siren, a glide': [' Glide D3 → A3. Follow the dot!'],
  'siren, the note to reach': ['A3'],
  'siren, after the first': ['Last siren: 68%'],
  'siren, a run that is over': [ROUNDS],
  'siren, a run stopped in its first round': [NO_ROUND],

  'swell, before a run': [
    ...waiting('Dynamic Swell'),
    'Hold a note and swell your volume from soft to loud and back. Scored on staying in tune and how wide the swell is.',
    '4 rounds · 8-second holds · Varying pitches',
    'Starting Note',
    'Start',
    'Hear it first',
  ],
  'swell, the example': ['Listen: E3, the note to hold. The swell is yours.'],
  'swell, a run': [
    ...running('Dynamic Swell'),
    ' Listen to E3...',
    ...TRACKER,
    '0.0 dB range',
    'Flat. Try starting softer.',
    ...STOP,
  ],
  'swell, a note to hold': [' Hold E3 and swell!'],
  'swell, no swell': ['0.8 dB range', 'Flat. Try starting softer.'],
  'swell, some swell': ['6.0 dB range', 'Some swell'],
  'swell, a good swell': ['12.0 dB range', 'Good swell'],
  'swell, a big swell': ['20.0 dB range', 'Big swell'],
  'swell, after the first': ['Last hold: 83%'],
  'swell, a run that is over': [ROUNDS],
  'swell, a run stopped in its first round': [NO_ROUND],

  'staccato, before a run': [
    ...waiting('Staccato Precision'),
    'Hear a short note, then sing it back with a crisp, precise attack. Sharpen your pitch accuracy on quick entries.',
    '8 rounds · Short attacks · Spanning one octave',
    'Center Note',
    'Start',
    'Hear it first',
  ],
  'staccato, the example': ['Listen: three short notes, up from E3.'],
  'staccato, a run': [
    ...running('Staccato Precision'),
    ' Listen...',
    ...TRACKER,
    ...STOP,
  ],
  'staccato, a note to sing': [' Sing E3, crisp and short!'],
  'staccato, after the first': ['Last note: 59%'],
  'staccato, a run that is over': [ROUNDS],
  'staccato, a run stopped in its first round': [NO_ROUND],

  'pursuit, before a run': [
    ...waiting('Pitch Pursuit'),
    ...PURSUIT,
    'Start Game',
  ],
  'pursuit, a game with nothing in it yet': [
    ...running('Pitch Pursuit'),
    ...PURSUIT,
    ...TRACKER,
    ' 0',
    ' 0',
    COMBO,
    '0x',
    YOUR_NOTE,
    '\u2014',
    '0 / 12 notes',
    ...STOP,
  ],
  'pursuit, a hit and then a miss': [
    ' 4',
    ' 1',
    COMBO,
    '0x',
    YOUR_NOTE,
    'E3',
    '+OK',
    'MISS',
    '5 / 12 notes',
  ],
  'pursuit, a game that is over': [
    'Hits: 9/12 · Accuracy: 75% · Best Combo: 5x',
  ],
  'pursuit, a game stopped before a note was due': [
    'Hits: 0/ · Accuracy: 0% · Best Combo: 0x',
  ],
}

describe('the drills that hold, move or catch one note, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])('says what %s says', (name) => {
    expect(saidIn(SCREENS[name]())).toEqual(SAID[name])
  })
})

/** The whole of a screen that is one line, each on a page of its own. */
const line = (screen: () => HTMLElement): string => {
  clearAway()
  return screen().textContent ?? ''
}

describe('Drone Intonation, in English', () => {
  it('asks for each interval by its name, in the piano tuning', () => {
    expect(SPANS.map((span) => line(() => droneAsks(span, 'piano')))).toEqual([
      ' Sing a Unison above E3',
      ' Sing a Minor 3rd above E3',
      ' Sing a Major 3rd above E3',
      ' Sing a Perfect 4th above E3',
      ' Sing a Perfect 5th above E3',
      ' Sing an Octave above E3',
    ])
    // The piano's own note is named, and nothing beside it.
    expect(SPANS.map((span) => line(() => droneNote(span, 'piano')))).toEqual([
      'E3',
      'G3',
      'G#3',
      'A3',
      'B3',
      'E4',
    ])
  })

  it('asks for each pure interval, and says how far from the piano it is', () => {
    expect(SPANS.map((span) => line(() => droneAsks(span, 'pure')))).toEqual([
      ' Sing a pure Unison above E3',
      ' Sing a pure Minor 3rd above E3',
      ' Sing a pure Major 3rd above E3',
      ' Sing a pure Perfect 4th above E3',
      ' Sing a pure Perfect 5th above E3',
      ' Sing a pure Octave above E3',
    ])
    expect(SPANS.map((span) => line(() => droneNote(span, 'pure')))).toEqual([
      'E3',
      'G316 cents high',
      'G#314 cents low',
      'A32 cents low',
      'B32 cents high',
      'E4',
    ])
  })

  it('plays a fifth, or the interval a lesson asks for, and says which', () => {
    // A lesson cannot ask for the unison: the example is a fifth then.
    expect(
      SPANS.map((span) => line(() => droneExample(span, 'piano'))),
    ).toEqual([
      'Listen: the drone, E3, then B3 above it (Perfect 5th).',
      'Listen: the drone, E3, then G3 above it (Minor 3rd).',
      'Listen: the drone, E3, then G#3 above it (Major 3rd).',
      'Listen: the drone, E3, then A3 above it (Perfect 4th).',
      'Listen: the drone, E3, then B3 above it (Perfect 5th).',
      'Listen: the drone, E3, then E4 above it (Octave).',
    ])
    expect(SPANS.map((span) => line(() => droneExample(span, 'pure')))).toEqual(
      [
        'Listen: the drone, E3, then B3 above it, a pure Perfect 5th.',
        'Listen: the drone, E3, then G3 above it, a pure Minor 3rd.',
        'Listen: the drone, E3, then G#3 above it, a pure Major 3rd.',
        'Listen: the drone, E3, then A3 above it, a pure Perfect 4th.',
        'Listen: the drone, E3, then B3 above it, a pure Perfect 5th.',
        'Listen: the drone, E3, then E4 above it, a pure Octave.',
      ],
    )
  })

  it.each([
    [[3], 'Minor 3rd'],
    [[4], 'Major 3rd'],
    [[5], 'Perfect 4th'],
    [[7], 'Perfect 5th'],
    [[12], 'Octave'],
    [[7, 3], 'Minor 3rd and Perfect 5th'],
    [[3, 4, 3], 'Minor 3rd and Major 3rd'],
    [[4, 12, 5], 'Major 3rd, Perfect 4th and Octave'],
    [
      [12, 7, 5, 4, 3],
      'Minor 3rd, Major 3rd, Perfect 4th, Perfect 5th and Octave',
    ],
    // One it does not sing is left out.
    [[6, 7], 'Perfect 5th'],
  ])('says what a lesson asks for: %s', (intervals, names) => {
    expect(line(() => droneFacts('piano', { intervals }))).toBe(
      `6 rounds · ${names} · Piano tuning · Drone: E3`,
    )
    expect(line(() => droneFacts('pure', { intervals }))).toBe(
      `6 rounds · ${names} · Pure tuning · Drone: E3`,
    )
  })

  it('says how many rounds a level has, on its own intervals and a lesson’s', () => {
    const levels = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    expect(
      levels.map((difficulty) =>
        line(() => droneFacts('pure', { difficulty })),
      ),
    ).toEqual(
      [4, 5, 5, 6, 6, 6, 6, 6, 6, 6].map(
        (rounds) => `${rounds} rounds · Pure tuning · Drone: E3`,
      ),
    )
    expect(
      levels.map((difficulty) =>
        line(() => droneFacts('piano', { difficulty, intervals: [3, 4] })),
      ),
    ).toEqual(
      [4, 5, 5, 6, 6, 6, 7, 7, 8, 8].map(
        (rounds) =>
          `${rounds} rounds · Minor 3rd and Major 3rd · Piano tuning · Drone: E3`,
      ),
    )
  })
})

/** What the first rounds of a run at a level tell its drill: how many there
 *  are, and how long a note is held. */
const dealt = async (
  type: ExerciseType,
  difficulty: number,
  deal: (base: BaseExerciseController) => void,
): Promise<Record<string, number>> => {
  clearAway()
  setExerciseLaunchOverride(type, { type, difficulty })
  vi.useFakeTimers()
  const metrics: Record<string, number> = {}
  deal({
    ...standIn(),
    _updateMetrics: (more: Record<string, number>) =>
      Object.assign(metrics, more),
  } as never)
  await Promise.resolve()
  return metrics
}
const silent = { playTone: async () => await Promise.resolve() }

/** What a drill's card promises of a run at a level. */
const card = (drill: Drill, difficulty: number): string =>
  line(
    () => open(drill, { difficulty }).querySelector<HTMLElement>('.idle-hint')!,
  )

describe('the drills of rounds, in English', () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])(
    'promise on the card what a run at level %i has',
    async (level) => {
      const siren = await dealt(EXERCISE_SIREN, level, (base) => {
        const run = useSirenController(base, silent)
        run.setBase(52, 45, 69)
        run.startRounds()
      })
      const swell = await dealt(EXERCISE_DYNAMIC_SWELL, level, (base) => {
        const run = useDynamicSwellController(base, silent)
        run.setBase(52)
        run.startRounds()
      })
      const staccato = await dealt(EXERCISE_STACCATO, level, (base) => {
        const run = useStaccatoPrecisionController(base, silent)
        run.setBase(52)
        run.startRounds()
      })
      const held = Math.round(swell.holdMs / 1000)
      expect([
        card('siren', level),
        card('swell', level),
        card('staccato', level),
      ]).toEqual([
        `${siren.totalRounds} rounds · Ascending and descending sirens`,
        `${swell.totalRounds} rounds · ${held}-second holds · Varying pitches`,
        `${staccato.totalRounds} rounds · Short attacks · Spanning one octave`,
      ])
    },
  )

  it('promise more at the last level than at the first', () => {
    expect([1, 10].map((level) => card('swell', level))).toEqual([
      '4 rounds · 5-second holds · Varying pitches',
      '4 rounds · 11-second holds · Varying pitches',
    ])
    expect([1, 10].map((level) => card('staccato', level))).toEqual([
      '5 rounds · Short attacks · Spanning one octave',
      '8 rounds · Short attacks · Spanning one octave',
    ])
  })
})

describe('Pitch Pursuit, in English', () => {
  it('says how many notes fall at each level, and how near is a hit', () => {
    expect(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((level) =>
        line(() => pursuitFacts(level)),
      ),
    ).toEqual([
      '8 notes · Hit within ±66 cents',
      '9 notes · Hit within ±62 cents',
      '10 notes · Hit within ±58 cents',
      '11 notes · Hit within ±54 cents',
      '12 notes · Hit within ±50 cents',
      '13 notes · Hit within ±46 cents',
      '14 notes · Hit within ±42 cents',
      '15 notes · Hit within ±38 cents',
      '16 notes · Hit within ±34 cents',
      '17 notes · Hit within ±30 cents',
    ])
  })
})
