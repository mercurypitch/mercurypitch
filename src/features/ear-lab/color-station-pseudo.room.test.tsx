// ============================================================
// The Color station in the pseudo-language
// ============================================================
//
// Stack, Cadence, Bassline and the Desk, its page and its three drills, as
// Merc's room (EAR_LAB_WITH_MERC) draws them, with its lit instruments. Each is
// opened in English and turned to the pseudo-language as it stands: at rest,
// through a question, at each verdict, on the plate, on a lesson's set and in a
// pair practice, and the Desk's page while it prepares its mix. The
// pseudo-language accents every letter that comes through the language layer,
// so a plain letter left is English in the code, or a word handed to a message
// as a value. None is, but for a band's frequency and a chord's numeral, which
// are written alike in every language (FIGURES).
//
// The walk is held to every message of the nine modules it draws.
//
// What only the older bench draws (a drill's mode and progress words, its own
// plate, the line it says while its sound plays) stays in English and is not
// walked. Bassline's beads are any phrase's: its drill is walked for its own
// words, and merc/lit/lit-chain.messages.ts with Echo and Span.

import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import { STACK_BANK } from '@/lib/ear/banks'
import { CRITIQUE_BANK, DESK_BANDS } from '@/lib/ear/desk'
import { PSEUDO_LOCALE } from '@/lib/i18n/locale'
import { withLocale } from '@/lib/i18n/testing'
import type * as NativeBuild from '@/lib/native-build'
import { recordThresholdReading } from '@/stores/ear-lab-store'
import type { UvrSession } from '@/stores/uvr-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { outsideMessages } from '@/tests/helpers/pseudo-sweep'
import { BasslineDrill } from './BasslineDrill'
import { CadenceDrill } from './CadenceDrill'
import { primeDeskSource, resetDeskStore } from './desk-store'
import { DeskView } from './DeskView'
import type { EarStageProps } from './EarStage'
import type { Scene } from './merc/time-drills.fixture'
import { ask, asked, askNext, inEnglish, open, plateNow, press, rateAt, setOf, setUp, stage, StandInStage, tearDown, until, walksThrough, withWords, } from './merc/time-drills.fixture'
import { StackDrill } from './StackDrill'
import type * as WildAnalysis from './wild-analysis'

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
vi.mock('@/lib/ear/desk.messages', (original) =>
  noting(original, 'i18n:ear-desk'),
)
vi.mock('./desk-view.messages', (original) =>
  noting(original, 'i18n:ear-desk-view'),
)
vi.mock('./desk-drills.messages', (original) =>
  noting(original, 'i18n:ear-desk-drills'),
)
vi.mock('./stack-drill.messages', (original) =>
  noting(original, 'i18n:ear-stack-drill'),
)
vi.mock('./cadence-drill.messages', (original) =>
  noting(original, 'i18n:ear-cadence-drill'),
)
vi.mock('./bassline-drill.messages', (original) =>
  noting(original, 'i18n:ear-bassline-drill'),
)
vi.mock('./merc/lit/lit-desk.messages', (original) =>
  noting(original, 'i18n:ear-lit-desk'),
)
vi.mock('./merc/lit/lit-discs.messages', (original) =>
  noting(original, 'i18n:ear-lit-discs'),
)
vi.mock('./merc/lit/lit-orbs.messages', (original) =>
  noting(original, 'i18n:ear-lit-orbs'),
)

/** What stands in for a decoded render. */
const buffer = vi.hoisted(
  () =>
    ({
      duration: 252,
      numberOfChannels: 2,
      sampleRate: 44_100,
      length: 8,
      getChannelData: () => new Float32Array(8),
    }) as unknown as AudioBuffer,
)
/** The singer's songs, and whether the app's own loop fails to render. */
const mixes = vi.hoisted(() => ({
  songs: [] as UvrSession[],
  loopFails: false,
}))
/** Preparing a mix takes a moment, so each step of it is there to read. */
const aMoment = vi.hoisted(
  () => () => new Promise<void>((resolve) => setTimeout(resolve, 20)),
)

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
}))
vi.mock('@/features/exercises/feedback', () => ({
  playTierSfx: vi.fn(),
  gradeForScore: () => 'B',
}))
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
vi.mock('./guitar-chords', () => ({
  createStrummer: () => ({ strum: () => undefined, cancel: () => undefined }),
}))
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => mixes.songs,
  getUvrSession: () => undefined,
}))
vi.mock('./wild-analysis', async (importOriginal) => ({
  ...(await importOriginal<typeof WildAnalysis>()),
  defaultDeps: () => ({
    stemUrl: async () => 'blob:stem',
    fetchBytes: async () => {
      await aMoment()
      return new ArrayBuffer(4)
    },
    decode: async () => buffer,
  }),
}))
vi.mock('./desk-render', () => ({
  renderFault: async () => buffer,
  renderHouseLoop: async () => {
    if (mixes.loopFails) throw Object.create(null)
    return buffer
  },
  renderSongMix: async () => {
    await aMoment()
    return buffer
  },
  matchLoudness: () => undefined,
  randomSliceStart: () => 0,
  songExcerptStart: () => 0,
}))
vi.mock('./wild-player', () => ({
  playExcerpt: () => ({
    done: new Promise<void>((resolve) => setTimeout(resolve, 200)),
    cancel: () => undefined,
  }),
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const back = (): void => undefined
const stack = (): JSX.Element => <StackDrill onBack={back} />
const cadence = (): JSX.Element => <CadenceDrill onBack={back} />
const bassline = (): JSX.Element => <BasslineDrill onBack={back} />

type Look = () => void

/** Hold every draw at `roll`. */
function draws(roll: number): void {
  vi.spyOn(Math, 'random').mockReturnValue(roll)
}

/** Press a key that answers. The line for where a staircase goes next, and the
 *  one under a practice's verdict, are made as the answer is given and kept
 *  with it, so the answer is given in the language they are looked for in. */
function answer(key: string, look: Look): void {
  withLocale(PSEUDO_LOCALE, () => press(key))
  look()
}

/** Each of a drill's items asked twice, named right and then as the next one
 *  along, by the places of their pads; then the plate. */
async function everyItem(
  bank: readonly { readonly itemId: string }[],
  look: Look,
): Promise<void> {
  look()
  for (const [i, { itemId }] of bank.entries()) {
    asked.item = itemId
    await (i === 0 ? ask(look) : askNext(look))
    answer(String(i + 1), look)
    await askNext(look)
    answer(String(((i + 1) % bank.length) + 1), look)
  }
  await plateNow()
  look()
}

/** A slip of one item for another, then the practice on the two that the
 *  plate offers for it. */
async function practiceOn(
  item: string,
  picked: string,
  look: Look,
): Promise<void> {
  // A practice shuffles its two: held here, it asks the slip's own first.
  draws(0.999)
  asked.item = item
  await ask()
  press(picked)
  const plate = await plateNow()
  if (plate.kind !== 'rating') throw new Error('no rating on the plate')
  plate.slips[0].practise?.()
  await until('answer', look)
  answer(picked, look)
  stage().onStop?.()
  await until('done')
  look()
}

/** The Desk's page, opened. A song has a name without a letter in it. */
function openDesk(mix: 'primed' | 'song' | 'loop' | 'none'): void {
  resetDeskStore()
  mixes.loopFails = mix === 'none'
  mixes.songs =
    mix === 'song'
      ? [
          {
            sessionId: '8f3a9c1d',
            status: 'completed',
            progress: 100,
            createdAt: 1,
            originalFile: {
              name: '4′33″.mp3',
              size: 1,
              mimeType: 'audio/mpeg',
            },
          },
        ]
      : []
  if (mix === 'primed') primeDeskSource({ buffer, label: '4′33″' })
  open(() => <DeskView onBack={back} />)
}

/** The page's mix prepared, with a look each time the page says something
 *  new. */
async function prepared(look: Look): Promise<void> {
  let seen = ''
  for (let ms = 0; ms < 400; ms += 5) {
    if (stage().status !== seen) look()
    seen = stage().status
    await vi.advanceTimersByTimeAsync(5)
  }
}

/** Color's bands or Weight's renders, each the one it asks for, named right
 *  and then as the next one along; then the plate. */
async function everyDraw(count: number, look: Look): Promise<void> {
  look()
  for (let i = 0; i < count; i++) {
    draws((i + 0.5) / count)
    await (i === 0 ? ask(look) : askNext(look))
    answer(String(i + 1), look)
    await askNext(look)
    answer(String(((i + 1) % count) + 1), look)
  }
  await plateNow()
  look()
}

const SCENES: Readonly<Record<string, Scene>> = {
  "the Desk's page as it opens a song and mixes it": async (look) => {
    openDesk('song')
    await prepared(look)
  },
  "the Desk's page on the house loop, each drill with a reading": async (
    look,
  ) => {
    openDesk('loop')
    await prepared(look)
    for (const drillId of ['desk-colour', 'desk-weight']) {
      recordThresholdReading({
        drillId,
        value: 3.3,
        spread: 1,
        tracks: 1,
        source: 'practice',
      })
    }
    rateAt('desk-critique', 1300)
    look()
  },
  "the Desk's page with no mix to play": async (look) => {
    openDesk('none')
    await prepared(look)
  },
  'Color, each band, right and missed': async (look) => {
    openDesk('primed')
    press('1')
    await everyDraw(DESK_BANDS.length, look)
  },
  'Weight, each render the heavier, right and missed': async (look) => {
    openDesk('primed')
    press('2')
    await everyDraw(2, look)
  },
  'Critique, each fault, right and missed': async (look) => {
    openDesk('primed')
    press('3')
    await everyItem(CRITIQUE_BANK, look)
  },
  'a pair practice of Critique': async (look) => {
    openDesk('primed')
    press('3')
    await practiceOn('critique:pumping', '6', look)
  },
  'Stack, each quality, right and missed': async (look) => {
    open(stack)
    await everyItem(STACK_BANK, look)
  },
  'a pair practice of Stack': async (look) => {
    open(stack)
    await practiceOn('stack:min', '3', look)
  },
  "a lesson's sets of Stack": async (look) => {
    const ids = STACK_BANK.map(({ itemId }) => itemId)
    for (const set of [ids.slice(0, 4), ids.slice(4)]) {
      tearDown()
      setUp()
      open(() => <StackDrill onBack={back} subset={setOf('stack', set)} />)
      look()
    }
    asked.item = ids[4]
    await ask(look)
    answer('2', look)
    await plateNow()
    look()
  },
  'Cadence, named right and missed': async (look) => {
    // Held here, the menu is three of the others, then the one that plays.
    draws(0.999)
    asked.item = 'cadence:ii-V-I'
    open(cadence)
    look()
    await ask(look)
    answer('4', look)
    await askNext(look)
    answer('2', look)
    await plateNow()
    look()
  },
  'Bassline, tapped back right and missed': async (look) => {
    asked.item = 'bassline:1451'
    open(bassline)
    look()
    await ask(look)
    for (const root of '1451') answer(root, look)
    await askNext(look)
    for (const root of '1455') answer(root, look)
    await plateNow()
    look()
  },
}

/** Each scene's lines, in the two languages. */
const walk = walksThrough(SCENES, { english: 'en', pseudo: PSEUDO_LOCALE })

/** What a screen reader hears of a pad that draws "Suspended 4th", which
 *  English alone spells out (`spokenLabel` in merc/room-context.ts). */
const SPELLED_OUT = /^(?:Suspended fourth|Dominant seventh)$/u
/** A band's unit and a chord's numeral. */
const FIGURES = /(?<![a-z])(?:k?Hz|[iv]+°?)(?![a-z])/giu
const withoutFigures = (lines: Iterable<string>): string[] =>
  [...lines].map((line) => line.replaceAll(FIGURES, ''))

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

describe('The Color station in the pseudo-language', () => {
  it.each(Object.keys(SCENES))(
    'leaves no word in English of %s',
    async (name) => {
      const { english, pseudo } = await walk(name)

      // Turned back, the same screens are in English, line for line.
      const said = withWords(english).filter((line) => !SPELLED_OUT.test(line))
      expect(said.length).toBeGreaterThan(5)
      expect(withWords(pseudo).length).toBe(said.length)
      expect(inEnglish(withoutFigures(pseudo))).toEqual([])
    },
  )

  it('writes a band, and how far it was up, as one message each', async () => {
    // Neither has a letter of its own, only marks around what it is given. The
    // band stands within the instrument's name, whose own brackets come off
    // first.
    const { english, pseudo } = await walk('Color, each band, right and missed')
    const lifts = [...pseudo].filter((line) => /^⟦?\+/u.test(line))
    const names = [...pseudo].filter((line) => line.includes('Hz ('))

    expect([...english]).toEqual(
      expect.arrayContaining([
        '+12.0\u00a0dB · low',
        "The desk's 6 strips: 125 Hz (low), +12.0\u00a0dB · low",
      ]),
    )
    expect(lifts.map((line) => outsideMessages(line).trim())).toEqual(
      DESK_BANDS.map(() => ''),
    )
    expect(
      names.map((line) => outsideMessages(line.slice(1, -1)).includes('Hz')),
    ).toEqual(DESK_BANDS.map(() => false))
  })

  it('comes to every message of the drills and their instruments', async () => {
    for (const name of Object.keys(SCENES)) {
      tearDown()
      setUp()
      await walk(name)
    }

    expect(
      [
        'i18n:ear-desk',
        'i18n:ear-desk-view',
        'i18n:ear-desk-drills',
        'i18n:ear-stack-drill',
        'i18n:ear-cadence-drill',
        'i18n:ear-bassline-drill',
        'i18n:ear-lit-desk',
        'i18n:ear-lit-discs',
        'i18n:ear-lit-orbs',
      ].flatMap((id) => neverAsked(id).map((message) => `${id} ${message}`)),
    ).toEqual([])
  }, 20_000)
})
