// A cabinet with one badge of each tier, for the tests that read a tier as
// a screen draws it: the web's cabinet and the phone's.

import { buildCabinet } from './cabinet-view'
import type { ProgressModel } from './model'
import type { ProgressCabinetView } from './ProgressPage'

export const BADGE_TIERS = ['bronze', 'silver', 'gold', 'platinum'] as const

/** One badge of each tier, named by its place and not yet earned. */
export function cabinetOfEachTier(): ProgressCabinetView {
  const badges = BADGE_TIERS.map((tier, index) => ({
    id: tier,
    name: `Mark ${index + 1}`,
    description: 'A first run.',
    unlockCondition: 'Finish one run.',
    icon: 'star',
    tier,
    earned: false,
    earnedAt: null,
  }))
  return buildCabinet(
    {
      recognition: {
        available: true,
        badges: { earned: 0, total: badges.length },
        achievements: { unlocked: 0, inProgress: 0, total: 0 },
        milestones: [],
        catalogue: { badges, achievements: [] },
      },
    } as unknown as ProgressModel,
    (value) => value,
  )
}
