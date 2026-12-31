// ============================================================
// Back from the checkout, the messages
// ============================================================
//
// TRANSLATOR NOTE. Somebody paid for credits or gave a donation on the
// payment company's page, or turned back there, and is on the website again.
// One of these stands in the corner of the page.
//
//   credits   bought in packs, one is spent on splitting a song into voice
//             and band
//   perks     small extras that supporters see on the website
//   Account   the first page of Settings, and "Contact us" a link on it: say
//             both as they stand there

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  donated:
    'Thank you for supporting Mercury Pitch. Your supporter perks are being applied.',
  donationCancelled: 'Donation cancelled.',
  // A payment that went through: at once, and then one of the two after it.
  paid: 'Payment received. Credits are being added to your account.',
  creditsAdded: 'Credits added. You are all set.',
  creditsLate:
    'Your payment went through, but the credits are taking longer than usual. They are added automatically. If they have not appeared within a few hours, open Account and use Contact us.',
  checkoutCancelled: 'Checkout cancelled.',
} as const

export type BillingReturnMessages = typeof EN

export const BILLING_RETURN = /* @__PURE__ */ defineCopy(
  'i18n:billing-return',
  EN,
)
