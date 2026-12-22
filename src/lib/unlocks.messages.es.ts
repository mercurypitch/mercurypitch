// ============================================================
// A badge or an achievement just earned, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A badge is an `insignia`, an achievement a `logro`, as on the Progress page.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { UnlocksMessages } from './unlocks.messages'

export const MESSAGES = registerCatalog('i18n:unlocks.es', {
  one: select({
    badge: 'Nueva insignia: {name}',
    achievement: 'Nuevo logro: {name}',
  }),
  heading: select({
    badge: 'Nueva insignia',
    achievement: 'Nuevo logro',
  }),
  badges: plural({
    one: '{n} insignia nueva',
    many: '{n} de insignias nuevas',
    other: '{n} insignias nuevas',
  }),
  achievements: plural({
    one: '{n} logro nuevo',
    many: '{n} de logros nuevos',
    other: '{n} logros nuevos',
  }),
  // `nuevos` stands last and is said of both, so it is plural after one
  // achievement too: "1 insignia y 1 logro nuevos".
  mixed: '{badges} y {achievements}',
  // `many` leaves its "de" out: the line has no room for it.
  mixedBadges: plural({
    one: '{n} insignia',
    many: '{n} insignias',
    other: '{n} insignias',
  }),
  mixedAchievements: plural({
    one: '{n} logro nuevos',
    many: '{n} logros nuevos',
    other: '{n} logros nuevos',
  }),
} satisfies Translation<UnlocksMessages>)
