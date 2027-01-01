// ============================================================
// Why a purchase was not canceled, the messages
// ============================================================
//
// TRANSLATOR NOTE. LEGAL, every line of it, as the panel it belongs to
// (purchase-withdrawals.messages.ts): who buys online in the EU may change
// their mind within 14 days. Somebody filled in the form that cancels a
// purchase and is told no. Each line here is one of the reasons, in red over
// the button they pressed. Say what the English says, nothing more and
// nothing less. A lawyer reads your version before it is switched on.
//
// The English is our server's own. A page in English draws the server's
// sentence as it comes, and one in another language finds its line here by
// that sentence (billing-refusals.ts). So the English of a line is the
// server's to the letter, and a test holds it to that. The keys are written
// as the server's codes are (workers/db-worker/src/answer-codes.ts), for the
// day it sends one with these.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  cancel_signed_out: 'Sign in to cancel a purchase.',
  // For an account that we made for a tester.
  cancel_off_for_testers: 'Purchases cannot be cancelled here.',
  // Something in the form is missing, or is not what it asks for.
  cancel_name_missing: 'Enter your name.',
  cancel_name_not_a_name:
    'Enter just your name, without a link or an email address.',
  cancel_email_missing: 'Enter the email address for the confirmation.',
  purchase_missing: 'Purchase not found.',
  // The buyer gave the right up for having the credits at once, in a box
  // they ticked.
  cancel_given_up: 'You gave up the right to cancel this purchase at checkout.',
  cancel_too_late: 'The 14 days to cancel this purchase have ended.',
  cancel_done_already: 'This purchase has been cancelled or refunded already.',
  cancel_all_used:
    "You've used every credit from this purchase, so it can no longer be cancelled.",
  // The server is counting something else for this account at the moment.
  billing_busy: 'Billing is busy. Try again.',
  cancel_not_sent:
    "We couldn't send your cancellation. Try again, or reply to your purchase email.",
} as const

export type WithdrawalRefusalsMessages = typeof EN

/** Each refusal in the words it comes in, which it is known by. */
export const WITHDRAWAL_REFUSALS_ENGLISH = EN

export const WITHDRAWAL_REFUSALS = /* @__PURE__ */ defineCopy(
  'i18n:withdrawal-refusals',
  EN,
)
