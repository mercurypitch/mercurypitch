// ============================================================
// The daily routine, its panel and its ribbon, in English
// ============================================================
//
// Every screen of daily-routine.fixture.tsx, word for word: what it shows and
// what it says to a screen reader, and the notice the panel raises. Then each
// drill, each pattern of a warm-up and each routine of ours by its name, and
// what a run of each drill is saved as, which is data and the same in every
// language.
//
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, describe, expect, it } from 'vitest'
import { IconCheck } from '@/components/exercise-icons'
import type { WarmupPattern } from '@/features/exercises/warmup/warmup-steps'
import { manualCompletePrompt } from '@/features/routines/manual-complete'
import type { ExerciseType } from '@/lib/domain/exercise-contracts'
import { exerciseSessionPayload } from '@/stores/exercise-history-store'
import type { Screen } from './daily-routine.fixture'
import { clearAway, named, NOTICES, patternRowOf, raised, rowOf, SCREENS, } from './daily-routine.fixture'
import { confirmButton, drawingOf } from './helpers/confirm-button'
import { DRILL_NAMES } from './helpers/drill-names'
import { saidIn } from './helpers/said-in'

afterEach(clearAway)

// ── The panel ──────────────────────────────────────────────────────────

/** Under the rows of a routine: the tick, and the two buttons. */
const ACTIONS = [
  'Continue to the next segment automatically',
  'New Routine',
  'tip: Copy shareable routine link',
  'Share',
]

/** The panel over a routine: how far it is, its name and length, its rows. */
const panel = (
  badge: string,
  minutes: string,
  rows: string[],
  under: string[] = [],
): string[] => [
  'Daily Practice',
  badge,
  'Scales with Marta',
  minutes,
  ...rows,
  ...under,
  ...ACTIONS,
]

const START_DRILL = (name: string): string[] => [
  `tip: Start ${name}`,
  '▶',
  'tip: Mark complete without singing',
]
const START = (tip: string): string[] => [
  `tip: ${tip}`,
  '▶',
  'tip: Mark complete',
]

/** One row of each kind, with the buttons of the one in hand under it. */
const oneOfEach = (at: number, buttons: string[]): string[] =>
  [
    ['Warmup', 'Sirens', '1m'],
    ['Exercise: Long Note', '3m'],
    ['Challenge Prep', '2m'],
    ['Cool-down', 'Cool-down', '2m'],
  ].flatMap((row, index) => (index === at ? [...row, ...buttons] : row))

const SIREN = [
  'Exercise: Siren / Range Explorer',
  '3m',
  ...START_DRILL('Siren / Range Explorer'),
]

// ── The ribbon ─────────────────────────────────────────────────────────

const STEPS = ['Sirens', 'Long Note', 'Scale Runner', 'Challenge']

/** The ribbon over a drill of that session. */
const ribbon = (
  at: string,
  run: string[],
  under: string[] = [],
  name = 'Scales with Marta',
): string[] => [name, at, ...run, 'Back to routine', ...STEPS, ...under]

// ── The screens ────────────────────────────────────────────────────────

const SAID: Record<Screen, string[]> = {
  'the panel, closed': ['Daily Practice'],
  'the panel, closed over a session': ['Daily Practice', '1/4'],
  'the panel, closed over a session that is done': ['Daily Practice', 'Done'],
  'the panel without a routine': [
    'Daily Practice',
    'No routine for today yet.',
    'Focus',
    'Auto — target my weak spots',
    'Surprise me',
    'Vibrato Focus',
    'Breath & Stability',
    'Smooth Transitions',
    'All-Around Vocal Workout',
    'Interval Mastery',
    'Scale & Agility',
    'Harmony & Intonation',
    'Range & Dynamics',
    'Complete Warm-Up',
    'Length',
    'Short (~5 min)',
    'Standard (~8 min)',
    'Long (~12 min)',
    "Generate Today's Routine",
  ],
  'the panel with the routine it made': [
    'Daily Practice',
    '0/4',
    "Today's Session",
    '~8 min',
    'Warmup',
    'Full',
    '1m',
    ...START('Start guided warmup'),
    'Exercise: Long Note',
    '5 x',
    '3m',
    'Exercise: Dynamic Swell',
    '5 x',
    '3m',
    'Exercise: Sight-Singing',
    '2 x',
    '2m',
    ...ACTIONS,
  ],
  'the panel with a warm-up in hand': panel(
    '0/4',
    '~8 min',
    oneOfEach(0, START('Start guided warmup')),
  ),
  'the panel with a drill in hand': panel(
    '1/4',
    '~8 min',
    oneOfEach(1, START_DRILL('Long Note')),
  ),
  'the panel with a challenge in hand': panel(
    '2/4',
    '~8 min',
    oneOfEach(2, START('Go to Challenges')),
  ),
  'the panel with a cool-down in hand': panel(
    '3/4',
    '~8 min',
    oneOfEach(3, START('Start guided cool-down')),
  ),
  'the panel with drills of several runs': panel('0/2', '~5 min', [
    'Exercise: Long Note',
    '1 of 3',
    '3m',
    ...START_DRILL('Long Note'),
    'Exercise: Scale Runner',
    '2 x',
    '2m',
  ]),
  'the panel with its session done': panel('Done', '~8 min', oneOfEach(4, []), [
    'Routine complete! Great work today.',
  ]),
  'the panel while it makes a link': [
    ...panel('0/1', '~3 min', SIREN),
    'Generating Link...',
  ],
  'the panel with its link copied': [
    ...panel('0/1', '~3 min', SIREN),
    'Copied to clipboard!',
  ],
  'the question before a tick by hand': [
    'Mark it done without singing?',
    'Long Note records its own score when you finish it, and that score feeds your streak, your calendar and your badges. Ticking it by hand marks the segment complete but records no practice. Do that only if you sang it away from the app, or it failed to save.',
    'Cancel',
    ' Mark done',
  ],

  'the ribbon in the middle of a session': ribbon('2 of 4', ['Run 1 of 3']),
  'the ribbon over the routine the app made': ribbon(
    '2 of 4',
    ['Run 1 of 3'],
    [],
    "Today's Session",
  ),
  'the ribbon over a drill of several runs': ribbon('2 of 4', ['Run 2 of 3']),
  // The seconds left stand in the button, hidden from a screen reader.
  'the ribbon between two runs': ribbon(
    '2 of 4',
    ['Run 2 of 3'],
    [
      'Start run 2 of 35',
      'Stay here',
      'Starting the next run in 5 seconds. Choose Stay here to cancel.',
    ],
  ),
  'the ribbon with the next drill to go to': ribbon(
    '3 of 4',
    [],
    [
      'Next: Scale Runner5',
      'Stay here',
      'Continuing to Scale Runner in 5 seconds. Choose Stay here to cancel.',
    ],
  ),
  'the ribbon that offers to stop counting to a run': ribbon(
    '2 of 4',
    ['Run 3 of 3'],
    ['Start run 3 of 3', 'Stop counting down'],
  ),
  'the ribbon that offers to stop counting to a drill': ribbon(
    '3 of 4',
    [],
    ['Next: Scale Runner', 'Stop counting down'],
  ),
  'the ribbon at the end of a session': [
    'Scales with Marta',
    '1 of 1',
    'Back to routine',
    'Siren / Range Explorer',
    'That was the last one — today’s session is complete.',
  ],
  'the ribbon beside a segment that names no drill': [
    'Scales with Marta',
    '1 of 2',
    'Back to routine',
    'Siren / Range Explorer',
    'Practice',
  ],
}

const RAISED: Record<keyof typeof NOTICES, string> = {
  'the link was not copied': 'Failed to copy link',
}

// ── The names ──────────────────────────────────────────────────────────

/** What a run of each drill is saved as. Data, the same for good, whatever a
 *  screen calls the drill. */
const SAVED_AS: Record<ExerciseType, string> = {
  vibrato: 'Vibrato',
  slide: 'Slide',
  'long-note': 'Long Note',
  'pitch-pursuit': 'Pitch Pursuit',
  'mirror-melody': 'Mirror Melody',
  'pitch-hold': 'Pitch Hold',
  'interval-trainer': 'Interval Trainer',
  'scale-runner': 'Scale Runner',
  'arpeggio-jumper': 'Arpeggio Jumper',
  'drone-intonation': 'Drone Intonation',
  siren: 'Siren',
  'call-response': 'Call Response',
  'dynamic-swell': 'Dynamic Swell',
  'chord-stacker': 'Chord Stacker',
  'staccato-precision': 'Staccato Precision',
  'routine-runner': 'Routine Runner',
  'sight-singing': 'Sight Singing',
  'note-reading': 'Note Reading',
  'name-the-cadence': 'Name The Cadence',
  'sing-in-time': 'Sing In Time',
  warmup: 'Warmup',
  'long-note-lantern': 'Long Note Lantern',
  'echo-stars': 'Echo Stars',
  'ng-slides-bridge': 'Ng Slides Bridge',
  'lip-roll-bay': 'Lip Roll Bay',
  'home-note-lighthouse': 'Home Note Lighthouse',
  'first-note-stage': 'First Note Stage',
  'leap-cliffs': 'Leap Cliffs',
  'harmony-lake': 'Harmony Lake',
  'warm-up-path': 'Warm Up Path',
}

const PATTERNS: Record<WarmupPattern, string> = {
  full: 'Full',
  gentle: 'Gentle',
  'lip-trill': 'Lip trills',
  sirens: 'Sirens',
  'ascending-scale': 'Scales',
  cooldown: 'Cool-down',
}

/** What the routines of ours are called, and so what one is saved as. */
const ROUTINES = [
  "Today's Session",
  'Vibrato Focus',
  'Breath & Stability',
  'Smooth Transitions',
  'All-Around Vocal Workout',
  'Interval Mastery',
  'Scale & Agility',
  'Harmony & Intonation',
  'Range & Dynamics',
  'Complete Warm-Up',
]

const EVERY_DRILL = Object.entries(DRILL_NAMES) as [ExerciseType, string][]

describe('the daily routine, in English', () => {
  it.each(Object.keys(SCREENS) as Screen[])('says it in %s', async (name) => {
    expect(saidIn(await SCREENS[name]())).toEqual(SAID[name])
  })

  it.each(Object.keys(NOTICES) as (keyof typeof NOTICES)[])(
    'says that %s',
    async (name) => {
      const press = NOTICES[name]()
      expect(raised()).toEqual([])
      await press()
      expect(raised()).toEqual([RAISED[name]])
    },
  )

  // Nothing is thrown away here: no red button, and no trash can on it.
  it('puts a tick on the button that marks a segment done', async () => {
    const tick = drawingOf(() => <IconCheck />)
    const question = await SCREENS['the question before a tick by hand']()
    expect(confirmButton(question)).toEqual({ red: false, icon: tick })
  })

  it('never says that a link was copied when it was not', async () => {
    const press = NOTICES['the link was not copied']()
    expect(document.body.textContent).toContain('Generating Link...')
    await press()
    expect(document.body.textContent).not.toContain('Copied to clipboard!')
    expect(document.body.textContent).not.toContain('Generating Link...')
  })

  it.each(EVERY_DRILL)('names the drill %s', (id, name) => {
    // The warm-up, booked as a drill, says which of its patterns it runs.
    const pattern = id === 'warmup' ? ['Full'] : []
    expect(saidIn(rowOf(id))).toEqual(
      panel('0/1', '~3 min', [
        `Exercise: ${name}`,
        ...pattern,
        '3m',
        ...START_DRILL(name),
      ]),
    )
  })

  // A link can come from a newer build, with a drill this one does not have.
  it('names a drill it does not know by its id', () => {
    expect(saidIn(rowOf('moon-walk' as ExerciseType))).toEqual(
      panel('0/1', '~3 min', [
        'Exercise: Moon Walk',
        '3m',
        ...START_DRILL('Moon Walk'),
      ]),
    )
  })

  it.each(Object.entries(PATTERNS))('names the warm-up %s', (id, name) => {
    expect(saidIn(patternRowOf(id))).toEqual(
      panel('0/1', '~1 min', [
        'Warmup',
        name,
        '1m',
        ...START('Start guided warmup'),
      ]),
    )
  })

  it.each(ROUTINES)('names the routine %s', (name) => {
    expect(saidIn(named(name))[2]).toBe(name)
  })

  it('asks of a segment without a drill in words of its own', () => {
    expect(manualCompletePrompt(undefined)).toEqual({
      title: 'Mark it done without singing?',
      message:
        'this drill records its own score when you finish it, and that score feeds your streak, your calendar and your badges. Ticking it by hand marks the segment complete but records no practice. Do that only if you sang it away from the app, or it failed to save.',
    })
  })

  it.each(Object.entries(SAVED_AS) as [ExerciseType, string][])(
    'saves a run of %s as it always did',
    (type, name) => {
      const entry = { type, score: 80, metrics: {}, completedAt: 1 }
      expect(exerciseSessionPayload(entry, 1000).melodyName).toBe(
        `Exercise: ${name}`,
      )
    },
  )
})
