// ============================================================
// The cabinet's English, pinned before it moves into messages
// ============================================================
//
// Every line the cabinet writes, held to its exact English: its three
// shelves, a badge's tier and when it was earned, what a goal is worth, and
// the sentence that counts what is earned and what is under way. These
// cases were written before the words moved into their messages module and
// stay as they are through the move, so the move is seen to change no word.
// Each count is read at 0, 1 and 2.

import { describe, expect, it } from 'vitest'
import { ACHIEVEMENT_SHELVES, buildCabinet } from './cabinet-view'
import type { ProgressAchievementStanding, ProgressBadgeStanding, ProgressModel, ProgressRecognitionSummary, } from './model'

/** The page's date formatter is handed in: here, one seen to be applied. */
const formatDate = (value: string | null): string | null =>
  value === null ? null : `on ${value}`

function badge(
  overrides: Partial<ProgressBadgeStanding> = {},
): ProgressBadgeStanding {
  return {
    id: 'badge',
    name: 'First Light',
    description: 'A first run.',
    unlockCondition: 'Finish one run.',
    icon: 'star',
    tier: 'gold',
    earned: true,
    earnedAt: '9 August',
    ...overrides,
  }
}

function goal(
  overrides: Partial<ProgressAchievementStanding> = {},
): ProgressAchievementStanding {
  return {
    id: 'goal',
    name: 'Ten runs',
    description: 'Finish ten runs.',
    icon: 'star',
    points: 25,
    category: 'beginnings',
    required: 10,
    progress: 30,
    unlocked: false,
    unlockedAt: null,
    ...overrides,
  }
}

function cabinetOf(recognition: Partial<ProgressRecognitionSummary>) {
  return buildCabinet(
    {
      recognition: {
        available: true,
        badges: { earned: 0, total: 0 },
        achievements: { unlocked: 0, inProgress: 0, total: 0 },
        milestones: [],
        catalogue: { badges: [], achievements: [] },
        ...recognition,
      },
    } as unknown as ProgressModel,
    formatDate,
  )
}

describe('the shelves', () => {
  it('names each and says what belongs on it', () => {
    expect(
      ACHIEVEMENT_SHELVES.map(({ id, title, blurb }) => [id, title, blurb]),
    ).toEqual([
      [
        'beginnings',
        'Beginnings',
        'First times. Most of these fall in your first week.',
      ],
      [
        'building',
        'Building',
        'The weekly rhythm: one of these should land most weeks.',
      ],
      ['mastery', 'Mastery', 'The long haul. Months, not weeks.'],
    ])
  })

  it('draws the same words over the goals', () => {
    const { shelves } = cabinetOf({
      catalogue: {
        badges: [],
        achievements: [goal(), goal({ id: 'far', category: 'mastery' })],
      },
    })
    expect(shelves.map((shelf) => [shelf.title, shelf.blurb])).toEqual([
      ['Beginnings', 'First times. Most of these fall in your first week.'],
      ['Mastery', 'The long haul. Months, not weeks.'],
    ])
  })
})

describe('a badge tile', () => {
  const tileOf = (overrides: Partial<ProgressBadgeStanding>) =>
    cabinetOf({
      catalogue: { badges: [badge(overrides)], achievements: [] },
    }).badges[0]

  it.each(['bronze', 'silver', 'gold', 'platinum'] as const)(
    'names a %s badge by its tier',
    (tier) => {
      expect(tileOf({ tier }).tier).toBe(tier)
    },
  )

  it('says when it was earned, or only that it was', () => {
    expect(tileOf({}).earnedAtLabel).toBe('Earned on 9 August')
    expect(tileOf({ earnedAt: null }).earnedAtLabel).toBe('Earned')
    expect(tileOf({ earned: false }).earnedAtLabel).toBeUndefined()
  })
})

describe("a goal's row", () => {
  it.each([
    [0, '+0 pts'],
    [1, '+1 pts'],
    [2, '+2 pts'],
    [25, '+25 pts'],
  ])('is worth %i', (points, said) => {
    const { shelves } = cabinetOf({
      catalogue: { badges: [], achievements: [goal({ points })] },
    })
    expect(shelves[0].items[0].pointsLabel).toBe(said)
    expect(shelves[0].items[0].countLabel).toBe('3 / 10')
  })
})

describe("the cabinet's one sentence", () => {
  it.each([
    [[0, 0], [0, 0, 0], 'Nothing to earn has been defined yet.'],
    [[0, 1], [0, 0, 0], '0 of 1 badges and 0 of 0 achievements earned.'],
    [[0, 0], [0, 0, 1], '0 of 0 badges and 0 of 1 achievements earned.'],
    [[1, 1], [1, 0, 1], '1 of 1 badges and 1 of 1 achievements earned.'],
    [
      [1, 2],
      [1, 1, 2],
      '1 of 2 badges and 1 of 2 achievements earned, 1 under way.',
    ],
    [
      [2, 19],
      [5, 2, 59],
      '2 of 19 badges and 5 of 59 achievements earned, 2 under way.',
    ],
  ])(
    'counts badges %j and goals %j',
    (
      [badgesEarned, badgesTotal]: number[],
      [unlocked, inProgress, total]: number[],
      said,
    ) => {
      const cabinet = cabinetOf({
        badges: { earned: badgesEarned, total: badgesTotal },
        achievements: { unlocked, inProgress, total },
      })
      expect(cabinet.summary).toBe(said)
      expect(cabinet.badgesLabel).toBe(`${badgesEarned} / ${badgesTotal}`)
      expect(cabinet.achievementsLabel).toBe(`${unlocked} / ${total}`)
    },
  )
})
