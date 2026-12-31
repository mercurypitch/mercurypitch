// ============================================================
// The share card's facts in English, pinned before they move into messages
// ============================================================
//
// What buildProgressShareMoment hands the card and the sheet beside the
// claim: up to three facts, a value over its label, the period at the foot,
// and the caption over a saved trace, for every moment the model makes and
// for the league's, which it does not. A day is held as the card writes it,
// "Aug 9, 2026", not asked of the formatter. Written before the words moved
// into their messages modules, and left as it was by the move.

import { describe, expect, it } from 'vitest'
import type { MomentName } from './progress-moments.fixture'
import { LEAGUE, leagueMoment, modelOf, MOMENT_NAMES, momentIn, } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'

interface Shared {
  readonly facts: readonly (readonly [value: string, label: string])[]
  readonly period: string | null
  readonly trace?: string
}

const DAY = 'Aug 9, 2026'
const VOICES = 'Jun 1, 2026 to Aug 8, 2026'
const TASK_FACTS = [
  ['82%', 'challenge score'],
  ['80%', 'pitch accuracy'],
  ['9 / 10', 'notes hit'],
] as const

/** What the card is handed for each moment, word for word. */
const SHARED: Readonly<Record<MomentName, Shared>> = {
  'a bronze badge': {
    facts: [
      ['Badge', 'earned milestone'],
      ['Bronze', 'badge tier'],
    ],
    period: DAY,
  },
  'a silver badge': {
    facts: [
      ['Badge', 'earned milestone'],
      ['Silver', 'badge tier'],
    ],
    period: DAY,
  },
  'a gold badge': {
    facts: [
      ['Badge', 'earned milestone'],
      ['Gold', 'badge tier'],
    ],
    period: DAY,
  },
  'a platinum badge': {
    facts: [
      ['Badge', 'earned milestone'],
      ['Platinum', 'badge tier'],
    ],
    period: DAY,
  },
  'a badge from before tiers': {
    facts: [['Badge', 'earned milestone']],
    period: DAY,
  },
  'an achievement': {
    facts: [['Achievement', 'earned milestone']],
    period: DAY,
  },
  'a best by 21 points': {
    facts: [
      ['82%', 'new comparable best'],
      ['61%', 'previous comparable best'],
      ['+21', 'points vs prior best'],
    ],
    period: 'Aug 2, 2026',
  },
  'a best by 3.5 points': {
    facts: [
      ['64.5%', 'new comparable best'],
      ['61%', 'previous comparable best'],
      ['+3.5', 'points vs prior best'],
    ],
    period: 'Aug 2, 2026',
  },
  'a wider range': {
    facts: [
      ['+3 st', 'range span change'],
      ['2', 'measured voiceprints'],
    ],
    period: VOICES,
  },
  'a narrower range': {
    facts: [
      ['−2 st', 'range span change'],
      ['2', 'measured voiceprints'],
    ],
    period: VOICES,
  },
  'a truer pitch': {
    facts: [
      ['+4 pts', 'accuracy change'],
      ['2', 'measured voiceprints'],
    ],
    period: VOICES,
  },
  'a steadier tone': {
    facts: [
      ['+5 pts', 'steadiness change'],
      ['2', 'measured voiceprints'],
    ],
    period: VOICES,
  },
  'every measure moved': {
    facts: [
      ['+1 st', 'range span change'],
      ['+4 pts', 'accuracy change'],
      ['−1.5 pts', 'steadiness change'],
    ],
    period: VOICES,
  },
  'a streak of 2 days': {
    facts: [['2', 'current streak days']],
    period: 'Jul 1, 2026',
  },
  'a streak of 3 days after one of 9': {
    facts: [
      ['3', 'current streak days'],
      ['2', 'attempts in last 7 days'],
      ['9', 'days in longest recorded streak'],
    ],
    period: DAY,
  },
  'a streak in a history read in part': {
    facts: [
      ['12', 'current streak days'],
      ['1', 'attempt in last 7 days'],
      ['30', 'days in longest recent streak'],
    ],
    period: DAY,
  },
  'a challenge': { facts: TASK_FACTS, period: DAY },
  'a challenge with its trace': {
    facts: TASK_FACTS,
    period: DAY,
    trace: 'Best saved pitch contour for this challenge',
  },
  'a challenge with no score': {
    facts: [
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
      ['Challenge', 'practice source'],
    ],
    period: DAY,
  },
  'a Legend Attempt with its trace': {
    facts: TASK_FACTS,
    period: DAY,
    trace: 'Best saved pitch contour for this Legend Attempt',
  },
  'a return after 7 days': {
    facts: [
      ['7', 'days between practices'],
      ['82%', 'return attempt score'],
      ['80%', 'pitch accuracy'],
    ],
    period: DAY,
  },
  'a return after 12 days': {
    facts: [
      ['12', 'days between practices'],
      ['82%', 'return attempt score'],
      ['80%', 'pitch accuracy'],
    ],
    period: DAY,
  },
  'practice with a score': {
    facts: [
      ['82%', 'score'],
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
    ],
    period: DAY,
  },
  'practice with no score': {
    facts: [
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
      ['Practice', 'practice source'],
    ],
    period: DAY,
  },
  'an exercise with no score': {
    facts: [
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
      ['Exercise', 'practice source'],
    ],
    period: DAY,
  },
  'a challenge as the latest, with no score': {
    facts: [
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
      ['Challenge', 'practice source'],
    ],
    period: DAY,
  },
  'a Legend Attempt as the latest, with no score': {
    facts: [
      ['80%', 'pitch accuracy'],
      ['9 / 10', 'notes hit'],
      ['Legend Attempt', 'practice source'],
    ],
    period: DAY,
  },
  'a first voiceprint': {
    facts: [
      ['C3-A4', 'measured range'],
      ['80%', 'accuracy'],
      ['70%', 'steadiness'],
    ],
    period: 'Aug 8, 2026',
  },
  "a first voiceprint near a singer's": {
    facts: [
      ['C3-A4', 'measured range'],
      ['80%', 'accuracy'],
      ['70%', 'steadiness'],
    ],
    period: 'Aug 8, 2026',
  },
  'a first voiceprint with no range': {
    facts: [
      ['80%', 'accuracy'],
      ['70%', 'steadiness'],
    ],
    period: 'Aug 8, 2026',
  },
  'nothing yet': { facts: [], period: null },
}

const factsOf = (shared: ReturnType<typeof buildProgressShareMoment>) =>
  shared.facts.map(({ value, label }) => [value, label])

describe('what the card is handed, word for word', () => {
  it.each(MOMENT_NAMES)('for %s', (name) => {
    const { model, moment } = momentIn(name)
    const shared = buildProgressShareMoment(moment, model)
    expect({
      facts: factsOf(shared),
      period: shared.period,
      trace: shared.trace?.description,
    }).toEqual({ trace: undefined, ...SHARED[name] })
    // The claim and the line under it are the moment's own words.
    expect(shared.claim).toBe(moment.headline)
    expect(shared.context ?? '').toBe(moment.detail)
  })
})

describe("the league's moment on the card", () => {
  it('names the league, the place, the points and the week', () => {
    const shared = buildProgressShareMoment(leagueMoment(), modelOf())
    expect(factsOf(shared)).toEqual([
      ['Sparkwing', 'league'],
      ['#4', 'weekly rank'],
      ['120', 'league points'],
    ])
    expect(shared.period).toBe('Week of Aug 10, 2026')
  })

  it("reads the record's own league where the moment holds none", () => {
    const shared = buildProgressShareMoment(
      { ...leagueMoment(), league: undefined },
      modelOf({ league: LEAGUE }),
    )
    expect(factsOf(shared).map(([, label]) => label)).toEqual([
      'league',
      'weekly rank',
      'league points',
    ])
    expect(shared.period).toBe('Week of Aug 10, 2026')
  })

  it('says the day alone of a week with no start', () => {
    const shared = buildProgressShareMoment(
      leagueMoment({ weekStart: undefined, rank: null }),
      modelOf(),
    )
    expect(factsOf(shared)).toEqual([
      ['Sparkwing', 'league'],
      ['120', 'league points'],
    ])
    expect(shared.period).toBe('Aug 9, 2026')
  })
})

describe('the period of two voiceprints', () => {
  const { model, moment } = momentIn('a wider range')
  const between = (first?: string, latest?: string): string | null => {
    const growth = moment.voiceprintGrowth ?? model.voiceprintGrowth
    const dated = <T extends object>(print: T | null, takenAt?: string) =>
      print === null ? null : { ...print, takenAt: takenAt ?? 'never' }
    return buildProgressShareMoment(
      {
        ...moment,
        voiceprintGrowth: {
          ...growth,
          first: dated(growth.first, first),
          latest: dated(growth.latest, latest),
        },
      },
      model,
    ).period as string | null
  }

  it('runs from the first day to the last, or is the one day they share', () => {
    const first = '2025-12-30T10:00:00.000Z'
    const latest = '2026-01-02T10:00:00.000Z'
    expect(between(first, latest)).toBe('Dec 30, 2025 to Jan 2, 2026')
    expect(between(first, '2025-12-30T20:00:00.000Z')).toBe('Dec 30, 2025')
    expect(between(first)).toBe('Dec 30, 2025')
    expect(between(undefined, latest)).toBe('Jan 2, 2026')
    expect(between()).toBeNull()
  })
})
