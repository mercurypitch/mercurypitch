// ============================================================
// The More sheet's Community row, the messages
// ============================================================
//
// TRANSLATOR NOTE. Community is where singers see melodies and results
// other singers shared. Its row in the More sheet says what the Community
// screen found when it last loaded, counted: "4 melodies, 12 results". A
// melody is a tune a singer wrote and shared; a result is the score of a
// take a singer shared.
//
// The name and the line each sit on one line of the row and are cut short
// with "…" when longer (the budgets below).
//
// Read only where Community is on (NATIVE_COMMUNITY, MoreSheet.tsx), so a
// build without it carries none of these words, in any language.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The row's name.
  community: 'Community',
  // Before the screen first loads: what it is for.
  idle: 'What other singers shared',
  // The two counts, alone or together in `both`.
  melodies: plural({ one: '{n} melody', other: '{n} melodies' }),
  results: plural({ one: '{n} result', other: '{n} results' }),
  // `{melodies}` and `{results}` are the two counts above, in that order.
  both: '{melodies}, {results}',
  nothing: 'Nothing shared yet',
} as const

export type MoreCommunityMessages = typeof EN

/**
 * The More sheet's row, as `more.messages.ts` measures it: the name 28
 * characters, the line 37, and each count half of the line, so the two
 * together fit it.
 */
const BUDGETS = {
  community: 28,
  idle: 37,
  melodies: 17,
  results: 17,
  both: 37,
  nothing: 37,
} as const

export const MORE_COMMUNITY = /* @__PURE__ */ defineCopy(
  'i18n:more-community',
  EN,
  {
    es: () => import('./more-community.messages.es'),
    de: () => import('./more-community.messages.de'),
    fr: () => import('./more-community.messages.fr'),
    it: () => import('./more-community.messages.it'),
    hr: () => import('./more-community.messages.hr'),
  },
  { budgets: BUDGETS },
)
