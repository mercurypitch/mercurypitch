// ============================================================
// The mixing desk, its page and its three drills, held to their English
// ============================================================
//
// The Desk renders one source, a song of the singer's own or a loop of the
// app's, and offers three drills on it: Color asks which band of the mix was
// boosted, Weight which of two renders is the heavier, Critique what is wrong
// with the mix. Every word they hand Merc's room (EAR_LAB_WITH_MERC) is
// asserted whole: what the page says while its source renders, once it is
// there and when it could not be, its three tiles with their readings, and of
// each drill the room's name and its card, the task, the question, the pads,
// the verdict on every answer, where its level goes and the plate. Each drill
// is opened from the page, as a singer opens it. The stage is a stand-in that
// draws the console and the instrument as the room does, in its skins, and
// keeps the rest to read back (merc/time-drills.fixture.tsx). What only the
// older bench draws (the stage's mode and progress words in a drill, its own
// plate, the line while a render plays) is not among them.

import { screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { createEffect, createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as NativeBuild from '@/lib/native-build'
import { earConfusions, recordThresholdReading } from '@/stores/ear-lab-store'
import type { UvrSession } from '@/stores/uvr-store'
import { primeDeskSource, resetDeskStore } from './desk-store'
import { DeskView } from './DeskView'
import type { EarStageProps } from './EarStage'
import { plateLine } from './merc/merc-lines'
import { ask, asked, askNext, captions, consoleNode, instrumentName, open, pads, plateNow, press, rateAt, room, setUp, stage, StandInStage, tearDown, until, } from './merc/time-drills.fixture'
import type * as WildAnalysis from './wild-analysis'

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
const library = vi.hoisted(() => ({
  songs: [] as UvrSession[],
  /** Whether a song's stems are there to open. */
  stems: true,
}))
/** What rendering the app's own loop throws. It throws nothing unless told. */
const loop = vi.hoisted(() => ({ fails: undefined as unknown }))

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
vi.mock('@/stores/uvr-store', () => ({
  getAllUvrSessionsReactive: () => library.songs,
  getUvrSession: () => undefined,
}))
vi.mock('./wild-analysis', async (importOriginal) => ({
  ...(await importOriginal<typeof WildAnalysis>()),
  defaultDeps: () => ({
    stemUrl: async () => (library.stems ? 'blob:stem' : null),
    // Half of a stem has come, then the whole of it.
    fetchBytes: async (_: string, onProgress?: (part: number) => void) => {
      onProgress?.(0.5)
      return new ArrayBuffer(4)
    },
    decode: async () => buffer,
  }),
}))
vi.mock('./desk-render', () => ({
  renderFault: async () => buffer,
  renderHouseLoop: async () => {
    if (loop.fails !== undefined) throw loop.fails
    return buffer
  },
  renderSongMix: async () => buffer,
  matchLoudness: () => undefined,
  randomSliceStart: () => 0,
  songExcerptStart: () => 0,
}))
// A render plays for a while, so what is said as it plays is there to read.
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
const desk = (): JSX.Element => <DeskView onBack={back} />

const song = (name: string): UvrSession => ({
  sessionId: '8f3a9c1d',
  status: 'completed',
  progress: 100,
  createdAt: 1,
  originalFile: { name, size: 1, mimeType: 'audio/mpeg' },
})

/** The page with its source there, and the drill behind one of its tiles. */
function openDrill(key: '1' | '2' | '3'): void {
  primeDeskSource({ buffer, label: 'the house loop' })
  open(desk)
  press(key)
}

/** Ends what listens to a page, as the page is taken down. */
let hush = back

/** Every line the stage says from here on, each as it comes. */
function linesSaid(): string[] {
  const said: string[] = []
  createRoot((dispose) => {
    hush = dispose
    createEffect(() => {
      const line = stage().status
      if (said.at(-1) !== line) said.push(line)
    })
  })
  return said
}

/** A run begun: what the instrument says of itself until the first answer is
 *  due, each as it comes. */
async function namesAsked(): Promise<(string | undefined)[]> {
  const names: (string | undefined)[] = []
  await ask(() => {
    if (names.at(-1) !== instrumentName()) names.push(instrumentName())
  })
  return names
}

/** The page's tiles, and a drill's pad that begins a run: each its word, then
 *  the line under it. */
const leads = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('[data-merc="lead"]')].map(
    (pad) => pad.textContent,
  )
/** The lines of text under them. */
const under = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('p')].map((node) => node.textContent)
/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
/** What each pad draws, its word under its name. */
const padsDraw = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.textContent)
/** Where the staircase goes from a verdict, in Merc's room. */
const goesTo = (): string | undefined => stage().lastCall?.()?.consequence

/** Hold every draw at `roll`. */
function draws(roll: number): void {
  vi.spyOn(Math, 'random').mockReturnValue(roll)
}

function startOver(): void {
  hush()
  tearDown()
  setUp()
  resetDeskStore()
  library.songs = []
  library.stems = true
  loop.fails = undefined
}

beforeEach(startOver)
afterEach(() => {
  hush()
  tearDown()
  vi.restoreAllMocks()
})

const RENDERING = 'Rendering the desk’s source'
const NOTE =
  'Every trial is a slice of the source rendered through the fault under test, on this device, with nothing prerecorded. The desk reads on its own plate.'

const BANDS = [
  { label: '125 Hz', word: 'low', spoken: '125 Hz, low' },
  { label: '250 Hz', word: 'low-mid', spoken: '250 Hz, low-mid' },
  { label: '500 Hz', word: 'mid', spoken: '500 Hz, mid' },
  // A word much longer than its band is said for the two.
  { label: '1 kHz', word: 'upper-mid', spoken: 'upper-mid' },
  { label: '2 kHz', word: 'presence', spoken: 'presence' },
  { label: '4 kHz', word: 'air', spoken: '4 kHz, air' },
] as const

// ── The page ────────────────────────────────────────────────────

describe("the Desk's page", () => {
  it('names itself, its three drills and what each asks', () => {
    primeDeskSource({ buffer, label: 'the house loop' })
    open(desk)

    expect(stage().name).toBe('The desk')
    expect(stage().mode).toBe('the mixing desk')
    expect(stage().status).toBe(
      'On the house loop: three drills, each on its own plate.',
    )
    expect(leads()).toEqual([
      'Colorwhich band was boosted · unmeasured',
      'Weightwhich render is heavier · unmeasured',
      'Critiquename the fault · unrated',
    ])
    expect(under()).toEqual([NOTE])
    expect(instrumentName()).toBe("The desk's 6 strips at rest")
    expect(captions()).toEqual(['EQ', ...BANDS.map(({ label }) => label)])
  })

  it("has each drill's last reading on its tile, and Critique's rating", () => {
    for (const [drillId, value] of [
      ['desk-colour', 3.26],
      ['desk-weight', 12],
    ] as const) {
      recordThresholdReading({
        drillId,
        value,
        spread: 1,
        tracks: 1,
        source: 'practice',
      })
    }
    rateAt('desk-critique', 1300)
    primeDeskSource({ buffer, label: 'the house loop' })
    open(desk)

    expect(leads()).toEqual([
      'Colorwhich band was boosted · 3.3\u00a0dB',
      'Weightwhich render is heavier · 12.0\u00a0dB',
      expect.stringMatching(/^Critiquename the fault · rating\u00a013\d\d$/u),
    ])
  })

  it('says each step of a song as it opens and mixes it, then names it', async () => {
    library.songs = [song('Blue Moon.mp3')]
    open(desk)
    const said = linesSaid()
    await vi.advanceTimersByTimeAsync(0)

    expect(said).toEqual([
      `${RENDERING}…`,
      `${RENDERING}: opening the vocal · 0%`,
      `${RENDERING}: opening the vocal · 12%`,
      `${RENDERING}: opening the vocal · 24%`,
      `${RENDERING}: opening the vocal · 30%`,
      `${RENDERING}: opening the instrumental · 30%`,
      `${RENDERING}: opening the instrumental · 42%`,
      `${RENDERING}: opening the instrumental · 54%`,
      `${RENDERING}: opening the instrumental · 60%`,
      `${RENDERING}: opening the bass · 60%`,
      `${RENDERING}: opening the bass · 72%`,
      `${RENDERING}: opening the bass · 84%`,
      `${RENDERING}: opening the bass · 90%`,
      `${RENDERING}: opening the stems · 90%`,
      `${RENDERING}: rendering the mix · 90%`,
      'On Blue Moon: three drills, each on its own plate.',
    ])
  })

  it('has a name for a song whose file has none', async () => {
    library.songs = [song('.mp3')]
    open(desk)
    await vi.advanceTimersByTimeAsync(0)

    expect(stage().status).toBe(
      'On Song 8f3a9c: three drills, each on its own plate.',
    )
  })

  it('plays the house loop where there is no song, or no stems of one', async () => {
    open(desk)
    const said = linesSaid()
    await vi.advanceTimersByTimeAsync(0)
    expect(said).toEqual([
      `${RENDERING}…`,
      'On the house loop: three drills, each on its own plate.',
    ])

    startOver()
    library.songs = [song('Blue Moon.mp3')]
    library.stems = false
    open(desk)
    await vi.advanceTimersByTimeAsync(0)
    expect(stage().status).toBe(
      'On the house loop: three drills, each on its own plate.',
    )
  })

  it("says in its own words that it has no source, never in the browser's", async () => {
    const logged = vi.spyOn(console, 'warn').mockReturnValue()
    for (const thrown of [
      Object.create(null),
      new Error('Unable to decode audio data'),
    ]) {
      startOver()
      loop.fails = thrown
      open(desk)
      await vi.advanceTimersByTimeAsync(0)
      expect(stage().status).toBe('The desk could not render its source.')
      expect(under()).toEqual(['The desk could not render its source.', NOTE])
      expect(logged).toHaveBeenLastCalledWith(expect.any(String), thrown)
    }
  })
})

// ── Color ───────────────────────────────────────────────────────

describe("Color's words", () => {
  it('says what it asks before a run', () => {
    openDrill('1')

    expect(stage().name).toBe('Color')
    expect(stage().measures).toBe('Color · the desk')
    expect(stage().description).toBe(
      'A slice of the mix plays with one octave band boosted (125 Hz to 4 kHz, six bands). Name the band. The boost shrinks while you are right and widens when you slip; the reading is the smallest boost you still place. Practice only: the desk reads on its own plate and the Column never moves for it.',
    )
    expect(stage().status).toBe('One band is boosted. Which?')
    expect(room().prompt).toBe('One band is boosted. Which?')
    expect(leads()).toEqual(['Practice runabout a minute'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe("The desk's 6 strips at rest")
  })

  it('asks for the band, and names the six pads', async () => {
    draws(0)
    openDrill('1')

    expect(await namesAsked()).toEqual([
      "The desk's 6 strips at rest",
      "The desk's 6 strips, the mix playing",
      "The desk's 6 strips at rest",
    ])
    expect(room().line()).toMatchObject({ level: 'Boost 12.0\u00a0dB' })
    expect(stage().status).toBe('Which band was boosted?')
    expect(padsAsk()).toBe('Which band?')
    expect(padsDraw()).toEqual(BANDS.map(({ label, word }) => label + word))
    expect(pads()).toEqual(BANDS.map(({ spoken }) => spoken))
  })

  it.each(BANDS.map((band, i) => [band.label, band.word, i] as const))(
    'names the band and its boost, right and missed: %s, %s',
    async (label, word, i) => {
      draws((i + 0.5) / BANDS.length)
      openDrill('1')
      await ask()
      press(String(i + 1))
      expect(stage().status).toBe(`Right. The ${label} band, up 12.0\u00a0dB.`)
      expect(goesTo()).toBe('Boost holds at 12.0\u00a0dB')
      expect(instrumentName()).toBe(
        `The desk's 6 strips: ${label} (${word}), +12.0\u00a0dB · ${word}`,
      )
      expect(captions().at(-1)).toBe(`+12.0\u00a0dB · ${word}`)

      await askNext()
      press(String(((i + 1) % BANDS.length) + 1))
      expect(stage().status).toBe(
        `It was ${label}, up 12.0\u00a0dB. The boost widens.`,
      )
      expect(goesTo()).toBe('Boost 12.0\u00a0dB → 24.0\u00a0dB')
    },
  )

  it('reads the smallest boost still placed, on the plate and in Merc’s line', async () => {
    draws(0)
    openDrill('1')
    await ask()
    // Two right and one wrong, over and over: every third answer is a turn.
    for (let trial = 0; room().beat() !== 'done' && trial < 60; trial++) {
      press(trial % 3 === 2 ? '2' : '1')
      await until('reveal')
      while (room().beat() === 'reveal') {
        if (room().parked()) room().next()
        await vi.advanceTimersByTimeAsync(20)
      }
      if (room().beat() !== 'done') await until('answer')
    }
    const plate = room().plate?.()
    if (plate?.kind !== 'threshold' || plate.value === null) {
      throw new Error('the run read nothing')
    }

    expect(plate).toMatchObject({ unit: 'dB boost', unitShort: '\u00a0dB' })
    expect(plateLine(plate)).toBe(
      `${plate.value.toFixed(1)}\u00a0dB boost. A first reading.`,
    )
  })
})

// ── Weight ──────────────────────────────────────────────────────

describe("Weight's words", () => {
  it('says what it asks before a run', () => {
    openDrill('2')

    expect(stage().name).toBe('Weight')
    expect(stage().measures).toBe('Color · the desk')
    expect(stage().description).toBe(
      'The same slice of the mix twice; one carries a low shelf under 120 Hz, the two matched for loudness. Say which is heavier. The shelf thins while you are right and thickens when you slip; the reading is the thinnest shelf you still hear. Practice only: the desk reads on its own plate and the Column never moves for it.',
    )
    expect(stage().status).toBe('Two renders. Which has the weight?')
    expect(room().prompt).toBe('Two renders. Which has the weight?')
    expect(leads()).toEqual(['Practice runabout a minute'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe("The desk's 2 strips at rest")
    expect(captions()).toEqual(['EQ', 'The first', 'The second'])
  })

  it('says which of the two plays, then asks for the heavier', async () => {
    draws(0.25)
    openDrill('2')

    expect(await namesAsked()).toEqual([
      "The desk's 2 strips at rest",
      "The desk's 2 strips, the first playing",
      "The desk's 2 strips, the second playing",
      "The desk's 2 strips at rest",
    ])
    expect(room().line()).toMatchObject({ level: 'Shelf 6.0\u00a0dB' })
    expect(stage().status).toBe('Which carried the heavier low end?')
    expect(padsAsk()).toBe('Which was heavier?')
    expect(pads()).toEqual(['The first', 'The second'])
    expect(padsDraw()).toEqual(['The first', 'The second'])
  })

  it.each([
    ['first', 0.25, '1', '2'],
    ['second', 0.75, '2', '1'],
  ] as const)(
    'says that the %s was heavier, right and missed',
    async (which, roll, right, wrong) => {
      draws(roll)
      openDrill('2')
      await ask()
      press(right)
      expect(stage().status).toBe(
        `Right. The ${which} had the weight, a 6.0\u00a0dB shelf under 120 Hz.`,
      )
      expect(goesTo()).toBe('Shelf holds at 6.0\u00a0dB')
      expect(instrumentName()).toBe(
        `The desk's 2 strips: The ${which} (the shelf)`,
      )
      expect(captions()).toEqual([
        'EQ',
        'The first',
        'The second',
        `The ${which} (the shelf)`,
      ])

      await askNext()
      press(wrong)
      expect(stage().status).toBe(
        `It was the ${which}, a 6.0\u00a0dB shelf under 120 Hz. The shelf thickens.`,
      )
      expect(goesTo()).toBe('Shelf 6.0\u00a0dB → 12.0\u00a0dB')
    },
  )

  it('has its unit on the plate', async () => {
    openDrill('2')
    await ask()

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: 'dB shelf',
      unitShort: '\u00a0dB',
    })
  })
})

// ── Critique ────────────────────────────────────────────────────

const FAULTS = [
  { id: 'mud', label: 'Mud', name: 'Mud: a build-up around 250 Hz' },
  { id: 'box', label: 'Box', name: 'Box: a hump around 500 Hz' },
  { id: 'harsh', label: 'Harsh', name: 'Harsh: a peak around 3 kHz' },
  {
    id: 'sibilance',
    label: 'Sibilance',
    name: 'Sibilance: a shelf of air from 8 kHz',
  },
  {
    id: 'pumping',
    label: 'Pumping',
    name: 'Pumping: a compressor breathing on the beat',
  },
  {
    id: 'narrow',
    label: 'Narrow',
    name: 'Narrow: the stereo folded to the middle',
  },
] as const

describe("Critique's words", () => {
  it('says what it asks before a run', () => {
    openDrill('3')

    expect(stage().name).toBe('Critique')
    expect(stage().measures).toBe('Color · the desk')
    expect(stage().description).toBe(
      "A slice of the mix with one thing wrong: mud around 250 Hz, box around 500, harshness at 3 kHz, sibilance from 8 kHz, a compressor pumping, or the stereo folded narrow. Name the fault. A miss plays it again. Rated on the desk's own track; the Column never moves for it.",
    )
    expect(stage().status).toBe('One thing is wrong with this mix. What?')
    expect(room().prompt).toBe('One thing is wrong with this mix. What?')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe("The desk's 6 strips at rest")
    expect(captions()).toEqual(['EQ', ...FAULTS.map(({ label }) => label)])
  })

  it('asks for the fault, and names the six pads', async () => {
    openDrill('3')

    expect(await namesAsked()).toEqual([
      "The desk's 6 strips at rest",
      "The desk's 6 strips, the mix playing",
      "The desk's 6 strips at rest",
    ])
    expect(stage().status).toBe('Name the fault.')
    expect(padsAsk()).toBe('Name the fault.')
    expect(pads()).toEqual(FAULTS.map(({ label }) => label))
    expect(padsDraw()).toEqual(FAULTS.map(({ label }) => label))
  })

  it.each(FAULTS.map(({ id, name }, i) => [name, id, i] as const))(
    'names the fault in full, right and missed: %s',
    async (name, id, i) => {
      asked.item = `critique:${id}`
      openDrill('3')
      await ask()
      press(String(i + 1))
      expect(stage().status).toBe(`Yes. ${name}.`)
      expect(instrumentName()).toBe(`The desk's 6 strips: ${name}`)
      expect(captions().at(-1)).toBe(name)

      await askNext()
      press(String(((i + 1) % FAULTS.length) + 1))
      expect(stage().status).toBe(`That was ${name}. Listen again.`)
    },
  )

  it('names one fault taken for another on the plate, and saves it by its id', async () => {
    asked.item = 'critique:mud'
    openDrill('3')
    await ask()
    press('1')
    await askNext()
    press('2')
    await askNext()
    press('2')
    const plate = await plateNow()

    expect(plate).toMatchObject({
      kind: 'rating',
      source: 'Critique rating',
      rightWord: 'named',
      outcomes: [
        { correct: true, title: 'Mud: a build-up around 250 Hz' },
        {
          correct: false,
          title:
            'Mud: a build-up around 250 Hz (answered Box: a hump around 500 Hz)',
        },
        {
          correct: false,
          title:
            'Mud: a build-up around 250 Hz (answered Box: a hump around 500 Hz)',
        },
      ],
      slips: [{ expected: 'Mud', answered: 'Box', count: 2 }],
    })
    expect(plateLine(plate)).toMatch(/\. Mud slipped to Box twice\.$/u)
    expect(earConfusions('desk-critique')).toEqual({
      'critique:mud>critique:box': 2,
    })
  })

  it('names the two of a pair practice, and what came back', async () => {
    // A practice shuffles its two: held here, it asks the slip's own first.
    draws(0.999)
    asked.item = 'critique:pumping'
    openDrill('3')
    await ask()
    press('6')
    const plate = await plateNow()
    if (plate.kind !== 'rating') throw new Error('no rating on the plate')
    plate.slips[0].practise?.()
    await until('answer')
    expect(room().practising?.()).toEqual(['Pumping', 'Narrow'])

    press('6')
    expect(goesTo()).toBe('You named Narrow: the stereo folded to the middle')
    stage().onStop?.()
    await until('done')
    expect(room().plate?.()).toMatchObject({
      kind: 'practice',
      against: ['Pumping', 'Narrow'],
      owner: { drill: 'Critique', set: false },
    })
  })
})
