// ============================================================
// The unlock's English, pinned before it moves into messages
// ============================================================
//
// What the pill, a room's chip and a drill's stage say when a badge or an
// achievement is earned: one by its name, a set by how many, and the names
// on a line of their own. Written before the words moved into their
// messages module, and left as it was by the move, so the move is seen to
// change no word. The names are the server's, from the seed.

import { describe, expect, it } from 'vitest'
import seed from '@/db/seed-data.json'
import type { UnlockItem } from './unlock-copy'
import { unlockHeading, unlockNames, unlockSummary } from './unlock-copy'

const BADGES: readonly UnlockItem[] = seed.badgeDefinitions.map(
  ({ name, icon }) => ({ kind: 'badge', name, icon }),
)
const GOALS: readonly UnlockItem[] = seed.achievementDefinitions.map(
  ({ name, icon }) => ({ kind: 'achievement', name, icon }),
)

/** The first of each kind: this many badges, and this many achievements. */
const earned = (badges: number, goals: number): readonly UnlockItem[] => [
  ...BADGES.slice(0, badges),
  ...GOALS.slice(0, goals),
]

describe('one unlock', () => {
  it('names itself in a line of its own', () => {
    expect(unlockSummary(earned(1, 0))).toBe('New badge: First Victory')
    expect(unlockSummary(earned(0, 1))).toBe('New achievement: First Note')
    expect(unlockHeading(earned(1, 0))).toBe('New badge')
    expect(unlockHeading(earned(0, 1))).toBe('New achievement')
    expect(unlockNames(earned(1, 0))).toBe('First Victory')
  })

  it('says the name the server sent, whichever of the 78 it is', () => {
    expect([...BADGES, ...GOALS].map((item) => unlockSummary([item]))).toEqual([
      ...seed.badgeDefinitions.map(({ name }) => `New badge: ${name}`),
      ...seed.achievementDefinitions.map(
        ({ name }) => `New achievement: ${name}`,
      ),
    ])
  })
})

describe('a set of unlocks', () => {
  it.each([
    [2, 0, '2 new badges'],
    [3, 0, '3 new badges'],
    [19, 0, '19 new badges'],
    [0, 2, '2 new achievements'],
    [0, 3, '3 new achievements'],
    [0, 59, '59 new achievements'],
    [1, 1, '1 new badge and 1 achievement'],
    [1, 2, '1 new badge and 2 achievements'],
    [2, 1, '2 new badges and 1 achievement'],
    [2, 2, '2 new badges and 2 achievements'],
    [19, 59, '19 new badges and 59 achievements'],
  ])('of %i badges and %i achievements is counted', (badges, goals, said) => {
    const set = earned(badges, goals)
    expect(unlockSummary(set)).toBe(said)
    expect(unlockHeading(set)).toBe(said)
    // Whichever was earned first.
    expect(unlockSummary([...set].reverse())).toBe(said)
  })

  it('has its names in the order they were earned, a comma between', () => {
    const [victory, steps, fire, mighty] = BADGES
    const [note, warmed] = GOALS
    expect(unlockNames([victory, steps])).toBe('First Victory, First Steps')
    expect(unlockNames([mighty, note, fire])).toBe(
      'High & Mighty, First Note, On Fire',
    )
    expect(unlockNames([warmed, victory, mighty, steps])).toBe(
      'Warmed Up, First Victory, High & Mighty, First Steps',
    )
  })
})
