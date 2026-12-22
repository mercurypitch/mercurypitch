// ============================================================
// The marks a singer earns, in English, wherever Progress names one
// ============================================================
//
// The names and the lines of the 19 badges and 59 achievements are the
// server's, and in English every screen says them as they were sent, letter
// for letter: the cabinet, the shelf of what was earned, the moment and its
// share card, and the week a mark was earned in. A line edited on the server
// is said as edited. Written before other languages got a table of their
// own, and left as it was by that change.

import { describe, expect, it } from 'vitest'
import { modelOf } from './progress-moments.fixture'
import { buildProgressShareMoment } from './progress-share-model'
import { buildProgressPageSnapshot } from './progress-view-model'
import { havingEarned, SEED_BADGES, SEED_GOALS, SEED_NAMES, } from './seed-marks.fixture'

const HELD = { accountHeld: true } as const

/** The page of someone who has just earned these marks. */
const pageOf = (names: readonly string[]) =>
  buildProgressPageSnapshot(modelOf(havingEarned(names)), HELD)

/** What each mark is told by once it is earned. */
const LINES = [...SEED_BADGES, ...SEED_GOALS].map(
  ({ name, description }) => [name, description] as const,
)

describe('the cabinet', () => {
  it('names each badge and says how it is earned, as the server does', () => {
    const { badges } = pageOf([]).cabinet!
    expect(
      Object.fromEntries(
        badges.map(({ id, title, howToEarn }) => [id, [title, howToEarn]]),
      ),
    ).toEqual(
      Object.fromEntries(
        SEED_BADGES.map(({ name, unlockCondition }) => [
          name,
          [name, unlockCondition],
        ]),
      ),
    )
  })

  it('names each achievement and says what it asks for, as the server does', () => {
    const { shelves } = pageOf([]).cabinet!
    const rows = shelves.flatMap(({ items }) => items)
    expect(
      Object.fromEntries(
        rows.map(({ id, title, detail }) => [id, [title, detail]]),
      ),
    ).toEqual(
      Object.fromEntries(
        SEED_GOALS.map(({ name, description }) => [name, [name, description]]),
      ),
    )
  })

  it('writes these word for word', () => {
    const cabinet = pageOf(SEED_NAMES).cabinet!
    const badge = (name: string) =>
      cabinet.badges.find(({ id }) => id === name)?.howToEarn
    const goal = (name: string) =>
      cabinet.shelves
        .flatMap(({ items }) => items)
        .find(({ id }) => id === name)?.detail
    expect(badge('First Victory')).toBe('Complete any basics challenge')
    expect(badge('First Steps')).toBe('Complete 1 challenge')
    expect(badge('On Fire')).toBe('Maintain a 7-day practice streak')
    expect(badge('Echo Artist')).toBe('Complete any call & response challenge')
    expect(badge('All Star')).toBe('Complete all bronze practice badges')
    expect(badge('Third Voice')).toBe(
      'Place third when a Legend challenge closes',
    )
    expect(goal('Well Rounded')).toBe(
      'Practice all four ways: a session, a drill, a challenge and a Legend',
    )
    expect(goal('Thousand Notes')).toBe('Sing 1000 notes on target')
    expect(goal('Early Bird')).toBe('Practice before 8am on 5 days')
    expect(goal('Solid Start')).toBe('Score 70% or better on a run')
    expect(goal('Summit')).toBe('Finish every week of the Ascent')
  })
})

describe.each(LINES)('%s, just earned', (name, line) => {
  const model = modelOf(havingEarned([name]))
  const page = buildProgressPageSnapshot(model, HELD)

  it('stands on the shelf and in the moment by the name and the line sent', () => {
    expect(page.milestones.map(({ title, detail }) => [title, detail])).toEqual(
      [[name, line]],
    )
    expect(page.moment?.title).toBe(`${name} is now part of your record.`)
    expect(page.weeks.at(-2)?.milestoneLabel).toBe(name)
  })

  it('is claimed on the share card, over the line sent', () => {
    const card = buildProgressShareMoment(model.oneMoment, model)
    expect([card.claim, card.context]).toEqual([`${name} unlocked`, line])
  })
})

describe('a mark the server words another way', () => {
  it('reads as it was sent, not as the seed has it', () => {
    const [first] = SEED_BADGES
    const [goal] = SEED_GOALS
    const input = havingEarned([first.name], {
      badgeDefinitions: [
        {
          ...first,
          description: 'Win one of the basics.',
          unlockCondition: 'Win any one of the basics.',
        },
      ],
      achievementDefinitions: [{ ...goal, description: 'Sing one run.' }],
    })
    const page = buildProgressPageSnapshot(modelOf(input), HELD)
    expect(page.milestones[0].detail).toBe('Win one of the basics.')
    expect(page.cabinet!.badges[0].howToEarn).toBe('Win any one of the basics.')
    expect(page.cabinet!.shelves[0].items[0].detail).toBe('Sing one run.')
  })
})
