// ============================================================
// A badge or an achievement just earned, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// `Neues` would have to agree with one of the two nouns, so where both stand
// on the line `neu` comes last, for both, and has no ending: "1 Abzeichen,
// 2 Erfolge neu". With `und` between them two counts of two digits are past
// the chip's 209 px at 320 px.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { UnlocksMessages } from './unlocks.messages'

export const MESSAGES = registerCatalog('i18n:unlocks.de', {
  one: select({
    badge: 'Neues Abzeichen: {name}',
    achievement: 'Neuer Erfolg: {name}',
  }),
  heading: select({
    badge: 'Neues Abzeichen',
    achievement: 'Neuer Erfolg',
  }),
  badges: plural({
    one: '{n} neues Abzeichen',
    other: '{n} neue Abzeichen',
  }),
  achievements: plural({
    one: '{n} neuer Erfolg',
    other: '{n} neue Erfolge',
  }),
  mixed: '{badges}, {achievements}',
  mixedBadges: plural({ one: '{n} Abzeichen', other: '{n} Abzeichen' }),
  mixedAchievements: plural({
    one: '{n} Erfolg neu',
    other: '{n} Erfolge neu',
  }),
} satisfies Translation<UnlocksMessages>)
