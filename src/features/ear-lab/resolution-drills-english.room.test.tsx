// ============================================================
// The Resolution station's two drills, held to their English
// ============================================================
//
// Hairline plays two tones a little apart and asks which was higher; Beat
// Hunt plays two pairs of tones and asks which pair was beating. Every word
// they hand Merc's room (EAR_LAB_WITH_MERC) is asserted whole: the room's name
// and its card, the task, the question, the pads, the level the run line and
// the staircase name, the verdict on each answer, the plate's units, and what
// their lit instruments draw and say of themselves. The stage is a stand-in
// that draws the console and the instrument as the room does, in its skins,
// and keeps the rest to read back (merc/time-drills.fixture.tsx). What only
// the older bench draws (the stage's mode and progress words, its own plate,
// its Next pad, the line while the tones sound) is not among them, but for the
// verdict it keeps room for: that is the drill's own.

import { screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { BeatHuntDrill } from './BeatHuntDrill'
import type { EarStageProps } from './EarStage'
import { HairlineDrill } from './HairlineDrill'
import { ask, askNext, captions, consoleNode, instrumentName, open, pads, plateNow, press, room, setUp, stage, StandInStage, tearDown, } from './merc/time-drills.fixture'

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
vi.mock('./stage-switch', () => ({
  EarStage: (props: EarStageProps) => <StandInStage stage={props} />,
}))

const hairline = (): JSX.Element => <HairlineDrill onBack={() => undefined} />
const beatHunt = (): JSX.Element => <BeatHuntDrill onBack={() => undefined} />

/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
/** The pads that begin a run, each its word, then its line. */
const leads = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('[data-merc="lead"]')].map(
    (pad) => pad.textContent,
  )
/** The verdict the stage keeps room for from a run's first question. */
const verdictReserved = (): string | undefined =>
  stage().reserve?.()?.lastCall.line

/** Hold the draw: under a half, a question's first tone or pair is the one
 *  asked for, and from a half on its second. The base pitch rises with it. */
function draws(roll: number): void {
  vi.spyOn(Math, 'random').mockReturnValue(roll)
}

/** Answer two questions right: the staircase goes a step finer. */
async function finer(key: string): Promise<void> {
  press(key)
  await askNext()
  press(key)
  await askNext()
}

beforeEach(setUp)
afterEach(() => {
  tearDown()
  vi.restoreAllMocks()
})

// ── Hairline ────────────────────────────────────────────────────

/** What the loupe draws under every state: its scale, then its gap. */
const SCALE = ['+50¢', '0', '−50¢']

describe("Hairline's words", () => {
  it('says what it asks at rest', () => {
    open(hairline)

    expect(stage().name).toBe('Hairline')
    expect(stage().cardName).toBe('Hairline')
    expect(stage().measures).toBe('Resolution · cents')
    expect(stage().description).toBe(
      'Two tones; pick the higher one. The gap keeps shrinking toward the finest difference your ear still resolves. That number, in cents, is your reading. It falls as you improve, and there is no ceiling to park at.',
    )
    expect(stage().status).toBe('Two tones. Which one was higher?')
    expect(room().prompt).toBe('Two tones. Which one was higher?')
    expect(leads()).toEqual([
      'Practice runabout a minute',
      'Calibrationabout 50 questions',
    ])
    expect(instrumentName()).toBe(
      'An upright scale under a loupe: two hairlines 50.0¢ apart',
    )
    expect(captions()).toEqual([...SCALE, '50.0¢', '1', '2'])
  })

  it('keeps its name on the card of the sealed calibration', () => {
    open(() => <HairlineDrill onBack={() => undefined} ritual />)

    expect(stage().name).toBe('Calibration')
    expect(stage().cardName).toBe('Hairline')
  })

  it('says each step of a question, and names the two pads', async () => {
    open(hairline)
    const playing: (string | null | undefined)[] = []
    await ask(() => playing.push(room().pinned?.()))

    expect(playing).toContain('Playing 1 of 2')
    expect(stage().status).toBe(
      'Which tone was higher, the first or the second?',
    )
    expect(padsAsk()).toBe('Which tone was higher?')
    expect(pads()).toEqual(['The first', 'The second'])
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Gap 50.0¢',
    })
    expect(verdictReserved()).toBe(
      'The second was higher by 50.0¢. The gap widens.',
    )
    // The loupe says nothing of either tone before the answer.
    expect(instrumentName()).toBe(
      'An upright scale under a loupe: two hairlines 50.0¢ apart',
    )
  })

  it.each([
    [0.25, 'first', '1', '2'],
    [0.75, 'second', '2', '1'],
  ])(
    'says at %d that the %s tone was higher, right and missed',
    async (roll, which, right, wrong) => {
      draws(roll)
      open(hairline)
      await ask()
      press(right)
      expect(stage().status).toBe(`Right. The ${which} was higher by 50.0¢.`)
      expect(stage().lastCall?.()?.consequence).toBe('Gap holds at 50.0¢')
      expect(instrumentName()).toBe(
        `An upright scale under a loupe: two hairlines 50.0¢ apart, magnified 1 time, the ${which} tone higher`,
      )
      expect(captions()).toEqual([
        ...SCALE,
        '50.0¢',
        `The ${which}, higher`,
        '×1',
        '1',
        '2',
      ])

      await askNext()
      press(wrong)
      expect(stage().status).toBe(
        `The ${which} was higher by 50.0¢. The gap widens.`,
      )
      expect(stage().lastCall?.()?.consequence).toBe('Gap 50.0¢ → 100.0¢')
      expect(pads()).toEqual(
        which === 'first'
          ? ['The first. The answer', 'The second. Your pick, not the answer']
          : ['The first. Your pick, not the answer', 'The second. The answer'],
      )
    },
  )

  it('says that the gap widens until it is at its widest', async () => {
    draws(0.75)
    open(hairline)
    await ask()
    const said: (string | undefined)[][] = []
    for (let miss = 0; miss < 3; miss += 1) {
      if (miss > 0) await askNext()
      press('1')
      said.push([stage().status, stage().lastCall?.()?.consequence])
    }

    expect(said).toEqual([
      ['The second was higher by 50.0¢. The gap widens.', 'Gap 50.0¢ → 100.0¢'],
      [
        'The second was higher by 100.0¢. The gap widens.',
        'Gap 100.0¢ → 200.0¢',
      ],
      ['The second was higher by 200.0¢.', 'Gap holds at 200.0¢'],
    ])
  })

  it('says a finer gap, and how far the loupe magnifies it', async () => {
    draws(0.25)
    open(hairline)
    await ask()
    await finer('1')
    await finer('1')
    press('1')

    expect(stage().status).toBe('Right. The first was higher by 12.5¢.')
    expect(instrumentName()).toBe(
      'An upright scale under a loupe: two hairlines 12.5¢ apart, magnified 4 times, the first tone higher',
    )
    expect(captions()).toContain('×4')
  })

  it("writes the plate's reading in cents", async () => {
    open(hairline)
    await ask()
    press('1')

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: 'cents',
      unitShort: '¢',
    })
  })
})

// ── Beat Hunt ───────────────────────────────────────────────────

describe("Beat Hunt's words", () => {
  it('says what it asks at rest', () => {
    open(beatHunt)

    expect(stage().name).toBe('Beat Hunt')
    expect(stage().measures).toBe('Resolution · beats')
    expect(stage().description).toBe(
      'Two pairs of tones. One pair is in tune with itself; in the other, one tone is pulled a few cents off, and the pair beats: a slow swell and fade where the two waves fall in and out of step. Find the beating pair. The detune shrinks toward the finest beat your ear still catches; that number, in cents, is your reading.',
    )
    expect(stage().status).toBe('Two pairs of tones. Which pair was beating?')
    expect(room().prompt).toBe('Two pairs of tones. Which pair was beating?')
    expect(leads()).toEqual([
      'Practice runabout a minute',
      'Calibrationabout 50 questions',
    ])
    expect(instrumentName()).toBe('Two strings of light at rest')
    expect(captions()).toEqual(['Pair 1', 'Pair 2'])
  })

  it('says each step of a question, and names the two pads', async () => {
    open(beatHunt)
    const names: (string | undefined)[] = []
    await ask(() => names.push(instrumentName()))

    expect([...new Set(names)]).toEqual([
      'Two strings of light at rest',
      'Two strings of light, the first pair sounding',
      'Two strings of light, the second pair sounding',
    ])
    expect(stage().status).toBe(
      'Which pair was beating: the first, or the second?',
    )
    expect(padsAsk()).toBe('Which pair was beating?')
    expect(pads()).toEqual(['The first', 'The second'])
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Detune 40.0¢',
    })
  })

  it.each([
    [0.25, 'first', '1', '2', '3.3 beats a second'],
    [0.75, 'second', '2', '1', '5.6 beats a second'],
  ])(
    'says at %d that the %s pair was beating, right and missed',
    async (roll, which, right, wrong, rate) => {
      draws(roll)
      open(beatHunt)
      await ask()
      press(right)
      expect(stage().status).toBe(
        `Right. The ${which} pair was beating, ${rate} at 40.0¢.`,
      )
      expect(stage().lastCall?.()?.consequence).toBe('Detune holds at 40.0¢')
      expect(instrumentName()).toBe(
        `Two strings of light: the ${which} pair was beating, ${rate}`,
      )
      expect(captions()).toEqual(
        which === 'first'
          ? ['Pair 1', `Beating · ${rate}`, 'Pair 2', 'In tune']
          : ['Pair 1', 'In tune', 'Pair 2', `Beating · ${rate}`],
      )

      await askNext()
      press(wrong)
      expect(stage().status).toBe(
        `The ${which} pair was beating, ${rate} at 40.0¢. The detune widens.`,
      )
      expect(stage().lastCall?.()?.consequence).toBe('Detune 40.0¢ → 80.0¢')
    },
  )

  it('says a fast beat in whole beats, and a slow one by its seconds', async () => {
    draws(0.999)
    open(beatHunt)
    await ask()
    press('1')
    await askNext()
    press('2')
    expect(stage().status).toBe(
      'Right. The second pair was beating, 15 beats a second at 80.0¢.',
    )
    stage().onStop?.()

    draws(0.42)
    await ask()
    await finer('1')
    await finer('1')
    press('1')
    expect(stage().status).toBe(
      'Right. The first pair was beating, 1 beat a second at 10.0¢.',
    )
    expect(captions()[1]).toBe('Beating · 1 beat a second')

    draws(0.1)
    await askNext()
    press('2')
    expect(stage().status).toBe(
      'The first pair was beating, a beat every 1.4 s at 10.0¢. The detune widens.',
    )
    expect(captions()[1]).toBe('Beating · a beat every 1.4 s')
  })

  it("writes the plate's reading in cents of detune", async () => {
    open(beatHunt)
    await ask()
    press('1')

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: 'cents detune',
      unitShort: '¢',
    })
  })
})
