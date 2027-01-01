// ============================================================
// The mark of somebody who gave, the messages
// ============================================================
//
// TRANSLATOR NOTE. Who donates is a supporter for a while. A small mark says
// so beside the name in Settings, and among the donations. {tier} is what the
// amount they gave is called ("Anthem"), a name that is the same in every
// language, and {day} the last day of it, short: "9 Oct", with the year where
// it is another one.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // The mark, with the amount's name and for one that has none.
  tier: '{tier} supporter',
  supporter: 'Supporter',
  // The tip over it.
  tierUntil: '{tier} supporter until {day}',
  supporterUntil: 'Supporter until {day}',
  // Beside it, among the donations: with a last day, and without one.
  untilThanks: 'until {day}. Thank you.',
  thanks: 'Thank you.',
} as const

export type SupporterBadgeMessages = typeof EN

/**
 * The mark never wraps, so it is measured on a phone of 320 px, in the web
 * build: among the donations it has 220 px of Inter 700 at 10.88 px, in
 * capitals (6.85 px a character), and a little more in the account.
 */
const BUDGETS = {
  tier: 32,
  supporter: 32,
} as const

export const SUPPORTER_BADGE = /* @__PURE__ */ defineCopy(
  'i18n:supporter-badge',
  EN,
  {},
  { budgets: BUDGETS },
)
