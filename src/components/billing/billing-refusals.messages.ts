// ============================================================
// Why a call about money was refused, the messages
// ============================================================
//
// TRANSLATOR NOTE. In Settings, Credits somebody buys credits, gives a
// donation or redeems a promo code, and is told no. Each line here is one of
// the reasons. It stands in a note at the corner of the page, or under the
// promo codes.
//
//   promo code     a word that is worth free credits, and to redeem it is to
//                  type it and get them
//   testing        one that we made for a tester, for a set time
//   account
//
// The English is the server's own, short and in places plain computer talk.
// Say what it means to the visitor, in the voice of the sentences around it:
// "not configured" and "not available in this build" are things that are not
// to be had here, "could not create customer" a payment page that did not
// open.
//
// A page in English draws the server's sentence as it comes, and one in
// another language finds its line here by that sentence
// (billing-refusals.ts). So the English of a line is the server's to the
// letter, and a test holds it to that. The keys are written as the server's
// codes are (workers/db-worker/src/answer-codes.ts), for the day it sends
// one with these. Why a purchase was not canceled stands in
// withdrawal-refusals.messages.ts, and three more of its answers in
// server-answers.messages.ts.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── Buying a pack, and giving ──
  billing_not_in_build: 'Billing is not available in this build',
  billing_unavailable: 'Billing not configured',
  billing_off_for_testers: 'Billing is disabled for managed testing accounts',
  // {n} is a wait in seconds.
  too_many_payments: plural({
    other: 'Too many payment attempts. Try again in {n} seconds.',
  }),
  account_required_to_buy:
    'Create an account first so we can send you a receipt',
  // What was to be bought: a pack, or an amount to give.
  plan_missing: 'Unknown plan',
  plan_not_on_sale: 'This plan is not available yet',
  customer_not_made: 'Could not create customer',
  checkout_not_started: 'Could not start checkout',

  // ── Redeeming a promo code ──
  promo_signed_out: 'Please sign in to redeem promo codes.',
  promo_session_ended: 'Your session has expired. Please log in again.',
  promo_off_for_testers:
    'Promo codes are disabled for managed testing accounts',
  account_required_for_promo: 'Please create an account to redeem promo codes',
  email_not_confirmed:
    'Please verify your email address to redeem promo codes.',
  promo_invalid: 'Invalid or inactive promo code.',
  promo_not_started: 'This promo code is not active yet.',
  promo_expired: 'This promo code has expired.',
  // Others took all there was of it.
  promo_used_up: 'This promo code has reached its maximum redemption limit.',
  promo_redeemed: 'You have already redeemed this promo code.',
  promo_redeemed_by_email:
    'This email address has already claimed this promo code.',
} as const

export type BillingRefusalsMessages = typeof EN

/** Each refusal in the words it comes in, which it is known by. */
export const BILLING_REFUSALS_ENGLISH = EN

export const BILLING_REFUSALS = /* @__PURE__ */ defineCopy(
  'i18n:billing-refusals',
  EN,
)
