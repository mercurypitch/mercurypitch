// ============================================================
// Hairline, Beat Hunt, Leap and Contour in the pseudo-language
// ============================================================
//
// The Resolution station's two drills and the two of the Shape station that
// play two notes, as Merc's room (EAR_LAB_WITH_MERC) draws them, with its lit
// instruments. Each is opened in English and turned to the pseudo-language as
// it stands: at rest, through a question, at each verdict, on the plate, on a
// lesson's set and in a pair practice. The pseudo-language accents every
// letter that comes through the language layer, so a plain letter left is
// English in the code, or a word handed to a message as a value. None is.
//
// The walk is held to every message of the nine modules it draws. Echo and
// Span, the Shape station's other two, are walked in
// ./phrase-drills-pseudo.room.test.tsx.
//
// What only the older bench draws (a drill's mode and progress words, its own
// plate, the line it says while its notes sound) stays in English and is not
// walked. The run line over the stage is the room's, and
// merc/room-pseudo.test.tsx walks it.

import { cleanup, fireEvent, screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import { LEAP_BANK } from '@/lib/ear/banks'
import { PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type * as NativeBuild from '@/lib/native-build'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { outsideMessages } from '@/tests/helpers/pseudo-sweep'
import { BeatHuntDrill } from './BeatHuntDrill'
import { ContourDrill } from './ContourDrill'
import type { EarStageProps } from './EarStage'
import { HairlineDrill } from './HairlineDrill'
import { LeapDrill } from './LeapDrill'
import type { Scene } from './merc/time-drills.fixture'
import { ask, asked, askNext, inEnglish, open, plateNow, press, setOf, setUp, stage, StandInStage, tearDown, until, walksThrough, withWords, } from './merc/time-drills.fixture'

/** A messages module whose copy notes each message it is asked for. */
const { noting } = vi.hoisted(() => ({
  noting: async <Module extends object>(
    original: () => Promise<Module>,
    id: string,
  ): Promise<Module> => {
    const { noteAsked } = await import('@/tests/helpers/messages-asked')
    const exports = Object.entries(await original()).map(([name, value]) => [
      name,
      noteAsked(id, value),
    ])
    return Object.fromEntries(exports) as Module
  },
}))
vi.mock('./hairline-drill.messages', (original) =>
  noting(original, 'i18n:ear-hairline-drill'),
)
vi.mock('./beat-hunt-drill.messages', (original) =>
  noting(original, 'i18n:ear-beat-hunt-drill'),
)
vi.mock('./beat-rate.messages', (original) =>
  noting(original, 'i18n:ear-beat-rate'),
)
vi.mock('./leap-drill.messages', (original) =>
  noting(original, 'i18n:ear-leap-drill'),
)
vi.mock('./contour-drill.messages', (original) =>
  noting(original, 'i18n:ear-contour-drill'),
)
vi.mock('./merc/room-loupe.messages', (original) =>
  noting(original, 'i18n:ear-room-loupe'),
)
vi.mock('./merc/lit/lit-strings.messages', (original) =>
  noting(original, 'i18n:ear-lit-strings'),
)
vi.mock('./merc/lit/lit-dial.messages', (original) =>
  noting(original, 'i18n:ear-lit-dial'),
)
vi.mock('./merc/lit/lit-trace.messages', (original) =>
  noting(original, 'i18n:ear-lit-trace'),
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
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.item) ?? bank[0],
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const back = (): void => undefined
const hairline = (): JSX.Element => <HairlineDrill onBack={back} />
const beatHunt = (): JSX.Element => <BeatHuntDrill onBack={back} />
const leap = (): JSX.Element => <LeapDrill onBack={back} />
const contour = (): JSX.Element => <ContourDrill onBack={back} />

type Look = () => void

/** Hold every draw at `roll`. */
function draws(roll: number): void {
  vi.spyOn(Math, 'random').mockReturnValue(roll)
}

/** Do what answers. The line for where a staircase goes next, and the one
 *  under a practice's verdict, are made as the answer is given and kept with
 *  it, so the answer is given in the language they are looked for in. */
function answer(give: () => void, look: Look): void {
  withLocale(PSEUDO_LOCALE, give)
  look()
}

/** Answer Leap by the place of a pad, the narrowest interval's first: with
 *  twelve pads no digit stands for one. */
const pick = (place: number) => (): void => {
  const pads = within(screen.getByTestId('ear-stage-pads'))
  fireEvent.click(pads.getAllByRole('button')[place])
}

/** Leap's questions one after the other, each the interval that sounds and
 *  the one picked for it, by their places among the twelve. */
async function leapThrough(
  rounds: readonly (readonly [number, number])[],
  look: Look,
): Promise<void> {
  open(leap)
  look()
  for (const [i, [sounds, picked]] of rounds.entries()) {
    asked.item = LEAP_BANK[sounds].itemId
    await (i === 0 ? ask(look) : askNext(look))
    answer(pick(picked), look)
  }
  await plateNow()
  look()
}

const OCTAVE = 11
/** One semitone to eleven. */
const APART = Array.from({ length: OCTAVE }, (_, i) => i + 1)

const SCENES: Readonly<Record<string, Scene>> = {
  'Hairline, each tone the higher one, right and missed': async (look) => {
    open(hairline)
    look()
    for (const [i, [roll, right, wrong]] of (
      [
        [0.25, '1', '2'],
        [0.75, '2', '1'],
      ] as const
    ).entries()) {
      draws(roll)
      await (i === 0 ? ask(look) : askNext(look))
      answer(() => press(right), look)
      await askNext(look)
      answer(() => press(wrong), look)
    }
    await plateNow()
    look()
  },
  'Beat Hunt, each pair the beating one, right and missed': async (look) => {
    open(beatHunt)
    look()
    for (const [i, [roll, right, wrong]] of (
      [
        [0.25, '1', '2'],
        [0.75, '2', '1'],
      ] as const
    ).entries()) {
      draws(roll)
      await (i === 0 ? ask(look) : askNext(look))
      answer(() => press(right), look)
      await askNext(look)
      answer(() => press(wrong), look)
    }
    await plateNow()
    look()
  },
  'Beat Hunt down to a beat slower than one a second': async (look) => {
    draws(0.1)
    open(beatHunt)
    await ask(look)
    for (let step = 0; step < 6; step++) {
      answer(() => press('1'), look)
      await askNext(look)
    }
  },
  'Leap, an answer wider than the pick by every count': (look) =>
    leapThrough(
      APART.map((by) => [OCTAVE, OCTAVE - by]),
      look,
    ),
  'Leap, an answer narrower than the pick by every count': (look) =>
    leapThrough(
      APART.map((by) => [OCTAVE - by, OCTAVE]),
      look,
    ),
  'Leap, named right': (look) =>
    leapThrough(
      LEAP_BANK.map((_, place) => [place, place]),
      look,
    ),
  'a pair practice of Leap': async (look) => {
    // A practice shuffles its two: held here, it asks the slip's own first.
    draws(0.999)
    asked.item = 'leap:P5'
    open(leap)
    await ask()
    pick(4)()
    const plate = await plateNow()
    if (plate.kind !== 'rating') throw new Error('no rating on the plate')
    plate.slips[0].practise?.()
    await until('answer', look)
    answer(pick(4), look)
    stage().onStop?.()
    await until('done')
    look()
  },
  "a lesson's sets of Leap, of every size": async (look) => {
    draws(0.999)
    for (let size = 2; size < LEAP_BANK.length; size++) {
      cleanup()
      const ids = LEAP_BANK.slice(0, size).map((item) => item.itemId)
      const set = setOf('leap', ids)
      open(() => <LeapDrill onBack={back} subset={set} />)
      look()
    }
    await ask(look)
    answer(pick(1), look)
    await plateNow()
    look()
  },
  'Contour, each way it can go, right and missed': async (look) => {
    open(contour)
    look()
    let begun = false
    for (const [roll, cents, right, wrong] of [
      [0.25, 400, '1', '2'],
      [0.5, 25, '2', '3'],
      [0.8, 100, '3', '1'],
    ] as const) {
      draws(roll)
      asked.item = `contour:${cents}`
      for (const key of [right, wrong]) {
        await (begun ? askNext(look) : ask(look))
        begun = true
        answer(() => press(key), look)
      }
    }
    await plateNow()
    look()
  },
}

/** Each scene's lines, in the two languages. */
const walk = walksThrough(SCENES, { english: 'en', pseudo: PSEUDO_LOCALE })

/** What a screen reader hears of a pad that draws "Minor 2nd", which English
 *  alone spells out (`spokenLabel` in merc/room-context.ts). */
const SPELLED_OUT = /^(?:Minor|Major|Perfect) [a-z]+$/u

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

describe('Hairline, Beat Hunt, Leap and Contour in the pseudo-language', () => {
  it.each(Object.keys(SCENES))(
    'leaves no word in English of %s',
    async (name) => {
      const { english, pseudo } = await walk(name)

      // Turned back, the same screens are in English, line for line.
      const said = withWords(english).filter((line) => !SPELLED_OUT.test(line))
      expect(said.length).toBeGreaterThan(5)
      expect(withWords(pseudo).length).toBe(said.length)
      expect(inEnglish(pseudo)).toEqual([])
    },
  )

  it('writes which way a tone went, and how far, as one message', async () => {
    // That message has no letter of its own, only the dot between the two.
    const { english, pseudo } = await walk(
      'Contour, each way it can go, right and missed',
    )
    const howFar = [...pseudo].filter((line) => line.includes('¢'))

    expect([...english]).toEqual(
      expect.arrayContaining(['Up · 400¢', 'Down · 25¢']),
    )
    expect(howFar).toHaveLength(2)
    expect(howFar.map((line) => outsideMessages(line).trim())).toEqual(['', ''])
  })

  it('comes to every message of the drills and their instruments', async () => {
    for (const name of Object.keys(SCENES)) {
      tearDown()
      setUp()
      await walk(name)
    }

    // Contour always says how far the second tone went.
    expect(neverAsked('i18n:ear-lit-trace')).toEqual([
      'toldWay.up',
      'toldWay.down',
    ])
    expect(
      [
        'i18n:ear-hairline-drill',
        'i18n:ear-beat-hunt-drill',
        // "no beating" among them, which the older bench alone reads, for the
        // room it keeps for a verdict before the first question.
        'i18n:ear-beat-rate',
        'i18n:ear-leap-drill',
        'i18n:ear-contour-drill',
        'i18n:ear-room-loupe',
        'i18n:ear-lit-strings',
        'i18n:ear-lit-dial',
      ].flatMap((id) => neverAsked(id).map((message) => `${id} ${message}`)),
    ).toEqual([])
  }, 20_000)
})
