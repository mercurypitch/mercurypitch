// ============================================================
// A badge or an achievement just earned, the messages
// ============================================================
//
// TRANSLATOR NOTE. As a singer earns a badge (a medal with a picture) or an
// achievement (a goal reached), the app says so: on a pill at the top of the
// screen, on a small chip under the result of one of Merc's rooms, and, on
// the website, over an exercise's stage. Several earned at once are said
// together, as a count, with their names on a second line or in a list
// behind a tap.
//
// The words for both are the Progress page's, which keeps them all in its
// cabinet (progress-record.messages.ts): use the same two here.
//
// `{name}` is the badge's or the achievement's name in your language
// (badges.messages.ts, achievements.messages.ts): "On Fire", "Night Owl".

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // One, by its name.
  one: select({
    badge: 'New badge: {name}',
    achievement: 'New achievement: {name}',
  }),
  // One, over its name on the line below: the website's exercises.
  heading: select({
    badge: 'New badge',
    achievement: 'New achievement',
  }),
  // Two or more of one kind.
  badges: plural({ other: '{n} new badges' }),
  achievements: plural({ other: '{n} new achievements' }),
  // Some of each: "1 new badge and 2 achievements". `{badges}` is
  // `mixedBadges` and `{achievements}` is `mixedAchievements`, each with its
  // own count. "New" is said once, for both.
  mixed: '{badges} and {achievements}',
  mixedBadges: plural({ one: '{n} new badge', other: '{n} new badges' }),
  mixedAchievements: plural({
    one: '{n} achievement',
    other: '{n} achievements',
  }),
} as const

export type UnlocksMessages = typeof EN

/**
 * The tight slot is the chip, on one line of Inter 600 at 14 px (7.03 px a
 * character) that ends in "…" where it is longer. Measured at 390 px in a
 * store-contents build. The pill has 302 px of the same, and wraps.
 *
 *   one           265 px beside the medal, 37 characters. A name takes 18
 *                 of them (badges.messages.ts), and `{name}` is written
 *                 with six, which leaves the English its length and two
 *                 more. "New achievement: Ten Thousand Notes" is 269 px,
 *                 and ends in "…" there today
 *   the rest      a button, with an arrow after the words: 243 px, 34
 *                 characters. `{n}` draws two of its three
 *   mixed, mixedBadges, mixedAchievements
 *                 one line between them, 36 as written with both counts:
 *                 a split of it, five for what joins the two. `{badges}`
 *                 and `{achievements}` are written with 22. The split
 *                 leaves the word for "new", said once, to either half:
 *                 English has it with the badges, and a language that puts
 *                 it last, for both, with the achievements. The badges have
 *                 five more than their share for the French, whose word for
 *                 achievements is short: "19 nouveaux badges, 59 succès"
 *                 is 216 px of the 243
 */
const BUDGETS = {
  one: 25,
  badges: 35,
  achievements: 35,
  mixed: 27,
  mixedBadges: 19,
  mixedAchievements: 17,
} as const

export const UNLOCKS = /* @__PURE__ */ defineCopy(
  'i18n:unlocks',
  EN,
  {
    es: () => import('./unlocks.messages.es'),
    de: () => import('./unlocks.messages.de'),
    fr: () => import('./unlocks.messages.fr'),
    it: () => import('./unlocks.messages.it'),
    hr: () => import('./unlocks.messages.hr'),
  },
  { budgets: BUDGETS },
)
