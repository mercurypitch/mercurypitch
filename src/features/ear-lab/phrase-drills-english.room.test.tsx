// ============================================================
// Echo and Span, held to their English
// ============================================================
//
// The Shape station's two drills that play a phrase and take it back: Echo
// asks for one of its bank, Span for a longer one each time the last was held.
// Every word they hand Merc's room (EAR_LAB_WITH_MERC) is asserted whole,
// tapped on the ladder and sung into the microphone: the room's name and its
// card, the task, the question, the ladder and the strip over it, the mic by
// where the question is, the verdict on each answer, Span's level and its
// plate's unit, and the notes under Begin. The stage is a stand-in that draws
// the console and the instrument as the room does, in its skins, and keeps the
// rest to read back (merc/time-drills.fixture.tsx). What only the older bench
// draws (the stage's mode and progress words, its own plate, its Next pad, the
// line while the phrase sounds, the note a slip was at) is not among them.
//
// Echo saves a wrong answer in the player's record in words. Those words are
// what a later screen counts and reads back, so they are pinned here too.

import { fireEvent, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as ItemBank from '@/lib/ear/item-bank'
import type * as Phrase from '@/lib/ear/phrase'
import type * as NativeBuild from '@/lib/native-build'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { earConfusions, setEarAnswerMode } from '@/stores/ear-lab-store'
import type { EarStageProps } from './EarStage'
import { EchoDrill } from './EchoDrill'
import { ask, asked, askNext, consoleNode, open, pads, plateNow, press, room, setUp, stage, StandInStage, tearDown, until, } from './merc/time-drills.fixture'
import { SpanDrill } from './SpanDrill'
import { sungNotes } from './sung-notes.fixture'

const mic = vi.hoisted(() => ({
  frames: [] as PitchFrame[],
  refused: false,
}))
/** The phrase Span plays next, cut to its level. */
const phrase = vi.hoisted(() => ({ next: [] as number[] }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  EAR_LAB_WITH_MERC: true,
  // The app, not the website, which draws the same room: the line of a
  // refused microphone names the phone's Settings.
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/features/exercises/feedback', () => ({ playTierSfx: vi.fn() }))
vi.mock('@/lib/audio-unlock', () => ({
  unlockAudio: vi.fn(async () => undefined),
  installAudioUnlock: vi.fn(),
  activateAudioPlayback: vi.fn(async () => undefined),
}))
vi.mock('./arming-cue', () => ({ useArmingCue: () => undefined }))
vi.mock('@/lib/mic-manager', () => ({
  micManager: {
    acquire: async () => {
      if (mic.refused) return Promise.reject({ kind: 'permission-denied' })
      return {} as MediaStream
    },
    release: () => undefined,
    getPreferredDevice: () => null,
    getResolvedDevice: () => null,
  },
}))
vi.mock('@/lib/pitch-f0-stream', () => ({
  createF0Stream: () => ({
    startTask: () => undefined,
    takeFrames: () => mic.frames,
    peekFrames: () => mic.frames,
    latest: () => null,
    latestLevel: () => 0,
    dispose: () => undefined,
  }),
}))
vi.mock('@/lib/ear/banks', async (importOriginal) => ({
  ...(await importOriginal<typeof Banks>()),
  pickBankItem: (bank: readonly EarBankItem[]) =>
    bank.find((item) => item.itemId === asked.item) ?? bank[0],
}))
// Do is middle C.
vi.mock('@/lib/ear/item-bank', async (importOriginal) => ({
  ...(await importOriginal<typeof ItemBank>()),
  roveRootMidi: () => 60,
}))
vi.mock('@/lib/ear/phrase', async (importOriginal) => ({
  ...(await importOriginal<typeof Phrase>()),
  randomPhrase: (length: number) => phrase.next.slice(0, length),
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const echo = (): JSX.Element => <EchoDrill onBack={() => undefined} />
const span = (): JSX.Element => <SpanDrill onBack={() => undefined} />

/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
/** The pads that begin a run, each its word, then its line. */
const leads = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('[data-merc="lead"]')].map(
    (pad) => pad.textContent,
  )
/** The notes under them. */
const under = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('p')].map((node) => node.textContent)
/** The notes in so far, as the strip shows them, and how many. */
const strip = (): (string | null)[] =>
  [
    ...screen
      .getByTestId('ear-phrase-strip')
      .querySelectorAll('[data-chip], [data-count]'),
  ].map((chip) => chip.textContent)
/** The mic by its name to a screen reader. */
const micName = (): string | null | undefined =>
  screen.queryByTestId('merc-mic')?.getAttribute('aria-label')

/** Tap a phrase back on the ladder, by its rungs. */
function tapped(...rungs: number[]): void {
  for (const rung of rungs) press(String(rung))
}

const LADDER = [
  '1, Do',
  '2, Re',
  '3, Mi',
  '4, Fa',
  '5, Sol',
  '6, La',
  '7, Ti',
  '1′, Do′',
]

/** What stands under the pad where the singer chose to sing and the phone gave
 *  no microphone. It names no pad: Echo's says Begin and Span's Practice run. */
const REFUSED =
  'The microphone is off for Mercury Pitch, so nothing started. Turn it on in Settings and start again, or answer by tapping.'

/** What the mic says of itself as a question goes by. */
const MIC_STEPS = [
  'Sing or play it back, the mic opens after the phrase',
  'Done, or wait for silence to close it',
  'Judged, the chain shows each note',
]

/** Ask for an answer by voice and hear this one: what the stage said once the
 *  phrase had sounded, and what the mic was called on the way. */
async function sung(
  midis: readonly number[],
  begin: () => Promise<unknown>,
): Promise<{ question: string; names: (string | null | undefined)[] }> {
  mic.frames = midis.length === 0 ? [] : sungNotes(midis)
  const names: (string | null | undefined)[] = []
  const look = (): void => {
    const name = micName()
    if (name !== undefined && names.at(-1) !== name) names.push(name)
  }
  room().again?.()
  await until('listen', look)
  look()
  await begin()
  const question = stage().status
  look()
  await until('reveal', look)
  look()
  return { question, names }
}

beforeEach(() => {
  setUp()
  mic.frames = []
  mic.refused = false
  phrase.next = [1, 5, 1, 3, 2, 4]
  setEarAnswerMode('echo', 'tap')
  setEarAnswerMode('span', 'tap')
})
afterEach(tearDown)

// ── Echo ────────────────────────────────────────────────────────

describe("Echo's words", () => {
  it('says what it asks at rest', () => {
    open(echo)

    expect(stage().name).toBe('Echo')
    expect(stage().measures).toBe('Shape · dictation')
    expect(stage().description).toBe(
      'A cadence plants the key, then a short phrase sounds: three to six notes. Tap it back on the ladder, note by note, in order: 1 is home, 1′ the home above. You can take a note back before the last one lands; the whole phrase is judged at once. A miss plays it again, slower. The bank grows from steps to leaps as the rating climbs.',
    )
    expect(stage().status).toBe(
      'A phrase in a planted key. Give it back in order.',
    )
    expect(room().prompt).toBe(
      'A phrase in a planted key. Give it back in order.',
    )
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
  })

  it('says how a phrase is sung back, before a run by voice', () => {
    setEarAnswerMode('echo', 'mic')
    open(echo)

    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([
      "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. Voice runs rate on their own track; the phrases keep the difficulty tapping set.",
    ])
  })

  it('asks for the phrase on the ladder, and says it back, right', async () => {
    asked.item = 'e-steps-up'
    open(echo)
    await ask()

    expect(stage().status).toBe('Tap it back on the ladder, note by note.')
    expect(padsAsk()).toBe('Tap the 3 notes back')
    expect(pads()).toEqual(LADDER)
    tapped(1, 2)
    expect(strip()).toEqual(['Do', 'Re', '2 of 3'])
    tapped(3)
    expect(stage().status).toBe('Yes. Do Re Mi.')

    asked.item = 'e-turn'
    await askNext()
    expect(padsAsk()).toBe('Tap the 4 notes back')
    tapped(1, 2, 3, 1)
    expect(stage().status).toBe('Yes. Do Re Mi Do.')
  })

  it('says what a missed phrase was, and saves what came back in syllables', async () => {
    asked.item = 'e-steps-up'
    open(echo)
    await ask()
    tapped(1, 3, 2)
    expect(stage().status).toBe('That was Do Re Mi. Listen again.')
    // The home above is a syllable of its own.
    await askNext()
    tapped(8, 7, 6)
    expect(earConfusions('echo')).toEqual({
      'e-steps-up>Do Mi Re': 1,
      'e-steps-up>Do′ Ti La': 1,
    })

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Echo rating',
      rightWord: 'tapped',
      outcomes: [
        { title: 'Do Re Mi (answered Do Mi Re)' },
        { title: 'Do Re Mi (answered Do′ Ti La)' },
      ],
      slips: [
        { expected: 'Do Re Mi', answered: 'Do Mi Re' },
        { expected: 'Do Re Mi', answered: 'Do′ Ti La' },
      ],
    })
  })

  it('names the mic as a phrase is sung back', async () => {
    setEarAnswerMode('echo', 'mic')
    asked.item = 'e-steps-up'
    open(echo)
    const { question, names } = await sung([60, 62, 64], () => until('answer'))

    expect(question).toBe(
      'Sing or play it back at your own pace, then take a breath.',
    )
    expect(names).toEqual(MIC_STEPS)
    expect(stage().status).toBe('Yes. Do Re Mi.')
    expect(strip()).toEqual(['Do', 'Re', 'Mi', '3 of 3'])
  })

  it('saves what was sung, or that nothing was heard, on the voice track', async () => {
    setEarAnswerMode('echo', 'mic')
    asked.item = 'e-steps-up'
    open(echo)
    // Do, then the leading tone, then Re.
    await sung([60, 71, 62], () => until('answer'))
    expect(stage().status).toBe('That was Do Re Mi. Listen again.')
    mic.frames = []
    await askNext()
    await until('reveal')

    expect(earConfusions('echo')).toEqual({})
    expect(earConfusions('echo-sing')).toEqual({
      'e-steps-up>Do Ti Re': 1,
      'e-steps-up>nothing the mic could hear': 1,
    })
    expect(await plateNow()).toMatchObject({
      rightWord: 'sang',
      outcomes: [
        { title: 'Do Re Mi (answered Do Ti Re)' },
        { title: 'Do Re Mi (answered nothing the mic could hear)' },
      ],
      // Silence is a miss, and no slip: nothing was taken for it.
      slips: [{ expected: 'Do Re Mi', answered: 'Do Ti Re', count: 1 }],
    })
  })

  it('says the microphone is off, and takes tapped answers once asked to', async () => {
    setEarAnswerMode('echo', 'mic')
    mic.refused = true
    open(echo)
    room().again?.()
    await vi.advanceTimersByTimeAsync(5000)

    expect(room().beat()).toBe('idle')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under().slice(1)).toEqual([REFUSED])
    fireEvent.click(screen.getByRole('button', { name: 'Use Tap instead' }))
    await until('answer')

    expect(stage().status).toBe('Tap it back on the ladder, note by note.')
    expect(pads()).toEqual(LADDER)
  })
})

// ── Span ────────────────────────────────────────────────────────

describe("Span's words", () => {
  it('says what it asks at rest', () => {
    open(span)

    expect(stage().name).toBe('Span')
    expect(stage().measures).toBe('Shape · span')
    expect(stage().description).toBe(
      'A cadence plants the key, then a phrase sounds: as many notes as the staircase says. Tap it back in order on the ladder; you can take a note back before the last one lands. Hold two phrases in a row and the next one grows by a note, slip and it shortens. The reading is notes held: the longest phrase your ear carries whole.',
    )
    expect(stage().status).toBe(
      'A phrase of 3 notes to start. Give it all back, and it grows while you keep up.',
    )
    expect(room().prompt).toBe(
      'A phrase of 3 notes to start. Give it all back, and it grows while you keep up.',
    )
    expect(leads()).toEqual([
      'Practice runabout a minute',
      'Calibrationabout 50 questions',
    ])
    expect(under()).toEqual([])
  })

  it('says how a phrase is sung back, before a run by voice', () => {
    setEarAnswerMode('span', 'mic')
    open(span)

    expect(leads()).toEqual(['Practice runabout a minute'])
    expect(under()).toEqual([
      "Sing or play the phrase back at your own pace once it has sounded: the strip shows each note the mic hears, and the answer closes itself after a moment's silence, or on Done. A sung run is practice only and reads on its own voice track; Calibration always taps.",
    ])
  })

  it('asks for the phrase on the ladder, and grows once two are held', async () => {
    open(span)
    await ask()

    expect(stage().status).toBe('Tap it back on the ladder, note by note.')
    expect(padsAsk()).toBe('Tap the 3 notes back')
    expect(pads()).toEqual(LADDER)
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Length 3\u00a0notes',
    })
    tapped(1, 5)
    expect(strip()).toEqual(['Do', 'Sol', '2 of 3'])
    tapped(1)
    expect(stage().status).toBe('Held. All 3 notes, Do Sol Do.')
    expect(stage().lastCall?.()?.consequence).toBe(
      'Length holds at 3\u00a0notes',
    )

    await askNext()
    tapped(1, 5, 1)
    expect(stage().lastCall?.()?.consequence).toBe(
      'Length 3\u00a0notes → 4\u00a0notes',
    )
    await askNext()
    expect(padsAsk()).toBe('Tap the 4 notes back')
    tapped(1, 5, 1, 3)
    expect(stage().status).toBe('Held. All 4 notes, Do Sol Do Mi.')
  })

  it('says where a phrase slipped, what it was and what was tapped', async () => {
    open(span)
    await ask()
    tapped(1, 4, 8)
    expect(stage().status).toBe(
      'Slipped at note 2 of 3. It was Do Sol Do, you tapped Do Fa Do′.',
    )
    expect(stage().lastCall?.()?.consequence).toBe(
      'Length 3\u00a0notes → 2\u00a0notes',
    )

    await askNext()
    expect(padsAsk()).toBe('Tap the 2 notes back')
    tapped(5, 5)
    expect(stage().status).toBe(
      'Slipped at note 1 of 2. It was Do Sol, you tapped Sol Sol.',
    )
  })

  it('names the mic as a phrase is sung back, and says what was sung', async () => {
    setEarAnswerMode('span', 'mic')
    open(span)
    const { question, names } = await sung([60, 67, 60], () => until('answer'))
    expect(question).toBe(
      'Sing or play it back at your own pace, then take a breath.',
    )
    expect(names).toEqual(MIC_STEPS)
    expect(stage().status).toBe('Held. All 3 notes, Do Sol Do.')

    // Do and Fa, and the third note never came.
    mic.frames = sungNotes([60, 65])
    await askNext()
    await until('reveal')
    expect(stage().status).toBe(
      'Slipped at note 2 of 3. It was Do Sol Do, you sang Do Fa.',
    )

    mic.frames = []
    await askNext()
    await until('reveal')
    expect(stage().status).toBe('Slipped at note 1 of 2. It was Do Sol.')
  })

  it('says the microphone is off, and takes tapped answers once asked to', async () => {
    setEarAnswerMode('span', 'mic')
    mic.refused = true
    open(span)
    room().again?.()
    await vi.advanceTimersByTimeAsync(5000)

    expect(room().beat()).toBe('idle')
    expect(leads()).toEqual(['Practice runabout a minute'])
    expect(under().slice(1)).toEqual([REFUSED])
    fireEvent.click(screen.getByRole('button', { name: 'Use Tap instead' }))
    await until('answer')

    expect(stage().status).toBe('Tap it back on the ladder, note by note.')
    expect(pads()).toEqual(LADDER)
  })

  it("writes the plate's reading in notes held", async () => {
    open(span)
    await ask()
    tapped(1, 5, 1)

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: 'notes held',
      unitShort: '\u00a0notes',
    })
  })
})
