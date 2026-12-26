// ============================================================
// The Time station's five drills, held to their English
// ============================================================
//
// Pulse and The Chart ask for a bar of rhythm back, The Grid which click was
// off, Drift what the tempo did and Subdivide what the meter is. Every word
// they hand Merc's room (EAR_LAB_WITH_MERC) is asserted whole: the room's
// name and its card, the task, each line of a question, the pads, the
// verdict, what the run line and the pinned row say, a lesson's set of each
// size, and the plate. The stage is a stand-in that draws the console and
// the instrument as the room does, in its skins, and keeps the rest to read
// back (merc/time-drills.fixture.tsx). What only the older bench draws (the
// stage's mode and progress words, its own plate, its Next pad) is not among
// them.

import { cleanup, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Banks from '@/lib/ear/banks'
import type { EarBankItem } from '@/lib/ear/banks'
import type * as Beat from '@/lib/ear/beat'
import type * as GridPatterns from '@/lib/ear/grid-pattern'
import { PULSE_TIMING } from '@/lib/ear/timing'
import type * as NativeBuild from '@/lib/native-build'
import { setMicLatencyMs } from '@/stores/mic-latency-store'
import { ChartDrill } from './ChartDrill'
import { DriftDrill } from './DriftDrill'
import type { EarStageProps } from './EarStage'
import { GridDrill } from './GridDrill'
import { ask, asked, askNext, captions, consoleNode, instrumentName, open, pads, plateNow, press, rateAt, room, setOf, setUp, stage, StandInStage, tapBack, tearDown, until, verdictOn, } from './merc/time-drills.fixture'
import { PulseDrill } from './PulseDrill'
import { SubdivideDrill } from './SubdivideDrill'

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

const pulse = (): JSX.Element => <PulseDrill onBack={() => undefined} />
const chart = (): JSX.Element => <ChartDrill onBack={() => undefined} />
const grid = (): JSX.Element => <GridDrill onBack={() => undefined} />
const drift = (): JSX.Element => <DriftDrill onBack={() => undefined} />
const subdivide = (): JSX.Element => <SubdivideDrill onBack={() => undefined} />

/** The Chart on a set of its charts, by the short of their ids. */
const chartOn = (charts: string) => (): JSX.Element => (
  <ChartDrill
    onBack={() => undefined}
    subset={setOf(
      'chart',
      charts.split(' ').map((id) => `c-${id}`),
    )}
  />
)

/** What the answer pads ask, by the group's name. */
const padsAsk = (): string | null =>
  screen.getByTestId('ear-stage-pads').getAttribute('aria-label')
/** The tap pad: its word, its line, and the key that taps it. */
const tapPad = (): string | null =>
  screen.getByTestId('ear-tap-pad').textContent
/** The pads that begin a run, each its word, then its line. */
const leads = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('[data-merc="lead"]')].map(
    (pad) => pad.textContent,
  )
/** The notes and links under them. */
const under = (): (string | null)[] =>
  [...consoleNode().querySelectorAll('p, button:not([data-merc])')].map(
    (node) => node.textContent,
  )

beforeEach(setUp)
afterEach(tearDown)

// ── Pulse ───────────────────────────────────────────────────────

describe("Pulse's words", () => {
  it('says what it asks at rest', () => {
    open(pulse)

    expect(stage().name).toBe('Pulse')
    expect(stage().measures).toBe('Time · rhythm')
    expect(stage().description).toBe(
      'Four clicks count you in and a bar of onsets sounds. Then it waits: nothing plays until your first tap, which is the first onset, wherever you place it. From there the beat keeps you company and the bar fills left to right. Tap the rest of the call at the same tempo, every onset in order, nothing extra. The reading is the finest subdivision you clear: quarters, eighths, triplets, sixteenths.',
    )
    expect(stage().status).toBe(
      'A bar of onsets, then a bar of yours. Tap the call back.',
    )
    expect(room().prompt).toBe(
      'A bar of onsets, then a bar of yours. Tap the call back.',
    )
    expect(leads()).toEqual(['Begin12 calls'])
  })

  it('says what a round trip does to its taps, measured or not', () => {
    open(pulse)
    expect(under()).toEqual([
      'Your first tap anchors the bar, so a steady delay cancels itself out.',
    ])
    cleanup()

    setMicLatencyMs(120)
    open(pulse)
    expect(under()).toEqual(['Round trip 120 ms comes off every tap.'])
  })

  it('says each step of a call, on the pad and over the lane', async () => {
    open(pulse)
    room().again?.()
    await vi.advanceTimersByTimeAsync(PULSE_TIMING.leadS * 1000 + 20)

    expect(tapPad()).toBe('Listencount-inSpace')
    expect(captions()).toEqual(['Count-in', 'Call', 'Yours'])
    expect(room().line()).toMatchObject({
      kind: 'rounds',
      noun: 'Call',
      round: 1,
      extra: '100 BPM',
    })
    expect(room().pinned?.()).toBeNull()

    await vi.advanceTimersByTimeAsync(4 * PULSE_TIMING.periodMs)
    expect(tapPad()).toBe('Listenthe callSpace')
    expect(captions()).toEqual(['The call', 'Call', 'Yours'])

    await until('answer')
    expect(stage().status).toBe('Yours. Your first tap starts the bar.')
    expect(tapPad()).toBe('Tapfirst tap starts your barSpace')
  })

  it('counts the taps, and the beats of the bar', async () => {
    open(pulse)
    await ask()

    expect(await tapBack([0, 1, 2])).toEqual([
      'Tapping: 1 so far.',
      'Tapping: 2 so far.',
      'Tapping: 3 so far.',
    ])
    expect(room().pinned?.()).toBe('Beat 3 of 4')

    await until('reveal')
    asked.item = 'p-e-across'
    await askNext()
    await tapBack([0, 5.5])
    expect(room().pinned?.()).toBe('Beat 6 of 8')
  })

  it('says how a bar came back, every way it can', async () => {
    open(pulse)
    await ask()
    expect(await verdictOn([0, 1, 2])).toBe('Clean. Every onset met.')
    expect(tapPad()).toBe('Cleannext call comingSpace')
    expect(instrumentName()).toBe(
      'A bar of rhythm: every onset of the call met',
    )

    await askNext()
    expect(await verdictOn([0, 1])).toBe('Not quite: 1 onset missed.')
    // The verdict waits for Next, which stands in the pinned row.
    expect(tapPad()).toBe('Not quiteSpace')

    await askNext()
    expect(await verdictOn([0])).toBe('Not quite: 2 onsets missed.')
    await askNext()
    expect(await verdictOn([0, 1, 2, 3])).toBe('Not quite: 1 extra tap.')
    await askNext()
    expect(await verdictOn([0, 1, 1.5, 2, 3])).toBe('Not quite: 2 extra taps.')
    await askNext()
    expect(await verdictOn([0, 1.5, 2])).toBe(
      'Not quite: 1 onset missed, 1 extra tap.',
    )
    await askNext()
    expect(await verdictOn([0, 1.5, 2.5])).toBe(
      'Not quite: 2 onsets missed, 2 extra taps.',
    )

    await askNext()
    await until('reveal')
    expect(stage().status).toBe('No take. The bar came and went untapped.')
  })

  it('promises no next call after the last one of a run', async () => {
    open(pulse)
    await ask()
    const last: (string | null)[] = []
    for (let asked = 1; asked <= 12; asked++) {
      if (asked > 1) await askNext()
      await verdictOn([0, 1, 2])
      last.push(tapPad())
    }

    expect(last).toEqual([
      ...Array.from({ length: 11 }, () => 'Cleannext call comingSpace'),
      'CleanSpace',
    ])
    await until('done')
  })

  it('names the rating on the plate, and what it clears', async () => {
    open(pulse)
    await ask()
    await verdictOn([0, 1, 2])

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Pulse rating',
      settlingNoun: 'calls',
      rightWord: 'tapped back clean',
      outcomes: [{ correct: true, title: 'Three quarters' }],
      slips: [],
      lines: ['Clears quarters', 'Raw taps, round trip unmeasured'],
    })
  })

  it.each([
    [1440, 'Clears eighths'],
    [1690, 'Clears triplets'],
    [1870, 'Clears sixteenths'],
  ])('says at %i that it clears finer notes', async (rating, line) => {
    setMicLatencyMs(120)
    rateAt('pulse', rating)
    open(pulse)
    await ask()
    await verdictOn([0, 1, 2])

    expect(await plateNow()).toMatchObject({
      source: 'Pulse rating',
      lines: [line],
    })
  })
})

// ── The Chart ───────────────────────────────────────────────────

describe("The Chart's words", () => {
  it('says what it asks at rest', () => {
    open(chart)

    expect(stage().name).toBe('The Chart')
    expect(stage().measures).toBe('Time · reading')
    expect(stage().description).toBe(
      'The pattern is written on the drum. Nothing sounds but the beat. Four clicks count the tempo in, then it waits: nothing plays until your first tap, which is the first written onset, wherever you place it. From there the beat keeps you company and the bar fills left to right. Tap the rest of the chart at the same tempo, every onset in order, nothing extra. Reading, where Pulse is dictation.',
    )
    expect(stage().status).toBe(
      'A written bar over the click. Tap it at sight.',
    )
    expect(room().prompt).toBe('A written bar over the click. Tap it at sight.')
    expect(leads()).toEqual(['Begin12 charts'])
    expect(under()).toEqual([
      'Your first tap anchors the bar, so a steady delay cancels itself out.',
    ])
  })

  it('says each step of a chart, on the pad and over the lane', async () => {
    open(chart)
    room().again?.()
    await vi.advanceTimersByTimeAsync(PULSE_TIMING.leadS * 1000 + 20)

    expect(tapPad()).toBe('Readcount-inSpace')
    expect(captions()).toEqual(['Count-in', 'Chart', 'Yours'])
    expect(room().line()).toMatchObject({
      kind: 'rounds',
      noun: 'Chart',
      round: 1,
      extra: '100 BPM',
    })

    await until('answer')
    expect(stage().status).toBe('Yours. Your first tap starts the bar.')
    expect(tapPad()).toBe('Tapfirst tap starts your barSpace')
    expect(await tapBack([0, 1])).toEqual([
      'Tapping: 1 so far.',
      'Tapping: 2 so far.',
    ])
    expect(room().pinned?.()).toBe('Beat 2 of 4')
  })

  it('says how a bar came back, every way it can', async () => {
    open(chart)
    await ask()
    expect(await verdictOn([0, 1, 2])).toBe('Clean. Every onset met.')
    expect(tapPad()).toBe('Cleannext chart comingSpace')
    expect(captions()).toEqual(['Your bar against the chart', 'Chart', 'Yours'])

    await askNext()
    expect(await verdictOn([0, 1])).toBe('Not quite: 1 onset missed.')
    expect(tapPad()).toBe('Not quiteSpace')
    await askNext()
    expect(await verdictOn([0, 1, 1.5, 2, 3])).toBe('Not quite: 2 extra taps.')
    await askNext()
    expect(await verdictOn([0, 1.5])).toBe(
      'Not quite: 2 onsets missed, 1 extra tap.',
    )

    await askNext()
    await until('reveal')
    expect(stage().status).toBe('No take. The bar came and went untapped.')
  })

  it('promises no next chart after the last one of a run', async () => {
    open(chart)
    await ask()
    const last: (string | null)[] = []
    for (let asked = 1; asked <= 12; asked++) {
      if (asked > 1) await askNext()
      await verdictOn([0, 1, 2])
      last.push(tapPad())
    }

    expect(last).toEqual([
      ...Array.from({ length: 11 }, () => 'Cleannext chart comingSpace'),
      'CleanSpace',
    ])
    await until('done')
  })

  it('names the rating on the plate, and what it clears', async () => {
    open(chart)
    await ask()
    await verdictOn([0, 1, 2])

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Chart rating',
      settlingNoun: 'charts',
      rightWord: 'tapped clean',
      outcomes: [{ correct: true, title: 'Three quarters' }],
      slips: [],
      lines: ['Clears quarters', 'Raw taps, round trip unmeasured'],
    })
  })

  it("names a lesson's set on its plate", async () => {
    setMicLatencyMs(120)
    open(chartOn('q3 q4 q-rest e-and'))
    await ask()
    await verdictOn([0, 1, 2])

    expect(await plateNow()).toMatchObject({
      source: 'Chart rating on this set',
      lines: ['Clears quarters'],
    })
  })

  /** What a set asks: on the Begin pad, and in the sentence under it. */
  const setSays = (charts: string): (string | null)[] => {
    open(chartOn(charts))
    const says = [leads()[0], under()[0]]
    cleanup()
    return says
  }
  const APART = 'Rated on their own: your Chart rating stays as it is.'

  it('says which notes a set of its charts leaves out', () => {
    // Lesson 17's: quarters and eighths alone.
    expect(setSays('q3 q4 q-rest e-and e-one e-off e-run e-across')).toEqual([
      'Begin12 charts · quarters and eighths only',
      `Only eight of the fifteen charts this time, none with triplets or sixteenths. ${APART}`,
    ])
    expect(setSays('q3 q4')).toEqual([
      'Begin12 charts · quarters only',
      `Only two of the fifteen charts this time, none with eighths, triplets or sixteenths. ${APART}`,
    ])
    expect(setSays('q3 q4 t-one')).toEqual([
      'Begin12 charts · quarters and triplets only',
      `Only three of the fifteen charts this time, none with eighths or sixteenths. ${APART}`,
    ])
    expect(setSays('q3 q4 s-one s-air')).toEqual([
      'Begin12 charts · quarters and sixteenths only',
      `Only four of the fifteen charts this time, none with eighths or triplets. ${APART}`,
    ])
    expect(setSays('q3 q4 q-rest t-one s-one')).toEqual([
      'Begin12 charts · quarters, triplets and sixteenths only',
      `Only five of the fifteen charts this time, none with eighths. ${APART}`,
    ])
    expect(setSays('e-and e-one e-off e-run s-one s-air')).toEqual([
      'Begin12 charts · eighths and sixteenths only',
      `Only six of the fifteen charts this time, none with triplets. ${APART}`,
    ])
    expect(setSays('q3 e-and e-one e-off e-run t-one t-two')).toEqual([
      'Begin12 charts · quarters, eighths and triplets only',
      `Only seven of the fifteen charts this time, none with sixteenths. ${APART}`,
    ])
  })

  it('counts a set that leaves notes out up to its largest, twelve', () => {
    const EIGHTHS = 'e-and e-one e-off e-run e-across'
    expect(setSays(`q3 ${EIGHTHS} t-one t-two t-air`)[1]).toBe(
      `Only nine of the fifteen charts this time, none with sixteenths. ${APART}`,
    )
    expect(setSays(`q3 q4 ${EIGHTHS} t-one t-two t-air`)[1]).toBe(
      `Only ten of the fifteen charts this time, none with sixteenths. ${APART}`,
    )
    expect(setSays(`q3 q4 q-rest ${EIGHTHS} t-one t-two t-air`)[1]).toBe(
      `Only eleven of the fifteen charts this time, none with sixteenths. ${APART}`,
    )
    expect(
      setSays(`q3 q4 q-rest ${EIGHTHS} s-one s-gallop s-mixed s-air`)[1],
    ).toBe(
      `Only twelve of the fifteen charts this time, none with triplets. ${APART}`,
    )
  })

  it('counts a set that leaves no note out, from three to fourteen', () => {
    const lines: (string | null)[] = []
    // One of each, then a chart more at a time.
    const more =
      'e-one e-off e-run e-across t-two t-air s-gallop s-mixed s-air q3 q4'
    const set = ['e-and', 't-one', 's-one']
    for (const next of ['', ...more.split(' ')]) {
      if (next !== '') set.push(next)
      lines.push(setSays(set.join(' '))[1])
    }

    expect(lines).toEqual([
      `Only three of the fifteen charts this time. ${APART}`,
      `Only four of the fifteen charts this time. ${APART}`,
      `Only five of the fifteen charts this time. ${APART}`,
      `Only six of the fifteen charts this time. ${APART}`,
      `Only seven of the fifteen charts this time. ${APART}`,
      `Only eight of the fifteen charts this time. ${APART}`,
      `Only nine of the fifteen charts this time. ${APART}`,
      `Only ten of the fifteen charts this time. ${APART}`,
      `Only eleven of the fifteen charts this time. ${APART}`,
      `Only twelve of the fifteen charts this time. ${APART}`,
      `Only thirteen of the fifteen charts this time. ${APART}`,
      `Only fourteen of the fifteen charts this time. ${APART}`,
    ])
  })
})

// ── The Grid ────────────────────────────────────────────────────

describe("The Grid's words", () => {
  it('says what it asks at rest', () => {
    open(grid)

    expect(stage().name).toBe('The Grid')
    expect(stage().measures).toBe('Time · milliseconds')
    expect(stage().description).toBe(
      "Six clicks on a perfectly steady grid. One of the last four is nudged early or late. Say which. The nudge keeps shrinking toward the finest timing flaw your ear still catches, in milliseconds. Perception only: you never tap, so your device's round trip is not in this number.",
    )
    expect(stage().status).toBe(
      'Six clicks on a steady grid. One of the last four is early or late.',
    )
    expect(room().prompt).toBe(
      'Six clicks on a steady grid. One of the last four is early or late.',
    )
    expect(under()).toEqual(['Click: Wood at 70% (change it in the room)'])
  })

  it('asks which click was off, and says where its offset goes', async () => {
    open(grid)
    await ask()

    expect(stage().status).toBe(
      'Which click was off: third, fourth, fifth, or sixth?',
    )
    expect(padsAsk()).toBe('Which click was off?')
    expect(pads()).toEqual(['Third', 'Fourth', 'Fifth', 'Sixth'])
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Offset 80\u00a0ms',
    })

    press('4')
    expect(stage().status).toBe(
      'It was the third, early by 80\u00a0ms. The offset widens.',
    )
    expect(stage().lastCall?.()?.consequence).toBe(
      'Offset 80\u00a0ms → 160\u00a0ms',
    )
    expect(instrumentName()).toBe(
      'Six rods on a lattice: the third click was 80\u00a0ms early',
    )
  })

  it('says each click it can be, and which way, right and missed', async () => {
    open(grid)
    await ask()
    const said: string[] = []
    // Right twice, then missed: each verdict at the level it was asked at.
    for (const [click, early] of [
      [3, true],
      [3, false],
      [4, true],
      [4, false],
      [5, true],
      [5, false],
      [6, true],
      [6, false],
    ] as const) {
      for (const right of [true, false]) {
        asked.click = click
        asked.early = early
        // The first question was asked as the run began.
        if (said.length > 0) await askNext()
        press(String(right ? click : click === 3 ? 6 : 3))
        // The offset's number is the staircase's; the words are the pin's.
        // After two misses it is at its widest, and a miss leaves it there.
        said.push(stage().status.replace(/\d+\u00a0ms/u, '{offset}'))
      }
    }

    expect(said).toEqual([
      'Right. The third click was early by {offset}.',
      'It was the third, early by {offset}. The offset widens.',
      'Right. The third click was late by {offset}.',
      'It was the third, late by {offset}. The offset widens.',
      'Right. The fourth click was early by {offset}.',
      'It was the fourth, early by {offset}.',
      'Right. The fourth click was late by {offset}.',
      'It was the fourth, late by {offset}.',
      'Right. The fifth click was early by {offset}.',
      'It was the fifth, early by {offset}.',
      'Right. The fifth click was late by {offset}.',
      'It was the fifth, late by {offset}.',
      'Right. The sixth click was early by {offset}.',
      'It was the sixth, early by {offset}.',
      'Right. The sixth click was late by {offset}.',
      'It was the sixth, late by {offset}.',
    ])
  })

  it("writes the plate's reading in milliseconds", async () => {
    open(grid)
    await ask()
    press('3')

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: 'ms',
      unitShort: '\u00a0ms',
    })
  })
})

// ── Drift ───────────────────────────────────────────────────────

describe("Drift's words", () => {
  it('says what it asks at rest', () => {
    open(drift)

    expect(stage().name).toBe('Drift')
    expect(stage().measures).toBe('Time · tempo')
    expect(stage().description).toBe(
      'Eleven clicks. The first five hold their tempo; the rest gain a little, lose a little, or hold. Say which. The drift shrinks toward the smallest change of tempo you still catch. That number, in percent, is your reading. A third of the trains hold steady, so guessing a direction will not carry you.',
    )
    expect(stage().status).toBe(
      'A click train. Did the tempo hold, gain, or lose?',
    )
    expect(room().prompt).toBe(
      'A click train. Did the tempo hold, gain, or lose?',
    )
  })

  it('asks what the tempo did, and says where its drift goes', async () => {
    open(drift)
    await ask()

    expect(stage().status).toBe('Did the tempo hold steady, gain, or lose?')
    expect(padsAsk()).toBe('Did the tempo hold, gain, or lose?')
    expect(pads()).toEqual(['Steady', 'Faster', 'Slower'])
    expect(room().line()).toMatchObject({
      kind: 'threshold',
      level: 'Drift 10%',
    })

    press('2')
    expect(stage().status).toBe('It held steady. The drift widens.')
    expect(stage().lastCall?.()?.consequence).toBe('Drift 10% → 20%')
    expect(instrumentName()).toBe(
      'A pendulum over eleven beads: the tempo held steady',
    )
  })

  it('says each way the tempo can go, right and missed', async () => {
    open(drift)
    asked.way = 'faster'
    await ask()
    press('2')
    expect(stage().status).toBe('Right. It gained 10%.')

    asked.way = 'slower'
    await askNext()
    press('1')
    expect(stage().status).toMatch(/^It lost \d+%\. The drift widens\.$/u)

    asked.way = 'faster'
    await askNext()
    press('3')
    expect(stage().status).toMatch(/^It gained \d+%\. The drift widens\.$/u)

    asked.way = 'slower'
    await askNext()
    press('3')
    expect(stage().status).toMatch(/^Right\. It lost \d+%\.$/u)

    asked.way = 'steady'
    await askNext()
    press('1')
    expect(stage().status).toBe('Right. It held steady.')
  })

  it('writes a drift under three percent with its tenth', async () => {
    open(drift)
    asked.way = 'slower'
    await ask()
    const said: string[] = []
    while (!/ [12]\.\d%/u.test(said.at(-1) ?? '')) {
      press('3')
      said.push(stage().status)
      await askNext()
    }

    expect(said[0]).toBe('Right. It lost 10%.')
    expect(said.at(-1)).toMatch(/^Right\. It lost [12]\.\d%\.$/u)
  })

  it("writes the plate's reading in percent of the tempo", async () => {
    open(drift)
    await ask()
    press('1')

    expect(await plateNow()).toMatchObject({
      kind: 'threshold',
      unit: '% tempo',
      unitShort: '%',
    })
  })
})

// ── Subdivide ───────────────────────────────────────────────────

describe("Subdivide's words", () => {
  it('says what it asks at rest', () => {
    open(subdivide)

    expect(stage().name).toBe('Subdivide')
    expect(stage().measures).toBe('Time · meter')
    expect(stage().description).toBe(
      'The kit plays two bars with the kick on one: three, four, five, six or seven to the bar. Name the meter from four pads; the other three are drawn fresh each round. Count from the kick and feel where it lands again: 6/8 swings in two threes, 7/8 limps, 5/4 leans. A miss plays the bars again, slower.',
    )
    expect(stage().status).toBe('Two bars on the kit. What is the meter?')
    expect(room().prompt).toBe('Two bars on the kit. What is the meter?')
    expect(leads()).toEqual(['Begin12 rounds'])
    expect(under()).toEqual([])
  })

  it('asks what the metre is, and names it right and missed', async () => {
    open(subdivide)
    asked.item = 'metre:6-8:a'
    await ask()
    expect(stage().status).toBe('What is the meter?')
    expect(padsAsk()).toBe('What is the meter?')

    /** The digit of the pad with this meter on it. */
    const digit = (meter: string): string => String(1 + pads().indexOf(meter))
    press(digit('6/8'))
    expect(stage().status).toBe('Yes. 6/8.')
    expect(instrumentName()).toBe(
      'The kit on three lanes: 6/8, two bars of 3 + 3',
    )
    await askNext()
    // Any of the other three pads is a miss.
    const other = pads().find((meter) => meter !== '6/8') ?? ''
    press(digit(other))
    expect(stage().status).toBe('That was 6/8. Listen again.')

    expect(await plateNow()).toMatchObject({
      kind: 'rating',
      source: 'Subdivide rating',
      outcomes: [{ title: '6/8' }, { title: `6/8 (answered ${other})` }],
      slips: [{ expected: '6/8', answered: other }],
    })
  })

  it("says what a lesson's set of metres asks, and rates it apart", async () => {
    const lesson = setOf('subdivide', [
      'metre:3-4:a',
      'metre:3-4:b',
      'metre:6-8:a',
      'metre:6-8:b',
    ])
    open(() => <SubdivideDrill onBack={() => undefined} subset={lesson} />)
    expect(leads()).toEqual(['Begin12 rounds · 3/4 and 6/8'])
    expect(under()).toEqual([
      'Only 3/4 and 6/8 this time, two of the five meters. Rated on their own: your Subdivide rating stays as it is.',
    ])

    await ask()
    expect(pads()).toEqual(['3/4', '6/8'])
    press('1')
    expect(await plateNow()).toMatchObject({
      source: 'Subdivide rating on this set',
    })
  })
})
