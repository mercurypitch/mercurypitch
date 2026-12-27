// ============================================================
// A badge or an achievement just earned, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { UnlocksMessages } from './unlocks.messages'

export const MESSAGES = registerCatalog('i18n:unlocks.it', {
  one: select({
    badge: 'Nuovo badge: {name}',
    achievement: 'Raggiunto: {name}',
  }),
  heading: select({
    badge: 'Nuovo badge',
    achievement: 'Obiettivo raggiunto',
  }),
  badges: plural({
    one: '{n}\u00a0nuovo badge',
    many: '{n}\u00a0di nuovi badge',
    other: '{n}\u00a0nuovi badge',
  }),
  achievements: plural({
    one: '{n}\u00a0obiettivo raggiunto',
    many: '{n}\u00a0di obiettivi raggiunti',
    other: '{n}\u00a0obiettivi raggiunti',
  }),
  // A comma, not `e`: the chip has 211 px for the line on a phone 320 px wide.
  mixed: '{badges}, {achievements}',
  // `Nuovo` once, for both, so it stands with the badges.
  mixedBadges: plural({
    one: '{n}\u00a0nuovo badge',
    many: '{n}\u00a0di nuovi badge',
    other: '{n}\u00a0nuovi badge',
  }),
  mixedAchievements: plural({
    one: '{n}\u00a0obiettivo',
    many: '{n}\u00a0di obiettivi',
    other: '{n}\u00a0obiettivi',
  }),
} satisfies Translation<UnlocksMessages>)
