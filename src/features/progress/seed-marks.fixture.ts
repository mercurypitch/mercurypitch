// ============================================================
// Every badge and achievement of the seed, as Progress takes them
// ============================================================
//
// A mark's name and its lines are the server's, seeded from
// src/db/seed-data.json, so the tests that read them off Progress take the
// 78 from there, each earned in turn. The English pins and the walk in the
// pseudo-language go over the same rows.

import type { Achievement, BadgeDefinition } from '@/db/entities'
import seed from '@/db/seed-data.json'
import type { ProgressModelInput } from './model'

const AT = '2026-08-09T10:00:00.000Z'
const stamped = { createdAt: AT, updatedAt: AT, userId: 'user-1' }

/** The 19 badges, each with its name for an id. */
export const SEED_BADGES = seed.badgeDefinitions.map((row) => ({
  ...stamped,
  ...row,
  id: row.name,
})) as readonly BadgeDefinition[]

/** The 59 achievements, each with its name for an id. */
export const SEED_GOALS = seed.achievementDefinitions.map((row) => ({
  ...stamped,
  ...row,
  id: row.name,
})) as readonly Achievement[]

/** The name of every mark, badges first. */
export const SEED_NAMES = [...SEED_BADGES, ...SEED_GOALS].map(
  ({ name }) => name,
)

/**
 * The whole catalogue, and these of its marks just earned, two days before
 * the models of progress-moments.fixture.ts are read.
 */
export function havingEarned(
  names: readonly string[],
  definitions: Pick<
    ProgressModelInput,
    'badgeDefinitions' | 'achievementDefinitions'
  > = { badgeDefinitions: SEED_BADGES, achievementDefinitions: SEED_GOALS },
): Partial<ProgressModelInput> {
  return {
    ...definitions,
    userBadges: definitions.badgeDefinitions
      .filter(({ name }) => names.includes(name))
      .map(({ id }) => ({
        ...stamped,
        id: `earned ${id}`,
        badgeId: id,
        earnedAt: AT,
      })),
    userAchievements: definitions.achievementDefinitions
      .filter(({ name }) => names.includes(name))
      .map(({ id }) => ({
        ...stamped,
        id: `done ${id}`,
        achievementId: id,
        progress: 100,
        unlocked: true,
        unlockedAt: AT,
      })),
  }
}
