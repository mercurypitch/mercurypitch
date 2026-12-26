// ============================================================
// Stack, Cadence and Bassline, held to their English
// ============================================================
//
// Stack sounds one chord and asks for its quality; Cadence strums three or
// four chords and asks which progression they were; Bassline walks four bass
// roots under a held chord and has them tapped back. Every word they hand
// Merc's room (EAR_LAB_WITH_MERC) is asserted whole: the room's name and its
// card, the task, the question, the pads, the verdict on each answer and what
// Compare says of a miss, a lesson's set, the plate, and what their lit
// instruments say of themselves. The record keeps ids, and for a Bassline
// slip the line that was tapped, so those are here as well. The stage is a
// stand-in that draws the console and the instrument as the room does, in its
// skins, and keeps the rest to read back (merc/time-drills.fixture.tsx). What
// only the older bench draws (the stage's mode and progress words, its own
// plate, its Next pad, the line while the chords sound, the root a slip began
// at) is not among them.

import { screen, within } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import { progressionInLine as held } from '@/lib/ear/progressions'
import type * as NativeBuild from '@/lib/native-build'
import { earConfusions } from '@/stores/ear-lab-store'
import { BasslineDrill } from './BasslineDrill'
import { CadenceDrill } from './CadenceDrill'
import type { EarStageProps } from './EarStage'
import { plateLine } from './merc/merc-lines'
import { reportLine } from './merc/report-lines'
import { ask, asked, askNext, captions, consoleNode, instrumentName, open, pads, plateNow, press, room, setOf, setUp, stage, StandInStage, tearDown, until, } from './merc/time-drills.fixture'
import { CONFUSION_SECTIONS } from './report-data'
import { StackDrill } from './StackDrill'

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
vi.mock('./guitar-chords', () => ({
  createStrummer: () => ({ strum: () => undefined, cancel: () => undefined }),
}))
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const back = (): void => undefined
const stack = (): JSX.Element => <StackDrill onBack={back} />
/** Stack on a lesson's set, its chords by their short ids. */
const stackOn = (chords: string) => (): JSX.Element => (
  <StackDrill
    onBack={back}
    subset={setOf(
      'stack',
      chords.split(' ').map((id) => `stack:${id}`),
    )}
  />
)
const cadence = (): JSX.Element => <CadenceDrill onBack={back} />
const bassline = (): JSX.Element => <BasslineDrill onBack={back} />

/** The pads that begin a run, each its word, then its line. */
const leads = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('[data-merc="lead"]')].map(
    (pad) => pad.textContent,
  )
/** The notes under them. */
const under = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('p')].map((node) => node.textContent)
/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
/** What each pad draws, its short name over its name. */
const padsDraw = (): (string | null)[] =>
  within(screen.getByTestId('ear-stage-pads'))
    .getAllByRole('button')
    .map((pad) => pad.textContent)
/** The two names Compare has for the miss on the stage. */
const compared = () => room().compare?.names()

/** A run begun: what the instrument says of itself until the first answer is
 *  due, each as it comes. */
async function namesAsked(): Promise<(string | undefined)[]> {
  const names: (string | undefined)[] = []
  await ask(() => {
    if (names.at(-1) !== instrumentName()) names.push(instrumentName())
  })
  return names
}

/** Hold every draw, so a practice asks its first item first, and Cadence's
 *  menu is the first three of the others and then the one that plays. */
function holdTheDraws(): void {
  vi.spyOn(Math, 'random').mockReturnValue(0.999)
}

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

// ── Stack ───────────────────────────────────────────────────────

/** The six, plainest first: the pad's short name and its name, how a screen
 *  reader says the two, and Compare's name for the chord. */
const SIX = [
  { id: 'maj', short: 'Maj', name: 'Major', pad: 'Maj, Major', chord: 'major' },
  { id: 'min', short: 'Min', name: 'Minor', pad: 'Min, Minor', chord: 'minor' },
  {
    id: 'dim',
    short: 'Dim',
    name: 'Diminished',
    pad: 'Diminished',
    chord: 'diminished',
  },
  {
    id: 'aug',
    short: 'Aug',
    name: 'Augmented',
    pad: 'Augmented',
    chord: 'augmented',
  },
  {
    id: 'sus4',
    short: 'Sus4',
    name: 'Suspended 4th',
    pad: 'Suspended fourth',
    chord: 'suspended fourth',
  },
  {
    id: 'dom7',
    short: '7',
    name: 'Dominant 7th',
    pad: 'Dominant seventh',
    chord: 'dominant seventh',
  },
] as const

describe("Stack's words", () => {
  it('says what it asks at rest', () => {
    open(stack)

    expect(stage().name).toBe('Stack')
    expect(stage().measures).toBe('Color · chord quality')
    expect(stage().description).toBe(
      'One chord, roved root. Name its quality. Color hearing starts here: major and minor first, then the qualities that take years by accident and weeks on purpose.',
    )
    expect(stage().status).toBe('One chord. Name its quality.')
    expect(room().prompt).toBe('One chord. Name its quality.')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe('A stack of discs at rest')
    expect(captions()).toEqual(['0', '12', 'semitones'])
  })

  it('asks for the quality, and names the six pads', async () => {
    open(stack)

    expect(await namesAsked()).toEqual([
      'A stack of discs, the chord sounding',
      'A stack of discs at rest',
    ])
    expect(stage().status).toBe('Which quality was that?')
    expect(padsAsk()).toBe('Which quality was that?')
    expect(padsDraw()).toEqual(SIX.map(({ short, name }) => short + name))
    expect(pads()).toEqual(SIX.map(({ pad }) => pad))
  })

  it.each(SIX.map((chord, i) => [chord.name, chord, i] as const))(
    'names the chord, right and missed, and for Compare: %s',
    async (name, { id, chord }, i) => {
      const other = SIX[(i + 1) % SIX.length]
      asked.item = `stack:${id}`
      open(stack)
      await ask()
      press(String(i + 1))
      expect(stage().status).toBe(`Yes. ${name}.`)
      expect(instrumentName()).toBe(
        `A stack of ${id === 'dom7' ? 4 : 3} discs: ${name}`,
      )
      expect(captions().at(-1)).toBe(name)

      await askNext()
      press(String(SIX.indexOf(other) + 1))
      expect(stage().status).toBe(`That was ${name}. Listen again.`)
      expect(compared()).toEqual({
        answer: `the ${chord} chord`,
        pick: `${other.chord} chord`,
      })
    },
  )

  it('names one chord taken for another on the plate, and saves it by its id', async () => {
    asked.item = 'stack:maj'
    open(stack)
    await ask()
    press('1')
    await askNext()
    press('6')
    await askNext()
    press('6')
    const plate = await plateNow()

    expect(plate).toMatchObject({
      kind: 'rating',
      source: 'Stack rating',
      rightWord: 'named',
      outcomes: [
        { correct: true, title: 'Major' },
        { correct: false, title: 'Major (answered Dominant 7th)' },
        { correct: false, title: 'Major (answered Dominant 7th)' },
      ],
      slips: [{ expected: 'Major', answered: 'Dominant 7th', count: 2 }],
    })
    expect(plateLine(plate)).toMatch(
      /\. Major slipped to Dominant 7th twice\.$/u,
    )
    expect(earConfusions('stack')).toEqual({ 'stack:maj>stack:dom7': 2 })
  })

  it("names both chords of a mix-up in Merc's line over the report", () => {
    const section = CONFUSION_SECTIONS.find((map) => map.drillId === 'stack')
    if (section === undefined) throw new Error('the report maps no Stack')
    const lines = SIX.map(({ id }, i) =>
      reportLine([], {
        section,
        confusion: {
          expected: `stack:${id}`,
          answered: `stack:${SIX[(i + 1) % SIX.length].id}`,
          count: 2,
          rate: null,
        },
      }),
    )

    expect(lines).toEqual([
      'Nothing sealed yet. Major slips to Minor the most.',
      'Nothing sealed yet. Minor slips to Diminished the most.',
      'Nothing sealed yet. Diminished slips to Augmented the most.',
      'Nothing sealed yet. Augmented slips to Suspended 4th the most.',
      'Nothing sealed yet. Suspended 4th slips to Dominant 7th the most.',
      'Nothing sealed yet. Dominant 7th slips to Major the most.',
    ])
  })

  it.each([
    [
      'maj dom7',
      'Begin12 rounds · major and dominant 7th',
      'Only major and dominant 7th this time, two of the six. Rated on their own: your Stack rating stays as it is.',
    ],
    [
      'min dim aug sus4',
      'Begin12 rounds · minor, diminished, augmented and suspended 4th',
      'Only minor, diminished, augmented and suspended 4th this time, four of the six. Rated on their own: your Stack rating stays as it is.',
    ],
  ])('says what a set of its chords asks: %s', (chords, begin, note) => {
    open(stackOn(chords))

    expect(leads()).toEqual([begin])
    expect(under()).toEqual([note])
  })

  it('has the pads of a set, and rates it apart', async () => {
    // A set is shuffled as it is asked: held here, its first comes first.
    holdTheDraws()
    open(stackOn('maj dom7'))
    await ask()
    expect(padsDraw()).toEqual(['MajMajor', '7Dominant 7th'])
    press('2')
    expect(stage().status).toBe('That was Major. Listen again.')
    expect(compared()).toEqual({
      answer: 'the major chord',
      pick: 'dominant seventh chord',
    })

    expect(await plateNow()).toMatchObject({
      source: 'Stack rating on this set',
      outcomes: [{ title: 'Major (answered Dominant 7th)' }],
    })
  })

  it('names the two of a pair practice, and what came back', async () => {
    holdTheDraws()
    asked.item = 'stack:min'
    open(stack)
    await ask()
    press('3')
    const plate = await plateNow()
    if (plate.kind !== 'rating') throw new Error('no rating on the plate')
    plate.slips[0].practise?.()
    await until('answer')
    expect(room().practising?.()).toEqual(['Minor', 'Diminished'])

    press('3')
    expect(stage().status).toBe('That was Minor. Listen again.')
    expect(stage().lastCall?.()?.consequence).toBe('You named Diminished')
    stage().onStop?.()
    await until('done')
    expect(room().plate?.()).toMatchObject({
      kind: 'practice',
      against: ['Minor', 'Diminished'],
      owner: { drill: 'Stack', set: false },
    })
  })
})

// ── Cadence ─────────────────────────────────────────────────────

describe("Cadence's words", () => {
  it('says what it asks at rest', () => {
    open(cadence)

    expect(stage().name).toBe('Cadence')
    expect(stage().measures).toBe('Function · progression')
    expect(stage().description).toBe(
      'A progression strummed in a roved key: one of eight, each three or four chords long. Name it in numerals from four pads; the other three are drawn fresh every round, so the menu never gives it away. A miss strums it again, slower. Hearing the progression, not the chords, is the point: I-V-vi-IV is a shape before it is four names.',
    )
    expect(stage().status).toBe(
      'A progression on the guitar. Which one was it?',
    )
    expect(room().prompt).toBe('A progression on the guitar. Which one was it?')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe('4 chord orbs at rest')
  })

  it('says which chord sounds, then asks for the progression by its numerals', async () => {
    holdTheDraws()
    asked.item = 'cadence:I-vi-ii-V'
    open(cadence)

    expect(await namesAsked()).toEqual([
      '4 chord orbs at rest',
      '4 chord orbs, chord 1 sounding',
      '4 chord orbs, chord 2 sounding',
      '4 chord orbs, chord 3 sounding',
      '4 chord orbs, chord 4 sounding',
      '4 chord orbs at rest',
    ])
    expect(stage().status).toBe('Which progression was that?')
    expect(padsAsk()).toBe('Which progression was that?')
    expect(pads()).toEqual(['I-IV-V', 'I-V-vi-IV', 'ii-V-I', 'I-vi-ii-V'])
    expect(padsDraw()).toEqual(['I-IV-V', 'I-V-vi-IV', 'ii-V-I', 'I-vi-ii-V'])
  })

  it('names the progression, right and missed, and both for Compare', async () => {
    holdTheDraws()
    asked.item = 'cadence:ii-V-I'
    open(cadence)
    await ask()
    press('4')
    expect(stage().status).toBe(`Yes. ${held('ii-V-I')}.`)
    expect(instrumentName()).toBe('3 chord orbs lifted to their roots: ii-V-I')
    expect(captions()).toEqual(['ii', 'V', 'I', 'ii-V-I'])

    await askNext()
    press('2')
    expect(stage().status).toBe(`That was ${held('ii-V-I')}. Listen again.`)
    expect(compared()).toEqual({ answer: 'ii-V-I', pick: 'I-V-vi-IV' })

    const plate = await plateNow()
    expect(plate).toMatchObject({
      kind: 'rating',
      source: 'Cadence rating',
      rightWord: 'named',
      outcomes: [
        { correct: true, title: held('ii-V-I') },
        { correct: false, title: held('ii-V-I (answered I-V-vi-IV)') },
      ],
      slips: [
        { expected: held('ii-V-I'), answered: held('I-V-vi-IV'), count: 1 },
      ],
    })
    expect(plateLine(plate)).toContain(
      `. ${held('ii-V-I')} slipped to ${held('I-V-vi-IV')} once.`,
    )
    expect(earConfusions('cadence')).toEqual({
      'cadence:ii-V-I>cadence:I-V-vi-IV': 1,
    })
  })
})

// ── Bassline ────────────────────────────────────────────────────

/** The keys, one after another. */
const tap = (keys: string): void => {
  for (const key of keys) press(key)
}

describe("Bassline's words", () => {
  it('says what it asks at rest', () => {
    open(bassline)

    expect(stage().name).toBe('Bassline')
    expect(stage().measures).toBe('Function · root motion')
    expect(stage().description).toBe(
      "The tonic chord rings on the guitar while four bass roots walk under it. Tap the roots back in order on the ladder, in numerals: I first, always, then wherever the line went. You can take one back before the last one lands; the whole line is judged at once. A miss plays it again, slower. This is the bass player's hearing: not the chords, the floor under them.",
    )
    expect(stage().status).toBe(
      'Four bass roots under a held tonic. Tap them back in order.',
    )
    expect(room().prompt).toBe(
      'Four bass roots under a held tonic. Tap them back in order.',
    )
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
    expect(instrumentName()).toBe(
      'A chain of 4 beads, their heights not yet shown',
    )
  })

  it('asks for the four roots on the ladder of numerals', async () => {
    asked.item = 'bassline:1451'
    open(bassline)
    expect(await namesAsked()).toEqual([
      'A chain of 4 beads, their heights not yet shown',
      'A chain of 4 beads, note 1 sounding',
      'A chain of 4 beads, note 2 sounding',
      'A chain of 4 beads, note 3 sounding',
      'A chain of 4 beads, note 4 sounding',
      'A chain of 4 beads, their heights not yet shown',
    ])
    expect(stage().status).toBe('Tap the roots back on the ladder, in order.')
    expect(
      screen.getByRole('group', { name: 'Tap the 4 roots back' }),
    ).toBeTruthy()
  })

  it('names the line, right and missed, and saves a slip as what was tapped', async () => {
    asked.item = 'bassline:1451'
    open(bassline)
    await ask()
    tap('1451')
    expect(stage().status).toBe(`Yes. ${held('I-IV-V-I')}.`)

    await askNext()
    tap('1455')
    expect(stage().status).toBe(`That was ${held('I-IV-V-I')}. Listen again.`)
    expect(compared()).toEqual({ answer: 'I-IV-V-I', pick: 'I-IV-V-V' })
    expect(earConfusions('bassline')).toEqual({
      'bassline:1451>I-IV-V-V': 1,
    })

    const plate = await plateNow()
    expect(plate).toMatchObject({
      kind: 'rating',
      source: 'Bassline rating',
      rightWord: 'tapped',
      outcomes: [
        { correct: true, title: held('I-IV-V-I') },
        { correct: false, title: held('I-IV-V-I (answered I-IV-V-V)') },
      ],
    })
  })
})
