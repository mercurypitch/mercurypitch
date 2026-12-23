// ============================================================
// Unlock summary: one or several unlocks in one line
// ============================================================
//
// Part of unlock-copy.ts, which hands it on, in a file of its own because
// the notices' store reads this line and no other. That store is on the
// first paint of most of the website's pages, and Voice Mirror's and
// Glass's draw no list of names: from unlock-copy.ts they would load the
// formatter that writes one.

import { markName } from './mark-words'
import { UNLOCKS } from './unlocks.messages'

/** One badge or achievement, as it was granted. */
export interface UnlockItem {
  readonly kind: 'badge' | 'achievement'
  readonly name: string
  /** The seed's icon key, which names its medallion (badge-art.ts). */
  readonly icon?: string
}

/**
 * The line an unlock, or a set of them earned together, is announced with.
 *
 *   one badge                 New badge: Steady Hold
 *   one achievement           New achievement: First Week
 *   two badges                2 new badges
 *   three achievements        3 new achievements
 *   a badge and two goals     1 new badge and 2 achievements
 */
export function unlockSummary(items: readonly UnlockItem[]): string {
  if (items.length === 1) {
    const only = items[0]!
    return UNLOCKS.one(only.kind, { name: markName(only.name) })
  }
  const badges = items.filter((item) => item.kind === 'badge').length
  const goals = items.length - badges
  if (goals === 0) return UNLOCKS.badges(badges)
  if (badges === 0) return UNLOCKS.achievements(goals)
  return UNLOCKS.mixed({
    badges: UNLOCKS.mixedBadges(badges),
    achievements: UNLOCKS.mixedAchievements(goals),
  })
}
