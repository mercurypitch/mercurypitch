// ============================================================
// A badge or an achievement just earned, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// `Succès` is the same for one and for many, and both words are masculine.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { UnlocksMessages } from './unlocks.messages'

export const MESSAGES = registerCatalog('i18n:unlocks.fr', {
  one: select({
    badge: 'Nouveau badge\u00a0: {name}',
    achievement: 'Nouveau succès\u00a0: {name}',
  }),
  heading: select({
    badge: 'Nouveau badge',
    achievement: 'Nouveau succès',
  }),
  badges: plural({
    one: '{n}\u00a0nouveau badge',
    many: '{n} de nouveaux badges',
    other: '{n}\u00a0nouveaux badges',
  }),
  achievements: plural({
    one: '{n}\u00a0nouveau succès',
    many: '{n} de nouveaux succès',
    other: '{n}\u00a0nouveaux succès',
  }),
  // A comma, not `et`: the chip has 211 px for the line on a phone 320 px wide,
  // and "2 nouveaux badges et 15 succès" is 220.
  mixed: '{badges}, {achievements}',
  // `Nouveau` once, for both, so it stands with the badges. A million badges
  // would leave their `de` out.
  mixedBadges: plural({
    one: '{n}\u00a0nouveau badge',
    many: '{n}\u00a0nouveaux badges',
    other: '{n}\u00a0nouveaux badges',
  }),
  mixedAchievements: plural({
    one: '{n}\u00a0succès',
    many: '{n} de succès',
    other: '{n}\u00a0succès',
  }),
} satisfies Translation<UnlocksMessages>)
