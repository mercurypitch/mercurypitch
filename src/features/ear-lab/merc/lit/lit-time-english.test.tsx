// ============================================================
// The Time instruments' own words, and the staircases', in English
// ============================================================
//
// The rhythm lane (Pulse and The Chart), the pendulum (Drift), the six rods
// (The Grid), the kit's three lanes (Subdivide) and the staircases of a
// threshold drill's plate, each in every state: what it says of itself to a
// screen reader, whole, and every caption it draws. The meters' names are
// data; the numbers are the drill's.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it } from 'vitest'
import { patternOf } from '@/lib/ear/metre'
import { DRIFT_TIMING } from '@/lib/ear/timing'
import { LitLanes } from './LitLanes'
import { LitPendulum } from './LitPendulum'
import { LitRhythm } from './LitRhythm'
import { LitRods } from './LitRods'
import { LitStaircase, LitTracks } from './LitStaircase'

afterEach(cleanup)

/** Draw one, and read what it is to a screen reader. */
function nameOf(drawing: () => JSX.Element): string | null {
  cleanup()
  render(drawing)
  return screen.getByRole('img').getAttribute('aria-label')
}

/** Every text drawn on it, in order. */
const captions = (): (string | null)[] =>
  [...document.querySelectorAll('text')].map((text) => text.textContent)

describe('the rhythm lane', () => {
  type Lane = Parameters<typeof LitRhythm>[0]
  const lane =
    (state: Partial<Lane>): (() => JSX.Element) =>
    () => (
      <LitRhythm
        bar={state.bar ?? null}
        beat={state.beat ?? 0}
        reveal={state.reveal ?? null}
        waiting={state.waiting}
        upperWord={state.upperWord}
      />
    )
  /** Pulse's lane, whose upper row is the call. */
  const pulse = (state: Partial<Lane> = {}): (() => JSX.Element) => lane(state)
  /** The Chart's, whose upper row is the chart. */
  const chart = (state: Partial<Lane> = {}): (() => JSX.Element) =>
    lane({ ...state, upperWord: 'the chart' })

  /** A take of three onsets: how many it missed, and how many taps it added. */
  const told = (missed: number, extras: number): Partial<Lane> => ({
    reveal: {
      onsets: [0, 1, 2],
      met: [0, 1, 2].map((onset) => onset >= missed),
      taps: [0, 1, 2].slice(missed),
      extras: Array.from({ length: extras }, (_, i) => 2.5 + i / 2),
      correct: missed === 0 && extras === 0,
    },
  })

  it('says which bar it is on, and the beat', () => {
    expect(nameOf(pulse())).toBe('A bar of rhythm, nothing played yet')
    expect(nameOf(pulse({ bar: 'count', beat: 2 }))).toBe(
      'A bar of rhythm, count-in, beat 2',
    )
    expect(nameOf(pulse({ bar: 'call', beat: 3 }))).toBe(
      'A bar of rhythm, the call, beat 3',
    )
    expect(nameOf(pulse({ bar: 'response', beat: 0, waiting: true }))).toBe(
      'A bar of rhythm, yours: tap to start it',
    )
    expect(nameOf(pulse({ bar: 'response', beat: 4 }))).toBe(
      'A bar of rhythm, yours, beat 4',
    )
  })

  it('says the same over The Chart', () => {
    expect(nameOf(chart())).toBe('A bar of rhythm, nothing played yet')
    expect(nameOf(chart({ bar: 'count', beat: 1 }))).toBe(
      'A bar of rhythm, count-in, beat 1',
    )
    expect(nameOf(chart({ bar: 'call', beat: 2 }))).toBe(
      'A bar of rhythm, the call, beat 2',
    )
    expect(nameOf(chart({ bar: 'response', waiting: true }))).toBe(
      'A bar of rhythm, yours: tap to start it',
    )
  })

  it('says what a take met, missed and added', () => {
    expect(nameOf(pulse(told(0, 0)))).toBe(
      'A bar of rhythm: every onset of the call met',
    )
    // The doubled article is what a screen reader hears today: The Chart's
    // word for its row brings one of its own.
    expect(nameOf(chart(told(0, 0)))).toBe(
      'A bar of rhythm: every onset of the chart met',
    )
    expect(nameOf(pulse(told(1, 0)))).toBe(
      'A bar of rhythm: 1 onset missed, 0 extra taps',
    )
    expect(nameOf(pulse(told(2, 1)))).toBe(
      'A bar of rhythm: 2 onsets missed, 1 extra tap',
    )
    expect(nameOf(chart(told(0, 2)))).toBe(
      'A bar of rhythm: 0 onsets missed, 2 extra taps',
    )
  })

  it('names its rows, and whose bar it is over them', () => {
    render(pulse())
    expect(captions()).toEqual(['', 'Call', 'Yours'])

    nameOf(pulse({ bar: 'count', beat: 1 }))
    expect(captions()).toEqual(['Count-in', 'Call', 'Yours'])
    nameOf(pulse({ bar: 'call', beat: 1 }))
    expect(captions()).toEqual(['The call', 'Call', 'Yours'])
    nameOf(pulse({ bar: 'response', waiting: true }))
    expect(captions()).toEqual(['Yours', 'Call', 'Yours'])
    nameOf(pulse(told(1, 0)))
    expect(captions()).toEqual([
      'The call, written over yours',
      'Call',
      'Yours',
    ])
  })

  it("names The Chart's rows, and what its take is held against", () => {
    render(chart())
    expect(captions()).toEqual(['', 'Chart', 'Yours'])

    nameOf(chart({ bar: 'response', beat: 2 }))
    expect(captions()).toEqual(['Yours', 'Chart', 'Yours'])
    nameOf(chart(told(0, 0)))
    expect(captions()).toEqual(['Your bar against the chart', 'Chart', 'Yours'])
  })
})

describe('the pendulum', () => {
  type Reveal = Parameters<typeof LitPendulum>[0]['reveal']
  const pendulum =
    (lit: number, reveal: Reveal = null): (() => JSX.Element) =>
    () => <LitPendulum count={11} lit={lit} steady={5} reveal={reveal} />

  it('says which click is on, and what the tempo did', () => {
    expect(nameOf(pendulum(0))).toBe('A pendulum over eleven beads at rest')
    expect(nameOf(pendulum(1))).toBe(
      'A pendulum over eleven beads, click 1 of 11',
    )
    expect(nameOf(pendulum(11))).toBe(
      'A pendulum over eleven beads, click 11 of 11',
    )
    expect(nameOf(pendulum(0, { way: 'steady', percent: '10' }))).toBe(
      'A pendulum over eleven beads: the tempo held steady',
    )
    expect(nameOf(pendulum(0, { way: 'faster', percent: '10' }))).toBe(
      'A pendulum over eleven beads: the tempo gained 10 percent',
    )
    expect(nameOf(pendulum(0, { way: 'slower', percent: '2.4' }))).toBe(
      'A pendulum over eleven beads: the tempo lost 2.4 percent',
    )
  })

  it("says the train's own length, which its words have written in", () => {
    const { steadyClicks, driftClicks } = DRIFT_TIMING
    expect({ steadyClicks, driftClicks }).toEqual({
      steadyClicks: 5,
      driftClicks: 6,
    })
  })

  it('names the two runs of clicks, and how far the tempo went', () => {
    render(pendulum(3))
    expect(captions()).toEqual(['five steady', 'then six more', 'tempo'])

    nameOf(pendulum(0, { way: 'steady', percent: '10' }))
    expect(captions()).toEqual([
      'five steady',
      'then six more',
      'tempo',
      'Held steady',
    ])
    nameOf(pendulum(0, { way: 'faster', percent: '10' }))
    expect(captions().at(-1)).toBe('Gained 10%')
    nameOf(pendulum(0, { way: 'slower', percent: '2.4' }))
    expect(captions().at(-1)).toBe('Lost 2.4%')
  })
})

describe('the six rods', () => {
  type Reveal = Parameters<typeof LitRods>[0]['reveal']
  const rods =
    (reveal: Reveal): (() => JSX.Element) =>
    () => <LitRods lit={0} running={false} reveal={reveal} />

  it('says which click was off, which way and how far', () => {
    expect(nameOf(rods(null))).toBe(
      'Six rods on a lattice; one of the last four is off the grid',
    )
    expect(nameOf(rods({ index: 2, early: true, ms: 60 }))).toBe(
      'Six rods on a lattice: the third click was 60\u00a0ms early',
    )
    expect(nameOf(rods({ index: 2, early: false, ms: 34.4 }))).toBe(
      'Six rods on a lattice: the third click was 34\u00a0ms late',
    )
    expect(nameOf(rods({ index: 3, early: true, ms: 34 }))).toBe(
      'Six rods on a lattice: the fourth click was 34\u00a0ms early',
    )
    expect(nameOf(rods({ index: 3, early: false, ms: 34 }))).toBe(
      'Six rods on a lattice: the fourth click was 34\u00a0ms late',
    )
    expect(nameOf(rods({ index: 4, early: true, ms: 9 }))).toBe(
      'Six rods on a lattice: the fifth click was 9\u00a0ms early',
    )
    expect(nameOf(rods({ index: 4, early: false, ms: 9 }))).toBe(
      'Six rods on a lattice: the fifth click was 9\u00a0ms late',
    )
    expect(nameOf(rods({ index: 5, early: true, ms: 120 }))).toBe(
      'Six rods on a lattice: the sixth click was 120\u00a0ms early',
    )
    expect(nameOf(rods({ index: 5, early: false, ms: 120 }))).toBe(
      'Six rods on a lattice: the sixth click was 120\u00a0ms late',
    )
  })

  it('names the four asked about, and writes how far the off one stood', () => {
    render(rods(null))
    expect(captions()).toEqual([
      '1',
      '2',
      '3',
      '4',
      '5',
      '6',
      'the last four: one is off',
    ])

    nameOf(rods({ index: 5, early: false, ms: 34 }))
    expect(captions().slice(6)).toEqual([
      'the last four: one is off',
      '34\u00a0ms late',
    ])
    nameOf(rods({ index: 2, early: true, ms: 34 }))
    expect(captions().at(-1)).toBe('34\u00a0ms early')
  })
})

describe("the kit's lanes", () => {
  /** The lanes with a bar told, by the pattern's id. */
  const told =
    (itemId: string, name: string): (() => JSX.Element) =>
    () => (
      <LitLanes
        steps={patternOf(itemId)?.metre.beats ?? 4}
        lit={0}
        pattern={patternOf(itemId)}
        reveal={{ name }}
      />
    )

  it('says what they are, when they play, and the bar at the reveal', () => {
    expect(nameOf(() => <LitLanes steps={4} lit={0} reveal={null} />)).toBe(
      'The kit on three lanes, hats, snare and kick',
    )
    expect(nameOf(() => <LitLanes steps={4} lit={2} reveal={null} />)).toBe(
      'The kit on three lanes, playing',
    )
    expect(nameOf(told('metre:3-4:a', '3/4'))).toBe(
      'The kit on three lanes: 3/4, two bars of 3 beats',
    )
    expect(nameOf(told('metre:4-4:a', '4/4'))).toBe(
      'The kit on three lanes: 4/4, two bars of 4 beats',
    )
    expect(nameOf(told('metre:5-4:b', '5/4'))).toBe(
      'The kit on three lanes: 5/4, two bars of 5 beats',
    )
    expect(nameOf(told('metre:6-8:a', '6/8'))).toBe(
      'The kit on three lanes: 6/8, two bars of 3 + 3',
    )
    expect(nameOf(told('metre:7-8:a', '7/8'))).toBe(
      'The kit on three lanes: 7/8, two bars of 2 + 2 + 3',
    )
  })

  it('names each lane, and writes how the bars group', () => {
    render(() => <LitLanes steps={4} lit={0} reveal={null} />)
    expect(captions()).toEqual(['hat', 'snare', 'kick'])

    nameOf(told('metre:3-4:a', '3/4'))
    expect(captions()).toEqual([
      'hat',
      'snare',
      'kick',
      '3/4',
      'two bars of 3 beats',
      '3',
      '3',
    ])
    nameOf(told('metre:7-8:b', '7/8'))
    expect(captions().slice(3, 5)).toEqual(['7/8', 'two bars of 3 + 2 + 2'])
  })
})

describe("the plate's staircases", () => {
  /** A run of answers: `t` a turn, `x` a miss, `X` a miss that turns. */
  const run = (answers: string) =>
    [...answers].map((answer, i) => ({
      level: 60 - i * 4,
      correct: answer !== 'x' && answer !== 'X',
      turn: answer === 't' || answer === 'X',
    }))
  const stairs =
    (answers: string): (() => JSX.Element) =>
    () => (
      <LitStaircase points={run(answers)} reading={34} unitShort=" ms" t={0} />
    )
  const tracks =
    (readings: readonly (string | null)[]): (() => JSX.Element) =>
    () => (
      <LitTracks
        tracks={[run('..t'), run('.x.'), run('...')]}
        readings={readings}
        unitShort="¢"
        t={0}
      />
    )

  it("counts a practice run's answers, turns and misses", () => {
    expect(nameOf(stairs('..t.X.'))).toBe(
      'The staircase: 6 answers, 2 turns, 1 miss',
    )
    expect(nameOf(stairs('..X.x'))).toBe(
      'The staircase: 5 answers, 1 turn, 2 misses',
    )
    expect(nameOf(stairs('...'))).toBe(
      'The staircase: 3 answers, 0 turns, 0 misses',
    )
  })

  it("names a calibration's three tracks by their readings", () => {
    expect(nameOf(tracks(['9.4', '10.2', '8.8']))).toBe(
      'The three tracks: A 9.4, B 10.2, C 8.8',
    )
    expect(nameOf(tracks(['9.4', null, null]))).toBe(
      'The three tracks: A 9.4, B no reading, C no reading',
    )
    expect(captions().slice(-3)).toEqual(['A 9.4', 'B --', 'C --'])
  })
})
