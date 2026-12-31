// ============================================================
// A badge or an achievement just earned, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { UnlocksMessages } from './unlocks.messages'

export const MESSAGES = registerCatalog('i18n:unlocks.hr', {
  one: select({
    badge: 'Nova značka: {name}',
    achievement: 'Novo postignuće: {name}',
  }),
  heading: select({
    badge: 'Nova značka',
    achievement: 'Novo postignuće',
  }),
  badges: plural({
    one: '{n}\u00a0nova značka',
    few: '{n}\u00a0nove značke',
    other: '{n}\u00a0novih znački',
  }),
  achievements: plural({
    one: '{n}\u00a0novo postignuće',
    few: '{n}\u00a0nova postignuća',
    other: '{n}\u00a0novih postignuća',
  }),
  // A comma, no `i`: the two words have two genders, and the adjective of the
  // first cannot serve the second.
  mixed: '{badges}, {achievements}',
  mixedBadges: plural({
    one: '{n}\u00a0nova značka',
    few: '{n}\u00a0nove značke',
    other: '{n}\u00a0novih znački',
  }),
  mixedAchievements: plural({
    one: '{n}\u00a0postignuće',
    few: '{n}\u00a0postignuća',
    other: '{n}\u00a0postignuća',
  }),
} satisfies Translation<UnlocksMessages>)
