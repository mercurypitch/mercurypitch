// ============================================================
// The Shape station's Leap and Contour, held to their English
// ============================================================
//
// Leap plays two notes and asks which interval they make; Contour plays two
// quick tones and asks which way the second went. Every word they hand Merc's
// room (EAR_LAB_WITH_MERC) is asserted whole: the room's name and its card,
// the task, the question, the pads, the verdict on each answer and what
// Compare says of a miss, a lesson's set, the plate, and what their lit
// instruments say of themselves. Compare names an interval in two forms, with
// its article and without, and counts what lies between two of them, so all
// twelve and every count are here. The stage is a stand-in that draws the
// console and the instrument as the room does, in its skins, and keeps the
// rest to read back (merc/time-drills.fixture.tsx). What only the older bench
// draws (the stage's mode and progress words, its own plate, its Next pad, the
// line while the notes sound) is not among them.

import { fireEvent, screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as NativeBuild from '@/lib/native-build'
import { earConfusions } from '@/stores/ear-lab-store'
import { ContourDrill } from './ContourDrill'
import type { EarStageProps } from './EarStage'
import { LeapDrill } from './LeapDrill'
import { ask, asked, askNext, captions, consoleNode, instrumentName, open, pads, plateNow, press, room, setOf, setUp, stage, StandInStage, tearDown, until, } from './merc/time-drills.fixture'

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

const leap = (): JSX.Element => <LeapDrill onBack={() => undefined} />
/** Leap on a lesson's set, its intervals by their short names. */
const leapOn = (intervals: string) => (): JSX.Element => (
  <LeapDrill
    onBack={() => undefined}
    subset={setOf(
      'leap',
      intervals.split(' ').map((id) => `leap:${id}`),
    )}
  />
)
const contour = (): JSX.Element => <ContourDrill onBack={() => undefined} />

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
/** The last text the instrument draws. */
const lastCaption = (): string | null | undefined => captions().at(-1)

/** What each pad draws, its short name over its name. */
const padsDraw = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.textContent)

/** Answer Leap by an interval's short name: with twelve pads no digit stands
 *  for one. */
function pick(interval: string): void {
  const named = TWELVE.find(({ short }) => short === interval)
  fireEvent.click(
    within(screen.getByTestId('ear-stage-pads')).getByRole('button', {
      name: named?.pad,
    }),
  )
}

/** The next question, begun or sent for. */
async function question(ofRun: 'first' | 'next'): Promise<void> {
  await (ofRun === 'first' ? ask() : askNext())
}

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

// ── Leap ────────────────────────────────────────────────────────

/** The twelve, from the narrowest: the pad's name to a screen reader, and the
 *  two Compare has, the answer with its article and the pick without. */
const TWELVE = [
  { short: 'm2', pad: 'Minor second', answer: 'the minor second' },
  { short: 'M2', pad: 'Major second', answer: 'the major second' },
  { short: 'm3', pad: 'Minor third', answer: 'the minor third' },
  { short: 'M3', pad: 'Major third', answer: 'the major third' },
  { short: 'P4', pad: 'Perfect fourth', answer: 'the fourth' },
  { short: 'TT', pad: 'Tritone', answer: 'the tritone' },
  { short: 'P5', pad: 'Perfect fifth', answer: 'the fifth' },
  { short: 'm6', pad: 'Minor sixth', answer: 'the minor sixth' },
  { short: 'M6', pad: 'Major sixth', answer: 'the major sixth' },
  { short: 'm7', pad: 'Minor seventh', answer: 'the minor seventh' },
  { short: 'M7', pad: 'Major seventh', answer: 'the major seventh' },
  { short: 'P8', pad: 'Octave', answer: 'the octave' },
] as const

const PICKED = [
  'minor second',
  'major second',
  'minor third',
  'major third',
  'fourth',
  'tritone',
  'fifth',
  'minor sixth',
  'major sixth',
  'minor seventh',
  'major seventh',
  'octave',
]

/** How far each lies from the first, in Compare's words. */
const APART = [
  'One semitone',
  'Two semitones',
  'Three semitones',
  'Four semitones',
  'Five semitones',
  'Six semitones',
  'Seven semitones',
  'Eight semitones',
  'Nine semitones',
  'Ten semitones',
  'Eleven semitones',
]

describe("Leap's words", () => {
  it('says what it asks at rest', () => {
    open(leap)

    expect(stage().name).toBe('Leap')
    expect(stage().measures).toBe('Shape · interval')
    expect(stage().description).toBe(
      'Two notes, one distance. Name the interval. The supporting vocabulary drill: Home trains the hearing that transfers, Leap names the spans inside it.',
    )
    expect(stage().status).toBe('Two notes. Name the distance between them.')
    expect(room().prompt).toBe('Two notes. Name the distance between them.')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe('An arc of twelve semitones at rest')
    expect(captions()).toEqual(['root', 'octave'])
  })

  it('says each step of a question, and names the twelve pads', async () => {
    open(leap)
    const names: (string | undefined)[] = []
    await ask(() => names.push(instrumentName()))

    expect(names).toEqual([
      'An arc of twelve semitones, note 1 sounding',
      'An arc of twelve semitones, note 2 sounding',
      'An arc of twelve semitones, the needle hunting',
    ])
    expect(stage().status).toBe('Which interval was that?')
    expect(padsAsk()).toBe('Which interval was that?')
    expect(pads()).toEqual(TWELVE.map(({ pad }) => pad))
    expect(padsDraw()).toEqual([
      'm2Minor 2nd',
      'M2Major 2nd',
      'm3Minor 3rd',
      'M3Major 3rd',
      'P4Perfect 4th',
      'TTTritone',
      'P5Perfect 5th',
      'm6Minor 6th',
      'M6Major 6th',
      'm7Minor 7th',
      'M7Major 7th',
      'P8Octave',
    ])
  })

  it('names the interval, right and missed, and how many semitones it has', async () => {
    asked.item = 'leap:P5'
    open(leap)
    await ask()
    pick('P5')
    expect(stage().status).toBe('Yes. Perfect 5th.')
    expect(instrumentName()).toBe(
      'An arc of twelve semitones: Perfect 5th, 7 semitones',
    )
    expect(captions()).toEqual(['root', 'octave', 'Perfect 5th', '7 semitones'])

    asked.item = 'leap:P8'
    await askNext()
    pick('m7')
    expect(stage().status).toBe('That was Octave. Listen again.')
    expect(instrumentName()).toBe(
      'An arc of twelve semitones: Octave, 12 semitones',
    )
    expect(lastCaption()).toBe('12 semitones')

    // One of them is drawn as one, and read out as "1 semitones".
    asked.item = 'leap:m2'
    await askNext()
    pick('M2')
    expect(stage().status).toBe('That was Minor 2nd. Listen again.')
    expect(instrumentName()).toBe(
      'An arc of twelve semitones: Minor 2nd, 1 semitones',
    )
    expect(captions()).toEqual(['root', 'octave', 'Minor 2nd', '1 semitone'])
  })

  it('compares an answer wider than the pick, every one of the twelve', async () => {
    open(leap)
    const said: unknown[] = []
    for (const { short } of TWELVE.slice(1)) {
      asked.item = `leap:${short}`
      await question(said.length === 0 ? 'first' : 'next')
      pick('m2')
      const compare = room().compare
      said.push([compare?.names(), compare?.difference?.()])
    }

    expect(said).toEqual(
      TWELVE.slice(1).map(({ answer }, i) => [
        { answer, pick: 'minor second' },
        `${APART[i]} wider.`,
      ]),
    )
  })

  it('compares an answer narrower than the pick, every one of the twelve', async () => {
    asked.item = 'leap:m2'
    open(leap)
    const said: unknown[] = []
    for (const { short } of TWELVE.slice(1)) {
      await question(said.length === 0 ? 'first' : 'next')
      pick(short)
      const compare = room().compare
      said.push([compare?.names(), compare?.difference?.()])
    }

    expect(said).toEqual(
      PICKED.slice(1).map((picked, i) => [
        { answer: 'the minor second', pick: picked },
        `${APART[i]} narrower.`,
      ]),
    )
  })

  it('names the rating on the plate, and an interval taken for another', async () => {
    asked.item = 'leap:P5'
    open(leap)
    await ask()
    pick('P5')
    await askNext()
    pick('P4')
    await askNext()
    pick('P4')
    expect(earConfusions('leap')).toEqual({ 'leap:P5>leap:P4': 2 })

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Leap rating',
      rightWord: 'named',
      outcomes: [
        { correct: true, title: 'Perfect 5th' },
        { correct: false, title: 'Perfect 5th (answered Perfect 4th)' },
        { correct: false, title: 'Perfect 5th (answered Perfect 4th)' },
      ],
      slips: [{ expected: 'Perfect 5th', answered: 'Perfect 4th', count: 2 }],
    })
  })

  it('says what a set of its intervals asks, and rates it apart', async () => {
    // A set is shuffled as it is asked: held here, its first comes first.
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    open(leapOn('P4 TT P5 P8'))
    expect(leads()).toEqual(['Begin12 rounds · P4, TT, P5 and P8'])
    expect(under()).toEqual([
      'Only P4, TT, P5 and P8 this time, four of the twelve. Rated on their own: your Leap rating stays as it is.',
    ])

    await ask()
    expect(padsDraw()).toEqual([
      'P4Perfect 4th',
      'TTTritone',
      'P5Perfect 5th',
      'P8Octave',
    ])
    press('2')
    expect(stage().status).toBe('That was Perfect 4th. Listen again.')
    expect(room().compare?.names()).toEqual({
      answer: 'the fourth',
      pick: 'tritone',
    })
    expect(room().compare?.difference?.()).toBe('One semitone narrower.')

    expect(await plateNow()).toMatchObject({
      source: 'Leap rating on this set',
      outcomes: [{ title: 'Perfect 4th (answered Tritone)' }],
    })
  })

  it('names the two of a pair practice, what came back, and whose rating holds', async () => {
    // A practice shuffles its two: held here, it asks the slip's own first.
    vi.spyOn(Math, 'random').mockReturnValue(0.999)
    asked.item = 'leap:P5'
    open(leap)
    await ask()
    pick('P4')
    const plate = await plateNow()
    if (plate.kind !== 'rating') throw new Error('no rating on the plate')
    plate.slips[0].practise?.()
    await until('answer')

    expect(room().practising?.()).toEqual(['Perfect 5th', 'Perfect 4th'])
    pick('P4')
    expect(stage().status).toBe('That was Perfect 5th. Listen again.')
    expect(stage().lastCall?.()?.consequence).toBe('You named Perfect 4th')

    stage().onStop?.()
    await until('done')
    expect(room().plate?.()).toMatchObject({
      kind: 'practice',
      against: ['Perfect 5th', 'Perfect 4th'],
      source: 'Leap rating',
      owner: { drill: 'Leap', set: false },
    })
  })
})

// ── Contour ─────────────────────────────────────────────────────

/** The coin that sends the second tone each way. */
const COIN = { up: 0.25, down: 0.5, same: 0.8 } as const
type Way = keyof typeof COIN
const KEYS: Readonly<Record<Way, string>> = { up: '1', down: '2', same: '3' }

/** Contour's second tone goes this way, by this many cents. */
function sends(way: Way, cents = 100): void {
  vi.spyOn(Math, 'random').mockReturnValue(COIN[way])
  asked.item = `contour:${cents}`
}

describe("Contour's words", () => {
  it('says what it asks at rest', () => {
    open(contour)

    expect(stage().name).toBe('Contour')
    expect(stage().measures).toBe('Shape · direction')
    expect(stage().description).toBe(
      'Two quick tones: up, down or the same? Easy until the gaps shrink: the top tier plays quarter-tone and finer moves, where contour hearing meets raw discrimination.',
    )
    expect(stage().status).toBe(
      'Two quick tones. Which way did the second one go?',
    )
    expect(room().prompt).toBe(
      'Two quick tones. Which way did the second one go?',
    )
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(instrumentName()).toBe('A pen trace at rest')
    expect(captions()).toEqual(['first tone', 'the second tone: your call'])
  })

  it('says each step of a question, and names the three pads', async () => {
    sends('up')
    open(contour)
    const names: (string | undefined)[] = []
    await ask(() => names.push(instrumentName()))

    expect(names).toEqual([
      'A pen trace, the first tone drawing',
      'A pen trace, the second tone sounding',
      'A pen trace waiting at the second tone',
    ])
    expect(stage().status).toBe('Which way did it move?')
    expect(padsAsk()).toBe('Which way did it move?')
    expect(pads()).toEqual(['Up', 'Down', 'Same'])
  })

  it.each([
    ['up', 400, 'Up', 'up', 'went up, 400 cents', 'Up · 400¢'],
    ['down', 25, 'Down', 'down', 'went down, 25 cents', 'Down · 25¢'],
    ['same', 100, 'The same', 'the same', 'was the same', 'The same'],
  ] as const)(
    'says which way it went, right and missed: %s',
    async (way, cents, alone, inLine, told, written) => {
      sends(way, cents)
      open(contour)
      await ask()
      press(KEYS[way])
      expect(stage().status).toBe(`Yes. ${alone}.`)
      expect(instrumentName()).toBe(`A pen trace: the second tone ${told}`)
      expect(captions()).toEqual([
        'first tone',
        'the second tone: your call',
        written,
      ])

      await askNext()
      press(way === 'up' ? '2' : '1')
      expect(stage().status).toBe(`That was ${inLine}. Listen again.`)
      expect(instrumentName()).toBe(`A pen trace: the second tone ${told}`)
    },
  )

  it('names both ways for Compare, each as the answer and as the pick', async () => {
    const said: unknown[] = []
    open(contour)
    for (const [answer, picked] of [
      ['up', 'down'],
      ['down', 'same'],
      ['same', 'up'],
    ] as const) {
      sends(answer)
      await question(said.length === 0 ? 'first' : 'next')
      press(KEYS[picked])
      said.push(room().compare?.names())
    }

    expect(said).toEqual([
      { answer: 'the rise', pick: 'fall' },
      { answer: 'the fall', pick: 'repeated note' },
      { answer: 'the repeated note', pick: 'rise' },
    ])
    expect(room().compare?.difference?.()).toBeNull()
  })

  it('names the rating on the plate, and one way taken for another', async () => {
    open(contour)
    const rounds = [
      ['same', 'same'],
      ['up', 'same'],
      ['up', 'same'],
      ['same', 'down'],
      ['down', 'up'],
    ] as const
    for (const [i, [answer, picked]] of rounds.entries()) {
      sends(answer)
      await question(i === 0 ? 'first' : 'next')
      press(KEYS[picked])
    }
    expect(earConfusions('contour')).toEqual({
      'up>same': 2,
      'same>down': 1,
      'down>up': 1,
    })

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Contour rating',
      outcomes: [
        { correct: true, title: 'The same' },
        { correct: false, title: 'Up (answered the same)' },
        { correct: false, title: 'Up (answered the same)' },
        { correct: false, title: 'The same (answered down)' },
        { correct: false, title: 'Down (answered up)' },
      ],
      slips: [
        { expected: 'Up', answered: 'Same', answeredInLine: 'the same' },
        { expected: 'Same', answered: 'Down', answeredInLine: 'down' },
        { expected: 'Down', answered: 'Up', answeredInLine: 'up' },
      ],
    })
  })
})
