// ============================================================
// The Time station's five drills in the pseudo-language
// ============================================================
//
// Pulse, The Chart, The Grid, Drift and Subdivide as Merc's room
// (EAR_LAB_WITH_MERC) draws them, with its lit instruments. Each is opened in
// English and turned to the pseudo-language as it stands: at rest, on a
// lesson's set, through a question, at each verdict and on the plate. The
// pseudo-language accents every letter that comes through the language layer,
// so a plain letter left is English in the code, or a word handed to a
// message as a value. None is.
//
// The walk is held to every message of the ten modules it draws.
//
// What only the older bench draws (a drill's mode and progress words, its
// own plate, the line it says while its bars play) stays in English and is
// not walked. The run line over the stage is the room's, and
// merc/room-pseudo.test.tsx walks it.

import { cleanup } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as Beat from '@/lib/ear/beat'
import type * as GridPatterns from '@/lib/ear/grid-pattern'
import { PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type * as NativeBuild from '@/lib/native-build'
import { setMicLatencyMs } from '@/stores/mic-latency-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { ChartDrill } from './ChartDrill'
import { DriftDrill } from './DriftDrill'
import type { EarStageProps } from './EarStage'
import { GridDrill } from './GridDrill'
import type { Scene } from './merc/time-drills.fixture'
import { ask, asked, askNext, inEnglish, open, pads, plateNow, press, rateAt, setOf, setUp, StandInStage, tearDown, until, verdictOn, walksThrough, } from './merc/time-drills.fixture'
import { PulseDrill } from './PulseDrill'
import { SubdivideDrill } from './SubdivideDrill'

/** A messages module whose copy notes each message it is asked for. */
const { noting } = vi.hoisted(() => ({
  noting: async <Module extends object>(
    original: () => Promise<Module>,
    id: string,
  ): Promise<Module> => {
    const { noteAsked } = await import('@/tests/helpers/messages-asked')
    const exports = Object.entries(await original()).map(([name, value]) => [
      name,
      name.endsWith('_ENGLISH') ? value : noteAsked(id, value),
    ])
    return Object.fromEntries(exports) as Module
  },
}))
vi.mock('./rhythm-drills.messages', (original) =>
  noting(original, 'i18n:ear-rhythm-drills'),
)
vi.mock('./pulse-drill.messages', (original) =>
  noting(original, 'i18n:ear-pulse-drill'),
)
vi.mock('./chart-drill.messages', (original) =>
  noting(original, 'i18n:ear-chart-drill'),
)
vi.mock('./grid-drill.messages', (original) =>
  noting(original, 'i18n:ear-grid-drill'),
)
vi.mock('./drift-drill.messages', (original) =>
  noting(original, 'i18n:ear-drift-drill'),
)
vi.mock('./subdivide-drill.messages', (original) =>
  noting(original, 'i18n:ear-subdivide-drill'),
)
vi.mock('./merc/lit/lit-rhythm.messages', (original) =>
  noting(original, 'i18n:ear-lit-rhythm'),
)
vi.mock('./merc/lit/lit-rods.messages', (original) =>
  noting(original, 'i18n:ear-lit-rods'),
)
vi.mock('./merc/lit/lit-pendulum.messages', (original) =>
  noting(original, 'i18n:ear-lit-pendulum'),
)
vi.mock('./merc/lit/lit-lanes.messages', (original) =>
  noting(original, 'i18n:ear-lit-lanes'),
)

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  installAudioUnlock: vi.fn(),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
vi.mock('@/lib/drum-voices', () => ({ triggerDrumVoice: vi.fn() }))
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.item) ?? bank[0],
}))
vi.mock('@/lib/ear/grid-pattern', async (importOriginal) => {
  const original = await importOriginal<typeof GridPatterns>()
  return {
    ...original,
    generateGridPattern: (level: number) => {
      const rolls = [(asked.click - 3) / 4, asked.early ? 0.2 : 0.8]
      return original.generateGridPattern(level, () => rolls.shift() ?? 0)
    },
  }
})
vi.mock('@/lib/ear/beat', async (importOriginal) => ({
  ...(await importOriginal<typeof Beat>()),
  pickDriftWay: () => asked.way,
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const back = (): void => undefined
const pulse = (): JSX.Element => <PulseDrill onBack={back} />
const chart = (): JSX.Element => <ChartDrill onBack={back} />
const grid = (): JSX.Element => <GridDrill onBack={back} />
const drift = (): JSX.Element => <DriftDrill onBack={back} />
const subdivide = (): JSX.Element => <SubdivideDrill onBack={back} />

/** The Chart on a set of its charts, by the short of their ids. */
const chartOn = (charts: readonly string[]) => (): JSX.Element => (
  <ChartDrill
    onBack={back}
    subset={setOf(
      'chart',
      charts.map((id) => `c-${id}`),
    )}
  />
)

// ── Every state of the five ─────────────────────────────────────

type Look = () => void

/** A bar tapped back every way it can come back: clean, short of an onset and
 *  of two, over by a tap and by two, both, and not tapped at all. */
async function everyTake(look: Look): Promise<void> {
  await ask(look)
  for (const beats of [
    [0, 1, 2],
    [0, 1],
    [0],
    [0, 1, 2, 3],
    [0, 1, 1.5, 2, 3],
    [0, 1.5, 2.5],
  ]) {
    await verdictOn(beats, look)
    await askNext(look)
  }
  await until('reveal', look)
}

/** A run's plate, at the ratings that clear each kind of note, with the round
 *  trip measured and not. */
async function everyPlate(
  drillId: string,
  drill: () => JSX.Element,
  look: Look,
): Promise<void> {
  for (const rating of [0, 1440, 1690, 1870]) {
    if (rating > 0) setMicLatencyMs(120)
    rateAt(drillId, rating)
    open(drill)
    await ask()
    await verdictOn([0, 1, 2])
    await plateNow()
    look()
    cleanup()
  }
}

/** Answer by a key. The line for where a staircase goes next is made as the
 *  answer is given and kept with it, so the answer is given in the language
 *  it is looked for in. */
function answerWith(key: string, look: Look): void {
  withLocale(PSEUDO_LOCALE, () => press(key))
  look()
}

const EIGHTHS = ['e-and', 'e-one', 'e-off', 'e-run', 'e-across']
const TRIPLETS = ['t-one', 't-two', 't-air']
const SIXTEENTHS = ['s-one', 's-gallop', 's-mixed', 's-air']
const QUARTERS = ['q3', 'q4', 'q-rest']

const SCENES: Readonly<Record<string, Scene>> = {
  'Pulse at rest, its round trip measured or not': (look) => {
    open(pulse)
    look()
    cleanup()
    setMicLatencyMs(120)
    open(pulse)
    look()
  },
  'Pulse, a bar tapped back every way it can come back': async (look) => {
    open(pulse)
    await everyTake(look)
  },
  "Pulse's plates": (look) => everyPlate('pulse', pulse, look),
  'The Chart at rest, and a bar tapped every way': async (look) => {
    open(chart)
    look()
    await everyTake(look)
  },
  "The Chart's plates": (look) => everyPlate('chart', chart, look),
  "a lesson's sets of The Chart, of every size": async (look) => {
    // Without a note left out, from one of each to all but one.
    const some = ['e-and', 't-one', 's-one']
    const rest = [...EIGHTHS, ...TRIPLETS, ...SIXTEENTHS, ...QUARTERS].filter(
      (id) => !some.includes(id),
    )
    for (let more = 0; more < rest.length; more++) {
      open(chartOn([...some, ...rest.slice(0, more)]))
      look()
      cleanup()
    }
    // With the triplets left out, from two to all the others.
    const without = [...QUARTERS, ...EIGHTHS, ...SIXTEENTHS]
    for (let size = 2; size <= without.length; size++) {
      open(chartOn(without.slice(0, size)))
      look()
      cleanup()
    }
    open(chartOn(['q3', 'q4']))
    await ask()
    await verdictOn([0, 1, 2])
    await plateNow()
    look()
  },
  'The Grid, each click it can be, right and missed': async (look) => {
    open(grid)
    look()
    let begun = false
    for (const click of [3, 4, 5, 6]) {
      for (const early of [true, false]) {
        for (const answer of [click, click === 3 ? 6 : 3]) {
          asked.click = click
          asked.early = early
          await (begun ? askNext(look) : ask(look))
          begun = true
          answerWith(String(answer), look)
        }
      }
    }
    await plateNow()
    look()
  },
  'Drift, each way it can go, right and missed': async (look) => {
    open(drift)
    look()
    let begun = false
    for (const [way, right, wrong] of [
      ['steady', '1', '2'],
      ['faster', '2', '3'],
      ['slower', '3', '1'],
    ] as const) {
      for (const answer of [right, wrong]) {
        asked.way = way
        await (begun ? askNext(look) : ask(look))
        begun = true
        answerWith(answer, look)
      }
    }
    await plateNow()
    look()
  },
  'Subdivide, a meter in quarters and one in eighths': async (look) => {
    open(subdivide)
    look()
    for (const [meter, item] of [
      ['3/4', 'metre:3-4:a'],
      ['7/8', 'metre:7-8:a'],
    ]) {
      asked.item = item
      await (meter === '3/4' ? ask(look) : askNext(look))
      answerWith(String(1 + pads().indexOf(meter)), look)
      await askNext(look)
      answerWith(String(1 + pads().findIndex((pad) => pad !== meter)), look)
    }
    await plateNow()
    look()
  },
  "a lesson's set of Subdivide's meters": async (look) => {
    const set = setOf('subdivide', ['metre:3-4:a', 'metre:6-8:a'])
    open(() => <SubdivideDrill onBack={back} subset={set} />)
    look()
    await ask(look)
    answerWith('1', look)
    await plateNow()
    look()
  },
}

/** Each scene's lines, in the two languages. */
const walk = walksThrough(SCENES, { english: 'en', pseudo: PSEUDO_LOCALE })

beforeEach(setUp)
afterEach(tearDown)

describe('The Time drills in the pseudo-language', () => {
  it.each(Object.keys(SCENES))(
    'leaves no word in English of %s',
    async (name) => {
      const { english, pseudo } = await walk(name)

      // Turned back, the same screens are in English, line for line.
      expect(inEnglish(english).length).toBeGreaterThan(5)
      expect(pseudo.size).toBe(english.size)
      expect(inEnglish(pseudo)).toEqual([])
    },
  )

  it('comes to every message of the drills and their instruments', async () => {
    for (const name of Object.keys(SCENES)) {
      tearDown()
      setUp()
      await walk(name)
    }

    // A set has two charts or more, and never all fifteen: no other count is
    // left to write in digits.
    expect(neverAsked('i18n:ear-chart-drill')).toEqual([
      'setLineMany',
      'setLineWithoutMany',
    ])
    expect(
      [
        'i18n:ear-rhythm-drills',
        'i18n:ear-pulse-drill',
        'i18n:ear-grid-drill',
        'i18n:ear-drift-drill',
        'i18n:ear-subdivide-drill',
        'i18n:ear-lit-rhythm',
        'i18n:ear-lit-rods',
        'i18n:ear-lit-pendulum',
        'i18n:ear-lit-lanes',
      ].flatMap((id) => neverAsked(id).map((message) => `${id} ${message}`)),
    ).toEqual([])
  }, 20_000)
})
